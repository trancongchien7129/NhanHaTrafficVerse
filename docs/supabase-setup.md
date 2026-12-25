# Cài đặt Supabase mới

Hướng dẫn này tạo backend trên **project Supabase mới**. Không nhập dữ liệu, tài khoản
hay lịch sử từ project cũ. Không có trang quản trị trong ứng dụng và không tạo
`user_roles` hoặc `has_role`; việc duyệt báo cáo được thực hiện thủ công trong Supabase.

## 1. Tạo project

1. Đăng nhập [Supabase](https://supabase.com/dashboard) và tạo một project mới.
2. Chọn organization, đặt tên project, mật khẩu database và khu vực phù hợp.
3. Chờ trạng thái project sẵn sàng. Không khôi phục bản sao lưu hay nhập dữ liệu cũ.
4. Trong phần API/project settings, lấy URL project và khóa public/anon. Cập nhật
   hai giá trị tương ứng trong `src/scripts/config.js`; website tĩnh không đọc `.env`.
   Không dùng service-role key ở trình duyệt và không đưa khóa thật vào tài liệu.

## 2. Chạy schema trong SQL Editor

1. Mở project mới, vào **SQL Editor** → **New query**.
2. Mở file [`supabase/schema.sql`](../supabase/schema.sql), sao chép toàn bộ nội dung
   và dán vào SQL Editor.
3. Chọn **Run**. Schema có thể chạy lại: bảng và index chỉ tạo nếu chưa có; policy,
   trigger và cấu hình bucket được thiết lập lại. Script không xóa dữ liệu dòng hiện có.
4. Nếu SQL Editor báo lỗi, dừng lại và xử lý lỗi trước khi tiếp tục; không chạy từng
   phần rời rạc. Sau khi xử lý, có thể chạy lại toàn bộ `schema.sql`.

## 3. Kiểm tra bucket ảnh

Schema đã tạo bucket riêng tư tên **`hazard-photos`**. Vào **Storage** và xác nhận:

- Bucket có tên `hazard-photos` và đang ở chế độ private.
- Giới hạn kích thước là 5 MB; loại ảnh cho phép là JPEG, PNG và WebP.

Nếu bucket chưa xuất hiện (chẳng hạn thao tác tạo bucket trong SQL bị từ chối), vào
**Storage** → **New bucket**, đặt đúng tên `hazard-photos`, tắt **Public bucket**, đặt
giới hạn 5 MB và chỉ cho phép `image/jpeg`, `image/png`, `image/webp`. Sau đó chạy lại
toàn bộ `schema.sql` hoặc báo người quản lý project xử lý lỗi quyền SQL. Không tạo bucket
công khai: ảnh chưa duyệt phải được giữ kín.

Ảnh được tải lên theo đường dẫn `<UUID-người-dùng>/<tên-tệp>`. Không đổi cấu trúc này:
chính sách Storage dùng thư mục UUID để xác định chủ ảnh.

## 4. Bật đăng nhập bằng email

1. Vào **Authentication** → **Sign In / Providers** (hoặc **Providers**).
2. Mở provider **Email**, bật provider này và lưu.
3. Giữ xác nhận email được bật nếu muốn người đăng ký xác nhận địa chỉ email trước khi
   đăng nhập. Sau khi đăng ký, người dùng cần mở email xác nhận.

Mỗi tài khoản mới được Supabase Auth tạo sẽ tự có một dòng trong `profiles`. Trigger
lấy tên từ metadata nếu có, nếu không thì dùng phần trước dấu `@` trong email. Không có
tài khoản mẫu hay người dùng được seed trước.

## 5. Cấu hình Site URL và Redirect URLs

1. Vào **Authentication** → **URL Configuration**.
2. Đặt **Site URL** là URL production chính, ví dụ:
   `https://ten-du-an.vercel.app`
3. Trong **Redirect URLs**, thêm từng URL phù hợp với môi trường của bạn:
   - Live Server: `http://127.0.0.1:5500` và `http://127.0.0.1:5500/**`
   - Vercel: `https://ten-du-an.vercel.app` và `https://ten-du-an.vercel.app/**`
   - Nếu có domain riêng trên Vercel, thêm `https://ten-mien-cua-ban.vn` và
     `https://ten-mien-cua-ban.vn/**`
4. Thay `ten-du-an`/`ten-mien-cua-ban.vn` bằng domain thật. Chỉ thêm domain bạn sở hữu,
   rồi bấm **Save changes**.
5. Đảm bảo URL trang đặt lại mật khẩu nằm trong danh sách Redirect URLs:
   - Live Server: `http://127.0.0.1:5500/pages/reset-password.html`
   - Vercel production: `https://ten-du-an.vercel.app/reset-password`
   - Preview/domain riêng: `https://<domain>/reset-password` trên domain đang kiểm thử.

`Site URL` là địa chỉ mặc định khi Auth cần chuyển hướng; `Redirect URLs` là danh sách
đích được phép sau đăng nhập/xác nhận email. Cần có URL của đúng môi trường đang thử,
nếu không Supabase có thể từ chối chuyển hướng. Không dùng `localhost` thay cho
`127.0.0.1` nếu trang đang được mở bằng địa chỉ `127.0.0.1`.

Khi kiểm thử quên mật khẩu, dùng đúng URL `reset-password` ở môi trường đang mở. Email
reset mặc định của Supabase sẽ chuyển người dùng về URL này; không đưa service-role key
vào trình duyệt.

## 6. Duyệt báo cáo trong Table Editor

1. Vào **Table Editor** → `hazard_reports`.
2. Tìm dòng có `status = pending`, đọc nội dung và kiểm tra ảnh nếu có.
3. Đổi `status` thành `approved` để công khai báo cáo, hoặc `rejected` để không công khai.
4. Cập nhật `reviewed_at` thành thời điểm duyệt (UTC), rồi lưu thay đổi.

Chỉ tài khoản có quyền quản lý project mới được dùng Dashboard để đổi trạng thái.
Người dùng của website không có quyền cập nhật `status`; họ chỉ gửi báo cáo ở trạng thái
`pending` và xem các báo cáo của chính mình. Không có trang admin trong ứng dụng.

## 7. Ý nghĩa các chính sách RLS

RLS (Row Level Security, bảo vệ quyền truy cập theo từng dòng) được bật cho cả bốn bảng.
`auth.uid()` là mã tài khoản của phiên đăng nhập hiện tại. Quyền ở đây là lớp bảo vệ
trên database, không phụ thuộc việc giao diện có ẩn dữ liệu hay không.

### `profiles`

- **Đọc hồ sơ của mình:** tài khoản chỉ đọc dòng có `id` bằng mã tài khoản đang đăng nhập.
- **Tạo hồ sơ của mình:** chỉ được tạo dòng có `id` của chính mình. Trigger đăng ký tạo
  hồ sơ tự động, nên ứng dụng thường không cần tự tạo dòng này.
- **Sửa hồ sơ của mình:** cả dòng cũ và giá trị sau khi sửa đều phải thuộc tài khoản đó.
- Không có quyền đọc hồ sơ người khác hoặc xóa hồ sơ qua ứng dụng.

### `lesson_progress`

- **Đọc / tạo / sửa / xóa tiến độ của mình:** mọi thao tác phải có `user_id` bằng mã
  tài khoản đang đăng nhập.
- Quyền sửa cần thiết để thao tác `upsert` khi đánh dấu hoàn thành lần nữa vẫn hoạt động.
- Khóa chính `(user_id, lesson_slug)` không cho một người có hai dòng cho cùng bài học.

### `quiz_attempts`

- **Đọc kết quả của mình:** chỉ xem được các lần làm bài mang `user_id` của mình.
- **Gửi kết quả của mình:** chỉ được thêm kết quả có `user_id` của mình; điểm phải từ 0
  đến tổng số câu và tổng số câu phải lớn hơn 0.
- Không cho ứng dụng sửa hoặc xóa kết quả đã lưu.

### `hazard_reports`

- **Đọc công khai báo cáo đã duyệt:** khách chưa đăng nhập và người đã đăng nhập chỉ
  thấy các dòng có `status = approved`.
- **Người gửi xem báo cáo của mình:** người đăng nhập còn xem được báo cáo của chính họ,
  kể cả khi báo cáo đang chờ duyệt hoặc bị từ chối. Hai chính sách đọc được cộng lại.
- **Gửi báo cáo:** chỉ người đăng nhập được gửi, `user_id` phải là của họ và trạng thái
  ban đầu bắt buộc là `pending`.
- **Xóa báo cáo của mình:** người gửi chỉ được xóa dòng mang mã tài khoản của họ.
- Không có policy cập nhật cho người dùng. Vì vậy người gửi không thể tự duyệt báo cáo
  hoặc đổi dữ liệu đã gửi; người quản lý project duyệt trong Table Editor.

### Storage bucket `hazard-photos`

- **Tải ảnh lên:** người đăng nhập chỉ tải vào thư mục đầu tiên trùng UUID của mình.
- **Đọc ảnh của mình:** người gửi xem được ảnh của chính họ khi báo cáo chưa công khai.
- **Đọc ảnh công khai:** ai cũng chỉ đọc được ảnh gắn với báo cáo có `status = approved`.
  Bucket vẫn private; việc duyệt báo cáo mới làm ảnh tương ứng có thể đọc công khai.
- **Xóa ảnh của mình:** người gửi chỉ xóa được ảnh trong thư mục UUID của họ.
- Không cấp quyền ghi đè ảnh cũ. Mỗi ảnh nên được tải lên bằng tên tệp mới.

## 8. Kiểm tra nhanh

1. Đăng ký tài khoản email mới, xác nhận email nếu được yêu cầu, rồi đăng nhập.
2. Trong Table Editor, xác nhận `profiles` có dòng được tạo tự động.
3. Đánh dấu một bài học hoàn thành và làm một bài kiểm tra; kiểm tra dữ liệu xuất hiện
   trong `lesson_progress` và `quiz_attempts`.
4. Gửi một báo cáo có ảnh; xác nhận ảnh nằm trong thư mục UUID của người gửi và báo cáo
   có trạng thái `pending`.
5. Khi còn `pending`, báo cáo/ảnh không hiện với khách chưa đăng nhập. Đổi trạng thái
   thành `approved` trong Table Editor để cho phép đọc công khai.

Không đưa `service_role` key vào mã chạy trên trình duyệt. Chỉ dùng khóa public/publishable
ở phía client và để RLS bảo vệ dữ liệu.
