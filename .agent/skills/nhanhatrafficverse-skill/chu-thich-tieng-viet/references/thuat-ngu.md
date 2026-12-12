# Bảng thuật ngữ React / TypeScript cho người mới

Khi một file lần đầu dùng thuật ngữ dưới đây, hãy giải nghĩa ngắn trong chú thích tiếng Việt.

| Thuật ngữ | Giải nghĩa dễ hiểu |
|---|---|
| Component | Một "mảnh giao diện" tái sử dụng, viết như một hàm trả về HTML (JSX). Tên luôn viết hoa chữ đầu. |
| JSX | Cú pháp trộn HTML vào trong code TypeScript. |
| Props | Dữ liệu cha truyền xuống component con, giống tham số của hàm. |
| Hook | Hàm đặc biệt của React để "móc" vào trạng thái/vòng đời. Tên luôn bắt đầu bằng `use`. |
| `useState` | Tạo một biến trạng thái. Khi đổi giá trị, giao diện tự vẽ lại. |
| `useEffect` | Chạy một việc phụ sau khi giao diện vẽ xong (gọi dữ liệu, đăng ký sự kiện). |
| `useMemo` | Ghi nhớ kết quả tính toán nặng, chỉ tính lại khi dữ liệu đầu vào đổi. |
| `useRef` | Hộp lưu giá trị hoặc phần tử HTML mà không làm giao diện vẽ lại. |
| `useQuery` | (TanStack Query) Lấy dữ liệu từ server và lưu vào bộ nhớ đệm (cache). |
| `useMutation` | (TanStack Query) Gửi thay đổi lên server (thêm, sửa, xóa). |
| Route | Một trang ứng dụng, ứng với một địa chỉ URL. Trong dự án, mỗi file ở `src/routes/` là một route. |
| Loader | Hàm chạy trước khi trang hiện để chuẩn bị dữ liệu. |
| `type` | Khai báo "hình dạng" của dữ liệu (có những trường nào, kiểu gì). |
| `?` sau tên trường | Trường này có thể không có (tùy chọn). |
| `?.` | Truy cập an toàn: nếu bên trái rỗng thì dừng, không báo lỗi. |
| `??` | Nếu bên trái rỗng (null/undefined) thì dùng giá trị bên phải. |
| `!` sau biến | Cam kết với TypeScript rằng giá trị chắc chắn không rỗng. Hạn chế dùng. |
| `async` / `await` | Chờ một việc mất thời gian (gọi mạng) xong rồi mới đi tiếp. |
| Promise | Lời hứa trả kết quả sau; `await` chờ lời hứa đó. |
| `Set` / `Map` | Tập hợp không trùng lặp / bảng tra cứu theo khóa. |
| Generic `<T>` | Kiểu "linh hoạt", điền kiểu cụ thể khi dùng. |
| Cache (bộ nhớ đệm) | Nơi lưu tạm dữ liệu đã tải để khỏi tải lại. |
| Supabase | Dịch vụ lo đăng nhập, cơ sở dữ liệu và lưu ảnh cho dự án. |
| RLS | Luật ở cơ sở dữ liệu quyết định ai được đọc/ghi dòng nào. |
