# Quy tắc chung cho dự án Nhân Hà 3D Trafficverse

## Người làm dự án là ai
Chủ dự án **không biết React và TypeScript**. Họ đọc và kiểm tra code mà agent viết.
Vì vậy code phải **dễ hiểu trước, gọn sau**. Luôn trả lời bằng **tiếng Việt**.

## Công nghệ của dự án
TanStack Start + TanStack Router (trang theo file trong `src/routes/`), React 19, TypeScript (rất chặt),
Tailwind 4, shadcn/ui, TanStack Query, Supabase, Leaflet (bản đồ), Three.js (mô phỏng 3D), Vitest (test).

## 5 quy tắc luôn áp dụng
1. **Chú thích tiếng Việt**: mỗi file, hàm, component, hook và khối logic có 1 dòng chú thích nói nó làm gì.
   Chi tiết xem skill `chu-thich-tieng-viet`.
2. **Code dễ đọc**: tên đầy đủ (không viết tắt `l`, `k`, `qc`), hàm ngắn, tách file khi dài.
   Chi tiết xem skill `viet-code-de-doc`.
3. **Không sửa các file bị cấm** (xem danh sách bên dưới).
4. **Làm xong phải kiểm tra**: chạy lint, test, build rồi mới báo xong. Xem skill `kiem-tra-va-bao-cao`.
5. **Báo cáo cho người không biết code**: nói rõ đã sửa file nào, để làm gì, cách tự thử trên trình duyệt.

## File và thư mục KHÔNG được sửa
- `src/routeTree.gen.ts` và mọi file có dòng đầu ghi "automatically generated" (tự sinh).
- `src/generated/`, `src/integrations/supabase/types.ts`.
- `drizzle/` và `supabase/migrations/` (cơ sở dữ liệu do Lovable quản lý; cần đổi thì báo cho chủ dự án).
- `src/components/ui/` (thư viện shadcn/ui): chỉ thêm component mới khi được yêu cầu, không viết lại cái có sẵn.
- Khối `<!-- LOVABLE:BEGIN -->` ... `<!-- LOVABLE:END -->` trong `AGENTS.md` và thư mục `.lovable/`.
- Không đưa khóa bí mật (secret, API key) vào code. Không rewrite lịch sử git (force push, rebase, amend).

## Các skill có sẵn (nằm trong `.github/skills/`)
| Skill | Dùng khi |
|---|---|
| `chu-thich-tieng-viet` | Mọi lúc viết hoặc sửa code |
| `viet-code-de-doc` | Mọi lúc viết hoặc sửa code |
| `route-tanstack` | Thêm hoặc sửa trang, đường dẫn (URL) |
| `du-lieu-supabase` | Đọc/ghi dữ liệu, đăng nhập, phân quyền |
| `giao-dien-tailwind` | Làm hoặc sửa giao diện |
| `noi-dung-hoc-tap` | Thêm bài học, câu hỏi, biển báo |
| `kiem-tra-va-bao-cao` | Trước khi báo hoàn thành |
