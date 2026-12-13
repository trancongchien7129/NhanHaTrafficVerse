# Hồ sơ dự án Nhân Hà 3D Trafficverse

## Tổng quan

Nhân Hà Trafficverse là website giáo dục an toàn giao thông lấy xã Nhân Hà làm bối
cảnh. Website hiện chạy bằng HTML, CSS và JavaScript thuần; Vercel phục vụ các tệp
tĩnh, còn Supabase cung cấp đăng nhập và lưu dữ liệu người dùng.

Trang giới thiệu dành cho khách truy cập nằm tại `pages/about.html` (alias `/about` trên
Vercel). Tệp này là ghi chú bàn
giao kỹ thuật, không phải trang quản trị.

## Chức năng hiện tại

- Bản đồ Leaflet với dữ liệu địa phương, tìm kiếm, lọc và báo cáo điểm nguy hiểm.
- Bài học an toàn giao thông, tiến độ học và liên kết tới bài kiểm tra liên quan.
- Bài quiz và nội dung ôn GPLX, gồm hình minh họa và tra cứu biển báo.
- Đăng nhập email và Google qua Supabase.
- Lưu tiến độ, kết quả và báo cáo nguy hiểm trong Supabase theo chính sách RLS.
- Giao diện hỏi đáp giao thông tại `/ask` và widget nổi toàn website; endpoint
  `/api/ask` hiện trả `503`, chưa chuyển câu hỏi tới AI hoặc lưu nội dung.
- Báo cáo nguy hiểm do người quản lý duyệt trong Supabase Dashboard; website không
  có trang admin.

## Công nghệ và cấu trúc

- Giao diện: HTML, CSS và JavaScript ES modules.
- Hosting: Vercel, thư mục gốc là đầu ra tĩnh; rewrite được khai báo trong
  `vercel.json`.
- Bản đồ: Leaflet được tải khi mở trang bản đồ.
- Backend: Supabase Auth, Postgres và Storage; client dùng URL cùng khóa public/anon
  trong `src/scripts/config.js`.
- Hỏi đáp: Vercel Function ở `api/ask.js` kiểm tra request; provider chưa được nối.
  Chỉ cấu hình khóa ở backend sau khi chọn nhà cung cấp và xác nhận điều khoản phù
  hợp với người dùng dưới 18 tuổi.
- Nội dung: dữ liệu ở `src/data/`, ảnh và biểu tượng ở `src/assets/`, mã trang ở
  `src/scripts/`, kiểu hiển thị ở `src/styles/`.

Không có quy trình npm/Bun, Vite, React, Tailwind hay bước đóng gói cho website đang
chạy. Mở `index.html` bằng Live Server để phát triển; dùng các file `.html` trong
`pages/` để điều hướng local và kiểm tra alias đường dẫn sâu trên Preview Vercel.

## Mô phỏng 3D

Mã logic mô phỏng giao thông được giữ tại `src/scripts/sim/traffic.ts`; các manifest
mô hình nằm trong `src/assets/models/`. Đây là tài nguyên tham khảo chưa được nối vào
trang chạy hiện tại. Chưa có trang mô phỏng 3D hoạt động; cần kiểm tra nguồn mô hình
và cách tải thư viện phù hợp với kiến trúc tĩnh trước khi triển khai tính năng này.

## Bắt đầu và vận hành

1. Mở thư mục gốc trong VS Code và chạy Live Server trên `index.html`.
2. Dùng `tests/test.html` để chạy kiểm tra JavaScript trong trình duyệt.
3. Tạo project Supabase mới, áp dụng `supabase/schema.sql`, rồi cập nhật cấu hình
   public trong `src/scripts/config.js`.
4. Kết nối repository với Vercel và kiểm tra Preview trước khi dùng production.

Không chép service-role key, Google Client Secret hay khóa bí mật vào mã chạy trên
trình duyệt. Không chuyển dữ liệu người dùng từ project Supabase cũ.
