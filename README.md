# Infiniti Trading Web

![Biểu tượng Infiniti Trading](docs/app-icon.svg)

WebApp tiếng Việt giúp quan sát giá công khai của OKX và thử mô phỏng Paper trong tab. Không cần tài khoản, không nhận API key và không gửi lệnh lên sàn. Dữ liệu giá chậm hoặc không kết nối không được thay bằng giá giả.

[Mã giao diện](docs/index.html) · [Ảnh giao diện](readme-assets/screenshots/README.md) · [Kiểm tra CI](https://github.com/infiniti-money/Infiniti-Trading-Web/actions) · [Trang Pages](https://infiniti-money.github.io/Infiniti-Trading-Web/)

## Điều hướng

| Mục | Chức năng |
| --- | --- |
| `/#market` | Xem BTC, ETH, SOL Spot và hợp đồng SWAP từ dữ liệu thị trường công khai. Nút kết nối/ngắt do người dùng điều khiển. |
| `/#trade` | Paper Futures trong tab, dùng vốn giả định. Khi chưa có giá hợp lệ, nút mở vị thế bị khóa. |
| `/#portfolio` | Xem vị thế, tiền mặt và nhật ký giả lập; tải lại hoặc đóng tab làm mất phiên. |
| `/#research` | Xem dữ liệu báo cáo JSON chọn từ máy, không tải báo cáo lên máy chủ. |

`/#...` là đoạn điều hướng trong trang, đặt sau URL của website hoặc sau `http://127.0.0.1:8000/` khi chạy cục bộ.

## Cài và chạy cục bộ

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
````

Mở `http://127.0.0.1:8000/`. Khi chỉ xem giao diện, không cần bấm **Kết nối OKX**. Trên trình duyệt hỗ trợ cài PWA, dùng mục cài ứng dụng trong menu; trên Safari iPhone có thể dùng **Chia sẻ → Thêm vào màn hình chính**. Ảnh dưới đây được chụp ở kích thước trình duyệt, chưa phải nghiệm thu cài đặt trên iPhone thật.

![Màn hình tổng quan thị trường khi chưa kết nối](readme-assets/screenshots/tong-quan-desktop.webp)

## Cấu trúc và kiểm thử

| Tệp | Vai trò |
| --- | --- |
| [docs/app.mjs](docs/app.mjs), [docs/data.mjs](docs/data.mjs) | Điều khiển giao diện, nguồn dữ liệu thị trường công khai. |
| [docs/paper-public.mjs](docs/paper-public.mjs) | Mô phỏng trong bộ nhớ tab, không chạy nền. |
| [docs/app.webmanifest](docs/app.webmanifest), [docs/sw.js](docs/sw.js) | Cài PWA và cache tài nguyên tĩnh; không cache báo giá hoặc tệp nhập. |
| [docs/manifest.json](docs/manifest.json) | Danh sách tệp được phép và SHA-256. |
| [Verify](.github/workflows/verify.yml), [Publish](.github/workflows/publish.yml) | CI xác minh đúng 10 tệp phát hành và kiểm cú pháp; workflow xuất bản tách riêng. |

```bash
node --check docs/app.mjs
node --check docs/data.mjs
node --check docs/paper-public.mjs
node --check docs/sw.js
```

Tài liệu và ảnh nằm **ngoài** `docs/` để không làm đổi gói 10 tệp được phép xuất bản. Đừng đưa bí mật, dữ liệu tài khoản hoặc báo cáo cá nhân vào PR. Khi báo lỗi, ghi trình duyệt, bước thao tác và trạng thái kết nối; không gửi khóa API. Đây là công cụ nghiên cứu và mô phỏng, không phải khuyến nghị đầu tư.
