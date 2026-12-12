---
name: chu-thich-tieng-viet
description: Quy tắc chú thích tiếng Việt cho mọi đoạn code trong dự án Nhân Hà 3D Trafficverse. Hãy dùng skill này mỗi khi viết, sửa, thêm hoặc refactor bất kỳ code nào (.ts, .tsx, .css), kể cả sửa nhỏ, vì chủ dự án không biết React/TypeScript và cần đọc hiểu từng đoạn code qua chú thích tiếng Việt.
---

# Chú thích tiếng Việt cho code

## Mục tiêu
Chủ dự án không biết React/TypeScript. Họ đọc chú thích để hiểu **đoạn code này làm gì**.
Mức chú thích đã chọn: **mỗi file, hàm/component/hook và khối code có 1 dòng chú thích "nó làm gì"**.
Không cần giải thích "vì sao" trừ khi có lý do đặc biệt và không rõ ràng (khi đó thêm tối đa 1 dòng).

## Chú thích ở đâu (bắt buộc)
1. **Đầu file**: 1 dòng nói file này để làm gì.
2. **Trước mỗi hàm, component, hook, type quan trọng**: 1 dòng nói nó làm gì.
3. **Trước mỗi khối logic**: `useState`, `useEffect`, `useMemo`, `useQuery`, `useMutation`, vòng lặp, `if` quan trọng, gọi Supabase, xử lý sự kiện (bấm nút, gửi form).
4. **Trong JSX (phần giao diện)**: chú thích mỗi vùng lớn (khối tiêu đề, danh sách, thanh điều hướng, hộp thoại) bằng `{/* ... */}`.
5. **Dữ liệu dạng danh sách lớn** (bài học, câu hỏi): chú thích 1 dòng ở đầu danh sách và 1 dòng giải thích ý nghĩa từng trường lạ trong `type`.

## Không cần chú thích
- Từng dòng `import` (chỉ cần 1 dòng nếu nhóm import có mục đích đặc biệt).
- Dòng hiển nhiên như `return null;`, đóng ngoặc, khai báo hằng số tự giải thích.
- `src/components/ui/` và các file tự sinh (`*.gen.ts`, `generated/`, `types.ts` của Supabase): **không thêm gì**.

## Cách viết chú thích
- Viết bằng **tiếng Việt có dấu**, ngắn gọn, một dòng (khoảng dưới 100 ký tự, khớp `printWidth: 100` của Prettier).
- Bắt đầu bằng **động từ**: "Lấy…", "Hiển thị…", "Kiểm tra…", "Lưu…", "Tính…".
- Nói **kết quả hoặc mục đích**, không nhắc lại tên hàm.
- Lần đầu dùng thuật ngữ React/TypeScript trong một file, thêm giải nghĩa ngắn trong ngoặc. Tra bảng ở `references/thuat-ngu.md`.
- Dùng `//` cho code thường, `{/* */}` trong JSX, `/** */` cho hàm xuất ra ngoài (export) để VS Code hiện gợi ý khi rê chuột.

## Ví dụ đúng (lấy từ hook của dự án)
```ts
// Hook đọc danh sách bài kiểm tra mà người dùng đã làm, lấy từ Supabase
export function useStudyAttempts() {
  // Lấy người đang đăng nhập (hook = hàm đặc biệt của React, tên luôn bắt đầu bằng "use")
  const { user } = useAuth();

  // Gọi Supabase và lưu kết quả vào bộ nhớ đệm của TanStack Query
  return useQuery({
    queryKey: ["quiz_attempts", user?.id], // khóa nhận diện dữ liệu trong bộ nhớ đệm
    enabled: !!user, // chỉ chạy khi đã đăng nhập
    queryFn: async () => {
      // Lấy tối đa 500 lần làm bài của người này, mới nhất xếp trước
      const { data, error } = await supabase
        .from("quiz_attempts")
        .select("quiz_id,score,total,created_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(500);
      // Có lỗi thì ném ra để TanStack Query hiển thị trạng thái lỗi
      if (error) throw error;
      return (data ?? []) as StudyAttempt[];
    },
  });
}
```

## Ví dụ đúng trong JSX
```tsx
return (
  <article className="mx-auto max-w-4xl px-4 py-10">
    {/* Nút quay lại danh sách bài học */}
    <Link to="/learning">← Tất cả bài học</Link>

    {/* Tiêu đề và mô tả ngắn của bài */}
    <h1>{lesson.title}</h1>

    {/* Danh sách ghi nhớ nhanh, mỗi ý một thẻ */}
    <ol>{lesson.keyPoints.map((point) => <li key={point}>{point}</li>)}</ol>
  </article>
);
```

## Ví dụ sai
```ts
// ❌ Nhắc lại tên hàm, không nói nó làm gì
// hàm useStudyAttempts
// ❌ Quá chung chung
// xử lý dữ liệu
// ❌ Tiếng Anh hoặc không dấu
// Get quiz attempts   /   Lay danh sach bai lam
```

## Khi sửa file đã có
- Chỉ thêm chú thích cho **code bạn viết mới hoặc đã sửa**, cộng với các hàm/khối lớn bạn đọc để sửa.
- **Không** viết lại chú thích tiếng Anh sẵn có hàng loạt, không format lại cả file (tránh diff khổng lồ, tránh xung đột khi đồng bộ với Lovable).
- Nếu chú thích cũ trở nên sai sau khi bạn sửa code, hãy sửa chú thích đó.
- Nếu chủ dự án nhờ "chú thích lại cả file", mới được làm cho toàn bộ file đó (và chỉ file đó).

## Tự kiểm tra trước khi xong
- Mỗi hàm/component/khối bạn thêm đều có 1 dòng tiếng Việt chưa?
- Chú thích còn đúng với code sau khi chỉnh sửa chưa?
- Chạy `npm run lint` để chắc chú thích không làm hỏng cú pháp.
