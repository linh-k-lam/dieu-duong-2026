# Hướng dẫn bật đồng bộ kết quả trực tuyến

## 1. Website
- Trang đào tạo: https://linh-k-lam.github.io/dieu-duong-2026/dao-tao/
- Mỗi chủ đề có đường dẫn bài học dạng `?page=lesson&id=...` và kiểm tra dạng `?page=quiz&id=...`.
- QR tạo từ đường dẫn kiểm tra của từng chủ đề; học viên quét, nhập họ tên và khoa/phòng rồi làm 10 câu.

## 2. Tạo Google Sheet nhận kết quả
1. Tạo một Google Sheet mới trong tài khoản do Phòng Điều dưỡng quản lý.
2. Chọn Tiện ích mở rộng > Apps Script.
3. Xóa mã mẫu, sao chép toàn bộ mã trong `apps-script.gs` vào trình soạn thảo, bấm Lưu.
4. Mở Cài đặt dự án (biểu tượng bánh răng) > Thuộc tính tập lệnh, thêm thuộc tính `ADMIN_KEY` với một chuỗi bí mật dài, khó đoán (không gửi khóa này cho học viên).
5. Triển khai > Tùy chọn triển khai mới > chọn loại Ứng dụng web. Thực thi với tư cách: Tôi. Người có quyền truy cập: Bất kỳ ai (để học viên không cần đăng nhập). Đây là lựa chọn cần được đơn vị phê duyệt về bảo mật.
6. Bấm Triển khai, cấp quyền theo hướng dẫn Google và sao chép URL kết thúc bằng `/exec`.
7. Điền URL này vào hằng số `DEFAULT_ENDPOINT` trong `dao-tao/index.html` (bắt buộc – nếu chỉ dán ở trang Quản lý, URL chỉ lưu trên máy của bạn và điện thoại học viên sẽ không gửi được kết quả).
8. Mở trang Quản lý kết quả, nhập ADMIN_KEY, bấm Lưu cấu hình rồi Tải kết quả toàn viện.

Khi sửa mã Apps Script sau này: Triển khai > Quản lý các bản triển khai > Chỉnh sửa > Phiên bản mới, để giữ nguyên URL.

## 3. Dùng trong buổi học
1. Mở `QR học viên` của chuyên đề, bấm **Mở dashboard lớp (phiên mới)** và chiếu lên màn hình. Dashboard có sẵn mã QR.
2. Học viên quét QR, làm bài, nộp. Dashboard hiện số bài nộp, điểm trung bình, tỷ lệ đạt (≥ 8/10), phân bố điểm, tỷ lệ đúng từng câu, khoa/phòng.
3. "Phiên mới" chỉ tính bài nộp từ thời điểm bấm, để mỗi lớp xem kết quả riêng. "Xem tất cả lượt" hiện toàn bộ.
4. Sau buổi học: trang Quản lý kết quả > Tải kết quả toàn viện > chọn chuyên đề > **Tải Excel (.xlsx)** (gồm sheet chi tiết và sheet tổng hợp). Hoặc mở Google Sheet > Tệp > Tải xuống > Microsoft Excel.

## 4. Dữ liệu và bảo mật
- Khi học viên nộp bài, website gửi họ tên, khoa/phòng, mã nhân viên (nếu nhập), chuyên đề, điểm, đáp án đã chọn và thời gian đến Google Sheet.
- Dashboard công khai chỉ hiển thị số liệu tổng hợp và tên gọi (chữ cuối của họ tên) cùng khoa/phòng; không hiển thị họ tên đầy đủ hay mã nhân viên.
- Danh sách đầy đủ chỉ đọc được khi có ADMIN_KEY. Không chia sẻ ADMIN_KEY.
- Không nhập tên, mã hồ sơ hoặc dữ liệu sức khỏe người bệnh.

## 5. Kiểm tra trước khi dùng thật
- Thử bằng một học viên giả lập, kiểm tra dòng dữ liệu mới trong Sheet và trên dashboard.
- Kiểm tra QR trên điện thoại, kết nối mạng di động và Wi-Fi.
- Giảng viên rà soát nội dung, đáp án và quy trình chuyên môn trước khi dùng chính thức.
