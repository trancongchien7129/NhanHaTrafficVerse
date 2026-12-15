# Cấu hình Google OAuth cho Supabase

Hướng dẫn này tạo OAuth Client ID kiểu web cho **project Supabase mới** và ứng dụng
được host trên Vercel. Google gửi phản hồi OAuth về Supabase; Supabase sau đó chuyển
người dùng về website.

## 1. Chọn project Google Cloud

1. Mở [Google Cloud Console](https://console.cloud.google.com/).
2. Chọn một project hiện có hoặc tạo project mới để quản lý thông tin đăng nhập OAuth.
   Project Google Cloud này độc lập với project Supabase.
3. Mở [Google Auth Platform](https://console.cloud.google.com/auth/overview). Nếu được
   yêu cầu, hoàn tất phần cấu hình ban đầu:
   - **Branding**: nhập tên ứng dụng và email hỗ trợ.
   - **Audience**: chọn **External** nếu người dùng bên ngoài Google Workspace của bạn
     cần đăng nhập. Nếu ứng dụng đang ở chế độ **Testing**, thêm các tài khoản Google
     sẽ dùng để kiểm thử vào danh sách test users.
   - Chỉ yêu cầu thông tin người dùng cơ bản; không bật thêm API hoặc quyền truy cập
     Google nếu ứng dụng không cần chúng.

## 2. Lấy callback URL từ Supabase

1. Mở Dashboard của **project Supabase mới**.
2. Vào **Authentication** → **Providers** (hoặc **Sign In / Providers**) → **Google**.
3. Sao chép callback URL được hiển thị trong phần cấu hình Google. Đây là giá trị cần
   nhập vào Google Cloud ở bước kế tiếp. Với Supabase-hosted project, URL thường có
   dạng `https://<project-ref>.supabase.co/auth/v1/callback`; hãy dùng đúng URL
   Dashboard cung cấp, không tự đoán hoặc ghép URL.

Callback URL này thuộc Supabase, không phải URL website trên Vercel. Không dùng
**Site URL** của Supabase làm callback URL của Google.

## 3. Tạo OAuth Client ID kiểu Web application

1. Mở trang [Clients của Google Auth Platform](https://console.cloud.google.com/auth/clients).
2. Chọn **Create client**.
3. Ở **Application type**, chọn **Web application**.
4. Đặt tên dễ nhận biết, ví dụ `Nhân Hà Trafficverse - Supabase`.
5. Trong **Authorized JavaScript origins**, thêm origin của website:
   - Production Vercel, ví dụ `https://<ten-du-an>.vercel.app`.
   - Nếu có domain riêng, thêm origin của domain đó, ví dụ `https://<ten-mien-cua-ban.vn>`.
   - Chỉ thêm origin local khi cần kiểm thử; dùng đúng giao thức, host và port mà bạn
     mở website, ví dụ `http://127.0.0.1:5500`.

   Origin chỉ gồm giao thức, tên miền và port nếu có; không thêm đường dẫn như
   `/login` hoặc dấu `/` ở cuối.
6. Trong **Authorized redirect URIs**, dán chính xác callback URL đã sao chép từ
   Supabase ở bước 2. Không thay bằng URL Vercel.
7. Chọn **Create**. Sao chép **Client ID** và **Client Secret** vừa tạo, lưu giữ an
   toàn và không đưa Client Secret vào mã website.

## 4. Nhập thông tin vào Supabase

1. Quay lại Dashboard Supabase → **Authentication** → **Providers** (hoặc
   **Sign In / Providers**) → **Google**.
2. Bật Google provider nếu đang tắt.
3. Dán **Client ID** của Google vào trường **Client IDs** hoặc **Client ID**.
4. Dán **Client Secret** vào trường **Client Secret**.
5. Chọn **Save**.

Client Secret được lưu trong cấu hình Auth của Supabase. Không dán secret vào mã
trình duyệt, repository, hoặc biến môi trường public của Vercel.

## 5. Kiểm tra URL chuyển hướng của Supabase

Trong Supabase, vào **Authentication** → **URL Configuration**:

- Đặt **Site URL** thành URL production chính trên Vercel.
- Thêm URL website production vào **Redirect URLs**. Nếu dùng domain riêng, thêm URL
  đó; chỉ thêm URL local khi cần kiểm thử.

Các URL này là nơi Supabase được phép đưa người dùng **trở lại sau đăng nhập**. Chúng
khác với callback URL đã đăng ký trong Google Cloud. Xem thêm
[cấu hình Site URL và Redirect URLs](./supabase-setup.md#5-cấu-hình-site-url-và-redirect-urls).

## 6. Thử đăng nhập

1. Mở website trên Vercel và bắt đầu đăng nhập bằng Google.
2. Chọn tài khoản Google, chấp thuận yêu cầu đăng nhập và xác nhận website quay lại
   đúng địa chỉ.
3. Nếu ứng dụng đang ở chế độ **Testing** trong Google Auth Platform, chỉ các tài
   khoản đã được thêm làm test users mới đăng nhập được.

Nếu Google báo `redirect_uri_mismatch`, so sánh URI trong thông báo với callback URL
đang lưu ở **Authorized redirect URIs**; chúng phải khớp hoàn toàn. Nếu Google đăng
nhập thành công nhưng không quay lại website, kiểm tra **Site URL** và **Redirect
URLs** trong Supabase.

Nếu ứng dụng báo Google provider chưa được bật hoặc Supabase trả về
`Unsupported provider: provider is not enabled`, hãy kiểm tra đúng project Supabase
mà website đang dùng, bật **Google** tại **Authentication** → **Sign In / Providers**,
nhập Client ID và Client Secret rồi lưu cấu hình.

Tài liệu tham khảo: [Supabase — Sign in with Google](https://supabase.com/docs/guides/auth/social-login/auth-google),
[Google Auth Platform — Clients](https://console.cloud.google.com/auth/clients).
