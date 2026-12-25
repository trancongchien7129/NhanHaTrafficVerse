# Kế hoạch — Tính năng quên mật khẩu & đổi mật khẩu

**Trạng thái:** Đã chốt / Chờ triển khai
**Người yêu cầu:** Chủ dự án (qua form lựa chọn)
**Kỹ thuật:** Supabase Auth (`resetPasswordForEmail`, `verifyOtp`, `updateUser`), HTML/JS thuần, không build tool.

---

## 1. Quyết định đã chốt (từ form)

| Mục | Lựa chọn |
|-----|----------|
| Bố cục UI | Thêm nút "Quên mật khẩu?" trong trang đăng nhập (`pages/login.html`); khi nhấn chuyển sang chế độ nhập email xin link. Tạo trang riêng `pages/reset-password.html` để đặt mật khẩu mới. |
| Sau khi đặt lại thành công | Đăng xuất (`signOut`) và chuyển về trang đăng nhập kèm thông báo thành công. |
| Mẫu email | Dùng mẫu mặc định của Supabase (Reset Password). Chỉ ghi tài liệu cấu hình Redirect URL trong `docs/supabase-setup.md`. |
| Đổi mật khẩu khi đã đăng nhập | Có. Thêm nút "Đổi mật khẩu" trong khu vực tài khoản (`nav-account`) khi đã đăng nhập; form nhập mật khẩu mới + xác nhận, gọi `updateUser`. |
| Xuất kế hoạch | Lưu tại `docs/ke-hoach-quen-mat-khau.md`. |

---

## 2. Phân tích code hiện tại liên quan

| File | Vai trò | Liên quan đến tính năng |
|------|---------|------------------------|
| `pages/login.html` | Form đăng nhập/đăng ký, nút Google, toggle đăng nhập/đăng ký | Thêm nút "Quên mật khẩu?" + chế độ nhập email xin link |
| `src/scripts/pages/login.js` | Xử lý sign-in/sign-up/OAuth, kiểm tra session | Thêm xử lý `resetPasswordForEmail`, hỗ trợ mode `forgot-password` và `change-password` |
| `src/scripts/services/auth-error.js` | Chuẩn hóa thông báo lỗi auth | Thêm thông báo cho reset password / updateUser |
| `src/scripts/services/supabase.js` | Client Supabase (`createClient`) | Không đổi, dùng lại |
| `src/scripts/config.js` | `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Không đổi |
| `src/styles/pages.css` | Styles `.auth-card`, `.auth-form`, `.auth-field`, `.auth-button`, v.v. | Thêm style cho mode quên/đặt lại/đổi mật khẩu (tái chọn class hiện có) |
| `src/scripts/components/site-shell.js` | Header, trạng thái đăng nhập, nút Đăng xuất | Thêm nút "Đổi mật khẩu" trong `nav-account` khi đã đăng nhập |
| `supabase/schema.sql` | Bảng `profiles`, RLS, trigger `handle_new_user` | Không đổi (quên mật khẩu do Supabase Auth quản lý, không cần bảng mới) |
| `vercel.json` | Rewrite routes | Thêm rewrite `/reset-password` → `/pages/reset-password.html` (tùy chọn, khuyên dùng) |
| `tests/test.html` | Kiểm thử JS chạy trong trình duyệt | Thêm test cho `getAuthErrorMessage` các trường hợp mới |

---

## 3. Luồng chức năng

### 3.1 Quên mật khẩu (người chưa đăng nhập)
1. Trang login → nhấn "Quên mật khẩu?" → form chuyển sang chế độ "Quên mật khẩu": chỉ còn trường Email + nút "Gửi liên kết đặt lại mật khẩu".
2. Nhập email, nhấn gửi → gọi `supabase.auth.resetPasswordForEmail(email, { options: { emailRedirectTo: <trang reset-password> } })`.
3. Supabase gửi email chứa link reset (kèm `oob_code`, `type=recovery`).
4. Người dùng click email → trình duyệt mở `pages/reset-password.html?type=recovery&oob_code=...`.
5. Trang reset-password đọc `oob_code` từ query, hiển thị form "Mật khẩu mới" + "Xác nhận mật khẩu mới".
6. Nhập mật khẩu, nhấn xác nhận → gọi `supabase.auth.verifyOtp({ token: oob_code, type: 'recovery' })` rồi `supabase.auth.updateUser({ password: matKhauMoi })`.
7. Thành công → gọi `supabase.auth.signOut()`, hiển thị thông báo thành công, chuyển về trang login.

### 3.2 Đổi mật khẩu (đã đăng nhập)
1. Header `nav-account` hiển thị thêm nút "Đổi mật khẩu" khi đã đăng nhập.
2. Nhấn nút → mở form đổi mật khẩu (đề xuất: mode `change-password` trong trang login, chỉ cho phép khi đã có session; nếu chưa đăng nhập redirect về login thường).
3. Nhập "Mật khẩu mới" + "Xác nhận mật khẩu mới", nhấn lưu → gọi `supabase.auth.updateUser({ password: matKhauMoi })`.
4. Thành công → thông báo thành công, giữ phiên, quay lại trang trước đó (hoặc trang chủ).

---

## 4. Các bước triển khai (todo)

1. [ ] **Cấu hình Supabase Dashboard**
   - Bật Email provider (nếu chưa bật) tại Authentication → Providers.
   - Authentication → URL Configuration: thêm URL trang `reset-password` vào Redirect URLs (Live Server `http://127.0.0.1:5500/pages/reset-password.html` và Vercel production/preview).
   - Xác nhận mẫu email "Reset Password" dùng mặc định (không tùy biến).

2. [ ] **Cập nhật `pages/login.html`**
   - Thêm nút "Quên mật khẩu?" (type=button) dưới form hoặc gần nút đăng nhập.
   - Thêm vùng ẩn/hiện cho chế độ quên mật khẩu: trường Email + nút gửi liên kết.
   - Thêm liên kết quay lại "Đăng nhập" từ chế độ quên mật khẩu.

3. [ ] **Cập nhật `src/scripts/pages/login.js`**
   - Thêm mode `forgot-password`: hiển thị chỉ trường email + nút gửi liên kết.
   - Xử lý submit chế độ quên mật khẩu: gọi `resetPasswordForEmail`, hiển thị thông báo thành công/lỗi.
   - Thêm mode `change-password`: chỉ cho phép khi đã có session; form mật khẩu mới + xác nhận, gọi `updateUser`.
   - Sửa logic kiểm tra session ban đầu: nếu đã đăng nhập và truy cập login với mode `change-password` thì cho phép; nếu mode sign-in/sign-up thì redirect như hiện tại.
   - Tái dùng `showFeedback`, `setFieldError`, `setBusy`, `validateFields` hiện có.

4. [ ] **Tạo `pages/reset-password.html`**
   - HTML đơn giản: tiêu đề "Đặt lại mật khẩu", form nhập mật khẩu mới + xác nhận, nút xác nhận, liên kết quay lại đăng nhập.
   - Đọc `oob_code` từ query string (`URLSearchParams`).
   - Gọi `verifyOtp(type: 'recovery', token: oob_code)` rồi `updateUser({ password })`.
   - Thành công → `signOut()`, thông báo thành công, chuyển về `pages/login.html`.
   - Import `site.js` để render header/footer (tương tự các trang khác).

5. [ ] **Cập nhật `src/scripts/components/site-shell.js`**
   - Trong `nav-account`, khi đã đăng nhập thêm nút "Đổi mật khẩu" (type=button).
   - Nhấn nút → chuyển đến `pages/login.html` với mode `change-password` (kèm query `redirect` về trang hiện tại nếu cần).

6. [ ] **Cập nhật `src/styles/pages.css`**
   - Thêm style cho các mode mới trong `.auth-card` (ẩn/hiện trường, layout nút), tái chọn biến màu hiện có (`--color-danger`, `--color-success`, v.v.). Không tạo class mới quá nhiều.

7. [ ] **Cập nhật `src/scripts/services/auth-error.js`**
   - Thêm thông báo cho lỗi reset password (ví dụ: email không tồn tại, oob_code hết hạn/invalid, mật khẩu quá yếu, v.v.) bằng tiếng Việt.

8. [ ] **Cập nhật `vercel.json`** (khuyên dùng)
   - Thêm rewrite `{ "source": "/reset-password", "destination": "/pages/reset-password.html" }`.

9. [ ] **Cập nhật tài liệu**
   - `docs/supabase-setup.md`: bổ sung mục cấu hình Redirect URL cho trang reset-password.
   - `docs/kiem-tra-production.md`: bổ sung checklist kiểm tra quên mật khẩu và đổi mật khẩu.

10. [ ] **Kiểm thử**
    - Mở `tests/test.html`, chạy kiểm tra JS (thêm case cho `getAuthErrorMessage` mới nếu có).
    - Mở `pages/login.html` bằng Live Server, kiểm tra UI quên mật khẩu (không cần Supabase thực tế để kiểm tra UI ẩn/hiện).
    - Kiểm tra thực tế trên Supabase: gửi email reset, click link, đặt mật khẩu mới, đăng nhập bằng mật khẩu mới.
    - Kiểm tra đổi mật khẩu khi đã đăng nhập.

---

## 5. File và cấu trúc dự kiến thay đổi

| File | Loại thay đổi | Nội dung |
|------|--------------|----------|
| `pages/login.html` | Chỉnh sửa | Thêm nút "Quên mật khẩu?", vùng chế độ quên mật khẩu |
| `src/scripts/pages/login.js` | Chỉnh sửa | Thêm mode `forgot-password`, `change-password`, gọi Supabase |
| `pages/reset-password.html` | Tạo mới | Trang đặt lại mật khẩu sau khi click link từ email |
| `src/scripts/components/site-shell.js` | Chỉnh sửa | Thêm nút "Đổi mật khẩu" trong `nav-account` khi đã đăng nhập |
| `src/styles/pages.css` | Chỉnh sửa | Style cho các mode mới (tái biến hiện có) |
| `src/scripts/services/auth-error.js` | Chỉnh sửa | Thông báo lỗi reset/đổi mật khẩu tiếng Việt |
| `vercel.json` | Chỉnh sửa | Thêm rewrite `/reset-password` |
| `docs/supabase-setup.md` | Chỉnh sửa | Bổ sung cấu hình Redirect URL |
| `docs/kiem-tra-production.md` | Chỉnh sửa | Bổ sung checklist kiểm tra |
| `tests/test.html` | Chỉnh sửa | Thêm case kiểm tra thông báo lỗi mới (tùy chọn) |

---

## 6. Checklist kiểm tra nghiệm thu

| Hạng mục | Kết quả |
|----------|---------|
| UI: nút "Quên mật khẩu?" hiện trên login, nhấn thì hiện form email | |
| Gửi liên kết reset: hiển thị thông báo thành công, không lỗi JS | |
| Email reset chứa link dẫn đến `reset-password.html` | |
| Trang reset-password nhận `oob_code`, cho nhập mật khẩu mới | |
| Đặt mật khẩu mới thành công → đăng xuất, quay về login, thông báo thành công | |
| Đăng nhập bằng mật khẩu mới thành công | |
| Đổi mật khẩu khi đã đăng nhập: nút hiện trong header, form hoạt động | |
| Sau đổi mật khẩu, phiên vẫn giữ, thông báo thành công | |
| Redirect URL đã thêm vào Supabase Dashboard (Live Server + Vercel) | |
| `tests/test.html` chạy xong, không case nào fail do thay đổi này | |

---

## 7. Câu hỏi còn mở / cần xác nhận

- Vị trí form "Đổi mật khẩu" khi đã đăng nhập: đề xuất dùng mode `change-password` trong `pages/login.html` (chỉ cho phép khi đã có session). Bạn đồng ý không, hay muốn một trang/modal riêng?
- Sau khi đổi mật khẩu thành công, giữ người dùng ở trang hiện tại hay chuyển về trang chủ?
- Bạn muốn thêm test tự động cho flow reset password trong `tests/test.html` không (cần Supabase mock hoặc chạy thật)?

---

## 8. Rủi ro và ghi nhớ

- Không tạo bảng mới trong Supabase; quên mật khẩu do Supabase Auth quản lý qua email, không ảnh hưởng RLS hiện có.
- Không đưa `service_role` key vào trình duyệt; chỉ dùng `SUPABASE_ANON_KEY`.
- `emailRedirectTo` phải khớp một URL trong danh sách Redirect URLs của Supabase,否则 link reset sẽ bị từ chối.
- Mẫu email mặc định của Supabase có thể bằng tiếng Anh tùy cài đặt project; nếu muốn tiếng Việt cần tùy biến trong Supabase Dashboard (không làm trong kế hoạch này theo lựa chọn của bạn).
- Khi dùng Live Server, URL là `http://127.0.0.1:5500` (không phải `localhost` theo ghi chú trong `docs/supabase-setup.md`).
