# Checklist tự kiểm tra bản Preview trên Vercel

Dùng checklist này trên **Preview URL** của Vercel trước khi đưa thay đổi lên Production.
Các bài thử ghi dữ liệu nên dùng hai tài khoản và nội dung giả lập; không dùng báo cáo
hoặc thông tin cá nhân thật.

## Chạy thử trước trên máy local

Mở `index.html` bằng Live Server trong VS Code. Không cần cài package hay chạy lệnh
build. Có thể mở `tests/test.html` để chạy các kiểm tra JavaScript; trang `health.html`
chỉ kiểm tra đọc Supabase. Live Server không áp dụng rewrite Vercel cho
`/learning/<slug>`, nên kiểm tra đường dẫn sâu trên Preview bên dưới.

## Thông tin lần kiểm tra

- Preview URL: `________________________________________________`
- Ngày kiểm tra: `____________________`
- Người kiểm tra: `____________________`
- Supabase project đang dùng: `____________________`

Với mỗi mục, đánh dấu đúng một ô và ghi chú nếu chưa đạt:

- Đạt: `[ ]`
- Không đạt: `[ ]`

## 1. Kiểm tra các đường dẫn phải trả về 404

Mở từng URL bên dưới trên đúng Preview URL. Để xác nhận chính xác, mở Developer Tools
(nhấn F12) → **Network**, tải lại trang và xem trạng thái của yêu cầu loại **document**.
Nếu có chuyển hướng, kiểm tra trạng thái của yêu cầu cuối cùng.

| Đường dẫn | Cách làm | Kết quả đúng | Ghi nhận |
|---|---|---|---|
| `/.env` | Mở `https://<preview-domain>/.env`. | Trạng thái HTTP cuối cùng là `404`; không hiện nội dung cấu hình. | `[ ] Đạt  [ ] Không đạt` |
| `/supabase/schema.sql` | Mở `https://<preview-domain>/supabase/schema.sql`. | Trạng thái HTTP cuối cùng là `404`; không hiện nội dung SQL. | `[ ] Đạt  [ ] Không đạt` |
| `/health.html` | Mở `https://<preview-domain>/health.html`. | Trạng thái HTTP cuối cùng là `404`. | `[ ] Đạt  [ ] Không đạt` |
| `/docs/` | Mở `https://<preview-domain>/docs/`. | Trạng thái HTTP cuối cùng là `404`; không liệt kê tệp. | `[ ] Đạt  [ ] Không đạt` |
| `/src/` | Mở `https://<preview-domain>/src/`. | Trạng thái HTTP cuối cùng là `404`; không liệt kê tệp. | `[ ] Đạt  [ ] Không đạt` |

Trang trông giống thông báo “không tìm thấy” nhưng trả HTTP `200` **không** được tính
là đạt. Nếu bất kỳ URL nào trả `200` hoặc lộ nội dung, dừng kiểm tra và xử lý cấu hình
Preview trước khi chia sẻ bản này.

## Kiểm tra ảnh tĩnh GPLX

Trên cùng Preview URL, mở:

- `/src/assets/gplx/signs/B-1.webp`
- `/src/assets/gplx/questions/cau-301.webp`

**Kết quả đúng:** mỗi URL trả HTTP `200` và hiển thị ảnh. Nếu một ảnh lỗi, kiểm tra
đường dẫn trong `src/data/road-signs.json` hoặc `src/data/license-official.json`, rồi thử lại
trang `/license/`.

## 2. Bản đồ, OpenStreetMap, địa điểm và trường học

1. Mở `https://<preview-domain>/map`.
2. Chờ bản đồ tải; quan sát nền bản đồ, đường và ghi công OpenStreetMap ở cuối khu vực
   bản đồ/trang.
3. Dùng ô **Tìm địa điểm** nhập `trường`; chọn một trường trong kết quả để xem marker
   và thông tin địa điểm. Thử một địa điểm/POI khác nếu có.
4. Mở **Lớp bản đồ** và thử bật/tắt các lớp ranh giới, đường dân sinh và tên địa điểm.

**Kết quả đúng:** các ô tile bản đồ hiển thị (không phải nền trống/xám), danh sách
địa điểm và marker hoạt động; có thể tìm thấy/xem thông tin trường học và POI.

- `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

## 3. Đăng ký, đăng nhập, redirect và đăng xuất

### Đăng ký và đăng nhập bằng email

1. Mở `https://<preview-domain>/login/`, chuyển sang **Đăng ký**, rồi tạo tài khoản
   thử nghiệm A bằng một địa chỉ email bạn kiểm soát. Dùng mật khẩu ít nhất 6 ký tự.
2. Nếu Supabase yêu cầu xác nhận email, mở thư xác nhận và hoàn tất xác nhận.
3. Đăng nhập bằng chính tài khoản vừa tạo. Kiểm tra phần tài khoản trên thanh điều hướng.

**Kết quả đúng:** đăng ký thành công; nếu bật xác nhận email thì tài khoản đăng nhập
được sau khi xác nhận; sau đăng nhập, trang hiển thị tài khoản thay vì nút **Đăng nhập**.

- `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

### Redirect sau đăng nhập

1. Mở trực tiếp URL sau, thay `<preview-domain>` bằng domain Preview thật:
   `https://<preview-domain>/login/?redirect=%2Fmap%3Fq%3Dtruong`
2. Đăng nhập bằng email. Lặp lại phép thử bằng Google ở phần kế tiếp.

**Kết quả đúng:** sau khi đăng nhập, trình duyệt quay về đường dẫn nội bộ
`/map?q=truong`; nội dung tìm kiếm `truong` vẫn còn. Không bị chuyển sang domain khác.

- Email: `[ ] Đạt  [ ] Không đạt`
- Google: `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

### Đăng nhập Google và đăng xuất

1. Ở trang đăng nhập, chọn **Đăng nhập với Google**, chọn tài khoản Google được phép
   kiểm thử và hoàn tất xác nhận.
2. Xác nhận quay lại đúng Preview và tài khoản hiện trên thanh điều hướng.
3. Chọn **Đăng xuất**.

**Kết quả đúng:** Google đăng nhập thành công và giữ đúng redirect đã thử; sau đăng xuất,
trang trở về trạng thái chưa đăng nhập và không còn tên tài khoản trên thanh điều hướng.

- `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

## 4. Lưu tiến độ, lưu kết quả quiz và kiểm tra tách dữ liệu giữa hai tài khoản

### Tài khoản A: tạo dữ liệu thử nghiệm

1. Đăng nhập tài khoản A, mở bài
   `https://<preview-domain>/learning/di-bo-an-toan` và đánh dấu bài đã hoàn thành.
2. Mở `/quiz`, chọn một bài kiểm tra, hoàn thành và nộp bài. Chờ giao diện báo kết quả
   đã lưu.
3. Trong Supabase Dashboard → **Table Editor**, kiểm tra:
   - Bảng `lesson_progress`: hàng thử nghiệm có `user_id` của A, `lesson_slug` là
     `di-bo-an-toan`, và có `completed_at`.
   - Bảng `quiz_attempts`: có hàng của A với `user_id`, `quiz_id`, `score`, `total`,
     `answers` và `created_at` phù hợp với lần làm vừa rồi.

**Kết quả đúng:** trạng thái hoàn thành còn nguyên sau khi tải lại trang; điểm quiz
được báo đã lưu và có hàng tương ứng trong bảng.

- `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

### Tài khoản B: xác nhận không thấy dữ liệu của A

1. Tạo/đăng nhập tài khoản thử nghiệm B khác A; xác nhận đã đăng xuất A trước khi đăng nhập B.
2. Mở lại bài học `di-bo-an-toan` và trang quiz mà A vừa làm.
3. Trong Table Editor, so sánh `user_id` ở các hàng thử nghiệm với tài khoản B (không
   chia sẻ UUID hoặc thông tin đăng nhập trong ảnh chụp công khai).

**Kết quả đúng:** B không thấy tiến độ hoàn thành hoặc điểm/lần làm của A; dữ liệu A
vẫn thuộc `user_id` của A. Nội dung câu hỏi chung của quiz vẫn có thể hiển thị cho B.

- `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

## 5. Gửi báo cáo có ảnh, chờ duyệt và duyệt thủ công

1. Đăng nhập một tài khoản thử nghiệm, mở `/map`, chọn **Báo cáo** và điền dữ liệu giả
   lập. Chọn vị trí trong khu vực bản đồ; nếu nhập tọa độ, vĩ độ phải trong khoảng
   `20.4`–`20.7`, kinh độ trong khoảng `106.0`–`106.25`.
2. Chọn ảnh thử nghiệm dạng JPEG, PNG hoặc WebP, nhỏ hơn hoặc bằng 5 MB; gửi báo cáo.
3. Trong Supabase Dashboard → **Storage** → `hazard-photos`, xác nhận có ảnh ở thư mục
   bắt đầu bằng UUID tài khoản gửi. Trong **Table Editor** → `hazard_reports`, tìm hàng
   thử nghiệm và kiểm tra `photo_path` cùng `status`.
4. Đăng xuất hoặc dùng tài khoản B/cửa sổ riêng tư. Tải lại bản đồ và kiểm tra vị trí
   báo cáo đang chờ duyệt.
5. Chỉ trong Table Editor, đổi `status` của hàng thử nghiệm từ `pending` sang `approved`,
   lưu lại, rồi tải lại `/map` để kiểm tra báo cáo và ảnh.

**Kết quả đúng:**

- Sau khi gửi, website báo báo cáo đang chờ duyệt; hàng trong `hazard_reports` có
  `status = pending`, ảnh nằm trong bucket `hazard-photos` và `photo_path` trỏ tới ảnh.
- Khi còn `pending`, tài khoản khác/khách chưa đăng nhập không thấy báo cáo trên bản đồ.
- Sau khi người quản lý đổi `status` thành `approved` trong Table Editor, tải lại bản đồ
  thì báo cáo đã duyệt và ảnh tương ứng mới hiển thị công khai.
- Website không có chức năng để người gửi tự đổi trạng thái duyệt.

Các giá trị trạng thái đúng theo schema là `pending`, `approved`, `rejected`. Có thể
đổi báo cáo thử nghiệm đã duyệt về `pending` sau khi kiểm tra xong. Không duyệt báo cáo
thật chỉ để thử tính năng.

- Ảnh tải lên và hàng báo cáo: `[ ] Đạt  [ ] Không đạt`
- Báo cáo `pending` không hiện công khai: `[ ] Đạt  [ ] Không đạt`
- Chỉ hiện sau khi đổi sang `approved`: `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

## 6. Tải lại đường dẫn sâu và giữ query

1. Mở một bài học trực tiếp, ví dụ
   `https://<preview-domain>/learning/di-bo-an-toan`, rồi nhấn F5.
2. Mở
   `https://<preview-domain>/map?q=truong`, rồi nhấn F5.

**Kết quả đúng:** cả hai URL tải lại mà không gặp 404; bài học vẫn đúng slug
`di-bo-an-toan`; bản đồ vẫn giữ `?q=truong` và ô tìm kiếm/kết quả vẫn phản ánh query đó.

- `/learning/<slug>`: `[ ] Đạt  [ ] Không đạt`
- `/map?q=...`: `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

## 7. URL cần khai báo cho Supabase Auth và Google OAuth

Thay các phần trong dấu `<...>` bằng URL thực tế trên Vercel/Supabase. Nếu dùng cả
domain `*.vercel.app` lẫn domain riêng, thêm từng domain mà người dùng thực sự mở.

### Supabase → Authentication → URL Configuration

Đặt **Site URL** là URL Production chính, ví dụ:

```text
https://<production-domain>
```

Trong **Redirect URLs**, thêm cho từng domain Preview/Production:

```text
https://<preview-domain>
https://<preview-domain>/**
https://<production-domain>
https://<production-domain>/**
```

Nếu có domain Production riêng, thêm cả domain đó và dạng `/**`. Với Preview URL thay
đổi theo từng lần triển khai, dùng URL Preview/alias ổn định nếu Vercel đã cấp; nếu
không, thêm URL Preview chính xác đang kiểm thử và cập nhật khi URL thay đổi. Không
dùng wildcard bao trùm mọi website trên `vercel.app`.

### Google Cloud → OAuth Client kiểu Web

Trong **Authorized JavaScript origins**, thêm origin cho từng domain Preview và
Production, ví dụ:

```text
https://<preview-domain>
https://<production-domain>
```

Origin chỉ gồm giao thức và tên miền: không thêm đường dẫn, query hoặc dấu `/` cuối.
Nếu dùng domain riêng, thêm origin domain riêng đó.

Trong **Authorized redirect URIs**, thêm callback URL được hiển thị trong Supabase →
**Authentication → Providers → Google**. Callback thường có dạng dưới đây; sao chép
giá trị thật từ Dashboard thay vì tự đoán:

```text
https://<supabase-project-ref>.supabase.co/auth/v1/callback
```

Callback URI này thuộc Supabase, không phải URL Vercel. Không tạo callback Google riêng
cho mỗi Preview URL. Client Secret chỉ lưu trong cấu hình Google/Supabase phù hợp;
không ghi secret hoặc key vào checklist, mã website hay ảnh chụp.

- Supabase Site URL và Redirect URLs: `[ ] Đạt  [ ] Không đạt`
- Google JavaScript origins và callback URI: `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`

## 8. Nếu lỗi thì kiểm tra gì trước?

### Đường dẫn cần 404

- Đảm bảo đang dùng đúng Preview URL và đúng lần triển khai mới nhất.
- Trong Network, kiểm tra trạng thái HTTP cuối cùng, không chỉ nhìn nội dung trang.
- Kiểm tra danh sách tệp đầu ra/thiết lập triển khai Vercel để xác nhận các đường dẫn
  cần ẩn không bị đưa vào bản phát hành. Nếu nhận `200`, đánh dấu **Không đạt** và dừng.

### Bản đồ, tile, POI hoặc trường học

- Tải lại trang và xem Network có yêu cầu tile OpenStreetMap bị lỗi hay bị chặn không;
  thử lại trên mạng khác nếu cần.
- Kiểm tra đã mở đúng `/map`, có chờ bản đồ tải xong và chưa bật bộ lọc làm ẩn kết quả.
- Nếu nền bản đồ có nhưng địa điểm/trường học thiếu, ghi lại nội dung tìm kiếm và lỗi
   hiển thị; không kết luận phần tile bị lỗi chỉ vì thiếu marker.

### Email, Google, redirect hoặc đăng xuất

- Supabase: kiểm tra Email/Google provider đã bật, đúng project, **Site URL** là
  Production và **Redirect URLs** có Preview URL đang thử cùng dạng `/**`.
- Email: kiểm tra thư rác và trạng thái xác nhận email.
- Google: nếu ứng dụng đang ở chế độ kiểm thử, xác nhận tài khoản Google nằm trong
  danh sách người thử nghiệm; kiểm tra callback URI khớp chính xác với giá trị Supabase.
- Phân biệt callback Google (Supabase) với URL quay lại website (Vercel). Không khắc
  phục bằng cách đưa URL tùy ý hoặc secret vào mã phía trình duyệt.

### Tiến độ, quiz hoặc dữ liệu giữa hai tài khoản

- Xác nhận website đang đăng nhập đúng A/B và thử lại sau khi tải lại trang.
- Trong Table Editor, xem đúng bảng và đúng `user_id`; tên bảng/cột phải khớp
  `supabase/schema.sql`.
- Kiểm tra RLS và các policy theo `user_id`; không tắt RLS và không dùng `service_role`
  để thử luồng người dùng.
- Nếu giao diện báo lỗi khi lưu, ghi lại thông báo và thời điểm xảy ra; không đánh dấu
  đạt chỉ vì điểm tạm thời còn thấy trên màn hình.

### Báo cáo hoặc ảnh

- Kiểm tra tài khoản đã đăng nhập, tọa độ nằm trong vùng cho phép, ảnh đúng loại và
  không quá 5 MB.
- Trong Storage, kiểm tra đúng bucket `hazard-photos`, ảnh ở thư mục UUID người gửi;
  trong `hazard_reports`, kiểm tra `photo_path` và `status`.
- Nếu `pending` chưa hiện công khai thì đó là kết quả đúng. Kiểm tra lại bằng tài khoản
  khác/khách và chỉ đổi `status` trong Table Editor để thử duyệt.
- Nếu ảnh không tải được sau khi duyệt, kiểm tra bucket còn private và các policy Storage
  trong schema; không chuyển bucket sang public để né lỗi.

### Làm mới `/learning/<slug>` hoặc `/map?q=...`

- Kiểm tra URL trên thanh địa chỉ trước và sau F5, gồm cả slug hoặc query.
- Xác nhận Preview đã triển khai cấu hình rewrite của Vercel hiện tại.
- Nếu chỉ lỗi khi mở trực tiếp/F5 nhưng điều hướng nội bộ chạy, đánh dấu **Không đạt**
  và ghi lại URL chính xác.

### Hỏi đáp xKiro không trả lời

- Trong Vercel → Project → Settings → Environment Variables, xác nhận đã đặt
  `XKIRO_API_KEY` bằng API key tạo tại xKiro; không dùng lại Gemini API key.
- Mặc định `XKIRO_MODEL` là `deepseek/deepseek-v4.1-flash-free`. Model miễn phí này
  hiện được xKiro thông báo sẽ ngừng ngày 19/12/2026; sau ngày đó hãy chọn một model
  còn hoạt động trong danh mục xKiro và cập nhật `XKIRO_MODEL`.
- Nếu API trả `401`/`403`, kiểm tra key có hợp lệ và quyền sử dụng model. Nếu trả
  `429`, kiểm tra hạn mức sử dụng API key/model trong tài khoản xKiro.
- Sau khi sửa Environment Variables trên Vercel, triển khai lại để Function nhận cấu hình
  mới. Không gửi API key vào trình duyệt hoặc chia sẻ key trong báo cáo lỗi.

### Cấu hình URL OAuth

- So sánh từng URL với domain đang mở, bao gồm `https` và domain Preview đầy đủ.
- Supabase Redirect URLs cần cho phép đích quay lại website; Google Authorized
  JavaScript origins là origin Vercel; Google Authorized redirect URI là callback
  Supabase. Không thay thế lẫn nhau.
- Sau khi sửa Dashboard, lưu cấu hình rồi mở phiên/cửa sổ mới để kiểm tra lại.

## 9. Quên mật khẩu và đổi mật khẩu

1. Trong Supabase → **Authentication → URL Configuration → Redirect URLs**, xác nhận
   có URL chính xác của trang reset cho môi trường đang kiểm tra:
   `http://127.0.0.1:5500/pages/reset-password.html` trên Live Server hoặc
   `https://<preview-domain>/reset-password` / `https://<production-domain>/reset-password`
   trên Vercel. Xác nhận Email provider đã bật.
2. Đăng xuất tài khoản thử nghiệm có hộp thư bạn kiểm soát, mở `/login`, chọn
   **Quên mật khẩu?**, nhập email rồi gửi yêu cầu. Thông báo trên trang không tiết lộ
   email đó có tài khoản hay không.
3. Mở thư reset, dùng liên kết trước khi hết hạn, đặt mật khẩu mới và xác nhận lại.
   Kết quả đúng: website đăng xuất, quay về trang đăng nhập với thông báo thành công;
   mật khẩu mới đăng nhập được. Liên kết đã dùng/hết hạn không được phép đổi mật khẩu.
4. Đăng nhập lại, mở **Đổi mật khẩu** trên thanh điều hướng, đặt mật khẩu khác và xác
   nhận. Kết quả đúng: mật khẩu được cập nhật, phiên vẫn đăng nhập và trình duyệt quay
   về trang trước đó.

- Quên mật khẩu: `[ ] Đạt  [ ] Không đạt`
- Đổi mật khẩu khi đã đăng nhập: `[ ] Đạt  [ ] Không đạt`
- Ghi chú: `____________________________________________________________`
