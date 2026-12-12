# Kiểm kê hiện trạng dự án

Website chính là ứng dụng HTML/CSS/JavaScript tĩnh ở thư mục gốc. Mã React cũ,
cấu hình build và các tệp `.env` đã được gỡ. Tài liệu này mô tả cây hiện tại; việc
có cấu hình trong repo không tự chứng minh project dịch vụ production đã được đổi.

## 1. Trang

| Đường dẫn | Tệp HTML | Ghi chú |
|---|---|---|
| `/` | `index.html` | Trang chủ |
| `/pages/about.html` | `pages/about.html` | Giới thiệu |
| `/pages/learning.html` | `pages/learning.html` | Danh sách bài học |
| `/pages/lesson.html?slug=<slug>` | `pages/lesson.html` | Bài học; Vercel cũng giữ alias `/learning/<slug>` |
| `/pages/license.html` | `pages/license.html` | Ôn GPLX |
| `/pages/login.html` | `pages/login.html` | Email và Google OAuth |
| `/pages/map.html` | `pages/map.html` | Bản đồ và báo cáo nguy hiểm |
| `/pages/quiz.html` | `pages/quiz.html` | Bài kiểm tra |

Vercel rewrite vẫn cung cấp alias không có đuôi `.html` như `/map` và `/about`.
Khi dùng Live Server, mở các file dưới `pages/` để tránh phụ thuộc rewrite.

Không có trang admin. `tests/test.html` và `health.html` dùng để kiểm tra local; chúng
được loại khỏi deployment Vercel bằng `.vercelignore`.

## 2. Mã và dữ liệu website

| Vị trí | Vai trò |
|---|---|
| `src/scripts/pages/` | Khởi tạo hành vi theo trang |
| `src/scripts/components/` | Header/footer, phản hồi và hình minh họa |
| `src/scripts/services/` | Supabase, tiến độ học, quiz, báo cáo, URL và dữ liệu GPLX |
| `src/scripts/config.js` | Hằng số `SUPABASE_URL` và `SUPABASE_ANON_KEY` dùng ở trình duyệt |
| `src/data/` | Bài học, quiz, nội dung GPLX, biển báo và dữ liệu bản đồ |
| `src/styles/` | CSS nền, layout, trang và bản đồ |
| `src/assets/gplx/` | 197 ảnh biển báo và 40 ảnh câu hỏi GPLX |
| `src/assets/models/` | Manifest metadata mô hình |
| `src/scripts/sim/traffic.ts` | Logic mô phỏng được giữ làm tài liệu tham khảo; chưa được trang hiện tại nạp |

Ứng dụng không dùng npm/Bun để chạy. Supabase JS được nạp từ CDN trong
`src/scripts/services/supabase.js`; Leaflet được nạp ở trang bản đồ.

## 3. Tích hợp Supabase

- `src/scripts/services/supabase.js` tạo client từ cấu hình trong `src/scripts/config.js`.
- `src/scripts/components/site-shell.js` đọc session, hiển thị trạng thái đăng nhập và
  thông tin hồ sơ.
- `src/scripts/pages/login.js` xử lý đăng ký/đăng nhập email và Google OAuth.
- `src/scripts/services/study.js` đọc/ghi `lesson_progress` và `quiz_attempts`.
- `src/scripts/services/hazards.js` đọc/gửi `hazard_reports` và ảnh trong
  `hazard-photos`.
- `src/scripts/pages/health.js` thực hiện kiểm tra chỉ đọc; trang này dành cho local.

Project Supabase mới, URL, provider Auth, RLS và Storage cần được xác nhận trong
Dashboard. Không có khóa bí mật được ghi trong tài liệu này.

## 4. Hosting và kiểm thử

- `vercel.json`: Framework Other, không build/install, output thư mục gốc và rewrite
  cho trang tĩnh.
- `.vercelignore`: loại tài liệu/schema/trang kiểm tra khỏi deployment.
- `tests/test.html`: bộ kiểm tra JavaScript chạy trực tiếp trong trình duyệt.
- `docs/kiem-tra-production.md`: checklist cho Preview Vercel.

Live Server phục vụ trực tiếp các file `.html`; kiểm tra alias `/learning/:slug`
trên Preview Vercel.

## 5. Tài nguyên mô phỏng và giới hạn

Chưa có route hoặc scene 3D hoạt động. Logic mô phỏng ở `src/scripts/sim/traffic.ts` và
13 manifest trong `src/assets/models/` được giữ để tham khảo. Cần xác minh nguồn các
binary mô hình và cách tải thư viện phù hợp trước khi triển khai mô phỏng.
