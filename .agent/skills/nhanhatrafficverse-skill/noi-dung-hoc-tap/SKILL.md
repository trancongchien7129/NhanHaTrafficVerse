---
name: noi-dung-hoc-tap
description: Cách thêm hoặc sửa bài học, câu hỏi kiểm tra, câu ôn GPLX và thư viện biển báo trong dự án Nhân Hà 3D Trafficverse (src/data/lessons.ts, quizzes.ts, license.ts, road-signs). Hãy dùng skill này mỗi khi người dùng nhắc đến bài học mới, câu hỏi mới, đáp án, biển báo, đề ôn GPLX, nội dung học, chính tả nội dung, hoặc muốn nhập dữ liệu từ tài liệu vào web.
---

# Thêm nội dung học tập

## Nguyên tắc nội dung
- Nội dung bằng **tiếng Việt có dấu**, đúng pháp luật giao thông Việt Nam (Luật, QCVN về báo hiệu đường bộ).
- **Không bịa** nội dung luật, số liệu, tên biển báo. Chỉ chuyển dữ liệu **từ tài liệu chủ dự án cung cấp** hoặc nguồn chính thức. Không có nguồn thì **hỏi lại**, không tự điền.
- Gắn nguồn khi có thể (tên văn bản, mục, năm), vì roadmap của dự án yêu cầu nội dung có nguồn rõ ràng.
- Giữ giọng văn dễ hiểu cho học sinh và người dân.

## Bài học (`src/data/lessons.ts`)
Mỗi bài là một đối tượng theo kiểu `Lesson`:
| Trường | Ý nghĩa |
|---|---|
| `slug` | Mã trong URL, chữ thường không dấu, nối bằng gạch ngang (`di-bo-an-toan`). **Duy nhất, không đổi** sau khi đã dùng (tiến độ người dùng lưu theo slug) |
| `title`, `summary` | Tiêu đề và mô tả ngắn |
| `level` | `"Cơ bản"` hoặc `"Nâng cao"` |
| `minutes` | Thời gian đọc (phút) |
| `keyPoints` | Các ý ghi nhớ nhanh (thường 3 ý) |
| `body` | Nội dung bài viết bằng Markdown (`## Tiêu đề nhỏ`, danh sách, **in đậm**) |
| `quizId` | (tùy chọn) mã bài kiểm tra đi kèm trong `quizzes.ts` |
| `scenario` | (tùy chọn) tình huống mô phỏng 3D |
| `localContext`, `mapQuery` | (tùy chọn) liên hệ địa phương Nhân Hà và từ khóa mở bản đồ |

Thêm bài mới: sao chép một bài có sẵn, đổi nội dung, **đặt `slug` mới**, thêm vào mảng `LESSONS` đúng thứ tự mong muốn.

## Câu hỏi kiểm tra (`src/data/quizzes.ts`)
Mỗi câu theo kiểu `QuizQuestion`:
```ts
{
  q: "Trên con đường không có vỉa hè, người đi bộ phải đi ở đâu?", // câu hỏi
  options: ["Giữa đường", "Sát mép đường bên phải", "Bên nào cũng được", "Bên trái"], // các đáp án
  answer: 1, // vị trí đáp án đúng, tính từ 0 (ở đây là "Sát mép đường bên phải")
  explain: "Nơi không có vỉa hè, người đi bộ đi sát mép đường bên phải.", // lời giải thích
}
```
- `answer` đếm **từ 0**. Kiểm tra hai lần cho đúng.
- Mọi câu **bắt buộc** có `explain` rõ ràng.
- Các đáp án sai phải hợp lý, không lộ liễu; độ dài các đáp án gần nhau.
- Mỗi `Quiz` có `lessonSlug` trỏ đúng bài học; bài học có `quizId` trỏ đúng bài kiểm tra (hai chiều phải khớp).
- Điểm đạt: `PASS_RATIO` (0,8).

## Ôn GPLX và biển báo
- Đề ôn GPLX: `src/data/license.ts` và `src/data/license-official.json` (câu hỏi có nguồn, có hình trong `src/assets/gplx/`).
- Biển báo: `src/data/road-signs.json` / `road-signs.ts`, ảnh ở `src/assets/gplx/signs/` (tên như `B-1.webp`, `C-12.webp`).
- Test `src/test/license.test.ts` kiểm tra: mỗi phần có ít nhất 20 câu, mỗi câu hình có ảnh, đủ 197 hình có tên/mã/ảnh. **Thêm hay đổi dữ liệu xong phải chạy test**; nếu test hỏng, sửa dữ liệu, không sửa test để "cho qua".
- Ảnh dùng định dạng `.webp`, đặt tên theo mã biển (`B-1.webp`); không đổi tên ảnh đang được dữ liệu tham chiếu.

## Quy trình khi chủ dự án đưa tài liệu nguồn
1. Đọc tài liệu, **chỉ định dạng lại** theo cấu trúc dữ liệu có sẵn; không thêm kiến thức ngoài tài liệu.
2. Nếu chỗ nào thiếu, mờ, hoặc mâu thuẫn, **liệt kê lại và hỏi**, không đoán.
3. Chạy `npm run test` và `npm run lint`.
4. Báo cáo: thêm bao nhiêu bài/câu, ở file nào, câu nào cần chủ dự án kiểm tra lại với tài liệu gốc.

## Chú thích
Đầu mỗi danh sách lớn có 1 dòng chú thích tiếng Việt nói danh sách chứa gì. Không cần chú thích từng bài học hay từng câu hỏi (nội dung đã tự giải thích).
