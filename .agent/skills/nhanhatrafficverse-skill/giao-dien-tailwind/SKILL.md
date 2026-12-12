---
name: giao-dien-tailwind
description: Cách làm và sửa giao diện bằng Tailwind CSS 4, shadcn/ui và các class dùng chung của dự án Nhân Hà 3D Trafficverse (Button, Badge, panel, label-mono, màu primary, trạng thái tải/lỗi/rỗng, responsive điện thoại). Hãy dùng skill này mỗi khi tạo hoặc chỉnh giao diện, màu sắc, khoảng cách, bố cục, nút, thẻ, form, hoặc khi người dùng nói "đẹp hơn", "sửa giao diện", "chạy tốt trên điện thoại".
---

# Làm giao diện (Tailwind + shadcn/ui)

## Dùng lại cái có sẵn trước khi tự viết
| Cần | Dùng |
|---|---|
| Nút | `Button` từ `@/components/ui/button` (biến thể `signal`, `subtle`, ...) |
| Nhãn nhỏ | `Badge` từ `@/components/ui/badge` (biến thể `signal`, `success`, `muted`, ...) |
| Hộp thoại, tab, form, bảng... | Component trong `src/components/ui/` |
| Đang tải / lỗi / rỗng | `LoadingScreen`, `ErrorState`, `EmptyState` trong `src/components/common/states.tsx` |
| Tiêu đề trang | `PageHeader` trong `states.tsx` |
| Biểu tượng | `lucide-react` |
| Gộp class có điều kiện | hàm `cn()` từ `@/lib/utils` |
| Thông báo nổi | `toast` từ `sonner` |

Class dùng chung đã định nghĩa trong `src/styles.css`: `panel` (thẻ có viền), `label-mono` (nhãn chữ nhỏ), `glass`, `text-signal`, ... Hãy dùng lại thay vì tạo màu hoặc kiểu mới.
Màu dùng token (`bg-primary`, `text-muted-foreground`, `border-border`), **không** dùng mã màu cố định như `#3b82f6`.

## Không sửa `src/components/ui/`
Đây là thư viện shadcn/ui sinh sẵn. Muốn khác đi thì bọc lại trong component của dự án (`src/components/...`) hoặc truyền `className`. Chỉ thêm component shadcn mới khi được yêu cầu.

## Giữ chuỗi `className` dễ đọc
- Quá khoảng **8–10 class** trên một phần tử thì cân nhắc tách thành component nhỏ có tên rõ nghĩa.
- **Tránh** cú pháp khó như `[&_h2]:mt-10 [&_li]:ml-5...` chồng chất. Nếu cần định dạng nội dung Markdown, tạo một component riêng (ví dụ `MarkdownContent`) và chú thích nó.
- Xuống dòng, nhóm class theo ý (bố cục → khoảng cách → màu → chữ) bằng `cn(...)`:
```tsx
<div
  className={cn(
    "flex items-center gap-3", // bố cục
    "rounded-lg p-4", // khoảng cách và bo góc
    isActive && "bg-primary/10 text-primary", // chỉ áp dụng khi đang chọn
  )}
>
```

## Responsive (điện thoại là chính)
Người dùng chính là học sinh và người dân dùng điện thoại.
- Viết bố cục cho màn hình nhỏ trước, thêm `sm:`, `md:`, `lg:` cho màn hình lớn hơn.
- Vùng bấm tối thiểu khoảng 40×40 px. Chữ thân bài không nhỏ hơn `text-sm`.
- Bảng rộng đặt trong khung `overflow-x-auto`.
- Kiểm tra bằng chế độ thiết bị di động của trình duyệt (F12 → biểu tượng điện thoại).

## Trợ năng (accessibility)
- Ảnh có `alt` mô tả bằng tiếng Việt.
- Nút chỉ có biểu tượng thì có `aria-label` tiếng Việt.
- Vùng lớn có `aria-label` (ví dụ `<section aria-label="Ghi nhớ nhanh">`).
- Không chỉ dùng màu để truyền thông tin (thêm chữ hoặc biểu tượng).

## Nội dung chữ trên giao diện
Mọi chữ người dùng nhìn thấy viết bằng **tiếng Việt có dấu**, giọng thân thiện, ngắn gọn. Thông báo lỗi nói rõ phải làm gì tiếp theo ("Hãy thử lại sau khi kiểm tra kết nối").

## Khi xong
- Chú thích tiếng Việt cho từng vùng giao diện lớn bằng `{/* ... */}`.
- Hướng dẫn chủ dự án mở trang nào, xem ở đâu, thử trên điện thoại ra sao.
