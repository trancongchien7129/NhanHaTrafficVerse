# Đặc tả tái cấu trúc Nhân Hà 3D Trafficverse

> Tài liệu triển khai chuyển giao diện sang HTML, CSS và JavaScript thuần, đồng thời loại bỏ phụ thuộc vào Lovable. Supabase chỉ được giữ sau khi chuyển sang dự án do chủ dự án tự quản lý.

## 1. Mục tiêu

- Chuyển phần giao diện và điều hướng sang HTML5, CSS thông thường và JavaScript ES modules.
- Giữ nguyên các trang, đường dẫn, nội dung, dữ liệu và hành vi quan trọng của ứng dụng hiện tại.
- Chuyển Auth, database, Storage và cấu hình Supabase khỏi Lovable Cloud sang dự án Supabase do chủ dự án tự quản lý; giữ đăng nhập, tiến độ học, kết quả kiểm tra và báo cáo nguy hiểm.
- Loại bỏ phụ thuộc runtime, build, xác thực, telemetry, hosting và đồng bộ GitHub của Lovable.
- Giảm dần phụ thuộc React, TanStack, Tailwind và shadcn/ui; chỉ gỡ sau khi tính năng tương đương đã được kiểm tra.
- Giữ dự án dễ đọc, dễ chỉnh sửa đối với người mới học lập trình.

## 2. Nguyên tắc và giới hạn

- **HTML/CSS/JavaScript thuần** là nền tảng giao diện; không dùng JSX, React hooks hay component framework.
- Tạm giữ Vite để chạy môi trường phát triển và đóng gói các module. Vite là công cụ build, không phải framework giao diện.
- Supabase được giữ như một dịch vụ độc lập, nhưng URL, dữ liệu, Auth, Storage, chính sách RLS, RPC và secrets phải thuộc dự án do chủ dự án tự quản lý; không phụ thuộc Supabase project do Lovable cấp.
- Giữ Leaflet cho bản đồ và Three.js nếu mô phỏng 3D hiện có thực sự cần chúng. Đây là thư viện chuyên dụng, không phải framework giao diện.
- Không chuyển service-role key, khóa AI hoặc secret vào mã chạy trên trình duyệt. Nếu sau này có AI, chọn backend/model gateway độc lập và lưu khóa phía server; không dùng Lovable AI Gateway.
- Chọn hosting, CI/CD, quản lý biến môi trường và tên miền độc lập. Ngắt đồng bộ GitHub/triển khai tự động với Lovable sau khi xác minh phương án thay thế.
- Không thay toàn bộ ứng dụng cùng lúc. Giữ ứng dụng cũ chạy được trong lúc chuyển từng phần, sau đó mới đổi trang mặc định.
- Không xóa mã cũ cho đến khi các tiêu chí chấp nhận của trang tương ứng đạt.

## 3. Hiện trạng cần bảo toàn

| Khu vực | Tính năng hiện có |
|---|---|
| Khung ứng dụng | Điều hướng, footer, giao diện responsive, trang 404/lỗi, metadata và stylesheet chung. |
| Trang chủ `/` | Giới thiệu nền tảng, số liệu xã Nhân Hà và lối vào bản đồ/học tập. |
| Bản đồ `/map` | Bản đồ địa phương, tìm kiếm/lọc, lớp dữ liệu và địa điểm, điểm nguy hiểm, ảnh, báo cáo nguy hiểm và liên kết tới bài học liên quan. |
| Học tập `/learning` | Danh sách bài học, trạng thái tiến độ, kết quả kiểm tra tốt nhất và liên kết đăng nhập khi cần lưu. |
| Bài học `/learning/:slug` | Nội dung bài học, minh họa, điều hướng giữa bài và đánh dấu hoàn thành. |
| Ôn GPLX `/license` | Nội dung ôn tập, hình biển báo, câu hỏi và ghi nhận kết quả làm bài. |
| Kiểm tra `/quiz` | Danh sách bài, làm bài, chấm điểm, giải thích đáp án, yêu cầu đạt và lưu lần làm. |
| Đăng nhập `/login` | Đăng nhập/đăng ký email và mật khẩu, Google OAuth qua Supabase, chuyển hướng an toàn sau đăng nhập. Đăng nhập bằng Lovable sẽ bị loại bỏ. |
| Giới thiệu `/about` | Thông tin dự án và địa phương. |
| Quản trị `/admin` | Chỉ admin được xem báo cáo, ảnh, trạng thái; có thể duyệt hoặc từ chối báo cáo. |
| Dữ liệu/backend | Hiện đang dùng Supabase Auth, `profiles`, `lesson_progress`, `quiz_attempts`, `hazard_reports`, Storage ảnh và hàm kiểm tra vai trò `has_role`; các thành phần này phải được chuyển sang dự án Supabase độc lập. |
| Tài nguyên | Dữ liệu OSM/trường học/bài học/quiz/biển báo; ảnh, biểu tượng và mô hình 3D. |

Mã nguồn hiện còn tích hợp Lovable trong cấu hình build, OAuth, telemetry lỗi, cơ chế lưu session trên preview, khai báo AI gateway, URL Supabase Cloud và tài liệu triển khai. Cần xử lý các mục này trước khi có thể tuyên bố dự án độc lập. Các trang 3D/AI cũng cần được xác minh trước khi quyết định giữ hay loại bỏ.

## 4. Kiến trúc đích đề xuất

```text
index.html
src/
  pages/                 # Trang HTML hoặc mã khởi tạo riêng từng trang
  scripts/
    app.js               # Khởi tạo chung và điều hướng
    components/          # Hàm tạo/cập nhật giao diện dùng chung
    services/            # Supabase, bản đồ, lưu trữ và xác thực
    pages/               # JavaScript riêng cho từng trang
  styles/
    tokens.css           # Màu, khoảng cách, font, kích thước dùng chung
    base.css             # Reset, typography và quy tắc cơ bản
    layout.css           # Header, navigation, footer, lưới trang
    components.css       # Nút, biểu mẫu, thẻ, hộp thoại, thông báo
    pages/               # CSS bổ sung theo trang khi thật sự cần
  data/                  # Dữ liệu tĩnh JSON/JavaScript được tái sử dụng
public/
  assets/                # Ảnh, biển báo, hình minh họa và mô hình 3D
```

### Quy tắc tổ chức

- Mỗi trang có một điểm khởi tạo JavaScript riêng; logic xác thực, Supabase, thông báo và tiện ích dùng chung đặt trong `services/` hoặc `components/`.
- Dữ liệu tĩnh không trộn với thao tác DOM. Tách dữ liệu khỏi mã hiển thị để dễ kiểm tra và tái sử dụng.
- Dùng `addEventListener`, DOM API và các hàm nhỏ có tên rõ nghĩa; tránh tạo một file JavaScript khổng lồ cho toàn ứng dụng.
- Dùng CSS có tên class dễ hiểu, token CSS dùng chung và media query; không phụ thuộc Tailwind utility class.
- Dùng liên kết HTML thật cho điều hướng để trình duyệt hỗ trợ mở tab mới, lịch sử và accessibility.
- Mọi URL cũ phải tiếp tục mở trực tiếp, gồm cả query như `/map?q=...`, `/quiz?id=...` và `/login?redirect=...`. Chọn cấu hình trang nhiều HTML hoặc fallback/redirect phù hợp với hosting sau khi kiểm tra môi trường deploy.
- Giữ đường dẫn `/learning/:slug` hoạt động khi tải trực tiếp và khi làm mới trang; không chỉ hoạt động khi đi từ trang chủ.

## 5. Danh sách công việc

### Giai đoạn 0 — Chốt đường cơ sở và kiểm kê

- [ ] Ghi lại toàn bộ đường dẫn đang hoạt động, metadata, liên kết nội bộ và hành vi điều hướng.
- [ ] Chụp/ghi nhận trạng thái giao diện desktop và mobile của từng trang để so sánh sau chuyển đổi.
- [ ] Lập danh sách dịch vụ, tài khoản sở hữu, dữ liệu, secret, domain, DNS, webhook và quy trình deploy hiện đang nằm trong Lovable.
- [ ] Tạo tài khoản/project độc lập cho hosting và Supabase; xác nhận chủ dự án có quyền quản trị và khôi phục.
- [ ] Lập kế hoạch sao lưu/chuyển database, RLS, RPC, Storage files, cấu hình Auth và dữ liệu trước khi đổi endpoint.
- [ ] Xác minh khả năng chuyển người dùng và OAuth; kiểm tra riêng việc chuyển mật khẩu, vì hash mật khẩu có thể không xuất được để dùng ở hệ thống mới.
- [ ] Kiểm kê từng trang bản đồ: lớp hiển thị, bộ lọc, tìm kiếm, popup, định vị, báo cáo và ảnh.
- [ ] Kiểm kê nội dung bài học, slug, hình minh họa, điều kiện hoàn thành và liên kết quiz.
- [ ] Kiểm kê cấu trúc quiz: câu hỏi, đáp án, giải thích, điểm đạt và tham số URL.
- [ ] Kiểm kê đăng nhập, OAuth provider, redirect URL, trạng thái admin và các điểm gọi Supabase.
- [ ] Kiểm kê tính năng 3D/AI còn hoạt động và các tài nguyên phụ thuộc trước khi lập phạm vi chuyển.
- [ ] Xác định hosting có hỗ trợ trang tĩnh, deep link, HTTPS, biến môi trường và fallback/redirect hay không.
- [x] Tạo branch làm việc `restructure`.
- [x] Tạo bản thử nghiệm trang chủ thuần trong `public/restructure/`; chưa thay trang chủ hiện tại.

### Giai đoạn 1 — Nền tảng HTML/CSS/JavaScript

- [ ] Chốt cấu trúc thư mục đích và quy ước đặt tên file/module.
- [ ] Cấu hình Vite làm dev server/build tool cho trang HTML và các entry point JavaScript; không thêm framework giao diện.
- [ ] Thay `@lovable.dev/vite-tanstack-config` bằng cấu hình Vite tiêu chuẩn phù hợp với ứng dụng tĩnh.
- [ ] Thay hosting Lovable bằng nhà cung cấp độc lập; kiểm tra đường dẫn sâu, HTTPS, domain và rollback.
- [ ] Ngắt kết nối Lovable GitHub/editor, webhook hoặc auto-deploy sau khi nhánh và pipeline độc lập đã chạy ổn định.
- [ ] Xác minh cấu hình build phát hành được các trang con và tài nguyên tĩnh tới đúng URL.
- [ ] Tạo CSS nền: màu sắc, typography, khoảng cách, responsive breakpoints, trạng thái focus và reduced motion.
- [ ] Tạo header, navigation desktop/mobile, footer và khung nội dung dùng chung bằng HTML/CSS.
- [ ] Bảo đảm điều hướng dùng anchor chuẩn, menu mobile điều khiển được bằng bàn phím và có trạng thái ARIA.
- [ ] Tạo trang lỗi/404 tĩnh tương thích với cơ chế hosting đã chọn.
- [ ] Chuyển bản thử nghiệm `public/restructure/` thành cấu trúc nguồn chính sau khi thống nhất giao diện; tránh duy trì hai bản trang chủ lâu dài.
- [ ] Thiết lập kiểm tra đường dẫn và asset để lỗi tải trang, stylesheet hoặc script không bị bỏ qua.

### Giai đoạn 2 — Dữ liệu và dịch vụ dùng chung

- [ ] Chuyển dữ liệu TypeScript tĩnh cần dùng sang JSON/JavaScript thuần; giữ nguyên nội dung và ID/slug hiện tại.
- [ ] Tách module dữ liệu địa phương, POI, tuyến đường, bài học, quiz, biển báo và trường học khỏi giao diện.
- [ ] Tạo module khởi tạo Supabase bằng URL/key public của project độc lập; không dùng endpoint hoặc biến môi trường do Lovable cấp.
- [ ] Chuyển secrets sang kho quản lý bí mật của hosting/backend độc lập; thay các secrets đã gắn với môi trường Lovable theo kế hoạch an toàn.
- [ ] Xác nhận không đưa service-role key, khóa AI hoặc secret vào file HTML, JavaScript phía trình duyệt hay `public/`.
- [ ] Tạo module thông báo/trạng thái tải/lỗi/rỗng dùng chung cho các trang có gọi dữ liệu.
- [ ] Tạo tiện ích chuẩn hóa URL, query string, redirect nội bộ và định dạng tiếng Việt nếu cần tái sử dụng.
- [ ] Thay hoặc xóa telemetry Lovable bằng xử lý lỗi độc lập; nếu không cần dịch vụ theo dõi lỗi thì giữ thông báo lỗi phù hợp mà không gửi dữ liệu ra ngoài.
- [ ] Loại bỏ cơ chế preview-auth storage của Lovable và dùng lưu session chuẩn của Supabase trong môi trường mới.
- [ ] Viết kiểm tra cho các hàm thuần quan trọng trước khi chuyển giao diện phụ thuộc vào chúng.

### Giai đoạn 3 — Các trang nội dung ít phụ thuộc

- [ ] Chuyển `/about`; giữ nguyên thông tin, liên kết, metadata và giao diện mobile.
- [ ] Chuyển danh sách `/learning`; giữ tìm kiếm/lọc nếu đang có, trạng thái tiến độ và lối vào từng bài.
- [ ] Chuyển chi tiết `/learning/:slug`; giữ tải trực tiếp theo slug, điều hướng bài trước/sau và nội dung minh họa.
- [ ] Chuyển `/license`; giữ cấu trúc chương, hình biển báo, câu hỏi, chấm điểm và trạng thái kết quả.
- [ ] Tạo kiểm tra hồi quy cho các liên kết, slug, query string và dữ liệu rỗng/không tìm thấy.

### Giai đoạn 4 — Tiến độ học và kiểm tra

- [ ] Chuyển đọc `lesson_progress` theo người dùng; giữ giới hạn truy cập và trạng thái chưa đăng nhập.
- [ ] Chuyển đánh dấu/bỏ đánh dấu hoàn thành bài học bằng upsert/delete theo đúng khóa người dùng và slug.
- [ ] Chuyển đọc `quiz_attempts`, sắp xếp theo thời gian và hiển thị kết quả tốt nhất.
- [ ] Chuyển danh sách và luồng làm bài `/quiz`, gồm khởi tạo, chọn đáp án, nộp bài, chấm điểm và giải thích.
- [ ] Giữ điều kiện đạt, số câu, điểm và nhận diện quiz qua query `id`.
- [ ] Xử lý rõ lỗi mạng, lỗi ghi dữ liệu, đang lưu và chưa có kết quả; không báo thành công giả.
- [ ] Kiểm tra dữ liệu được phân tách theo đúng user ID và không lộ kết quả riêng tư giữa tài khoản.

### Giai đoạn 5 — Xác thực và quản trị

- [ ] Chuyển đăng nhập/đăng ký email và mật khẩu; giữ kiểm tra đầu vào, trạng thái đang gửi và thông báo lỗi.
- [ ] Chuyển Google OAuth trực tiếp qua Supabase Auth; cấu hình callback tại Google, Supabase và hosting độc lập.
- [ ] Loại bỏ nút, luồng OAuth và dependency đăng nhập Lovable.
- [ ] Giữ kiểm tra đường dẫn redirect nội bộ, chặn URL ngoài hoặc URL bắt đầu bằng `//`.
- [ ] Khởi tạo trạng thái session khi tải trang và phản ứng với đăng nhập/đăng xuất/thay đổi tài khoản.
- [ ] Tải tên hiển thị từ `profiles`, quyền admin qua `has_role`, và xử lý trường hợp truy vấn lỗi.
- [ ] Chuyển đăng xuất; xóa dữ liệu/cache người dùng trước khi điều hướng.
- [ ] Bảo vệ `/admin` cả ở giao diện lẫn chính sách Supabase/RLS; ẩn nút trên giao diện không thay thế kiểm tra quyền backend.
- [ ] Chuyển danh sách `hazard_reports`, ảnh, trạng thái và thao tác duyệt/từ chối.
- [ ] Kiểm tra người dùng thường không thể gọi thao tác admin chỉ bằng cách sửa HTML hoặc JavaScript phía client.

### Giai đoạn 6 — Bản đồ và báo cáo nguy hiểm

- [ ] Giữ Leaflet và stylesheet/plugin cần thiết; nạp bản đồ chỉ trên trang bản đồ.
- [ ] Chuyển tâm bản đồ, ranh giới, đường, POI, giao lộ và trường học từ dữ liệu hiện có.
- [ ] Chuyển marker/icon và phân biệt nguồn/chất lượng dữ liệu nếu giao diện hiện tại đang thể hiện.
- [ ] Chuyển tìm kiếm, lọc danh mục/khu vực, trạng thái lớp bản đồ và query `q`.
- [ ] Chuyển popup/chi tiết địa điểm, liên kết Street View/ảnh và bài học liên quan.
- [ ] Chuyển định vị thiết bị; xử lý từ chối quyền, timeout và vị trí không khả dụng.
- [ ] Chuyển đọc các báo cáo nguy hiểm được phép hiển thị, gồm trạng thái tải/lỗi/rỗng.
- [ ] Chuyển gửi báo cáo: danh mục, tiêu đề, mô tả, vị trí và kiểm tra dữ liệu đầu vào.
- [ ] Chuyển tải ảnh lên Supabase Storage, giới hạn loại/kích thước, tạo đường dẫn và xử lý lỗi.
- [ ] Giữ xóa ảnh đã tải lên nếu thao tác tạo báo cáo thất bại, khi hành vi cũ đang bảo đảm điều này.
- [ ] Kiểm tra bản đồ trên màn hình nhỏ, điều khiển chạm, quyền vị trí và mạng chậm.

### Giai đoạn 7 — Mô phỏng 3D/AI (sau kiểm kê)

- [ ] Xác nhận trang mô phỏng 3D nào đang được người dùng truy cập và chức năng cần giữ.
- [ ] Nếu giữ mô phỏng, tách logic mô phỏng khỏi giao diện và giữ Three.js chỉ tại trang cần dùng.
- [ ] Kiểm tra mô hình GLB, tải tài nguyên, thiết bị di động, hiệu năng và cách xử lý WebGL không khả dụng.
- [ ] Xác nhận có trang/tính năng AI đang hoạt động hay chỉ còn dependency/type khai báo.
- [ ] Nếu tiếp tục AI, chọn nhà cung cấp và backend/gateway độc lập; chỉ gọi từ phía server và không nhúng secret vào trình duyệt.
- [ ] Nếu không có luồng AI đang dùng, loại bỏ dependency AI Gateway và các kiểu dữ liệu sinh tự động liên quan sau khi xác minh không còn import.
- [ ] Nếu không còn tính năng 3D/AI cần giữ, ghi nhận quyết định và chỉ gỡ dependency sau khi xác minh không còn import.

### Giai đoạn 8 — URL, triển khai và chuyển đổi cuối

- [ ] Kiểm tra hosting độc lập có phục vụ HTML tĩnh và fallback đúng cho `/map`, `/about`, `/admin` và `/learning/:slug`.
- [ ] Thiết lập redirect/rewrite tương thích URL cũ; kiểm tra query string và OAuth callback không bị mất.
- [ ] Kiểm tra biến môi trường public, CORS, HTTPS, Supabase Auth redirect URL và chính sách Storage.
- [ ] Kiểm tra README, `about.md` và tài liệu vận hành không còn hướng người dùng tới Lovable editor, hosting hoặc project secrets.
- [ ] Build production và kiểm tra mọi trang mở trực tiếp, làm mới trang và điều hướng back/forward.
- [ ] So sánh giao diện và tính năng với đường cơ sở; sửa lỗi hồi quy trước khi chuyển `/` sang ứng dụng mới.
- [ ] Chuyển traffic trang chủ sang phiên bản mới theo một thay đổi có thể hoàn tác.
- [ ] Theo dõi lỗi trình duyệt, đăng nhập, lưu dữ liệu, tải ảnh và truy cập admin sau chuyển đổi.
- [ ] Chỉ sau khi toàn bộ kiểm tra đạt, gỡ React, React DOM, TanStack, Tailwind, shadcn/ui và các gói chỉ phục vụ stack cũ.
- [ ] Gỡ package, import, cấu hình và generated types chỉ phục vụ Lovable; không xóa dữ liệu/backend cũ trước khi hoàn tất sao lưu và chuyển đổi.
- [ ] Xóa cấu hình/build/server cũ chỉ khi không còn route, middleware, test hoặc deploy phụ thuộc.
- [ ] Cập nhật README, `about.md`, hướng dẫn chạy, biến môi trường, triển khai và sở hữu dịch vụ độc lập.

## 6. Tiêu chí nghiệm thu

- [ ] Tất cả URL công khai và trang admin hiện có tải trực tiếp, làm mới được và giữ query/redirect cần thiết.
- [ ] Không còn React, JSX, TanStack Router/Start, Tailwind hoặc shadcn/ui trong ứng dụng sau khi kết thúc; ngoại lệ chỉ được ghi rõ và chấp thuận.
- [ ] Không còn dependency runtime/build/auth/telemetry/deploy tới Lovable, endpoint Lovable Cloud, OAuth provider Lovable hoặc đồng bộ GitHub Lovable.
- [ ] Hosting và Supabase thuộc tài khoản/project do chủ dự án tự quản lý; dữ liệu, Auth, RLS, RPC và Storage đã được kiểm chứng sau chuyển đổi.
- [ ] Đăng nhập email/Google OAuth, đăng xuất, quyền admin và redirect hoạt động đúng.
- [ ] Tiến độ học và kết quả quiz vẫn đọc/ghi đúng tài khoản.
- [ ] Tìm kiếm/lọc bản đồ, hiển thị địa điểm và luồng báo cáo/ảnh hoạt động như bản cũ.
- [ ] Admin có thể duyệt/từ chối báo cáo; người không có quyền bị chặn ở phía dữ liệu.
- [ ] Trang hoạt động trên desktop/mobile, hỗ trợ bàn phím cơ bản và hiển thị trạng thái tải/lỗi/rỗng rõ ràng.
- [ ] Không có secret trong bundle trình duyệt; schema, policies, RPC và dữ liệu đã được chuyển/kiểm chứng trên project Supabase độc lập.
- [ ] Lint/kiểm tra mã, test, build và checklist hồi quy đều đạt trước khi gỡ stack cũ.

## 7. Điều kiện dừng và quyết định còn mở

- Chọn nhà cung cấp hosting độc lập sau khi so sánh hỗ trợ trang tĩnh, deep link, biến môi trường, custom domain và khả năng rollback.
- Xác minh phạm vi thực tế của 3D/AI trước khi giữ hoặc loại bỏ Three.js và chọn backend AI độc lập.
- Không ngắt project cũ trước khi bản sao dữ liệu, người dùng, callback OAuth, RLS, RPC và Storage đã được phục hồi/kiểm chứng trên project mới.
- Không ghi trạng thái “đã độc lập” cho tới khi cấu hình build, auth, endpoint backend, hosting và GitHub integration đã được chuyển hoặc ngắt thực tế.
