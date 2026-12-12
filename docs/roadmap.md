# Lộ trình — Nhân Hà Trafficverse

## Đã chuyển sang website tĩnh

- [x] Đưa trang chính và các trang nội dung sang HTML/CSS/JavaScript ở thư mục gốc.
- [x] Cấu hình Vercel phục vụ tĩnh, không build/install, có rewrite cho URL trang và
  bài học.
- [x] Chuyển ảnh GPLX sang `src/assets/gplx/` và cập nhật đường dẫn dữ liệu.
- [x] Giữ logic mô phỏng và manifest mô hình ngoài mã giao diện đang chạy.
- [x] Gỡ ứng dụng React cũ, cấu hình Tailwind/shadcn, package manifest và lock file.
- [x] Gỡ metadata Lovable, cấu hình Supabase cũ và tệp môi trường local.
- [x] Không có trang admin; quy trình duyệt báo cáo nằm trong Supabase Dashboard.
- [x] Viết hướng dẫn chạy bằng Live Server và triển khai tĩnh bằng Vercel.

## Cần xác nhận với project Supabase mới

- [ ] Xác nhận project mới thuộc quyền quản lý của chủ dự án.
- [ ] Đặt URL và khóa public/anon đúng project trong `src/scripts/config.js`; không đưa
  service-role key vào trình duyệt.
- [ ] Áp dụng `supabase/schema.sql`, kiểm tra RLS và bucket `hazard-photos`.
- [ ] Cấu hình Email/Google Auth, callback và Redirect URLs cho Live Server/Vercel.
- [ ] Chạy checklist production và thử phân tách dữ liệu giữa hai tài khoản.

## Cải tiến tiếp theo

- [ ] Kiểm tra đầy đủ đường dẫn sâu, query string và trải nghiệm mobile trên Preview.
- [ ] Mở rộng dữ liệu bản đồ ra khu vực lân cận khi có nguồn xác minh rõ ràng.
- [ ] Xác minh binary mô hình 3D; lập kế hoạch scene, tải tài nguyên và hỗ trợ thiết bị
  trước khi nối logic mô phỏng vào website.
- [ ] Bổ sung kiểm thử hồi quy cho bản đồ, Auth và lưu dữ liệu khi có nhu cầu.
