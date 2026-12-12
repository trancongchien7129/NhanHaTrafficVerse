---
name: kiem-tra-va-bao-cao
description: Quy trình kiểm tra (lint, test, build) và cách báo cáo bằng tiếng Việt dễ hiểu cho người không biết lập trình trước khi kết thúc bất kỳ thay đổi code nào trong dự án Nhân Hà 3D Trafficverse. Hãy dùng skill này mỗi khi sắp báo "đã xong", "đã sửa", "đã thêm", hoặc khi chủ dự án hỏi "đã làm gì", "làm sao thử", "có lỗi không".
---

# Kiểm tra trước khi xong, và báo cáo cho người không biết code

## Bước 1: Chạy kiểm tra (theo thứ tự)
Chạy trong thư mục gốc dự án. Dự án có `bun.lock` nhưng README ghi `npm`; dùng lệnh nào đang chạy được trên máy chủ dự án (thường `npm run ...`).

| Lệnh | Kiểm tra gì |
|---|---|
| `npm run lint` | Lỗi cú pháp, quy tắc React hooks, định dạng |
| `npm run test` | Các bài test (Vitest) |
| `npm run build` | Dự án có đóng gói được không (bắt cả lỗi kiểu TypeScript) |

- Lệnh nào **lỗi**: đọc lỗi, sửa, chạy lại. Không báo xong khi còn lỗi.
- **Không** tắt quy tắc ESLint, không thêm `@ts-ignore`, không xóa hay làm yếu test chỉ để cho qua.
- Nếu lỗi **có sẵn từ trước** và không liên quan thay đổi của bạn, nói rõ điều đó, đừng tự ý sửa rộng.
- Nếu không chạy được lệnh (thiếu quyền, thiếu cài đặt), nói thẳng là **chưa kiểm tra được** và vì sao.

## Bước 2: Soát lại thay đổi
- [ ] Không sửa file bị cấm (`routeTree.gen.ts`, `generated/`, `drizzle/`, `supabase/migrations/`, `components/ui/`, `types.ts` của Supabase, khối Lovable trong `AGENTS.md`).
- [ ] Không có khóa bí mật trong code.
- [ ] Mọi đoạn code mới có chú thích tiếng Việt 1 dòng (skill `chu-thich-tieng-viet`).
- [ ] Không để lại `console.log` gỡ lỗi, code bị tắt (comment out), hay file tạm.
- [ ] Chỉ thay đổi những gì được yêu cầu.
- [ ] Nội dung giao diện bằng tiếng Việt có dấu.

## Bước 3: Báo cáo bằng tiếng Việt, cho người không biết code
Báo cáo ngắn gọn, đủ 4 phần, **không dùng thuật ngữ khi chưa giải thích**:

```
**Đã làm:** (1–3 câu: người dùng sẽ thấy gì khác trên web)

**Các file đã đổi:**
- `đường/dẫn/file.tsx`: (một câu: file này đổi gì, để làm gì)

**Cách tự thử:**
1. Chạy `npm run dev`, mở địa chỉ hiện ra (thường http://localhost:3000 hoặc 5173)
2. Vào trang ... bấm ...
3. Bạn sẽ thấy ...

**Kết quả kiểm tra:** lint ✅/❌, test ✅/❌ (x bài), build ✅/❌
**Cần bạn quyết định / lưu ý:** (nếu có, ví dụ cần Lovable đổi cơ sở dữ liệu)
```

## Nguyên tắc báo cáo
- **Trung thực**: chưa chạy thì nói chưa chạy; có phần chưa làm xong thì nói rõ phần nào.
- Nếu thay đổi cần chủ dự án làm thêm gì (nhờ Lovable đổi cơ sở dữ liệu, cung cấp tài liệu nguồn...), nói ở mục cuối, rõ ràng.
- Nếu có nhiều cách làm, chọn cách đơn giản nhất và nói ngắn gọn vì sao; không đưa ra danh sách tùy chọn dài.
- Đề xuất bước tiếp theo tối đa 1–2 ý, không tự làm thêm ngoài phạm vi.

## Về git
- Chỉ commit khi chủ dự án yêu cầu. Thông điệp commit bằng tiếng Việt, ngắn gọn, nói rõ làm gì.
- **Không** force push, rebase hay amend các commit đã đẩy lên (Lovable đồng bộ qua lịch sử git).
- Giữ nhánh luôn chạy được, vì commit đẩy lên sẽ đồng bộ về Lovable.
