# Hồ sơ dự án Nhân Hà 3D Trafficverse

> Tài liệu bàn giao dành cho người mới tiếp nhận dự án. Nội dung được tổng hợp từ mã nguồn, dữ liệu và roadmap hiện có; hiện trạng có thể thay đổi khi dự án tiếp tục phát triển.

## 1. Tổng quan

**Nhân Hà 3D Trafficverse** là ứng dụng web giáo dục an toàn giao thông, lấy địa bàn xã Nhân Hà, tỉnh Ninh Bình làm bối cảnh. Mục tiêu là giúp học sinh và người dân học quy tắc giao thông từ những tuyến đường, trường học và nút giao quen thuộc; đồng thời cho phép cộng đồng báo cáo các điểm cần chú ý.

- **Ứng dụng đang triển khai:** https://nhanhatrafficverse.lovable.app
- **Trang chủ dự án Lovable:** https://lovable.dev/projects/cd466d0c-c058-42f5-adde-4291514f2a09
- **Định hướng sản phẩm:** học sinh và người dân Nhân Hà đi lại an toàn trên những tuyến đường quen thuộc.
- **Chỉ số định hướng:** số người hoàn thành bài kiểm tra an toàn giao thông hoặc ôn GPLX mỗi tuần.
- **Địa bàn dữ liệu:** xã Nhân Hà hình thành từ Nhân Thịnh, Nhân Mỹ và Xuân Khê; diện tích 23,98 km², dân số 24.535 người theo dữ liệu nội bộ dự án. Xem nguồn và ghi chú trong `src/data/nhanha.ts`.

Trang `/about` trong ứng dụng là trang giới thiệu dành cho người dùng cuối. Tài liệu này ở thư mục gốc nhằm mô tả kỹ thuật và hướng dẫn tiếp nhận dự án.

## 2. Chức năng hiện có

### Bản đồ địa phương — `/map`

- Bản đồ tương tác Leaflet; mặc định dùng tile OpenStreetMap, có lớp ảnh vệ tinh Esri.
- Hiển thị ranh giới, đường chính, đường địa phương, trường học, chợ, trụ sở, khu dân cư, công trình công cộng và nút giao.
- Tìm kiếm không phân biệt dấu tiếng Việt; lọc theo danh mục và ba khu vực cũ: Nhân Thịnh, Nhân Mỹ, Xuân Khê.
- Bảng chi tiết địa điểm có ghi nguồn dữ liệu, gợi ý an toàn, liên kết Street View/Google Maps và bài học liên quan.
- Có thể xin vị trí thiết bị để hiển thị trên bản đồ; vị trí này chỉ được hiển thị cục bộ theo nội dung giao diện.
- Người đăng nhập có thể gửi báo cáo điểm nguy hiểm, chọn vị trí trực tiếp trên bản đồ và đính kèm ảnh JPG/PNG/WebP tối đa 5 MB. Báo cáo chỉ công khai sau khi quản trị viên duyệt.

### Học tập — `/learning` và `/learning/$slug`

Có **8 bài học**: đi bộ/qua đường, xe đạp, mũ bảo hiểm, biển báo, nút giao/đèn tín hiệu, điểm mù xe lớn, xe điện và điều kiện mưa/sương mù/ban đêm. Bài học gồm nội dung Markdown, ý chính và minh họa SVG/HTML; một số bài gắn với địa điểm Nhân Hà và bài kiểm tra.

Người dùng không cần đăng nhập để đọc bài. Đăng nhập cho phép đánh dấu hoàn thành và đồng bộ tiến độ.

### Kiểm tra kiến thức — `/quiz`

Có **7 bài quiz, 49 câu hỏi** về an toàn giao thông. Ứng dụng chấm điểm, hiển thị giải thích sau khi nộp, cho làm lại và yêu cầu đạt ít nhất 80%. Bản nháp câu trả lời được lưu trong `localStorage`; kết quả được lưu lên Supabase khi có tài khoản.

### Ôn GPLX — `/license`

- Bốn chương: hệ thống biển báo, quy tắc cơ bản, nhường đường tại nút giao, tình huống cơ bản.
- Có **80 câu luyện tập**, 20 câu/chương, lấy từ bộ 600 câu sát hạch được nêu trong ứng dụng; giữ số câu gốc và hình minh họa tương ứng khi có.
- Thư viện tra cứu có **197 hình biển báo** trích từ nguồn QCVN 41:2024/BGTVT.
- Bản nháp lưu trên thiết bị; kết quả có thể lưu và đồng bộ theo tài khoản.

### Đăng nhập và quản trị

- `/login`: đăng nhập/đăng ký bằng email và OAuth Google hoặc Lovable.
- `/admin`: route yêu cầu đăng nhập. Quản trị viên xem báo cáo, ảnh và duyệt/từ chối báo cáo.
- Vai trò quản trị được kiểm tra qua hàm Supabase `has_role`; giao diện ẩn chức năng quản trị với người không có quyền.

## 3. Hiện trạng 3D và AI

Tên, nội dung marketing và roadmap đề cập bản đồ số, mô phỏng 3D và trí tuệ nhân tạo. Tuy nhiên, trong mã nguồn hiện tại:

- Trang bản đồ đang dùng **Leaflet 2D**.
- `src/game/sim/traffic.ts` chứa mô hình mô phỏng giao thông thuần TypeScript (đèn tín hiệu, xe, người đi bộ và các kịch bản), nhưng chưa thấy route hoặc component giao diện gọi mô hình này.
- `src/assets/models/` hiện có các tệp metadata mang tên mô hình `.glb.asset.json`; chưa thấy luồng tải/dựng mô hình 3D trong các trang hiện tại.
- Có dependency và khai báo kiểu Lovable AI Gateway, nhưng chưa thấy lời gọi gateway trong luồng sản phẩm đang hiển thị.

Vì vậy nên xem 3D/AI là phần định hướng hoặc nền tảng chưa hoàn thiện, không nên giả định rằng người dùng hiện đã có tính năng mô phỏng 3D hay trợ lý AI. Kiểm tra lại các điểm này trước khi lập kế hoạch mở rộng.

## 4. Kiến trúc và công nghệ

- **Frontend:** React 19, TypeScript strict, Tailwind CSS v4, Radix UI/shadcn-style components, Lucide icons.
- **Framework ứng dụng:** TanStack Start + TanStack Router, định tuyến theo tên file trong `src/routes/`.
- **Dữ liệu truy vấn/cache:** TanStack Query.
- **Bản đồ:** Leaflet, với lớp trừu tượng provider tại `src/lib/map/provider.ts` và hiện thực tại `src/lib/map/leaflet-provider.ts`.
- **Backend-as-a-Service:** Supabase Auth, Postgres, Row Level Security và Supabase Storage.
- **Build/dev:** Vite theo cấu hình Lovable TanStack; server entry tại `src/server.ts`, Start middleware tại `src/start.ts`.
- **Kiểm thử:** Vitest + jsdom + Testing Library.
- **Package manager:** repository có `bun.lock` và cấu hình Bun. README hiện cũng mô tả cách cài bằng npm; nên ưu tiên Bun để giữ lockfile nhất quán.

Luồng ứng dụng ở mức cao:

1. `src/router.tsx` tạo router và một `QueryClient` riêng cho mỗi request SSR.
2. `src/routes/__root.tsx` dựng shell chung: điều hướng, `AuthProvider`, nội dung route qua `<Outlet />`, footer và thông báo.
3. Các trang đọc dữ liệu tĩnh từ `src/data/` hoặc truy vấn Supabase qua `src/integrations/supabase/client.ts`.
4. Các thao tác học tập, quiz và báo cáo nguy hiểm được gắn với user Supabase; RLS giới hạn quyền đọc/ghi.
5. `src/start.ts` gắn middleware xử lý lỗi, CSRF và xác thực cho server functions; `src/server.ts` bọc lỗi SSR để trả trang lỗi thân thiện.

### Những bảng dữ liệu Supabase chính

Theo migrations hiện có, backend dùng:

- `profiles`: hồ sơ người dùng.
- `user_roles`: vai trò `admin`, `moderator`, `user`.
- `lesson_progress`: tiến độ học theo user và slug bài học.
- `quiz_attempts`: lịch sử kết quả, câu trả lời và điểm.
- `hazard_reports`: vị trí, loại, mô tả, trạng thái duyệt và đường dẫn ảnh báo cáo.
- Storage bucket `hazard-photos`: ảnh báo cáo, có chính sách truy cập theo chủ sở hữu/quản trị viên và trạng thái duyệt.

Các chính sách RLS là một phần quan trọng của bảo mật dữ liệu, không chỉ là tiện ích của giao diện.

## 5. Dữ liệu bản đồ và nguồn

Dữ liệu nền được đóng gói cùng ứng dụng trong `src/data/nhanha-osm.json`; ngày tải được ghi là **2026-11-15**. Tệp hiện chứa:

- 137 điểm tọa độ ranh giới.
- 36 đoạn đường chính, 514 đường địa phương và 127 nút giao được suy ra từ mạng lưới đường.
- 9 POI từ OSM; dự án bổ sung 6 trường học tham khảo trong `src/data/schools-reference.ts`.

Các POI OSM gồm trường học, chợ, trụ sở, khu dân cư và công trình công cộng. Vị trí trường học bổ sung là gần đúng và được đánh dấu riêng là dữ liệu tham khảo, không giả làm dữ liệu OSM.

Mức “cần chú ý” của nút giao được tính từ cấp đường, số nhánh, đường dân sinh và khoảng cách tới trường/chợ. Đây là **ước tính phục vụ học tập, không phải dữ liệu tai nạn**. Báo cáo nguy hiểm do cộng đồng gửi chỉ được coi là đã xác minh sau khi quản trị viên duyệt.

Nguồn hiển thị trong ứng dụng:

- Bản đồ/đường/POI nền: © OpenStreetMap contributors.
- Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics.
- Ảnh thực tế: nhúng Google Maps/Street View khi có vùng phủ.
- Trường học tham khảo: danh bạ công khai và báo địa phương; liên kết nguồn nằm trong từng bản ghi.
- Câu hỏi GPLX và hình biển báo có nguồn tham khảo được dẫn trong trang ôn GPLX và dữ liệu.

## 6. Bản đồ mã nguồn

| Thư mục/tệp | Vai trò |
| --- | --- |
| `src/routes/` | Các route và giao diện trang; `README.md` trong thư mục mô tả quy ước file-based routing. |
| `src/components/layout/` | Điều hướng, footer và danh mục link chính. |
| `src/components/common/` | Trạng thái trang và giải thích tầng nguồn dữ liệu. |
| `src/components/learning/` | Hình minh họa bài học, thư viện biển báo và hình GPLX. |
| `src/components/map/` | Ảnh địa điểm, ảnh nguy hiểm và icon bản đồ. |
| `src/components/ui/` | Các component giao diện dùng lại. |
| `src/data/` | Bài học, quiz, dữ liệu bản đồ, câu GPLX và biển báo. |
| `src/hooks/` | Auth, breakpoint mobile, tiến độ học/kết quả quiz. |
| `src/integrations/` | Kết nối Supabase và Lovable. |
| `src/lib/` | Logic dùng chung: học tập, nguy cơ, ảnh, bản đồ, chuẩn hóa tìm kiếm và lỗi. |
| `src/game/sim/` | Logic mô phỏng giao thông thuần, chưa thấy được nối với trang hiện tại. |
| `src/assets/gplx/` | Hình câu hỏi và biển báo GPLX. |
| `src/assets/models/` | Metadata mô hình 3D. |
| `src/test/` | Unit/integration tests cho routing, ảnh báo cáo, GPLX và tiến độ học. |
| `drizzle/` | Cấu hình/migration PostgreSQL được ghi trong repository; xem lưu ý Lovable bên dưới trước khi thay đổi. |
| `supabase/` | Cấu hình dự án Supabase. |
| `roadmap.md` | Các mốc đã hoàn thành và việc còn mở. |
| `.lovable/north-star/north-star.md` | Mục tiêu sản phẩm và chỉ số định hướng. |

### Các tệp quan trọng nên biết

- `src/data/nhanha.ts`: kiểu dữ liệu, thông tin xã, phân loại dữ liệu, tính chiều dài đường và ước tính nguy cơ nút giao.
- `src/data/lessons.ts`, `src/data/quizzes.ts`, `src/data/license.ts`: nguồn nội dung học và chấm điểm.
- `src/hooks/use-auth.tsx`: session, vai trò và trạng thái đăng nhập.
- `src/hooks/use-study-progress.ts`: đọc/lưu tiến độ và kết quả Supabase.
- `src/lib/hazards.ts`, `src/lib/hazard-photos.ts`: truy vấn báo cáo và kiểm tra/đặt đường dẫn ảnh.
- `src/integrations/supabase/types.ts`: kiểu dữ liệu database được dùng ở client.
- `src/routeTree.gen.ts`: route tree sinh tự động, không sửa tay.

## 7. Chạy dự án và kiểm tra

Cần Bun hoặc Node.js/npm và cấu hình backend Supabase hợp lệ. Với Bun:

```sh
bun install
bun run dev
```

Các lệnh dự án:

```sh
bun run build
bun run build:dev
bun run preview
bun run lint
bun run test
bun run test:watch
```

Các biến môi trường mà client Supabase hiện đọc gồm `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY`; khi chạy SSR có fallback `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY`. `src/integrations/supabase/client.server.ts` yêu cầu `SUPABASE_SERVICE_ROLE_KEY` nếu được dùng cho thao tác server đặc quyền.

Giá trị thật phải được cấu hình trong môi trường/Lovable Secrets, không đưa vào mã nguồn hoặc tài liệu. **Không dùng service-role key trong trình duyệt.** Nếu ứng dụng báo thiếu biến, kiểm tra kết nối Supabase của môi trường trước khi sửa code.

Kiểm thử hiện có tập trung vào:

- route trang chủ được match;
- kiểm tra đầu vào và đường dẫn ảnh nguy hiểm;
- chấm điểm GPLX, số câu và hình minh họa;
- chọn điểm tốt nhất và khôi phục bản nháp quiz.

Hiện chưa thấy bộ test riêng cho bản đồ hoặc mô phỏng giao thông.

## 8. Roadmap và điểm cần chú ý khi tiếp nhận

`roadmap.md` đánh dấu đã hoàn thành: khung ứng dụng, bản đồ Nhân Hà, nội dung học/quiz, lưu tiến độ, 80 câu GPLX và gửi/duyệt ảnh báo cáo. Các mục còn mở gồm:

1. Mở rộng bản đồ sang xã giáp ranh có trường học, nêu rõ phạm vi và nguồn.
2. Chuẩn hóa thư viện biển báo theo QCVN, bảo đảm nguồn chính thức và độ bao phủ.
3. Mở rộng câu hỏi GPLX theo từng phần, có mức độ, chấm điểm, giải thích và làm lại.
4. Bổ sung kiểm thử quy tắc chấm điểm/bản đồ và kiểm tra responsive trên desktop/mobile.

Lưu ý khi thay đổi:

- Đây là dự án kết nối Lovable; tránh force-push hoặc viết lại lịch sử commit đã công bố.
- Lovable quản lý database và secrets. Theo `AGENTS.md`, **không tự sửa hoặc thêm migration/schema trong `drizzle/`/`supabase/migrations/`**; yêu cầu Lovable thực hiện thay đổi schema.
- Không sửa tệp sinh tự động, đặc biệt `src/routeTree.gen.ts`, các tệp Supabase/Lovable có header generated và `src/generated/`.
- Route mới phải theo quy ước TanStack file-based routing; không tạo `src/pages/` và không chỉnh `routeTree.gen.ts` bằng tay.
- Dữ liệu bản đồ và nội dung an toàn giao thông cần giữ rõ nguồn, độ chính xác và giới hạn. Không diễn đạt ước tính nguy cơ như thống kê tai nạn hoặc dữ liệu chính thức.
- Khi thêm lời gọi AI, giữ việc gọi model qua Lovable AI Gateway theo quy ước dự án; không đưa `LOVABLE_API_KEY` vào browser code.

## 9. Gợi ý thứ tự đọc cho người mới

1. Đọc `README.md`, `AGENTS.md`, `roadmap.md` và tài liệu này.
2. Xem `src/routes/__root.tsx`, `src/router.tsx`, sau đó route liên quan đến nhiệm vụ.
3. Đọc module dữ liệu/hook/service mà route sử dụng; xác định dữ liệu nào tĩnh và dữ liệu nào lấy từ Supabase.
4. Kiểm tra các chính sách RLS/migration hiện hữu trước khi thay đổi thao tác backend; không sửa schema ngoài quy trình Lovable.
5. Chạy test phù hợp (`bun run test`), lint (`bun run lint`) và build (`bun run build`) trước khi bàn giao.

