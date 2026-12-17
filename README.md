# Nem khám phá 7

Ứng dụng ôn luyện hằng ngày cho học sinh lớp 7, gồm **Toán** và **Khoa học tự nhiên**. Nhân vật Nem dùng ảnh chibi do gia đình cung cấp (`nem chibi.png`).

## Nội dung

- 10 chủ đề Toán và 10 chủ đề Khoa học tự nhiên, bám khung sách Kết nối tri thức với cuộc sống trong thư mục tham khảo.
- **240 câu hỏi tự biên soạn**: 12 câu mỗi chủ đề, gồm trắc nghiệm, đúng/sai, chọn nhiều đáp án và nhập kết quả. Mỗi câu có gợi ý, mức độ và giải thích.
- Mỗi chủ đề có ba slide minh họa tương tác, phần lý thuyết chi tiết, khái niệm trọng tâm, ví dụ giải từng bước, mẹo làm bài và lỗi dễ nhầm.
- **15 bộ đề ôn tập** theo ngày, chủ đề, học kì, tổng ôn và liên môn. Câu hỏi được trộn lại khi bắt đầu lượt mới; app lưu số lượt và điểm cao nhất của mỗi bộ đề trên thiết bị.
- Âm thanh nhiều nốt cho đáp án đúng, cần xem lại và hoàn thành lượt; có thể tắt trong thanh đầu trang.
- Có thể cài như PWA. Sau khi mở bằng địa chỉ HTTPS một lần, các bài học và hình ảnh chính có thể dùng ngoại tuyến.

## Mở ứng dụng

Trong PowerShell, mở thư mục này rồi chạy:

```powershell
python -m http.server 8000
```

Truy cập `http://localhost:8000`. Mở thẳng `index.html` vẫn dùng được phần học nhưng trình duyệt không bật bộ nhớ ngoại tuyến. Để cài trên iPad/điện thoại, đăng thư mục lên một địa chỉ HTTPS, mở bằng trình duyệt và chọn **Thêm vào Màn hình chính**.

## Phạm vi và nguồn tham khảo

Mạch chủ đề được đối chiếu với SGK Toán 7, SGK và sách bài tập Khoa học tự nhiên 7 trong `tham khảo`. Hai tệp Word về liên kết tham khảo được dùng để định hướng nguồn bài tập và slide. Nguồn trực tuyến gồm mục lục [Toán 7 Kết nối tri thức](https://loigiaihay.com/sgk-toan-7-ket-noi-tri-thuc-c807.html), [Khoa học tự nhiên 7 Kết nối tri thức](https://loigiaihay.com/giai-khoa-hoc-tu-nhien-7-ket-noi-tri-thuc-a110338.html), học liệu Toán 7 trên [ToanMath](https://thcs.toanmath.com/2024/10/tai-lieu-hoc-tap-mon-toan-7-bo-sach-ket-noi-tri-thuc-voi-cuoc-song.html) và nội dung đo tốc độ trên [VietJack](https://vietjack.com/khoa-hoc-tu-nhien-7-kn/khtn-lop-7-trang-51.jsp).

Câu hỏi, phần nhắc nhanh và hình minh họa được biên soạn riêng, không chép nguyên văn bài tập trong sách. Đây là học liệu ôn tập; giáo viên nên rà soát đáp án, thuật ngữ và mức độ theo tiến độ dạy học trước khi dùng làm đánh giá chính thức.
