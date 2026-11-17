export type QuizQuestion = { q: string; options: string[]; answer: number; explain: string };
export type Quiz = { id: string; title: string; description: string; lessonSlug: string; questions: QuizQuestion[] };

/** Share of correct answers needed to pass a quiz. */
export const PASS_RATIO = 0.8;

export const QUIZZES: Quiz[] = [
  {
    id: "nguoi-di-bo",
    title: "Người đi bộ an toàn",
    description: "Đi bộ, qua đường và đội mũ bảo hiểm.",
    lessonSlug: "di-bo-an-toan",
    questions: [
      {
        q: "Trên con đường không có vỉa hè, người đi bộ phải đi ở đâu?",
        options: ["Giữa đường cho dễ thấy", "Sát mép đường bên phải", "Bên nào cũng được", "Bên trái, ngược chiều xe"],
        answer: 1,
        explain: "Nơi không có vỉa hè, người đi bộ đi sát mép đường bên phải theo chiều đi của mình.",
      },
      {
        q: "Trước khi qua đường, em nên quan sát theo thứ tự nào?",
        options: ["Chỉ nhìn bên phải", "Trái – phải – trái", "Nhìn thẳng phía trước", "Không cần nhìn nếu có vạch kẻ"],
        answer: 1,
        explain: "Quan sát trái – phải – trái giúp em nhìn thấy xe từ cả hai hướng ngay trước khi bước xuống.",
      },
      {
        q: "Khi đang qua đường thì thấy một chiếc xe máy lao tới, em nên làm gì?",
        options: ["Chạy ngược lại thật nhanh", "Đứng sững giữa đường", "Tiếp tục đi đều, quan sát và ra hiệu", "Nhảy sang làn bên cạnh"],
        answer: 2,
        explain: "Quay đầu hoặc chạy đột ngột làm người lái xe không đoán được hướng đi của em. Đi đều và quan sát an toàn hơn.",
      },
      {
        q: "Đi bộ trên đường vào buổi tối, em nên làm gì?",
        options: ["Mặc áo tối màu", "Mặc áo sáng màu, mang vật phản quang", "Đi giữa đường", "Đeo tai nghe để đỡ sợ"],
        answer: 1,
        explain: "Áo sáng màu và vật phản quang giúp người lái xe nhìn thấy em từ xa.",
      },
      {
        q: "Ai phải đội mũ bảo hiểm khi đi xe máy?",
        options: ["Chỉ người lái", "Chỉ người lớn", "Người lái và người ngồi sau", "Không ai, nếu đi gần"],
        answer: 2,
        explain: "Người điều khiển và người ngồi sau xe mô tô, xe gắn máy đều phải đội mũ bảo hiểm, kể cả đi quãng ngắn.",
      },
      {
        q: "Quai mũ bảo hiểm cài thế nào là đúng?",
        options: ["Để lỏng cho thoải mái", "Vừa khít, luồn được 1–2 ngón tay dưới cằm", "Không cần cài nếu đi chậm", "Thật chặt đến mức khó thở"],
        answer: 1,
        explain: "Quai vừa khít giữ mũ cố định khi va chạm mà vẫn thoải mái.",
      },
      {
        q: "Hành vi nào nguy hiểm khi đi bộ trước cổng trường?",
        options: ["Đi theo hàng một", "Chạy từ sau xe đang đỗ ra đường", "Chờ xe dừng hẳn", "Qua đường tại vạch kẻ"],
        answer: 1,
        explain: "Xe đỗ che khuất em, người lái xe không kịp nhìn thấy.",
      },
    ],
  },
  {
    id: "xe-dap",
    title: "Đi xe đạp và xe lớn",
    description: "Quy tắc đi xe đạp và cách tránh điểm mù.",
    lessonSlug: "xe-dap-an-toan",
    questions: [
      {
        q: "Người đi xe đạp được đi song song tối đa bao nhiêu xe?",
        options: ["Một xe", "Hai xe", "Ba xe", "Không giới hạn"],
        answer: 1,
        explain: "Người đi xe đạp chỉ được đi tối đa hai xe song song.",
      },
      {
        q: "Hành vi nào bị cấm khi đi xe đạp?",
        options: ["Giơ tay báo hiệu khi rẽ", "Buông cả hai tay", "Đi sát mép phải", "Bấm chuông khi cần"],
        answer: 1,
        explain: "Buông cả hai tay khiến em mất kiểm soát xe.",
      },
      {
        q: "Trước khi rẽ trái bằng xe đạp, em cần làm gì?",
        options: ["Rẽ ngay thật nhanh", "Quan sát phía sau, giơ tay ra hiệu, giảm tốc độ", "Bấm chuông liên tục", "Nhắm mắt cho đỡ sợ"],
        answer: 1,
        explain: "Quan sát, ra hiệu và giảm tốc độ giúp người phía sau biết em sắp rẽ.",
      },
      {
        q: "Vùng nào quanh xe tải là điểm mù nguy hiểm nhất với người đi xe đạp?",
        options: ["Phía xa trước mặt", "Sát bên phải thân xe", "Cách xe 50 mét", "Phía bên kia đường"],
        answer: 1,
        explain: "Khi xe tải rẽ phải, bánh sau đi vào phía trong và có thể cuốn người ở sát bên phải.",
      },
      {
        q: "Khi dừng đèn đỏ cạnh một xe tải, em nên đứng ở đâu?",
        options: ["Ngay trước đầu xe", "Sát cửa bên phải", "Lùi lại phía sau, nơi thấy được gương của tài xế", "Giữa hai bánh"],
        answer: 2,
        explain: "Nếu em thấy được gương của tài xế, tài xế cũng có thể thấy em.",
      },
      {
        q: "Đi xe đạp điện có bắt buộc đội mũ bảo hiểm không?",
        options: ["Không", "Có", "Chỉ khi trời mưa", "Chỉ người trên 18 tuổi"],
        answer: 1,
        explain: "Người đi xe đạp điện phải đội mũ bảo hiểm và cài quai đúng quy cách.",
      },
    ],
  },
  {
    id: "bien-bao",
    title: "Biển báo đường bộ",
    description: "Nhận biết các nhóm biển báo qua hình dạng và màu sắc.",
    lessonSlug: "bien-bao-co-ban",
    questions: [
      {
        q: "Biển hình tròn, viền đỏ, nền trắng thuộc nhóm nào?",
        options: ["Biển chỉ dẫn", "Biển báo cấm", "Biển hiệu lệnh", "Biển phụ"],
        answer: 1,
        explain: "Biển báo cấm có hình tròn, viền đỏ, nền trắng.",
      },
      {
        q: "Biển hình tam giác, viền đỏ, nền vàng có ý nghĩa gì?",
        options: ["Phía trước có nguy hiểm", "Được phép đi nhanh", "Hướng dẫn đường đi", "Khu vực đỗ xe"],
        answer: 0,
        explain: "Đây là biển báo nguy hiểm và cảnh báo.",
      },
      {
        q: "Biển hình tròn nền xanh lam là biển gì?",
        options: ["Biển báo cấm", "Biển hiệu lệnh", "Biển nguy hiểm", "Biển phụ"],
        answer: 1,
        explain: "Biển hiệu lệnh (tròn, nền xanh) báo điều người tham gia giao thông phải thực hiện.",
      },
      {
        q: "Biển hình bát giác màu đỏ có chữ STOP yêu cầu gì?",
        options: ["Giảm tốc độ", "Dừng lại hẳn rồi mới đi tiếp", "Bấm còi", "Rẽ phải"],
        answer: 1,
        explain: "Biển STOP yêu cầu dừng hẳn trước khi đi tiếp.",
      },
      {
        q: "Khi người điều khiển giao thông ra hiệu khác với đèn tín hiệu, em làm theo ai?",
        options: ["Đèn tín hiệu", "Biển báo", "Người điều khiển giao thông", "Vạch kẻ đường"],
        answer: 2,
        explain: "Hiệu lệnh của người điều khiển giao thông có thứ tự ưu tiên cao nhất.",
      },
      {
        q: "Biển cảnh báo hình người lớn dắt trẻ em thường đặt ở đâu?",
        options: ["Trên đường cao tốc", "Gần trường học, khu vui chơi", "Trong bãi đỗ xe", "Ở trạm xăng"],
        answer: 1,
        explain: "Biển \"Trẻ em\" cảnh báo khu vực có nhiều trẻ em qua lại.",
      },
    ],
  },
  {
    id: "nut-giao",
    title: "Nút giao và đèn tín hiệu",
    description: "Đèn xanh, vàng, đỏ và quy tắc nhường đường.",
    lessonSlug: "nut-giao-va-den-tin-hieu",
    questions: [
      {
        q: "Đèn vàng bật sáng khi xe của em còn cách vạch dừng một đoạn đủ để dừng an toàn. Em làm gì?",
        options: ["Tăng tốc cho kịp", "Dừng lại trước vạch dừng", "Bấm còi và đi tiếp", "Rẽ phải để tránh đèn"],
        answer: 1,
        explain: "Đèn vàng báo phải dừng trước vạch dừng, trừ khi đã đi quá vạch dừng.",
      },
      {
        q: "Tại nút giao không có đèn, không có biển ưu tiên, em phải nhường đường cho xe nào?",
        options: ["Xe đi đến từ bên trái", "Xe đi đến từ bên phải", "Xe nhỏ hơn", "Không cần nhường"],
        answer: 1,
        explain: "Nơi không có báo hiệu ưu tiên, phải nhường đường cho xe đi đến từ bên phải.",
      },
      {
        q: "Vì sao vượt đèn đỏ ở nút giao rất nguy hiểm?",
        options: [
          "Vì đường hẹp hơn",
          "Vì xe hướng cắt ngang đang đèn xanh và không chờ đợi có xe xuất hiện",
          "Vì đèn đỏ làm lóa mắt",
          "Không nguy hiểm nếu đi nhanh",
        ],
        answer: 1,
        explain: "Hướng cắt ngang đang được đi, nên tài xế không kịp phản ứng — gây va chạm vuông góc.",
      },
      {
        q: "Đèn vàng nhấp nháy có nghĩa là gì?",
        options: ["Cấm đi", "Được đi nhưng phải giảm tốc độ, chú ý quan sát, nhường đường", "Phải dừng hẳn", "Đèn bị hỏng, đi tùy ý"],
        answer: 1,
        explain: "Đèn vàng nhấp nháy cho phép đi nhưng phải giảm tốc độ và nhường đường.",
      },
      {
        q: "Khi rẽ trái tại nút giao, em phải nhường đường cho ai?",
        options: ["Xe đi ngược chiều đi thẳng", "Không ai cả", "Xe phía sau", "Xe đỗ bên đường"],
        answer: 0,
        explain: "Xe rẽ trái phải nhường đường cho xe đi ngược chiều đi thẳng.",
      },
      {
        q: "Một xe máy chạy 40 km/h cần khoảng bao xa để dừng hẳn trên đường khô (tính cả thời gian phản xạ 1 giây)?",
        options: ["Khoảng 3 mét", "Khoảng 20 mét", "Khoảng 100 mét", "Dừng ngay lập tức"],
        answer: 1,
        explain: "Khoảng 11 m trong 1 giây phản xạ cộng khoảng 9 m phanh ≈ 20 m.",
      },
    ],
  },
];

export function getQuiz(id: string) {
  return QUIZZES.find((q) => q.id === id) ?? null;
}

/** Count correct answers. Unanswered questions (null) count as wrong. */
export function scoreQuiz(quiz: Quiz, answers: (number | null)[]) {
  const score = quiz.questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
  const total = quiz.questions.length;
  return { score, total, passed: total > 0 && score / total >= PASS_RATIO };
}

/** Smallest number of correct answers that passes a quiz with `total` questions. */
export function passMark(total: number) {
  return Math.ceil(PASS_RATIO * total - 1e-9);
}
