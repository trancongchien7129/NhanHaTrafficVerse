# Triển khai tĩnh trên Vercel

## Cài đặt dự án

`vercel.json` đặt Framework Preset về **Other**, tắt Build Command và Install Command, đồng thời chọn thư mục gốc (`.`) làm Output Directory. Vercel sẽ phục vụ các tệp HTML tĩnh ở thư mục gốc mà không cần build.

## Phát triển local bằng Live Server

1. Mở thư mục gốc trong VS Code.
2. Cài tiện ích **Live Server** nếu chưa có.
3. Mở `index.html`, chọn **Open with Live Server** hoặc bấm **Go Live**.
4. Mở `tests/index.html` để chạy kiểm tra JavaScript trong trình duyệt; dùng `health.html`
   khi cần kiểm tra chỉ đọc Supabase.

Không cần cài Node.js/npm/Bun hoặc chạy lệnh build. Trên Live Server, mở các file
`.html` ở thư mục gốc. Các route ngắn như `/map` và `/learning/:slug` được Vercel
rewrite hỗ trợ trên Preview.

## Triển khai production

Kết nối repository với Vercel, chọn **Other**, để trống Build Command và Install
Command, đặt Output Directory là `.` rồi triển khai Preview. Sau khi xác minh các
trang, rewrite, ảnh và cấu hình Supabase trên Preview, mới đưa bản đó lên Production.

## Giải thích `vercel.json` theo từng dòng

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "buildCommand": null,
  "installCommand": null,
  "outputDirectory": ".",
  "rewrites": [
    { "source": "/learning/:slug", "destination": "/lesson.html" },
    { "source": "/map", "destination": "/map.html" },
    { "source": "/about", "destination": "/about.html" },
    { "source": "/quiz", "destination": "/quiz.html" },
    { "source": "/login", "destination": "/login.html" },
    { "source": "/license", "destination": "/license.html" },
    { "source": "/learning", "destination": "/learning.html" }
  ]
}
```

1. `$schema` bật gợi ý và kiểm tra cấu hình theo schema chính thức của Vercel.
2. `framework: null` chọn Framework Preset **Other**.
3. `buildCommand: null` tắt lệnh build.
4. `installCommand: null` bỏ qua cài dependency trong quá trình deploy.
5. `outputDirectory: "."` chọn thư mục gốc làm nơi chứa website tĩnh.
6. `/learning/:slug` phục vụ `lesson.html` mà không đổi URL trên thanh địa chỉ.
7. Các rewrite còn lại phục vụ file HTML tương ứng ở thư mục gốc cho `/map`, `/about`, `/quiz`, `/login`, `/license` và `/learning`.

Các rewrite hiện có được giữ nguyên; chúng là rewrite nội bộ, không phải redirect. Query string như `?q=`, `?id=` và `?redirect=` tiếp tục được giữ lại vì URL đích không thay thế query string.
