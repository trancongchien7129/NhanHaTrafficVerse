export const LICENSE_CHAPTERS = [
  {
    id: "bien-bao",
    title: "Chương 1 · Hệ thống biển báo",
    summary: "Nhận biết 5 nhóm biển báo theo hình dạng và màu sắc (QCVN 41:2024/BGTVT).",
    points: [
      { title: "Biển báo cấm (P)", text: "Hình tròn, viền đỏ, nền trắng, hình vẽ màu đen. Báo điều không được làm: cấm đi ngược chiều, cấm rẽ trái, cấm đỗ xe, hạn chế tốc độ tối đa…" },
      { title: "Biển hiệu lệnh (R)", text: "Hình tròn, nền xanh lam, hình vẽ trắng. Báo điều bắt buộc phải làm: hướng đi phải theo, đường dành cho xe thô sơ, tốc độ tối thiểu…" },
      { title: "Biển nguy hiểm và cảnh báo (W)", text: "Hình tam giác đều, viền đỏ, nền vàng. Báo trước nguy hiểm: chỗ ngoặt, giao nhau, trẻ em, đường người đi bộ cắt ngang, công trường…" },
      { title: "Biển chỉ dẫn (I)", text: "Hình vuông hoặc chữ nhật, nền xanh lam. Cung cấp thông tin: đường ưu tiên, nơi đỗ xe, bệnh viện, hướng đi, cự ly…" },
      { title: "Biển phụ (S) và biển STOP", text: "Biển phụ hình chữ nhật đặt dưới biển chính để giải thích thêm (loại xe, thời gian, khoảng cách). Biển STOP hình bát giác đỏ: phải dừng hẳn trước khi đi tiếp." },
    ],
    quiz: [
      { q: "Biển hình tròn, viền đỏ, nền trắng thuộc nhóm nào?", options: ["Biển hiệu lệnh", "Biển báo cấm", "Biển chỉ dẫn"], answer: 1, explain: "Biển cấm có hình tròn, viền đỏ, nền trắng." },
      { q: "Biển hình tam giác, viền đỏ, nền vàng báo hiệu điều gì?", options: ["Nguy hiểm phía trước", "Điều bắt buộc phải làm", "Thông tin chỉ đường"], answer: 0, explain: "Đó là nhóm biển nguy hiểm và cảnh báo." },
      { q: "Gặp biển STOP, người lái phải làm gì?", options: ["Giảm tốc độ rồi đi tiếp", "Dừng hẳn, quan sát rồi mới đi", "Bấm còi rồi đi"], answer: 1, explain: "Biển STOP yêu cầu dừng hẳn trước vạch dừng." },
    ],
  },
  {
    id: "luat-co-ban",
    title: "Chương 2 · Quy tắc giao thông cơ bản",
    summary: "Những quy tắc cốt lõi theo Luật Trật tự, an toàn giao thông đường bộ 2024, kèm cách xử lý nút giao khi thiếu đèn hoặc biển báo.",
    points: [
      { title: "Thứ tự chấp hành hiệu lệnh", text: "Hiệu lệnh của người điều khiển giao thông → đèn tín hiệu → biển báo → vạch kẻ đường. Khi người điều khiển giao thông ra hiệu, phải làm theo dù đèn đang báo màu khác." },
      { title: "Đèn tín hiệu", text: "Xanh: được đi. Vàng: phải dừng trước vạch dừng, trừ khi đã đi quá vạch. Vàng nhấp nháy: được đi nhưng giảm tốc, nhường đường. Đỏ: cấm đi." },
      { title: "Đi đúng phần đường, làn đường", text: "Đi bên phải theo chiều đi. Xe mô tô, xe gắn máy đi về bên phải; chỉ chuyển làn ở nơi cho phép, phải quan sát và bật xi nhan." },
      { title: "Nồng độ cồn", text: "Nghiêm cấm điều khiển phương tiện khi trong máu hoặc hơi thở có nồng độ cồn — mức cho phép là 0." },
      { title: "Mũ bảo hiểm và độ tuổi", text: "Người lái và người ngồi sau xe mô tô, xe gắn máy phải đội mũ bảo hiểm cài quai. Đủ 16 tuổi được lái xe gắn máy dưới 50 cm³; đủ 18 tuổi được thi GPLX hạng A1, A, B." },
    ],
    scenarios: [
      {
        title: "Ngã tư ngang hàng, không đèn và không biển báo",
        situation: "Bạn và một xe khác cùng đến nút giao; xe kia ở bên phải bạn.",
        action: "Giảm tốc độ, quan sát các hướng và nhường xe bên phải. Chỉ đi tiếp khi nút giao đã thông thoáng và an toàn.",
        source: "Quy tắc tại Chương 3; đối chiếu câu 93 trong bộ 600 câu sát hạch.",
      },
      {
        title: "Không có đèn, có biển đường ưu tiên",
        situation: "Bạn đi từ đường nhánh hoặc đường không ưu tiên ra đường được báo hiệu là đường ưu tiên.",
        action: "Nhường xe đang đi trên đường ưu tiên hoặc đường chính từ mọi hướng tới; không áp dụng máy móc quy tắc nhường bên phải.",
        source: "Câu 91 trong bộ 600 câu sát hạch.",
      },
      {
        title: "Không có đèn, có báo hiệu vòng xuyến",
        situation: "Biển báo cho biết nút giao tổ chức đi theo vòng xuyến.",
        action: "Nhường xe đi đến từ bên trái trước khi đi vào vòng; quan sát và chỉ nhập vào khi an toàn.",
        source: "Câu 92 trong bộ 600 câu sát hạch.",
      },
      {
        title: "Không có đèn, gặp biển STOP",
        situation: "Nút giao có biển STOP nhưng không có đèn tín hiệu.",
        action: "Dừng hẳn trước vạch dừng; quan sát và chỉ đi tiếp khi đã bảo đảm an toàn.",
        source: "Nội dung biển STOP ở Chương 1.",
      },
    ],
    quiz: [
      { q: "Đèn đỏ nhưng cảnh sát giao thông ra hiệu cho đi, bạn làm gì?", options: ["Dừng theo đèn đỏ", "Đi theo hiệu lệnh cảnh sát", "Bấm còi xin đường"], answer: 1, explain: "Hiệu lệnh của người điều khiển giao thông có thứ tự ưu tiên cao nhất." },
      { q: "Nồng độ cồn cho phép khi lái xe là bao nhiêu?", options: ["Dưới 0,25 mg/l khí thở", "0 — tuyệt đối không có cồn", "Uống một cốc bia vẫn được"], answer: 1, explain: "Luật 2024 nghiêm cấm lái xe khi có nồng độ cồn." },
      { q: "Bao nhiêu tuổi được thi GPLX hạng A1?", options: ["16 tuổi", "18 tuổi", "20 tuổi"], answer: 1, explain: "Người đủ 18 tuổi được cấp GPLX hạng A1, A, B." },
    ],
  },
  {
    id: "nhuong-duong",
    title: "Chương 3 · Nhường đường tại nút giao",
    summary: "Ai được đi trước khi các xe cùng đến một nút giao.",
    points: [
      { title: "Xe ưu tiên", text: "Xe chữa cháy, quân sự, công an, cứu thương… đang làm nhiệm vụ có tín hiệu còi, đèn: mọi xe phải nhường đường." },
      { title: "Đường ưu tiên", text: "Xe đi trên đường ưu tiên được đi trước; xe từ đường không ưu tiên phải nhường (biển “Giao nhau với đường ưu tiên”)." },
      { title: "Nhường bên phải", text: "Nút giao không có đèn, không có biển ưu tiên: nhường đường cho xe đi đến từ bên phải." },
      { title: "Vòng xuyến", text: "Ở nơi có biển chỉ dẫn vòng xuyến: nhường đường cho xe đi đến từ bên trái (xe đang ở trong vòng)." },
      { title: "Rẽ trái", text: "Khi rẽ trái, nhường đường cho xe đi ngược chiều đi thẳng và người đi bộ đang qua đường." },
    ],
    quiz: [
      { q: "Ngã tư không có đèn, không có biển. Xe A đến từ bên phải bạn cùng lúc. Ai đi trước?", options: ["Bạn", "Xe A", "Xe nào nhanh hơn"], answer: 1, explain: "Không có biển ưu tiên thì nhường xe đến từ bên phải." },
      { q: "Xe cứu thương bật còi, đèn phía sau. Bạn làm gì?", options: ["Tăng tốc chạy trước", "Giảm tốc, đi sát lề phải nhường đường", "Dừng giữa đường"], answer: 1, explain: "Mọi xe phải nhường đường cho xe ưu tiên đang làm nhiệm vụ." },
    ],
  },
  {
    id: "tinh-huong",
    title: "Chương 4 · Sa hình qua video",
    summary: "Xem tình huống theo loại đường, nhấn Space để ghi nhận thời điểm cần xử lý và xem kết quả sau khi video kết thúc.",
    quiz: [
      { q: "Từ đường thôn ra Quốc lộ 38B, bạn cần làm gì?", options: ["Đi nhanh để nhập kịp", "Dừng, quan sát kỹ, nhường xe trên quốc lộ", "Bấm còi rồi ra luôn"], answer: 1, explain: "Xe đi trên đường chính được ưu tiên; phải chờ an toàn mới nhập vào." },
      { q: "Trời mưa, khoảng cách với xe trước nên thế nào?", options: ["Giữ như bình thường", "Tăng gấp đôi", "Đi sát để thấy đường"], answer: 1, explain: "Đường trơn làm quãng đường phanh dài hơn." },
    ],
  },
];
