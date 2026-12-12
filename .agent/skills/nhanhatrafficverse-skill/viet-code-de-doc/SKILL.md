---
name: viet-code-de-doc
description: Quy tắc viết code React/TypeScript dễ đọc cho người không biết lập trình web trong dự án Nhân Hà 3D Trafficverse (đặt tên, độ dài hàm, tách file, tránh cú pháp khó, giới hạn TypeScript chặt). Hãy dùng skill này mỗi khi tạo hoặc sửa component, hook, hàm tiện ích, hoặc khi file đang dài và khó đọc, kể cả khi người dùng không nhắc đến "dễ đọc".
---

# Viết code dễ đọc

Nguyên tắc: **đơn giản và rõ ràng quan trọng hơn ngắn gọn và "thông minh"**. Người đọc không biết React/TypeScript.

## 1. Đặt tên đầy đủ, bằng tiếng Anh, có nghĩa
Tên biến, hàm, component viết bằng tiếng Anh (chuẩn của dự án), không viết tắt. Nội dung hiển thị cho người dùng vẫn bằng tiếng Việt.

| Không nên | Nên |
|---|---|
| `l`, `x`, `k`, `f` | `lesson`, `point`, `feature` |
| `qc`, `hazardsQ` | `queryClient`, `hazardsQuery` |
| `idx`, `prev`, `cats` | `lessonIndex`, `previousLesson`, `selectedCategories` |
| `handle()` | `handleSubmitReport()` |

- Hàm trả đúng/sai đặt tên bắt đầu bằng `is`, `has`, `can` (ví dụ `isLessonCompleted`).
- Hàm xử lý sự kiện bắt đầu bằng `handle` (ví dụ `handleSaveClick`).
- Hook bắt buộc bắt đầu bằng `use`. Component bắt đầu bằng chữ hoa.

## 2. Hàm và component ngắn, làm một việc
- Một hàm nên dưới khoảng **40 dòng**. Một component dưới khoảng **150 dòng**.
- Một file nên dưới khoảng **300 dòng**. Vượt quá thì tách ra.
- File `src/routes/map.tsx` (hơn 800 dòng) là ví dụ cần tách. Khi sửa file này, **ưu tiên đưa phần mới vào file riêng** (ví dụ `src/components/map/...`) thay vì làm nó dài thêm.
- Nếu một component có nhiều `useState`/`useEffect`, cân nhắc gom logic vào một hook riêng trong `src/hooks/`.

## 3. Mỗi nơi một việc
| Loại code | Đặt ở |
|---|---|
| Trang (ứng với URL) | `src/routes/` |
| Mảnh giao diện tái sử dụng | `src/components/<nhóm>/` |
| Logic đọc/ghi dữ liệu (hook) | `src/hooks/` |
| Hàm tính toán thuần (không giao diện) | `src/lib/` |
| Dữ liệu cố định (bài học, câu hỏi) | `src/data/` |

Hàm thuần trong `src/lib/` rất dễ viết test, nên đặt logic chấm điểm, lọc, tính toán ở đó.

## 4. Tránh cú pháp khó đọc
- Không lồng ba toán tử `? :` trở lên. Dùng `if` hoặc tách ra biến có tên.
- Không dùng `reduce` phức tạp; dùng vòng `for...of` và biến có tên.
- Không dùng `!` (cam kết không rỗng) nếu có thể kiểm tra `if (!user) return;` trước.
- Không dùng `as` ép kiểu khi có thể khai báo kiểu đúng ngay từ đầu.
- Không dùng `any`.
- Không viết một dòng làm quá nhiều việc. Tách thành các biến trung gian có tên rõ nghĩa.
- Hạn chế viết tắt kiểu `&&` trong JSX khi điều kiện phức tạp. Đặt điều kiện ra biến có tên (`const canShowReport = ...`).

## 5. Biến trung gian có tên
```tsx
// ❌ Khó hiểu
{user && !loading && data?.filter((d) => d.approved).length > 0 && <List items={data} />}

// ✅ Dễ hiểu
const approvedItems = (data ?? []).filter((item) => item.approved);
const canShowList = user !== null && !loading && approvedItems.length > 0;
{canShowList && <List items={approvedItems} />}
```

## 6. TypeScript trong dự án này rất chặt
`tsconfig.json` bật `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`. Hệ quả cần nhớ:
- Lấy phần tử mảng `items[0]` cho kiểu `T | undefined`. Phải kiểm tra trước khi dùng.
- Trường tùy chọn `field?: string` không nhận `undefined` tường minh; bỏ hẳn trường đó hoặc khai báo `field?: string | undefined`.
- Truy cập `object["key"]` bằng ngoặc vuông với kiểu index signature (dùng đúng cú pháp, không `object.key`).

## 7. Xử lý lỗi và trạng thái rõ ràng
Mỗi chỗ gọi dữ liệu phải xử lý đủ 3 trạng thái: **đang tải**, **lỗi**, **không có dữ liệu**. Dự án có sẵn `LoadingScreen`, `ErrorState`, `EmptyState` trong `src/components/common/states.tsx`; hãy dùng lại.

## 8. Phạm vi thay đổi
- Chỉ sửa những gì được yêu cầu. Không "tiện tay" tái cấu trúc phần khác.
- Không thêm thư viện mới khi chưa hỏi chủ dự án. Nếu thật cần, giải thích bằng tiếng Việt vì sao, cài gì, tác dụng gì.
- Dùng đường dẫn tắt `@/` (ví dụ `@/lib/utils`) thay vì `../../..`.
- Prettier: ngoặc kép, có dấu chấm phẩy, `printWidth: 100`, dấu phẩy cuối (`trailingComma: all`).

## Danh sách kiểm tra nhanh
- [ ] Tên biến đọc lên hiểu ngay, không viết tắt
- [ ] Hàm/component/file không quá dài
- [ ] Không `any`, hạn chế `!` và `as`
- [ ] Đủ 3 trạng thái: đang tải, lỗi, rỗng
- [ ] Có chú thích tiếng Việt (xem skill `chu-thich-tieng-viet`)
