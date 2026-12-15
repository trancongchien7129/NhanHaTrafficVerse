# Nhân Hà Trafficverse

Website tĩnh giúp học sinh và người dân tìm hiểu an toàn giao thông trong bối cảnh
xã Nhân Hà. Ứng dụng dùng HTML, CSS và JavaScript thuần; không cần Node.js, npm,
Bun, bundler hay bước build để chạy.

## Chạy khi phát triển

1. Mở thư mục dự án trong VS Code.
2. Cài tiện ích **Live Server** nếu máy chưa có.
3. Mở `index.html`, bấm chuột phải và chọn **Open with Live Server** (hoặc bấm
   **Go Live**). Live Server thường mở website tại `http://127.0.0.1:5500`.
4. Mở `tests/test.html` để chạy các kiểm tra JavaScript trong trình duyệt. `health.html`
   có các kiểm tra chỉ đọc kết nối Supabase khi cần.

Live Server phục vụ tệp trực tiếp. Dùng các file trong `pages/`, ví dụ
`pages/map.html`, `pages/about.html` và `pages/lesson.html?slug=<slug>`. Các URL ngắn
như `/map`, `/about`, `/learning/<slug>` được Vercel rewrite hỗ trợ trên Preview.

## Trang chính

- `/` — trang chủ
- `/pages/about.html` (`/about`) — giới thiệu dự án
- `/pages/map.html` (`/map`) — bản đồ và báo cáo điểm nguy hiểm
- `/pages/learning.html` (`/learning`) và `/pages/lesson.html?slug=...` (`/learning/<slug>`) — bài học
- `/pages/license.html` (`/license`) — ôn GPLX và tra cứu biển báo
- `/pages/quiz.html` (`/quiz`) — bài kiểm tra
- `/pages/ask.html` (`/ask`) — hỏi đáp giao thông qua xKiro
- `/pages/login.html` (`/login`) — đăng nhập và đăng ký

Website không có trang quản trị. Báo cáo nguy hiểm được duyệt thủ công trong
Supabase Dashboard. Hỏi đáp dùng Vercel Function tại `/api/ask` để gọi xKiro.
Đặt `XKIRO_API_KEY` trong Environment Variables của Vercel; có thể đặt thêm
`XKIRO_MODEL` để chọn model (mặc định `deepseek/deepseek-v4.1-flash-free`).
Không đưa API key vào
mã chạy trên trình duyệt.

## Triển khai production

Vercel phục vụ tệp tĩnh từ thư mục gốc. Chọn Framework Preset **Other**, để trống
Build Command và Install Command, dùng `.` làm Output Directory. Các rewrite cho
trang và bài học nằm trong `vercel.json`. Vercel tự nhận diện function trong `api/`;
Live Server không chạy được endpoint này, dùng Preview hoặc `vercel dev` để kiểm tra.

## SEO

Các trang công khai khai báo canonical và metadata chia sẻ; `sitemap.xml` liệt kê
trang chính và bài học, còn `robots.txt` ở thư mục gốc trỏ đến sitemap. Trang chủ
và bài học có structured data JSON-LD. Khi đổi domain production, cập nhật URL
`https://nhanhatrafficverse.vercel.app` trong các thẻ canonical/`og:url`,
`src/scripts/pages/lesson.js`, `robots.txt` và `sitemap.xml`.
Các trang đăng nhập, hỏi đáp và trắc nghiệm được đặt `noindex` vì là trang chức năng.

Xem [hướng dẫn triển khai Vercel](docs/vercel-deployment.md) và
[checklist kiểm tra Preview](docs/kiem-tra-production.md).

## Supabase

Ứng dụng dùng project Supabase mới do chủ dự án quản lý; không nhập tài khoản hay dữ
liệu từ project cũ. Tạo project, chạy `supabase/schema.sql`, rồi cập nhật URL và
khóa public/anon của project trong `src/scripts/config.js`. Không đưa service-role key
hoặc secret vào trình duyệt, HTML, JavaScript hay tài liệu.

- [Cài đặt Supabase mới](docs/supabase-setup.md)
- [Cấu hình Google OAuth](docs/google-oauth.md)
- [Kiểm tra RLS giữa hai tài khoản](docs/kiem-tra-rls.md)

## Cấu trúc thường dùng

```text
.
├── index.html                 # Trang chủ
├── pages/
│   ├── about.html
│   ├── ask.html
│   ├── learning.html
│   ├── lesson.html
│   ├── license.html
│   ├── login.html
│   ├── map.html
│   └── quiz.html
├── api/
│   └── ask.js                 # Vercel Function gọi xKiro bằng secret phía server
├── src/
│   ├── assets/                # Hình GPLX, biểu tượng và asset mô hình
│   ├── data/                  # Dữ liệu bài học, quiz, GPLX và bản đồ
│   ├── scripts/
│   │   ├── components/        # Thành phần dùng chung
│   │   ├── pages/             # JavaScript theo trang
│   │   ├── services/          # Logic và dịch vụ dùng chung
│   │   └── sim/               # Mô phỏng giao thông
│   └── styles/                # CSS theo lớp
├── tests/                     # Trang kiểm thử chạy trực tiếp trong trình duyệt
├── docs/                      # Tài liệu vận hành
├── supabase/schema.sql        # Schema Supabase
└── public/                    # Tệp tĩnh công khai
```

Xem [about.md](about.md) để biết thêm về kiến trúc và trạng thái tính năng.
