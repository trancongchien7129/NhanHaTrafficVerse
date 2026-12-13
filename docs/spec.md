# Đặc tả hiện hành — Nhân Hà Trafficverse

## 1. Mục tiêu

- Phục vụ website bằng HTML/CSS/JavaScript thuần từ thư mục gốc.
- Dùng Live Server trong VS Code cho phát triển; dùng Vercel cho production.
- Dùng một project Supabase mới do chủ dự án quản lý; không chuyển tài khoản hoặc
  dữ liệu người dùng cũ.
- Không dùng React, JSX, Vite, bundler, Tailwind hoặc trang quản trị trong website.

## 2. Các trang và hành vi cần giữ

| Đường dẫn | Chức năng |
|---|---|
| `/` | Trang chủ và lối vào các phần học tập |
| `/about/` | Giới thiệu dự án |
| `/ask` | Giao diện hỏi đáp giao thông |
| `/map/` | Bản đồ địa phương, tìm kiếm/lọc, POI và báo cáo nguy hiểm |
| `/learning/` | Danh sách bài học |
| `/learning/<slug>` | Bài học theo slug, tiến độ và bài kiểm tra liên quan |
| `/license/` | Ôn GPLX và thư viện biển báo |
| `/quiz/` | Làm bài, chấm điểm, giải thích và lưu kết quả |
| `/login/` | Đăng nhập/đăng ký email và Google qua Supabase |

Điều hướng phải giữ query string cần thiết. Website không có trang admin; báo cáo
nguy hiểm được duyệt thủ công trong Supabase Dashboard.

## 3. Kiến trúc hiện tại

```text
index.html
pages/                  # about.html, learning.html, lesson.html, ...
                        # license.html, login.html, map.html, quiz.html
src/
  assets/               # Hình, biểu tượng và manifest mô hình
  data/                 # Dữ liệu JavaScript/JSON tĩnh
  scripts/
    components/         # Giao diện dùng chung
    pages/              # JavaScript theo trang
    services/           # Supabase, dữ liệu học tập, báo cáo, URL
  styles/               # CSS
tests/                  # Kiểm thử chạy trong trình duyệt
supabase/schema.sql     # Schema áp dụng thủ công cho Supabase mới
vercel.json             # Rewrite và cấu hình hosting tĩnh
api/ask.js              # Vercel Function hỏi đáp, gọi xKiro bằng secret phía server
```

`src/scripts/sim/traffic.ts` và các manifest trong `src/assets/models/` được giữ
làm tài nguyên tham khảo cho mô phỏng tương lai; website hiện không nạp chúng và
chưa có trang 3D hoạt động. Ảnh GPLX được đặt trong `src/assets/gplx/`.

## 4. Phát triển và kiểm thử

1. Mở `index.html` bằng tiện ích Live Server trong VS Code. Không cần cài package hay
   chạy lệnh build.
2. Mở `tests/test.html` để chạy kiểm tra JavaScript trong trình duyệt.
3. Dùng `health.html` khi cần kiểm tra chỉ đọc Supabase trên máy local.
4. Dùng file `.html` trong `pages/` khi chạy Live Server; dùng `vercel dev` hoặc
   Preview để kiểm tra function `/api/ask` và các alias đường dẫn.

## 5. Vercel

- Framework Preset: **Other**.
- Build Command và Install Command: để trống.
- Output Directory: `.`.
- Các rewrite trang và `/learning/:slug` được khai báo trong `vercel.json`.
- Vercel tự nhận diện `api/ask.js`; function xác thực dữ liệu rồi gọi xKiro bằng
  `XKIRO_API_KEY` phía server. Live Server chỉ phục vụ giao diện, không chạy function.
- Hợp đồng API: `POST /api/ask` nhận `{ "messages": [{ "role": "user|assistant", "content": "..." }] }`;
  thành công trả `{ "answer": "..." }`. Request sai trả `400`, method không hỗ trợ
  trả `405`, thiếu key hoặc xKiro giới hạn yêu cầu trả `503`.
- Cấu hình `XKIRO_API_KEY` trong Environment Variables của Vercel; `XKIRO_MODEL`
  là tùy chọn và mặc định là `deepseek/deepseek-v4.1-flash-free`. Không đặt secret trong mã phía trình duyệt.
- `src/` phải được đưa vào deployment để phục vụ CSS, JavaScript, dữ liệu và ảnh;
  tài liệu, schema và trang kiểm tra nội bộ không cần xuất hiện công khai.

## 6. Supabase và bảo mật

- Dùng project Supabase mới, không nhập dữ liệu người dùng cũ.
- Áp dụng `supabase/schema.sql` trong SQL Editor của project mới.
- Cấu hình URL và khóa public/anon trong `src/scripts/config.js`; các giá trị này chạy
  ở trình duyệt nên chỉ dùng khóa public.
- Không đưa service-role key, Google Client Secret hoặc secret khác vào HTML,
  JavaScript, Git hay tài liệu.
- Endpoint hỏi đáp chỉ nhận tối đa 12 tin nhắn, mỗi tin tối đa 2.000 ký tự và
  tổng tối đa 24.000 ký tự; nội dung được chuyển tiếp tới xKiro để tạo câu trả lời.
  Xác nhận điều khoản phù hợp với người dùng dưới 18 tuổi và thêm giới hạn tốc độ
  trước khi mở endpoint công khai rộng rãi.
- Bật RLS cho dữ liệu cá nhân và kiểm tra tách dữ liệu giữa hai tài khoản.
- Ảnh báo cáo ở bucket riêng tư; chỉ báo cáo được duyệt mới được đọc công khai.
- Duyệt báo cáo bằng Supabase Dashboard, không tạo route admin trên website.

## 7. Điều kiện nghiệm thu

- Trang chính, bản đồ, học tập, bài học, quiz, GPLX, hỏi đáp, đăng nhập và giới thiệu mở đúng.
- Tải trực tiếp và làm mới URL sâu hoạt động trên Vercel; query string được giữ.
- 237 ảnh GPLX trong `src/assets/gplx/` tải được từ dữ liệu tĩnh.
- Đăng nhập, tiến độ, quiz và báo cáo dùng đúng project Supabase mới cùng RLS.
- Vercel phục vụ HTML/CSS/JavaScript tĩnh cùng function hỏi đáp, không yêu cầu bước build.
- Không có secret trong mã phía trình duyệt; không có trang quản trị.
- Widget hỏi đáp mở/đóng được trên các trang; endpoint trả `503` khi chưa cấu hình
  provider và không gọi dịch vụ AI.
