# Hướng dẫn cập nhật Báo cáo điều dưỡng

Tài liệu này dành cho người được phân công cập nhật dashboard. Có thể làm theo cách dùng AI (khuyến nghị) hoặc sửa trực tiếp trên GitHub.

## 1. Chuẩn bị tài liệu
1. Tập hợp báo cáo tổng kết/kế hoạch mới nhất (Word/PDF).
2. Tập hợp các bảng Excel tổng hợp KPI, giám sát quy trình, nhân lực, đào tạo, nghiên cứu khoa học và sáng kiến.
3. Đặt tên tệp dễ hiểu, có kỳ báo cáo, ví dụ: `Bao_cao_dieu_duong_2027.docx`, `Giam_sat_quy_trinh_2027.xlsx`.
4. Ghi rõ kỳ dữ liệu của từng bảng: 6 tháng, 10 tháng hay cả năm.
5. Chỉ dùng số liệu tổng hợp đã được phép công khai. Không tải hồ sơ người bệnh, danh sách nhân viên định danh hoặc bảng theo dõi chi tiết lên repo công khai.

## 2. Cập nhật bằng AI (khuyến nghị)
1. Mở ChatGPT hoặc công cụ AI có thể đọc tệp Word/Excel.
2. Mở dự án/repository hiện tại: https://github.com/linh-k-lam/dieu-duong-2026
3. Tải lên các tài liệu nguồn mới. Không tải tệp có thông tin định danh hoặc dữ liệu nội bộ chưa được phép công bố.
4. Dán nội dung trong tệp [Mẫu yêu cầu cập nhật](./MAU_YEU_CAU_CAP_NHAT.md).
5. Yêu cầu AI lập bảng đối chiếu số liệu và chỉ ra chênh lệch trước khi sửa website.
6. Người phụ trách kiểm tra, xác nhận các số liệu còn khác nhau hoặc chưa rõ.
7. Sau khi xác nhận, yêu cầu cập nhật `index.html`, giữ giao diện hiện tại và bổ sung kỳ báo cáo mới.
8. Kiểm tra bản xem trước hoặc bản thay đổi (diff) trước khi cho phép ghi vào GitHub.

**Lưu ý:** AI chỉ hỗ trợ trích xuất và trình bày; người phụ trách báo cáo vẫn chịu trách nhiệm xác nhận số liệu chính thức.

## 3. Cập nhật trực tiếp trên GitHub
Dành cho người có quyền ghi vào repository.

1. Đăng nhập GitHub và mở repository.
2. Mở tệp `index.html`.
3. Chọn biểu tượng bút chì **Edit this file**.
4. Tìm đúng phần nội dung cần thay đổi. Chỉnh số liệu, kỳ báo cáo, mô tả và nguồn.
5. Không xóa các phần điều hướng, CSS, JavaScript, chức năng chia sẻ hoặc in/PDF nếu không hiểu tác động.
6. Chọn **Commit changes**; ghi mô tả như `Cap nhat so lieu quy I 2027`.
7. Commit lên nhánh `main`.
8. Mở tab **Actions**, chọn workflow **Deploy report to GitHub Pages**, chờ trạng thái hoàn tất.
9. Khi workflow thành công, mở website và kiểm tra trên máy tính/điện thoại.

Repository: https://github.com/linh-k-lam/dieu-duong-2026  
Website: https://linh-k-lam.github.io/dieu-duong-2026/

Nếu GitHub Pages chưa được cấu hình, vào **Settings → Pages → Build and deployment → Source** và chọn **GitHub Actions**.

## 4. Checklist trước khi công bố
- [ ] Đúng năm và kỳ báo cáo.
- [ ] Mỗi số liệu có nguồn cụ thể.
- [ ] Không biến số liệu 10 tháng thành số liệu 12 tháng.
- [ ] Các chênh lệch giữa báo cáo và Excel đã được xác nhận hoặc ghi chú.
- [ ] Tỷ lệ %, đơn vị và cách làm tròn chính xác.
- [ ] Không có thông tin nhận diện người bệnh/nhân viên.
- [ ] Các thẻ số liệu, biểu đồ, nội dung, liên kết và nút in/PDF hoạt động.
- [ ] Website mở được sau khi GitHub Actions báo thành công.

## 5. Khi có lỗi
- **Website chưa đổi:** kiểm tra tab Actions; có thể workflow đang chạy hoặc bị lỗi.
- **Workflow báo lỗi Pages:** kiểm tra Settings → Pages → Source có phải GitHub Actions không.
- **Trang trắng/lỗi hiển thị:** kiểm tra phần HTML vừa sửa; khôi phục commit trước nếu cần.
- **Không chắc số liệu:** không công bố chỉ số đó cho đến khi đơn vị lập báo cáo xác nhận.

## 6. Nguyên tắc quản lý phiên bản
Mỗi lần cập nhật nên tạo một commit riêng, ghi rõ kỳ báo cáo. Không ghi đè hoặc xóa tài liệu nguồn đã được lưu ở nơi quản lý nội bộ. Repository công khai chỉ chứa dashboard và tài liệu hướng dẫn không nhạy cảm.
