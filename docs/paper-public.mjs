// Mô phỏng công khai độc lập. Không chứa mã AI, khóa, API đặt lệnh hoặc tài khoản.
const fee=.0006,slip=.0005,mmr=.005,valid=n=>typeof n==="number"&&Number.isFinite(n)&&n>0;
const symbols=["BTC-USDT-SWAP","ETH-USDT-SWAP","SOL-USDT-SWAP"];
export function openPaper(cash,{symbol,side,leverage,margin,tp=null,sl=null},price){
 if(!symbols.includes(symbol)||!["long","short"].includes(side)||!Number.isInteger(leverage)||leverage<1||leverage>20||!valid(cash)||!valid(margin)||margin<1||!valid(price))throw Error("Thông số không hợp lệ");
 const d=side==="long"?1:-1,entry=price*(1+d*slip),notional=margin*leverage,qty=notional/entry,openFee=notional*fee;
 if(!valid(qty)||notional>cash||margin+openFee>cash)throw Error("Vượt giới hạn vốn mô phỏng");
 if(tp!==null&&(!valid(tp)||d*(tp-entry)<=0))throw Error("TP phải đúng chiều giá vào");
 if(sl!==null&&(!valid(sl)||d*(sl-entry)>=0))throw Error("SL phải đúng chiều giá vào");
 return {cash:cash-margin-openFee,position:{symbol,side,leverage,margin,qty,entry,tp,sl,openFee}};
}
export function pnl(p,price){return (p.side==="long"?1:-1)*p.qty*(price-p.entry);}
export function exitReason(p,price){const d=p.side==="long"?1:-1;
 if(p.margin+pnl(p,price)<=p.qty*price*(mmr+fee))return "Thanh lý ước lượng";
 if(p.sl!==null&&d*(price-p.sl)<=0)return "Dừng lỗ";
 if(p.tp!==null&&d*(price-p.tp)>=0)return "Chốt lời";
 return null;
}
export function closePaper(cash,p,price){if(!valid(price))throw Error("Giá đóng không hợp lệ");const exit=price*(1-(p.side==="long"?1:-1)*slip),credit=Math.max(0,p.margin+pnl(p,exit)-p.qty*exit*fee);return {cash:cash+credit,realized:credit-p.margin-p.openFee,exit};}
export function mountPaper(getQuote){
 const $=id=>document.getElementById(id),f=n=>n.toLocaleString("vi-VN",{minimumFractionDigits:2,maximumFractionDigits:4});
 const form=$("paper-order");let cash=10000,p=null,last=null,halted=false,log=[];
 function note(s){$("paper-status").textContent=s;}
 function add(s){log.unshift(new Date().toLocaleTimeString("vi-VN")+" · "+s);$("paper-journal").textContent=log.slice(0,10).join(" | ");}
 function quote(symbol){const q=getQuote(symbol);return q&&valid(q.price)&&Number.isSafeInteger(q.ts)&&q.ts<=Date.now()&&Date.now()-q.ts<=15000?q:null;}
 function close(q,reason){const old=p,r=closePaper(cash,p,q.price);cash=r.cash;p=null;last=null;add(reason+" "+old.symbol+" · Lãi/lỗ sau phí "+f(r.realized)+" USDT");note(reason+" thành công (Paper).");}
 function render(){
  const v=Object.fromEntries(new FormData(form)),q=quote(v.symbol),margin=Number(v.margin),lev=Number(v.leverage);
  $("paper-price").textContent=q?"Giá tham chiếu: "+f(q.price)+" USDT":"Giá: chưa có dữ liệu mới";
  $("paper-preview").textContent=valid(margin)&&valid(lev)?"Danh nghĩa: "+f(margin*lev)+" USDT":"Danh nghĩa: —";
  $("paper-open").disabled=!!p||!q||halted;
  let mark=p?quote(p.symbol):null;
  if(p&&!mark){halted=true;note("Mất dữ liệu: khóa mở mới, sẽ đóng Paper khi có giá mới hợp lệ.");}
  if(p&&mark){if(last&&mark.ts-last.ts>15000)halted=true;
   if(!last||mark.ts>last.ts){last=mark;const reason=halted?"Thoát do mất dữ liệu":exitReason(p,mark.price);if(reason){close(mark,reason);mark=null;}}
  }
  $("paper-open").disabled=!!p||!q||halted;
  $("paper-close").disabled=!p||!mark;
  $("paper-cash").textContent=f(cash)+" USDT";
  $("paper-equity").textContent=f(cash+(p?Math.max(0,p.margin+pnl(p,(mark||last).price)):0))+" USDT"+(p&&!mark?" (giá cũ)":"");
  $("paper-pnl").textContent=p?f(pnl(p,(mark||last).price))+" USDT"+(mark?"":" (giá cũ)"):"—";
  $("paper-position").textContent=p?p.symbol+" · "+p.side.toUpperCase()+" · Isolated "+p.leverage+"x · vào "+f(p.entry)+" · ký quỹ "+f(p.margin)+" USDT · TP "+(p.tp??"—")+" / SL "+(p.sl??"—"):"Chưa có vị thế.";
 }
 form.addEventListener("input",render);
 form.addEventListener("submit",e=>{e.preventDefault();try{if(p||halted)throw Error("Phiên đang khóa hoặc đã có vị thế");const v=Object.fromEntries(new FormData(form)),q=quote(v.symbol),n=k=>v[k]===""?null:Number(v[k]);if(!q)throw Error("Cần kết nối giá OKX mới");const r=openPaper(cash,{symbol:v.symbol,side:v.side,margin:n("margin"),leverage:n("leverage"),tp:n("tp"),sl:n("sl")},q.price);cash=r.cash;p=r.position;last=q;add("Mở "+p.side+" "+p.symbol+" "+p.leverage+"x");note("Đã mở vị thế mô phỏng.");}catch(e){note(e.message);}render();});
 $("paper-close").addEventListener("click",()=>{try{if(!p)throw Error("Không có vị thế");const q=quote(p.symbol);if(!q)throw Error("Giá đã cũ");close(q,"Đóng Reduce only");}catch(e){note(e.message);}render();});
 $("paper-reset").addEventListener("click",()=>{if(p){note("Đóng vị thế trước khi đặt lại phiên.");return;}cash=10000;halted=false;last=null;log=[];$("paper-journal").textContent="Chưa có giao dịch.";note("Đã đặt lại vốn mô phỏng.");render();});
 setInterval(render,500);render();return render;
}
