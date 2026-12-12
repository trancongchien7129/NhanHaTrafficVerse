# Đánh giá công nghệ và lộ trình độc lập Lovable

Tài liệu này phân biệt **trạng thái mã nguồn hiện tại** với **kiến trúc đích**. Tại thời điểm rà soát, dự án vẫn còn nhiều tích hợp Lovable; chưa thể xem ứng dụng là độc lập cho đến khi các mục trong checklist được hoàn tất và kiểm tra.

## Mục tiêu kiến trúc

- Giao diện: HTML, CSS và JavaScript ES modules; không phụ thuộc React/TanStack.
- Công cụ phát triển/build: Vite tiêu chuẩn, không dùng cấu hình build do Lovable cung cấp.
- Backend: Supabase do chủ dự án tự tạo và quản lý, không dùng project/endpoint do Lovable cấp.
- Bản đồ: giữ Leaflet và OpenStreetMap nếu các tính năng hiện tại tiếp tục cần.
- Lưu trữ/đăng nhập: Supabase Auth, PostgreSQL, Storage và RLS trên project độc lập.
- Triển khai: hosting, domain, DNS, secrets, CI/CD và đồng bộ GitHub do chủ dự án tự quản lý.
- AI: hiện chưa thấy luồng chatbot hoạt động. Chỉ bổ sung lại nếu có yêu cầu; khi đó dùng backend/gateway độc lập và giữ khóa ở phía server.

## Frontend hiện tại và đích

| Công nghệ | Hiện tại | Đích |
|---|---|---|
| React 19, TypeScript | Đang sử dụng. | Thay bằng HTML/CSS/JavaScript thuần sau khi chuyển đủ trang. |
| TanStack Router/Start | Định tuyến theo file và xử lý SSR/server middleware. | Thay bằng trang HTML tĩnh và điều hướng URL tương thích; xác minh deep link trên hosting. |
| Vite | Đang sử dụng thông qua cấu hình Lovable. | Giữ Vite tiêu chuẩn làm dev server/build tool, không dùng plugin cấu hình Lovable. |
| Tailwind CSS 4 | Đang sử dụng cùng CSS tùy chỉnh. | Thay bằng CSS có token, component class và media query thông thường. |
| Lucide React, shadcn/Radix | Đang dùng thư viện giao diện React. | Thay bằng HTML/CSS và SVG/icon tĩnh; chỉ giữ thư viện độc lập khi thật sự cần. |
| TanStack Query | Đang quản lý truy vấn/cache. | Thay bằng hàm JavaScript dùng `fetch`/Supabase client và trạng thái tải/lỗi/rỗng rõ ràng. |
| Leaflet | Đang dùng cho bản đồ. | Giữ nếu cần; không phải framework giao diện. |
| Three.js, React Three Fiber, Drei | Có trong dependency và tài nguyên 3D. | Xác minh tính năng đang dùng; nếu giữ, dùng Three.js trực tiếp thay vì lớp React. |

## Tích hợp Lovable còn tồn tại trong repository

| Vị trí/loại | Tình trạng và việc cần làm |
|---|---|
| `@lovable.dev/vite-tanstack-config`, `vite.config.ts`, `bunfig.toml` | Cấu hình build và danh sách package ngoại lệ hiện có mục Lovable; thay bằng cấu hình Vite độc lập, rồi dọn package/lockfile khi không còn được dùng. |
| `src/start.ts`, `src/server.ts`, `src/integrations/supabase/auth-attacher.ts` | Có server/middleware TanStack và phần tích hợp auth gắn với cấu hình hiện tại; kiểm kê trước khi bỏ server, giữ backend/auth tương đương trên nền tảng độc lập. |
| `@lovable.dev/cloud-auth-js`, `src/integrations/lovable/`, `/login` | Có SDK và luồng đăng nhập Lovable OAuth; loại bỏ provider này, chuyển Google OAuth trực tiếp qua Supabase Auth nếu tiếp tục hỗ trợ Google. |
| `@lovable.dev/ai-gateway`, `src/generated/ai-gateway/` | Có package và khai báo model; chưa thấy luồng gọi chatbot thực tế. Xác minh trước, sau đó xóa nếu không dùng hoặc thay bằng backend AI độc lập. |
| `src/lib/lovable-error-reporting.ts`, `src/routes/__root.tsx` | Có điểm gửi telemetry lỗi tới Lovable; thay bằng xử lý lỗi độc lập hoặc bỏ gửi telemetry ngoài ứng dụng. |
| `src/integrations/supabase/previewAuthStorage.ts` | Có cơ chế lưu/chuyển session phục vụ môi trường preview Lovable; thay bằng lưu session chuẩn của Supabase trong môi trường mới. |
| `.env` và Supabase client | Cấu hình hiện tại trỏ tới endpoint Supabase thuộc môi trường Lovable Cloud; thông báo thiếu cấu hình cũng hướng tới Lovable Cloud. Không đưa giá trị cấu hình/secret vào tài liệu; tạo project độc lập, chuyển dữ liệu, rồi cập nhật URL, publishable key và thông báo hướng dẫn. |
| `README.md`, `about.md`, `AGENTS.md`, hướng dẫn repository | Còn nội dung hướng tới Lovable editor, hosting hoặc quy trình làm việc Lovable. Cập nhật các hướng dẫn vận hành sau khi hosting mới hoạt động; phân biệt với ghi nhận lịch sử không còn ràng buộc runtime. |
| `.lovable/` và metadata dự án | Có tài liệu/metadata Lovable. Xác nhận với chủ dự án trước khi lưu trữ hoặc loại bỏ; các tệp này không tự chứng minh có phụ thuộc runtime. |
| GitHub/hosting bên ngoài repository | Có thể còn liên kết project, webhook, auto-deploy hoặc đồng bộ từ Lovable. Cần ngắt trong dashboard sau khi pipeline mới được xác nhận. |

Việc đổi code không tự ngắt GitHub integration, xóa project cloud hay chuyển quyền sở hữu dữ liệu. Những thao tác đó cần thực hiện trong tài khoản dịch vụ tương ứng sau khi đã sao lưu và kiểm tra phương án thay thế.

## Hệ thống học tập hiện tại

- Bài học được khai báo trong mã TypeScript; nội dung có cú pháp Markdown và được hiển thị bằng React Markdown.
- `localStorage` lưu bản nháp câu trả lời ở một số luồng học tập.
- Tiến độ bài học và kết quả kiểm tra được lưu trên Supabase cho người dùng đã đăng nhập.
- Khi chuyển sang JavaScript thuần, giữ nguyên nội dung, slug, điểm đạt, giải thích đáp án, trạng thái tiến độ và lưu bản nháp.

## Bản đồ và vị trí

| Công nghệ/tính năng | Trạng thái hiện tại |
|---|---|
| Leaflet | Đang sử dụng để hiển thị và tương tác với bản đồ. |
| OpenStreetMap | Đang sử dụng làm lớp bản đồ nền. |
| Browser Geolocation API | Có chức năng lấy vị trí hiện tại theo yêu cầu và hiển thị trên bản đồ. |
| Báo cáo điểm nguy hiểm | Có bản đồ điểm nguy hiểm do cộng đồng báo cáo; ảnh lưu qua Supabase Storage. Đây không phải cảnh báo Geofence. |
| Geofence Alert System | Chưa thấy chức năng phát hiện vào vùng bán kính và cảnh báo. |
| Web Speech API | Chưa thấy sử dụng để đọc cảnh báo. |
| OSRM | Chưa thấy sử dụng tính lộ trình hoặc hướng dẫn rẽ. |

## AI

- Có dependency AI Gateway của Lovable và khai báo kiểu model Gemini.
- Chưa thấy luồng chatbot, lời gọi model, System Prompt, RAG, embedding hoặc vector database đang hoạt động.
- Mặc định không mang AI Gateway sang kiến trúc mới. Nếu chủ dự án yêu cầu AI, cần chọn backend/provider độc lập, lưu secret phía server và định nghĩa giới hạn dữ liệu được gửi.

## Backend và dữ liệu

| Thành phần | Hiện tại | Đích |
|---|---|---|
| Supabase Auth | Đang dùng cho đăng ký, đăng nhập và xác thực; tích hợp thêm Lovable OAuth. | Dùng project Supabase do chủ dự án quản lý; giữ email/password và Google nếu OAuth được cấu hình lại. |
| PostgreSQL/Supabase | Lưu hồ sơ, tiến độ, kết quả quiz và báo cáo nguy hiểm. | Chuyển schema, dữ liệu, RLS, RPC và cấu hình Auth sang project độc lập, rồi kiểm tra trước khi ngắt project cũ. |
| Supabase Storage | Lưu ảnh báo cáo nguy hiểm. | Chuyển bucket, file, quyền truy cập và URL ảnh; xác minh ảnh cũ còn tải được. |
| Supabase Edge Functions | Chưa thấy mã nguồn Edge Functions trong repository. | Chỉ thêm nếu chức năng mới cần backend an toàn; quản lý độc lập với Lovable. |
| TanStack Start server | Có server entry và middleware xác thực Supabase. | Gỡ khi ứng dụng tĩnh và các dịch vụ độc lập thay thế đầy đủ chức năng server đang dùng. |

Chuyển Auth cần đánh giá riêng: user, OAuth provider, callback URL và khả năng chuyển thông tin xác thực. Không giả định có thể chuyển password hash sang project mới; phải kiểm tra khả năng thực tế và chuẩn bị phương án xác minh/đặt lại mật khẩu nếu cần.

## Phát triển và triển khai hiện tại

- Có script npm cho chạy ứng dụng, build, lint và test; repository cũng có `bun.lock`.
- Vitest được cấu hình và có các bài kiểm thử; chưa thấy Playwright trong dependency hoặc các bài kiểm thử.
- README và domain triển khai hiện tại còn trỏ tới Lovable; chưa thấy cấu hình triển khai độc lập hoàn chỉnh trong repository.
- Sau khi chuyển, chọn một nền tảng hosting độc lập dựa trên hỗ trợ HTML tĩnh, deep link, HTTPS, domain riêng, biến môi trường và rollback. Không chốt nhà cung cấp trước khi xác minh nhu cầu.

## Checklist tách khỏi Lovable

- [ ] Sao lưu database, Storage, cấu hình Auth và xác nhận phạm vi chuyển người dùng.
- [ ] Tạo Supabase project độc lập; chuyển/khôi phục schema, dữ liệu, RLS, RPC, Storage và Auth; kiểm thử trên môi trường staging.
- [ ] Tạo lại Google OAuth credentials/callback cho project mới; bỏ Lovable OAuth.
- [ ] Thay cấu hình Supabase Cloud và secrets bằng giá trị của project do chủ dự án sở hữu; không commit `.env` hoặc secret.
- [ ] Chuyển khỏi `@lovable.dev/vite-tanstack-config` sang Vite tiêu chuẩn khi ứng dụng đã sẵn sàng cho build tĩnh.
- [ ] Thay hoặc xóa telemetry Lovable, preview-auth broker, SDK OAuth và AI Gateway sau khi xác minh không còn luồng sử dụng.
- [ ] Chọn hosting/domain/CI độc lập; triển khai staging và kiểm tra deep link, OAuth, dữ liệu, ảnh, admin.
- [ ] Cập nhật README, about và hướng dẫn vận hành; loại bỏ liên kết editor/hosting cũ không còn dùng.
- [ ] Rà soát hướng dẫn agent, metadata và cấu hình repository để không còn yêu cầu thao tác qua Lovable; giữ riêng nội dung lịch sử nếu cần.
- [ ] Ngắt GitHub integration, webhook, secrets và auto-deploy Lovable trong dashboard sau khi pipeline mới hoạt động.
- [ ] Chỉ đóng project/hosting cũ sau khi đã xác nhận dữ liệu, đăng nhập, ảnh và rollback trên hệ thống mới.

## Tiêu chí xác nhận độc lập

- Không còn package/import/config/runtime call tới Lovable trong build ứng dụng.
- Supabase URL, dữ liệu, Auth, Storage, RLS và RPC thuộc project do chủ dự án quản lý; endpoint cũ không còn được sử dụng.
- Không còn Lovable OAuth, error reporting, preview storage hay AI Gateway trong luồng sản phẩm.
- Hosting, domain, secrets, CI/CD và repository không còn phụ thuộc vào project Lovable.
- Tất cả URL, trang, nội dung, đăng nhập, tiến độ, quiz, bản đồ, báo cáo và quyền admin đã được kiểm tra trên môi trường mới.
