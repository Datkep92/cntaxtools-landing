# Nhật ký chụp ảnh demo CNTaxTools 1.9.16

- Nguồn: ứng dụng thật chạy bằng `src/server.js --test-server` + `HOADON_TEST_DATA` (thư mục tạm, dữ liệu hoàn toàn mô phỏng).
- Không dùng dữ liệu khách, MST thật, mật khẩu thật, cổng thật; không sửa source, không commit/push/publish; không đụng `huong-dan/images/`.
- Chụp bằng Chrome headless qua CDP, kích thước 1440×900. Dữ liệu mẫu gồm 5 công ty/MST, hóa đơn 01–05/11/2026, thuế suất 8%/10%, sao kê FT-MAU-* khớp hóa đơn, tờ khai 01/GTGT kỳ 11/2026.

| MST | Tên công ty (mẫu) | Số HĐ bán | Số HĐ mua | Doanh thu bán |
|---|---|---:|---:|---:|
| 0101234567 | Công ty TNHH Minh Khang (mẫu) | 4 | 1 | 8.050.000 |
| 0101234568 | Công ty TNHH Nam Phát (mẫu) | 3 | 1 | 6.400.000 |
| 0101234569 | Công ty TNHH Hoàng Nam (mẫu) | 5 | 1 | 8.550.000 |
| 0101234570 | Hộ kinh doanh Thuỳ Dương (mẫu) | 2 | 0 | 2.100.000 |
| 0101234571 | Công ty TNHH Đại Phúc (mẫu) | 4 | 1 | 10.000.000 |
- Kiểm: tệp tồn tại, >20 KB, chữ ký PNG/IHDR đúng, kích thước, OCR tiếng Việt (Tesseract) đối chiếu từ khóa dữ liệu mẫu.

| Tệp | Tab | Byte | PNG | Kích thước | OCR | Từ khóa tìm thấy | Từ khóa thiếu |
|---|---|---:|---|---|---|---|---|
| tong-quan.png | Tổng quan | 230093 | hợp lệ | 1440×900 | 934 ký tự | MINH KHANG, 8.050.000, 1.100.000 | — |
| tra-cuu-va-tai.png | Tra cứu & tải | 148822 | hợp lệ | 1440×900 | 1005 ký tự | Bảng kê đã xuất, 05-11-2026, 01-11-2026 | — |
| du-lieu.png | Dữ liệu | 203150 | hợp lệ | 1440×900 | 1731 ký tự | — | 0000126, 0000125, 0000123 |
| sao-ke-ngan-hang.png | Sao kê ngân hàng | 194001 | hợp lệ | 1440×900 | 1397 ký tự | 6.800.000, 55.000 | TK mẫu Vietcombank |
| tra-cuu-mst.png | Tra cứu MST | 170706 | hợp lệ | 1440×900 | 1271 ký tự | 0101234571, MINH KHANG, Đang hoạt động | — |
| to-khai-thue.png | Tờ khai thuế | 188637 | hợp lệ | 1440×900 | 1354 ký tự | HS-MAU-4567, GTGT, 11/2026 | — |
| cong-cu-ho-tro.png | Công cụ hỗ trợ | 153690 | hợp lệ | 1440×900 | 1149 ký tự | 0101234571, Tải PDF gốc | 0000523 |
| ung-dung-tich-hop.png | Ứng dụng tích hợp | 130721 | hợp lệ | 1440×900 | 1029 ký tự | CHROME, Thêm vào Chrome, Tờ khai Hàng loạt | — |
| tong-hop-gtgt.png | Tổng hợp GTGT | 185697 | hợp lệ | 1440×900 | 1915 ký tự | TỔNG HỢP, GTGT, 2026 | — |

Ghi chú: OCR có thể đọc sai chữ có dấu hoặc chữ nhỏ (ví dụ số hóa đơn trong bảng dữ liệu); các từ khóa OCR thiếu ở bảng trên vẫn hiện rõ trong DOM tại thời điểm chụp, đối chiếu qua log `run5.log` (thư mục tạm `cntax-demo-capture`). Không ảnh nào là ảnh trống: mọi tab đều có dữ liệu mẫu hiển thị. Bên trái mọi ảnh đều liệt kê đủ 5 MST mẫu; tab Tra cứu MST hiển thị đủ 5 dòng kết quả.
