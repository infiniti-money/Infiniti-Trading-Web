export const symbols=["BTC-USDT","ETH-USDT","SOL-USDT","BTC-USDT-SWAP","ETH-USDT-SWAP","SOL-USDT-SWAP"];
export function parseTicker(raw,now=Date.now()){
 if(raw==="pong")return [];
 const m=JSON.parse(raw);
 if(!m||typeof m!=="object")throw Error("Sai gói dữ liệu");
 if(m.event==="error"||m.event==="notice")throw Error("OKX báo lỗi");
 if(m.event)return [];
 if(m.arg?.channel!=="tickers"||!symbols.includes(m.arg.instId)||!Array.isArray(m.data))throw Error("Sai kênh");
 return m.data.map(x=>{const price=Number(x.last),ts=Number(x.ts);
 if(x.instId!==m.arg.instId||!Number.isFinite(price)||price<=0||!Number.isSafeInteger(ts)||ts<=0||ts>now+5000)throw Error("Giá không hợp lệ");
 return {symbol:x.instId,price,ts};});
}
export function reportRows(r){
 if(!r||!["OKX_PUBLIC_HISTORICAL","SYNTHETIC_FIXTURE_NOT_MARKET_DATA","USER_CSV_UNVERIFIED_PROVENANCE"].includes(r.source))throw Error("Thiếu nhãn nguồn");
 const entries=r.assets?Object.entries(r.assets):[[r.symbol||"Báo cáo",r]];
 if(entries.length<1||entries.length>20)throw Error("Số báo cáo không hợp lệ");
 return entries.map(([s,x])=>{const a=x.ml?.accuracy_pct,b=x.ml?.baseline_accuracy_pct,h=x.evidence?.sha256;
 if(s.length>50||!Number.isFinite(a)||a<0||a>100||!Number.isFinite(b)||b<0||b>100||typeof h!=="string"||!/^[a-f0-9]{64}$/.test(h))throw Error("Thiếu bằng chứng ML");
 return [s,a,b,h];});
}