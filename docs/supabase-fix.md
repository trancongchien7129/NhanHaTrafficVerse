# Khắc phục lỗi schema Supabase

Hướng dẫn này xử lý lỗi như `PGRST205` khi ứng dụng không tìm thấy bảng. Chỉ làm
trên project Supabase mới mà chủ dự án định dùng; không dùng project cũ và không
đăng URL đầy đủ, khóa hay thông tin đăng nhập vào báo cáo công khai.

## 1. Xác nhận cấu hình client

1. Mở Supabase Dashboard của project mới.
2. Đối chiếu URL trong Dashboard với `SUPABASE_URL` trong `src/scripts/config.js`.
3. Xác nhận `SUPABASE_ANON_KEY` là khóa public/anon của chính project đó. Không dùng
   service-role key.

Không cần tạo `.env`: website tĩnh đọc cấu hình trình duyệt từ `src/scripts/config.js`.
Không gửi nội dung khóa qua chat hoặc ảnh chụp.

## 2. Áp dụng schema

1. Mở SQL Editor của đúng project mới.
2. Mở `supabase/schema.sql`, sao chép toàn bộ nội dung và chạy.
3. Nếu có lỗi SQL, dừng lại và xử lý trước khi chạy tiếp; không cấp quyền rộng để
   vượt qua lỗi RLS.
4. Nếu PostgREST chưa nhận bảng sau khi schema chạy, yêu cầu nạp lại schema cache
   bằng cách chạy lệnh `NOTIFY pgrst, 'reload schema';` trong SQL Editor.

Schema được dùng bởi các module HTML trong `src/scripts/`. Những bảng chính là
`profiles`, `lesson_progress`, `quiz_attempts`, `hazard_reports` cùng Storage bucket
`hazard-photos`. Duyệt báo cáo bằng Table Editor; website không có trang admin.

## 3. Kiểm tra chỉ đọc

1. Chạy Live Server từ thư mục gốc.
2. Mở `health.html`.
3. Xem kết quả bảng/bucket và thông báo từng lỗi. Trang này chỉ thực hiện truy vấn
   đọc, không tạo hay sửa dữ liệu.

## Một số lỗi thường gặp

- **`PGRST205`**: kiểm tra đúng project, schema đã chạy đầy đủ và cache đã nạp lại.
- **`PGRST204` / `42703`**: tên bảng/cột trong schema không khớp với ứng dụng.
- **`42501`**: quyền bị từ chối. Với dữ liệu cá nhân, đây có thể là hành vi RLS đúng;
  kiểm tra policy thay vì tắt RLS.
- **Bucket không tìm thấy**: xác nhận `hazard-photos` đã được tạo ở chế độ private
  với giới hạn/loại ảnh theo `supabase/schema.sql`.
