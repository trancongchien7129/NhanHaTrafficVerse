---
name: du-lieu-supabase
description: Cách đọc/ghi dữ liệu, đăng nhập, phân quyền và upload ảnh với Supabase và TanStack Query trong dự án Nhân Hà 3D Trafficverse, kèm các giới hạn cơ sở dữ liệu do Lovable quản lý. Hãy dùng skill này mỗi khi động đến lưu tiến độ, kết quả bài kiểm tra, báo cáo điểm nguy hiểm, ảnh tải lên, hồ sơ người dùng, đăng nhập/đăng xuất, quyền admin, hoặc bất kỳ chỗ nào gọi `supabase`.
---

# Dữ liệu với Supabase và TanStack Query

## Giới hạn quan trọng (đọc trước)
- Cơ sở dữ liệu do **Lovable quản lý**. **Không** thêm hay sửa `drizzle/` và `supabase/migrations/`.
  Cần thêm bảng/cột: **dừng lại**, mô tả bằng tiếng Việt cần thay đổi gì và vì sao, nhờ chủ dự án làm qua Lovable.
- **Không sửa** `src/integrations/supabase/types.ts` (tự sinh).
- **Không** đưa khóa bí mật (secret) vào code. Chỉ dùng khóa "publishable" qua biến môi trường `VITE_...` đã có.
- Code chạy ở server nằm trong file đặt tên `*.server.ts`. Không import `server-only` (ESLint sẽ báo lỗi).
- Quyền truy cập được bảo vệ bằng **RLS** ở cơ sở dữ liệu. Không "đi vòng" bằng cách lọc ở giao diện rồi tin vào nó.

## Dùng client nào
- Trong trình duyệt: `import { supabase } from "@/integrations/supabase/client";`
- Người đang đăng nhập: hook `useAuth()` từ `@/hooks/use-auth` (có `user`, `isAdmin`, `loading`, `displayName`, `signOut`).

## Mẫu đọc dữ liệu (`useQuery`)
Theo mẫu `src/hooks/use-study-progress.ts`:
```ts
// Hook đọc các bài học người dùng đã hoàn thành
export function useCompletedLessons() {
  // Lấy người đang đăng nhập
  const { user } = useAuth();

  return useQuery({
    queryKey: ["lesson_progress", user?.id], // khóa cache: đổi người dùng thì tải lại
    enabled: !!user, // chưa đăng nhập thì không gọi
    queryFn: async () => {
      // Lấy danh sách bài đã học của chính người này
      const { data, error } = await supabase
        .from("lesson_progress")
        .select("lesson_slug,completed_at")
        .eq("user_id", user!.id);
      // Có lỗi thì ném ra để giao diện hiện trạng thái lỗi
      if (error) throw error;
      return data ?? [];
    },
  });
}
```

## Mẫu ghi dữ liệu (`useMutation`)
Sau khi ghi thành công phải **làm mới cache** bằng `invalidateQueries` để giao diện cập nhật:
```ts
const mutation = useMutation({
  mutationFn: async (slug: string) => {
    // Chưa đăng nhập thì báo lỗi tiếng Việt
    if (!user) throw new Error("Bạn cần đăng nhập để lưu tiến độ.");
    // Lưu bài đã học; trùng (user, bài) thì cập nhật, không tạo thêm dòng
    const { error } = await supabase
      .from("lesson_progress")
      .upsert({ user_id: user.id, lesson_slug: slug }, { onConflict: "user_id,lesson_slug" });
    if (error) throw error;
  },
  // Thành công thì tải lại danh sách để giao diện cập nhật
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lesson_progress", user?.id] }),
});
```

## Quy tắc khi viết
1. Mỗi bảng, một hook riêng trong `src/hooks/`. Không gọi `supabase` rải rác trong component giao diện.
2. Luôn kiểm tra `error` sau mỗi lệnh gọi; không nuốt lỗi âm thầm.
3. Gọi hàm ghi từ nút bấm thì bọc `try/catch` và báo người dùng bằng `toast` (thư viện `sonner`) bằng tiếng Việt: `toast.success(...)`, `toast.error(...)`.
4. Dùng `.maybeSingle()` khi có thể không có dòng nào; `.single()` sẽ báo lỗi nếu rỗng.
5. Luôn giới hạn số dòng (`.limit(n)`) và chỉ `select` các cột cần dùng.
6. Tên bảng/cột phải khớp `types.ts`. Không đoán; mở file đó để kiểm tra.
7. Không để lộ dữ liệu người khác: mọi truy vấn dữ liệu cá nhân phải lọc theo `user_id` (RLS là lớp bảo vệ thứ hai, không phải lý do để bỏ lọc).

## Ảnh tải lên
Ảnh báo cáo điểm nguy hiểm nằm trong bucket `hazard-photos`, đường dẫn bắt đầu bằng **UUID của người dùng**. Logic kiểm tra ảnh (JPG/PNG/WebP, tối đa 5 MB) ở `src/lib/hazard-photos.ts` và có test ở `src/test/hazard-photos.test.ts`. Không thay đổi các quy tắc này nếu không được yêu cầu.

## Khi xong
Báo cho chủ dự án: đã đọc/ghi bảng nào, cột nào, ai được phép, và cách tự thử (đăng nhập → làm thao tác → tải lại trang xem còn dữ liệu không).
