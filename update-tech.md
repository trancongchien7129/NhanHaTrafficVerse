# Cập nhật công nghệ Nhân Hà 3D Trafficverse

Tài liệu này đối chiếu kiến trúc công nghệ dự kiến với mã nguồn hiện tại của website. “Chưa thấy triển khai” nghĩa là không tìm thấy phần triển khai tương ứng trong repository tại thời điểm rà soát.

## Frontend

| Công nghệ | Trạng thái hiện tại |
|---|---|
| React 19, TypeScript, Vite | Đang sử dụng để xây dựng và chạy ứng dụng. |
| React Router | Không sử dụng. Dự án dùng **TanStack Router** với định tuyến theo file và **TanStack Start**. |
| Tailwind CSS | Đang sử dụng Tailwind CSS 4, kết hợp CSS tùy chỉnh. |
| Lucide Icons | Đang sử dụng thư viện `lucide-react`. |
| TanStack Query | Đang sử dụng để truy vấn, cache và đồng bộ dữ liệu. |
| Three.js, React Three Fiber, Drei | Có trong dependency và phục vụ các thành phần 3D/mô phỏng giao thông. |

## Hệ thống học tập

- Bài học được khai báo trong mã TypeScript; nội dung bài có cú pháp Markdown và được hiển thị bằng React Markdown. Nội dung hiện không được lưu dưới dạng các tệp Markdown riêng.
- React quản lý trạng thái giao diện.
- `localStorage` lưu bản nháp câu trả lời ở một số luồng học tập.
- Tiến độ bài học và kết quả kiểm tra được lưu trên Supabase cho người dùng đã đăng nhập; không chỉ lưu trên trình duyệt.

## Bản đồ và vị trí

| Công nghệ/tính năng | Trạng thái hiện tại |
|---|---|
| Leaflet | Đang sử dụng để hiển thị và tương tác với bản đồ. |
| OpenStreetMap | Đang sử dụng làm lớp bản đồ nền. |
| Browser Geolocation API | Có chức năng lấy vị trí hiện tại theo yêu cầu và hiển thị trên bản đồ. |
| Báo cáo điểm nguy hiểm | Có bản đồ điểm nguy hiểm do cộng đồng báo cáo. Đây không phải cảnh báo Geofence. |
| Geofence Alert System | Chưa thấy chức năng phát hiện vào vùng bán kính và cảnh báo. |
| Web Speech API | Chưa thấy sử dụng để đọc cảnh báo. |
| OSRM | Chưa thấy sử dụng tính lộ trình hoặc hướng dẫn rẽ. |

## AI Chatbot

- Dự án có dependency Lovable AI Gateway và các kiểu dữ liệu liệt kê model Gemini.
- Chưa thấy triển khai luồng chatbot gọi Gemini, giao diện chat, System Prompt, RAG hoặc truy xuất kiến thức bằng từ khóa.
- Chưa thấy sử dụng Embedding hoặc Vector Database.

Vì vậy, hiện chưa thể xem Gemini và RAG là các thành phần đang hoạt động của website chỉ dựa trên dependency và kiểu dữ liệu có sẵn.

## Backend và dữ liệu

| Công nghệ | Trạng thái hiện tại |
|---|---|
| Supabase Auth | Đang sử dụng cho đăng ký, đăng nhập và xác thực. |
| PostgreSQL trên Supabase | Đang lưu dữ liệu như hồ sơ, tiến độ học tập, kết quả kiểm tra và báo cáo điểm nguy hiểm. |
| Supabase Edge Functions | Chưa thấy mã nguồn Edge Functions trong repository. |
| TanStack Start server | Có cấu hình phía máy chủ và middleware xác thực Supabase. |

## Phát triển và triển khai

- Có script npm cho chạy ứng dụng, build, lint và test; repository cũng có `bun.lock`.
- **Vitest** được cấu hình và có các bài kiểm thử.
- Chưa thấy Playwright trong dependency hoặc các bài kiểm thử.
- README giới thiệu ứng dụng đang chạy trên Lovable; chưa thấy bằng chứng cấu hình triển khai Vercel trong repository.

## Tóm tắt thay đổi so với kiến trúc dự kiến

1. Thay **React Router** bằng **TanStack Router/TanStack Start**.
2. Tiến độ học tập và kết quả kiểm tra được lưu trên **Supabase** cho người dùng đã đăng nhập; `localStorage` chủ yếu dùng lưu bản nháp.
3. Bản đồ có **Leaflet, OpenStreetMap và định vị hiện tại**, nhưng chưa thấy Geofence Alert hoặc cảnh báo giọng nói.
4. Chưa thấy triển khai **chatbot Gemini/RAG** hoặc **Supabase Edge Functions**.
5. Dự án có thêm **TanStack Query** và các thư viện **Three.js** cho mô phỏng/hiển thị 3D.
6. Có **Vitest**; chưa thấy Playwright. README hiện trỏ đến Lovable, chưa thấy cấu hình Vercel.
