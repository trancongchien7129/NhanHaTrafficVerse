---
name: route-tanstack
description: Cách thêm, sửa, xóa trang (route) và liên kết giữa các trang trong dự án Nhân Hà 3D Trafficverse dùng TanStack Router/Start với định tuyến theo file. Hãy dùng skill này mỗi khi người dùng nhắc đến trang mới, đường dẫn URL, menu điều hướng, chuyển trang, trang cần đăng nhập, tiêu đề/SEO của trang, hoặc lỗi "not found".
---

# Thêm và sửa trang (TanStack Router / Start)

## Quy tắc cốt lõi
- **Mỗi file trong `src/routes/` là một trang.** Tên file quyết định địa chỉ URL.
- **Không tạo** `src/pages/`, `app/layout.tsx` hay các quy ước của Next.js/Remix. Khung chung duy nhất là `src/routes/__root.tsx`.
- **Không sửa** `src/routeTree.gen.ts`. File này tự sinh khi chạy `npm run dev` hoặc `npm run build`.
- Đọc thêm `src/routes/README.md` của dự án.

## Tên file → địa chỉ
| File | URL |
|---|---|
| `index.tsx` | `/` |
| `about.tsx` | `/about` |
| `learning.index.tsx` | `/learning` |
| `learning.$slug.tsx` | `/learning/:slug` (phần động, chỉ dùng `$`, không dùng ngoặc nhọn) |
| `_authenticated/admin.tsx` | `/admin`, nằm trong nhóm cần đăng nhập |

## Khuôn mẫu một trang
```tsx
// Trang giới thiệu dự án (địa chỉ /about)
import { createFileRoute } from "@tanstack/react-router";

// Khai báo trang: đường dẫn, thông tin <head> và component hiển thị
export const Route = createFileRoute("/about")({
  // Tiêu đề và mô tả hiện trên tab trình duyệt và khi chia sẻ link
  head: () => ({
    meta: [
      { title: "Giới thiệu — Nhân Hà 3D Trafficverse" },
      { name: "description", content: "Giới thiệu dự án an toàn giao thông Nhân Hà." },
    ],
  }),
  component: AboutPage,
});

// Component vẽ nội dung trang
function AboutPage() {
  return <main className="mx-auto max-w-4xl px-4 py-10">{/* Nội dung trang */}</main>;
}
```
Chuỗi trong `createFileRoute("...")` phải **khớp đường dẫn của file**. Sau khi tạo file, chạy `npm run dev` một lần để file `routeTree.gen.ts` được cập nhật.

## Liên kết giữa các trang
- Dùng `<Link to="/learning">` của TanStack, **không dùng** thẻ `<a href>` cho trang trong cùng web.
- Trang có tham số: `<Link to="/learning/$slug" params={{ slug: lesson.slug }}>`.
- Truyền thông tin qua URL: `<Link to="/map" search={{ q: "Trường học" }}>` (xem `map.tsx` dùng `validateSearch`).
- Đổi trang bằng code: dùng `useNavigate()`.

## Trang chỉ dành cho người đã đăng nhập
Đặt file **trong** `src/routes/_authenticated/`. Nhóm này đã kiểm tra đăng nhập và tự chuyển về `/login`. Trang quản trị cần thêm kiểm tra quyền admin; xem `_authenticated/admin.tsx` và skill `du-lieu-supabase`.

## Lấy dữ liệu trước khi hiện trang
Dùng `loader` để chuẩn bị dữ liệu, `notFound()` khi không có. Luôn định nghĩa thêm `errorComponent` và `notFoundComponent` bằng tiếng Việt (xem `learning.$slug.tsx`).

## Thêm vào menu
Danh sách mục menu nằm ở `src/components/layout/nav-items.ts`. Thêm một mục mới ở đó để hiện trên thanh điều hướng.

## Khi xong
- Trang có `head` (tiêu đề + mô tả) bằng tiếng Việt.
- Có chú thích tiếng Việt theo skill `chu-thich-tieng-viet`.
- Mở trang trên trình duyệt kiểm tra cả khi URL sai (hiện trang "không tìm thấy").
