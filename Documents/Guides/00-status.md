# Trạng thái CNTaxTools landing

## 17/11/2026 — chuyển tên miền và Search Console

- Nguồn chuẩn trước sửa: GitHub master 237f69991608a72a7cafe6d802fce16cad0d4a10. Có tiện ích Tawk.to trên trang chủ; giữ nguyên.
- GoDaddy CLI đã đổi A @ về bốn IP GitHub Pages và CNAME www về datkep92.github.io. Đã đọc lại API và DNS công cộng.
- GitHub Pages đã gắn cntaxtools.com. GitHub tự tạo CNAME.
- Google Site Verification đã xác minh cntaxtools.com bằng DNS TXT. Search Console trả siteOwner cho sc-domain:cntaxtools.com.
- Bản sửa dùng tên miền mới trong canonical, hreflang, dữ liệu mô tả, sitemap, robots và bộ tạo trang công cụ.
- Sửa softwareVersion từ 1.9.5 thành 1.9.6 để khớp bản tải hiện có. Lỗi này đã tái hiện trên bản trước sửa.
- Kiểm tra bản chuẩn bị: node --test tests/invoice-seo.test.cjs tests/release-downloads.test.cjs đạt 3/3.
- Chờ: xuất bản bản sửa, HTTPS GitHub, gửi và đọc lại sitemap Google. Chưa xác nhận giao diện bằng trình duyệt trong phiên này.
- Không lưu thông tin đăng nhập trong kho. Không xoá mục Search Console cũ.

### Kết quả sau xuất bản

- Commit d7da451c6513e85a44ae210cd2e9c3f356f0ae41 đã push; GitHub Pages built không lỗi.
- Đọc lại website công khai qua HTTP: sitemap có đủ 4 URL mới, robots chỉ đúng sitemap mới, canonical mới đúng, Tawk.to còn nguyên.
- Google đã nhận https://cntaxtools.com/sitemap.xml lúc 13:57:03 ngày 17/11/2026 (Asia/Saigon). API đọc lại: isPending=true, errors=0, warnings=0. Đây là nhận yêu cầu, chưa phải đã đọc hoặc lập chỉ mục.
- HTTPS GitHub vẫn state=new, chưa cấp chứng chỉ và chưa bật https_enforced. Cần kiểm lại HTTPS trước khi kết luận hoàn tất chuyển tên miền.

## 30/11/2026 — URL tải chuẩn

- Đã tạo `download/index.html` và `download-setup/index.html`: giữ giao diện card/noindex, dùng chung `assets/js/latest-download.js` để lấy bản mới nhất từ API (vẫn có bản dự phòng v1.9.18 khi API lỗi), bỏ timer tự tải sau 2500 ms.
- Đường dẫn cũ `dowload/` và `dowload-setup/` đổi thành trang chuyển hướng tới `/download/` và `/download-setup/`.
- Sửa nút “Tải CN Tax Tools” trong `404.html` từ bản GitHub v1.9.0 sang `/download/`.
- Trạng thái: đã kiểm tra cục bộ (5 test, giả lập API bản mới và API lỗi), commit và push master trong cùng phiên. Chưa kiểm tra tải thật trên trình duyệt sau deploy.

## 06/12/2026 — giao diện mới: đang làm trên máy, trang thật giữ bản gốc

- Trang thật cntaxtools.com **vẫn là bản gốc**. Commit `662d046` trả index.html về đúng bản trước thay đổi (so khớp: 0 dòng khác) và đổi luật: **chỉ commit trên máy, không push** cho tới khi người dùng yêu cầu.
- Đã loại hướng cảnh 3D "ngăn hồ sơ" (`assets/js/hero3d.js`, `assets/js/three.min.js`): chất lượng chưa đạt. Tệp còn trong máy nhưng `index.html` không nạp.
- Hướng đang làm: nền vũ trụ canvas 2D `assets/js/hero-cosmos.js` — ba lớp sao lệch nhau, tia chữ thập như ảnh thiên văn, dải Ngân Hà chéo, tinh vân nhạt, sao băng, và hiệu ứng con trỏ (sao gần con trỏ bị hút nhẹ vào + quầng sáng). Đã bỏ "đuôi" từng sao vì trông như con nòng nọc.
- Trang xem trước **chỉ trên máy**, không được commit: `tests/dev-hero-cosmos.html` (kịch bản hoá đơn cũ: `tests/dev-hero-a.html`). `tests/hero-options.html` (bốn kịch bản) đã lên mạng, noindex.
- Lớp giao diện `assets/css/home26.css` (scoped `body.nx26`) đã viết nhưng index.html **không nạp**, để dành tới khi người dùng duyệt.
- Server local: cổng **8770** (8765 bị dự án khác chiếm).
- Bước tiếp: người dùng duyệt nền vũ trụ bằng ảnh thật → ráp vào khối mở đầu → `NODE_OPTIONS=--jitless node --test tests/*.test.cjs` (gần nhất 28/28) → commit trên máy, không push.
- Chưa làm được trong phiên: tự đọc màn hình (công cụ báo "several focal apps"), nên mỗi lần soát phải xin người dùng một ảnh chụp.
