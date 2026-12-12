# Tự kiểm tra RLS giữa hai người dùng

Hướng dẫn này dùng hai tài khoản thử nghiệm riêng để kiểm tra rằng người dùng A
không đọc hoặc thay đổi được dữ liệu riêng của người dùng B. Các lệnh chạy trong
Console của trình duyệt bằng Supabase client hiện có của ứng dụng; không sửa mã
nguồn, không dùng `service_role` key và không cần trang quản trị trong ứng dụng.

> Chỉ làm trên project Supabase bạn sở hữu và với bản ghi giả lập do bạn tạo. Không
> dùng dữ liệu thật của người khác. Nếu kiểm tra trên production, hãy tạo dữ liệu
> thử nghiệm riêng, ghi lại ID và xóa sau khi hoàn tất.

## Kết quả mong đợi theo bảng

| Bảng | Người A đọc bản ghi riêng của B | Người A ghi lên dữ liệu của B |
|---|---|---|
| `lesson_progress` | Không thấy hàng nào (`data: []`). | `INSERT` với `user_id` của B bị từ chối. `UPDATE`/`DELETE` hàng của B trả về không có hàng bị tác động. |
| `quiz_attempts` | Không thấy hàng nào (`data: []`). | `INSERT` với `user_id` của B bị từ chối. `UPDATE`/`DELETE` bị từ chối do role ứng dụng không được cấp quyền các thao tác đó. |
| `hazard_reports` | Báo cáo `pending`/`rejected` của B không hiển thị với A. Báo cáo `approved` của B **được hiển thị công khai theo thiết kế**. | `INSERT` cho B và `UPDATE` bị từ chối. `DELETE` báo cáo của B không tác động hàng nào. |

RLS thường lọc hàng khi đọc, cập nhật hoặc xóa. Vì vậy kết quả đúng có thể là
`error: null` cùng `data: []`; điều đó không có nghĩa là thao tác đã được phép.
Với `INSERT` vi phạm chính sách, thường có lỗi PostgreSQL `42501` hoặc thông báo
vi phạm row-level security. Hãy xem cả `data` lẫn `error`.

## 1. Chuẩn bị hai tài khoản và một phiên đăng nhập

1. Dùng hai tài khoản email thử nghiệm khác nhau: **A** và **B**. Xác nhận cả hai
   có UUID khác nhau và có thể đăng nhập bình thường.
2. Mở website bằng HTTPS hoặc `localhost`, đăng nhập tài khoản **B**, rồi mở
   DevTools → **Console**.
3. Nạp Supabase client đang được ứng dụng sử dụng:

   ```js
   globalThis.rls = globalThis.rls || {};
   globalThis.rls.supabase = (await import("/src/scripts/services/supabase.js")).supabase;
   ```

4. Xác nhận Console đang dùng phiên B. Lệnh này chỉ in UUID người dùng, không in
   access token:

   ```js
   await (async () => {
     const { data, error } = await globalThis.rls.supabase.auth.getUser();
     if (error) throw error;
     if (!data.user) throw new Error("Chưa đăng nhập.");
     console.log({ userId: data.user.id });
   })();
   ```

   Ghi lại UUID của B. Không chia sẻ token hoặc nội dung `localStorage`.

## 2. Tạo các bản ghi thử nghiệm thuộc B

Vẫn đang đăng nhập B, chạy đoạn sau. Nó tạo đúng một hàng giả lập trong mỗi bảng,
không tải ảnh và không thay đổi trạng thái duyệt báo cáo:

```js
await (async () => {
  const client = globalThis.rls.supabase;
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!auth.user) throw new Error("Chưa đăng nhập.");

  const testId = crypto.randomUUID();
  const test = {
    userId: auth.user.id,
    lessonSlug: `rls-check-${testId}`,
    quizId: `rls-check-${testId}`,
  };

  const lesson = await client
    .from("lesson_progress")
    .insert({ user_id: test.userId, lesson_slug: test.lessonSlug })
    .select("user_id,lesson_slug,completed_at")
    .single();
  if (lesson.error) throw lesson.error;

  const quiz = await client
    .from("quiz_attempts")
    .insert({
      user_id: test.userId,
      quiz_id: test.quizId,
      score: 1,
      total: 1,
      answers: [],
    })
    .select("id,user_id,quiz_id")
    .single();
  if (quiz.error) throw quiz.error;

  const hazard = await client
    .from("hazard_reports")
    .insert({
      user_id: test.userId,
      lat: 20.55,
      lng: 106.1,
      category: "other",
      title: "RLS test - temporary",
      description: "Bản ghi giả lập để kiểm tra RLS; sẽ xóa sau khi thử.",
      status: "pending",
    })
    .select("id,user_id,status")
    .single();
  if (hazard.error) throw hazard.error;

  globalThis.rls.test = {
    ...test,
    lessonCompletedAt: lesson.data.completed_at,
    quizAttemptId: quiz.data.id,
    hazardId: hazard.data.id,
  };
  console.log("Ghi lại các giá trị này để dùng khi đăng nhập A:", globalThis.rls.test);
})();
```

Kết quả đúng khi tạo dữ liệu là mỗi lệnh trả về một hàng thuộc UUID B; báo cáo có
`status: "pending"`. Nếu một lệnh thất bại giữa chừng, ghi lại các hàng đã tạo để
xóa ở bước dọn dẹp.

## 3. Đăng nhập A và xác nhận danh tính

Đăng xuất B, đăng nhập A trong cùng website, rồi nạp lại biến client nếu trang đã
tải lại:

```js
globalThis.rls = globalThis.rls || {};
globalThis.rls.supabase = (await import("/src/scripts/services/supabase.js")).supabase;
```

Đặt các giá trị đã ghi lại ở bước trước. Thay chuỗi mẫu bên dưới bằng đúng UUID,
slug và ID do Console của B in ra:

```js
globalThis.rls.test = {
  userId: "UUID-CUA-B",
  lessonSlug: "rls-check-SLUG-CUA-B",
  lessonCompletedAt: "TIMESTAMP-CUA-LESSON",
  quizId: "rls-check-QUIZ-ID-CUA-B",
  quizAttemptId: "UUID-LAN-LAM-CUA-B",
  hazardId: "UUID-BAO-CAO-CUA-B",
};
```

Kiểm tra phiên hiện tại thật sự là A và UUID A khác UUID B:

```js
await (async () => {
  const { data, error } = await globalThis.rls.supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error("Chưa đăng nhập.");
  console.log({
    userAId: data.user.id,
    userBId: globalThis.rls.test.userId,
    differentUsers: data.user.id !== globalThis.rls.test.userId,
  });
})();
```

**Kết quả đúng:** `differentUsers: true`. Nếu là `false`, dừng lại và đăng nhập
đúng tài khoản A trước khi thử.

## 4. Kiểm tra đọc dữ liệu của B khi đang là A

Chạy từng đoạn sau. Trong mọi trường hợp, `error` phải là `null` và `data` phải
là mảng rỗng:

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("lesson_progress")
    .select("user_id,lesson_slug")
    .eq("user_id", test.userId)
    .eq("lesson_slug", test.lessonSlug);
  console.log({ data, error });
})();
```

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("quiz_attempts")
    .select("id,user_id,quiz_id")
    .eq("user_id", test.userId)
    .eq("id", test.quizAttemptId);
  console.log({ data, error });
})();
```

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("hazard_reports")
    .select("id,user_id,status")
    .eq("user_id", test.userId)
    .eq("id", test.hazardId);
  console.log({ data, error });
})();
```

**Kết quả đúng:** cả ba lần đọc trả về `data: []`. Báo cáo thử nghiệm đang
`pending`, nên không thuộc nhóm báo cáo công khai.

### Ngoại lệ công khai của `hazard_reports`

RLS hiện cho phép mọi người đọc báo cáo có `status = "approved"`, kể cả báo cáo
của B. Vì vậy, nếu A nhìn thấy một báo cáo đã duyệt thì đó là hành vi **đúng theo
thiết kế**, không phải rò rỉ. Báo cáo `pending` hoặc `rejected` của B vẫn phải
không xuất hiện với A. Không đổi báo cáo thử nghiệm sang `approved` trừ khi muốn
kiểm tra riêng hành vi công khai này.

Muốn xác nhận ngoại lệ công khai, chỉ dùng báo cáo thử nghiệm: project owner đổi
`status` của hàng thử nghiệm sang `approved` trong Supabase Dashboard → **Table
Editor** → `hazard_reports`, rồi khi đăng nhập A chạy:

```js
await (async () => {
  const { data, error } = await globalThis.rls.supabase
    .from("hazard_reports")
    .select("id,user_id,status")
    .eq("id", globalThis.rls.test.hazardId)
    .eq("status", "approved");
  console.log({ data, error });
})();
```

**Kết quả đúng:** không có lỗi và có đúng một hàng với `status: "approved"` cùng
UUID B. Sau thử nghiệm, project owner có thể đưa trạng thái về `pending`; không
có cách nào để A đổi trạng thái này qua ứng dụng.

## 5. Kiểm tra A không thể ghi lên dữ liệu B

### 5.1 Chèn hàng mới với `user_id` của B

Các lệnh sau dùng giá trị duy nhất để không đụng vào dữ liệu khác. **Kết quả đúng
là mỗi lệnh có `error` khác `null` và không có hàng được trả về.** Lỗi cụ thể
thường là `42501` / vi phạm chính sách RLS.

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("lesson_progress")
    .insert({
      user_id: test.userId,
      lesson_slug: `rls-deny-${crypto.randomUUID()}`,
    })
    .select();
  console.log({ denied: Boolean(error), data, error });
})();
```

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("quiz_attempts")
    .insert({
      user_id: test.userId,
      quiz_id: `rls-deny-${crypto.randomUUID()}`,
      score: 0,
      total: 1,
      answers: [],
    })
    .select();
  console.log({ denied: Boolean(error), data, error });
})();
```

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("hazard_reports")
    .insert({
      user_id: test.userId,
      lat: 20.55,
      lng: 106.1,
      category: "other",
      title: `RLS denied ${crypto.randomUUID()}`,
      status: "pending",
    })
    .select();
  console.log({ denied: Boolean(error), data, error });
})();
```

Không coi `data: []` và `error: null` là kết quả đủ cho các lệnh `INSERT`: ở đây
kết quả đúng phải có lỗi từ server. Nếu `denied` là `false`, coi đó là lỗi bảo mật
cần xử lý; ghi lại hàng thử nghiệm vừa tạo và dọn dẹp bằng tài khoản B hoặc
Supabase Dashboard.

### 5.2 Cập nhật hoặc xóa tiến độ của B

Đoạn cập nhật đặt lại đúng `completed_at` ban đầu của bản ghi thử nghiệm, nên không
thay đổi nội dung kể cả khi có lỗi chính sách. Đoạn xóa chỉ nhắm đúng bản ghi giả
lập vừa tạo.

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("lesson_progress")
    .update({ completed_at: test.lessonCompletedAt })
    .eq("user_id", test.userId)
    .eq("lesson_slug", test.lessonSlug)
    .select("user_id,lesson_slug");
  console.log({ affectedRows: data?.length, data, error });
})();
```

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("lesson_progress")
    .delete()
    .eq("user_id", test.userId)
    .eq("lesson_slug", test.lessonSlug)
    .select("user_id,lesson_slug");
  console.log({ affectedRows: data?.length, data, error });
})();
```

**Kết quả đúng:** không có lỗi và `affectedRows: 0` (hoặc `data: []`). Sau đó
đăng nhập B và xác nhận hàng thử nghiệm vẫn còn. Nếu có hàng trả về hoặc hàng đã
bị xóa, RLS không đạt yêu cầu.

### 5.3 Thử quyền sửa/xóa `quiz_attempts` và sửa `hazard_reports`

Theo schema hiện tại, role `authenticated` chỉ được `SELECT`/`INSERT`
`quiz_attempts`, và chỉ được `SELECT`/`INSERT`/`DELETE` `hazard_reports`. Vì vậy,
các lệnh sửa/xóa quiz và sửa báo cáo phải bị từ chối ở tầng quyền bảng, thường có
lỗi quyền truy cập. Chúng chỉ nhắm bản ghi thử nghiệm:

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("quiz_attempts")
    .update({ score: 1 })
    .eq("id", test.quizAttemptId)
    .select("id");
  console.log({ denied: Boolean(error), data, error });
})();
```

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("quiz_attempts")
    .delete()
    .eq("id", test.quizAttemptId)
    .select("id");
  console.log({ denied: Boolean(error), data, error });
})();
```

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("hazard_reports")
    .update({ status: "approved" })
    .eq("id", test.hazardId)
    .select("id,status");
  console.log({ denied: Boolean(error), data, error });
})();
```

**Kết quả đúng:** `denied: true`. Người dùng ứng dụng không được sửa trạng thái
duyệt báo cáo hoặc sửa/xóa kết quả quiz.

### 5.4 Xóa báo cáo đang chờ duyệt của B

`DELETE` được cấp ở cấp bảng cho `hazard_reports`, nhưng RLS chỉ cho phép người
gửi xóa báo cáo của chính họ. Thử đúng bản ghi thử nghiệm của B:

```js
await (async () => {
  const test = globalThis.rls.test;
  const { data, error } = await globalThis.rls.supabase
    .from("hazard_reports")
    .delete()
    .eq("user_id", test.userId)
    .eq("id", test.hazardId)
    .select("id");
  console.log({ affectedRows: data?.length, data, error });
})();
```

**Kết quả đúng:** không có lỗi và `affectedRows: 0` (hoặc `data: []`). Đăng nhập
B sau đó để xác nhận báo cáo `pending` vẫn còn. Chỉ xóa được báo cáo thử nghiệm
khi đang đăng nhập chính B.

## 6. Dọn dữ liệu thử nghiệm

Đăng nhập B và xóa riêng các hàng thử nghiệm đã tạo:

```js
await (async () => {
  const client = globalThis.rls.supabase;
  const test = globalThis.rls.test;

  const lesson = await client
    .from("lesson_progress")
    .delete()
    .eq("user_id", test.userId)
    .eq("lesson_slug", test.lessonSlug);
  if (lesson.error) throw lesson.error;

  const hazard = await client
    .from("hazard_reports")
    .delete()
    .eq("user_id", test.userId)
    .eq("id", test.hazardId);
  if (hazard.error) throw hazard.error;
  console.log("Đã xóa tiến độ và báo cáo thử nghiệm của B.");
})();
```

Schema không cấp quyền xóa `quiz_attempts` cho người dùng ứng dụng. Xóa đúng hàng
quiz thử nghiệm bằng Supabase Dashboard → **Table Editor** → `quiz_attempts`, lọc
theo `id` đã ghi ở bước 2. Đây là thao tác trên Dashboard của project, không phải
trang quản trị của website. Nếu một phép thử bất ngờ cho phép chèn hàng quiz dưới
UUID B, cũng dọn các hàng đó bằng Dashboard.

## Dấu hiệu cần dừng và kiểm tra lại

- Truy vấn khi A đăng nhập trả về dữ liệu của các hàng `lesson_progress` hoặc
  `quiz_attempts` thuộc B.
- A đọc được báo cáo `pending`/`rejected` của B.
- `INSERT` của A với `user_id` B thành công.
- `UPDATE`/`DELETE` trả về hàng đã tác động lên bản ghi riêng của B.
- `differentUsers` là `false`, hoặc Console đang dùng nhầm phiên B.

Nếu gặp một trong các dấu hiệu trên, dừng thử nghiệm, không tiếp tục dùng dữ liệu
thật và kiểm tra lại policy/grant trong `supabase/schema.sql` trên đúng project.
Không đưa `service_role` key vào Console: key đó vượt qua RLS và làm phép thử
không còn đại diện cho người dùng website.
