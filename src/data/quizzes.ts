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
  {
    id: "xe-dien",
    title: "Xe đạp điện, xe máy điện an toàn",
    description: "Mũ bảo hiểm, kiểm tra xe, sử dụng pin và xử lý tình huống.",
    lessonSlug: "xe-dap-dien-va-xe-may-dien",
    questions: [
      { q: "Ai phải đội mũ bảo hiểm khi đi xe đạp điện?", options: ["Chỉ người lái", "Người lái và người ngồi sau", "Chỉ người đi đường xa", "Chỉ khi trời mưa"], answer: 1, explain: "Cả người điều khiển và người được chở trên xe đạp điện đều phải đội mũ bảo hiểm, cài quai đúng cách." },
      { q: "Việc nào cần làm trước chuyến đi?", options: ["Kiểm tra phanh, lốp, đèn", "Tháo gương cho xe nhẹ", "Xả bớt hơi lốp", "Buông tay thử xe"], answer: 0, explain: "Phanh, lốp và đèn hoạt động tốt giúp em kiểm soát xe và được người khác nhìn thấy." },
      { q: "Cần xem bản đồ trên điện thoại khi đang lái xe, em nên làm gì?", options: ["Cầm điện thoại bằng một tay", "Đi thật chậm rồi xem", "Dừng ở nơi an toàn ngoài luồng xe rồi xem", "Nhờ xe bên cạnh xem giúp"], answer: 2, explain: "Chỉ sử dụng điện thoại sau khi đã dừng hẳn tại vị trí an toàn, không gây cản trở giao thông." },
      { q: "Khi mặt đường ướt, khoảng cách với xe trước nên thay đổi thế nào?", options: ["Tăng khoảng cách", "Giảm khoảng cách", "Đi sát để tránh nước", "Không cần thay đổi"], answer: 0, explain: "Đường ướt làm quãng đường phanh dài hơn nên cần thêm không gian để dừng an toàn." },
      { q: "Cách sạc pin nào phù hợp?", options: ["Dùng mọi bộ sạc có cùng đầu cắm", "Sạc trên đống quần áo", "Dùng bộ sạc phù hợp, nơi khô thoáng", "Sạc chặn lối thoát"], answer: 2, explain: "Bộ sạc phù hợp và nơi khô thoáng, xa vật dễ cháy giúp giảm nguy cơ cháy nổ." },
      { q: "Pin có dấu hiệu phồng và nóng bất thường, em phải làm gì?", options: ["Tiếp tục sạc cho đầy", "Tự tháo sửa pin", "Ngừng sử dụng, báo người lớn và nhờ nơi chuyên môn kiểm tra", "Để pin cạnh vật dễ cháy"], answer: 2, explain: "Pin phồng, nóng bất thường có thể nguy hiểm; không tự sửa hoặc tiếp tục sử dụng." },
      { q: "Vì sao cần giảm tốc trước ngõ giao khi đi xe điện?", options: ["Xe điện ít tiếng động, người khác có thể không nhận ra xe đến gần", "Để pin nhanh đầy", "Để đi sai phần đường", "Không cần giảm tốc"], answer: 0, explain: "Giảm tốc và quan sát giúp em có thời gian phản ứng khi người hoặc xe bất ngờ đi ra từ ngõ." },
      { q: "Khi buồn ngủ hoặc mệt rõ rệt, lựa chọn an toàn là gì?", options: ["Tăng tốc cho nhanh về", "Dừng nghỉ ở nơi an toàn và báo người thân", "Đeo tai nghe thật to", "Đi giữa đường"], answer: 1, explain: "Mệt mỏi làm giảm khả năng quan sát và phản xạ; cần dừng nghỉ, không cố tiếp tục." },
    ],
  },
  {
    id: "thoi-tiet-xau",
    title: "Mưa, sương mù và ban đêm",
    description: "Tầm nhìn hạn chế, đường ướt, nước ngập và cách được nhìn thấy.",
    lessonSlug: "duong-mua-va-tam-nhin-han-che",
    questions: [
      { q: "Khi trời mưa, người lái xe nên điều chỉnh như thế nào?", options: ["Tăng tốc để nhanh hết mưa", "Giảm tốc, tăng khoảng cách", "Đi sát xe trước", "Phanh gấp liên tục"], answer: 1, explain: "Tầm nhìn và độ bám đường đều giảm, vì vậy cần đi chậm và giữ khoảng cách lớn hơn." },
      { q: "Trong sương mù dày, cách nào giúp quan sát an toàn hơn?", options: ["Bật đèn phù hợp, giảm tốc và giữ khoảng cách", "Tắt toàn bộ đèn", "Đi sát đuôi xe trước", "Bám theo đèn xe đi quá nhanh"], answer: 0, explain: "Đèn phù hợp giúp nhìn và được nhìn thấy; tốc độ chậm và khoảng cách lớn tạo thời gian xử lý." },
      { q: "Gặp một đoạn nước ngập chưa biết độ sâu, em nên làm gì?", options: ["Lao nhanh qua", "Đi theo bất kỳ xe nào", "Không đi vào; dừng ở nơi cao, khô và xin hướng dẫn", "Cúi xuống sờ nước giữa dòng xe"], answer: 2, explain: "Nước ngập có thể che hố, miệng cống và vật cản; không được tự ý đi vào khi chưa rõ tình trạng bên dưới." },
      { q: "Đi bộ vào ban đêm, trang phục nào giúp an toàn hơn?", options: ["Áo tối màu", "Áo sáng màu hoặc có vật phản quang", "Áo trùm kín mặt", "Không cần khác ban ngày"], answer: 1, explain: "Màu sáng và phản quang giúp người lái xe nhận ra người đi bộ sớm hơn." },
      { q: "Vì sao không nên phanh gấp khi đang vào cua trên đường ướt?", options: ["Xe dễ mất độ bám và trượt", "Phanh sẽ tự hỏng ngay", "Đèn xe sẽ tắt", "Vì luôn bị phạt"], answer: 0, explain: "Nên giảm tốc trước cua; phanh gấp trên mặt đường trơn có thể làm xe mất ổn định." },
      { q: "Nếu tầm nhìn quá hạn chế để tiếp tục an toàn, em nên làm gì?", options: ["Cố đi thật nhanh", "Dừng tại nơi an toàn ngoài luồng xe và xin hỗ trợ", "Dừng ngay giữa ngã tư", "Đi ngược chiều"], answer: 1, explain: "Khi không thể quan sát đủ, lựa chọn an toàn là dừng đúng nơi và chờ điều kiện tốt hơn hoặc có hỗ trợ." },
      { q: "Sau khi đi trong mưa, phanh xe có dấu hiệu bất thường, em nên làm gì?", options: ["Tiếp tục đi thật nhanh", "Tự đi tiếp cho phanh khô", "Dừng sử dụng và nhờ người lớn hoặc cơ sở sửa chữa kiểm tra", "Tháo phanh bớt một bên"], answer: 2, explain: "Phanh bất thường cần được kiểm tra; không tiếp tục chuyến đi khi khả năng dừng xe không bảo đảm." },
      { q: "Câu nào đúng về đường quen khi trời tối?", options: ["Đường quen nên không cần quan sát", "Vẫn phải giảm tốc vì người và vật cản khó nhìn thấy hơn", "Được đi giữa đường", "Chỉ cần bấm còi liên tục"], answer: 1, explain: "Sự quen thuộc không loại bỏ nguy cơ; bóng tối vẫn che khuất người đi bộ, ngõ giao và chướng ngại vật." },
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
