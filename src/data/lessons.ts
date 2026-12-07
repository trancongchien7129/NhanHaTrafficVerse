import type { ScenarioId } from "@/game/sim/traffic";

export type Lesson = {
  slug: string;
  title: string;
  level: "Cơ bản" | "Nâng cao";
  minutes: number;
  summary: string;
  keyPoints: string[];
  /** Markdown body. */
  body: string;
  scenario?: ScenarioId;
  quizId?: string;
  localContext?: string;
  /** Search text that opens the map filtered to related places. */
  mapQuery?: string;
};

export const LESSONS: Lesson[] = [
  {
    slug: "di-bo-an-toan",
    title: "Đi bộ và qua đường an toàn",
    level: "Cơ bản",
    minutes: 6,
    summary: "Cách đi bộ trên đường làng, đường tỉnh và qua đường trước cổng trường.",
    keyPoints: [
      "Đi trên vỉa hè hoặc sát mép đường bên phải khi không có vỉa hè.",
      "Qua đường tại vạch kẻ đường dành cho người đi bộ; quan sát trái – phải – trái.",
      "Không chạy, không đùa nghịch, không dùng điện thoại khi qua đường.",
    ],
    scenario: "school-crossing",
    quizId: "nguoi-di-bo",
    mapQuery: "Trường học",
    localContext:
      "Cụm Trường Tiểu học, THCS Nhân Mỹ và THPT Nam Cao nằm gần nhau, nên giờ tan trường có rất nhiều học sinh đi bộ và đi xe đạp cùng lúc.",
    body: `## Đi bộ ở đâu?

- Nơi có **vỉa hè**: đi trên vỉa hè, không đi xuống lòng đường.
- Nơi **không có vỉa hè** (nhiều tuyến đường thôn, đường đê): đi sát mép đường **bên phải** theo chiều đi của mình, đi thành hàng một khi đi theo nhóm.
- Trời tối hoặc sương mù: mặc áo sáng màu, mang đèn pin hoặc vật phản quang để người lái xe nhìn thấy từ xa.

## Qua đường đúng cách

1. **Dừng lại** trên vỉa hè hoặc mép đường.
2. **Quan sát** bên trái, rồi bên phải, rồi lại bên trái.
3. Chỉ bước xuống khi **không có xe đến gần**, hoặc các xe đã dừng hẳn.
4. **Đi thẳng, đi đều** sang bên kia; tiếp tục quan sát. Không chạy, không quay lại giữa chừng.

Nơi có đèn tín hiệu dành cho người đi bộ, chỉ qua đường khi đèn cho phép. Nơi có vạch kẻ đường, hãy qua đường tại vạch đó.

## Những điều không được làm

- Đi dàn hàng ngang trên đường.
- Đột ngột lao ra đường từ sau xe đang đỗ, sau bụi cây, góc nhà — người lái xe không kịp nhìn thấy em.
- Vừa đi vừa xem điện thoại hoặc đeo tai nghe.
- Trèo qua dải phân cách, lan can.

## Vì sao trẻ em dễ gặp nguy hiểm khi đi bộ?

Trẻ em thấp hơn xe ô tô, nên người lái xe khó nhìn thấy, và chính các em cũng khó nhìn thấy xe phía sau xe đỗ. Các em cũng thường ước lượng **sai tốc độ** của xe đang lao tới. Vì vậy, hãy chờ cho đến khi chắc chắn an toàn — vài giây chờ đợi không bao giờ là lãng phí.`,
  },
  {
    slug: "xe-dap-an-toan",
    title: "Đi xe đạp an toàn",
    level: "Cơ bản",
    minutes: 7,
    summary: "Phương tiện quen thuộc nhất của học sinh: đi đúng phần đường, giữ khoảng cách, ra tín hiệu.",
    keyPoints: [
      "Đi sát mép đường bên phải, tối đa hai xe đi song song.",
      "Không buông cả hai tay, không kéo, đẩy xe khác, không chở quá số người cho phép.",
      "Đội mũ bảo hiểm khi đi xe đạp điện và nên đội cả khi đi xe đạp thường.",
    ],
    scenario: "blind-spot",
    quizId: "xe-dap",
    mapQuery: "Tuyến đường",
    localContext:
      "Nhiều học sinh đạp xe đến trường qua các tuyến đường tỉnh, đường huyện và đường liên thôn của xã. Mở Bản đồ để xem tuyến đường em đi qua hằng ngày.",
    body: `## Trước khi đi

- Kiểm tra **phanh**, **lốp**, **xích** và **chuông**.
- Yên xe vừa tầm: khi ngồi, mũi chân chạm đất.
- Đi xe đạp điện phải **đội mũ bảo hiểm** cài quai đúng quy cách. Với xe đạp thường, đội mũ bảo hiểm vẫn là cách tự bảo vệ tốt nhất.

## Trên đường

- Đi **sát mép đường bên phải**, đúng chiều đường.
- Chỉ được đi **tối đa hai xe song song**; đường hẹp, đông xe thì đi hàng một.
- Muốn rẽ hoặc chuyển hướng: **quan sát phía sau**, **giơ tay ra hiệu** trước khi rẽ, giảm tốc độ.
- Giữ khoảng cách với xe phía trước để kịp phanh.

## Những hành vi bị cấm

- Buông cả hai tay, đi bằng một bánh.
- Kéo, đẩy xe khác hoặc để xe khác kéo, đẩy.
- Sử dụng ô (dù), điện thoại khi đang đi.
- Mang vác vật cồng kềnh.
- Lạng lách, đánh võng, đuổi nhau trên đường.

## Cẩn thận với xe lớn

Xe tải, xe khách có **điểm mù** rất lớn. Đừng bao giờ dừng sát bên phải hoặc ngay trước đầu xe tải — xem sơ đồ các vùng điểm mù trong bài **Điểm mù của xe tải, xe khách**.`,
  },
  {
    slug: "mu-bao-hiem",
    title: "Đội mũ bảo hiểm đúng cách",
    level: "Cơ bản",
    minutes: 4,
    summary: "Mũ bảo hiểm chỉ bảo vệ được em khi được đội đúng cỡ và cài quai chắc chắn.",
    keyPoints: [
      "Người điều khiển và người ngồi sau xe mô tô, xe gắn máy, xe đạp điện phải đội mũ bảo hiểm.",
      "Chọn mũ có tem hợp quy CR, đúng cỡ đầu.",
      "Cài quai vừa khít: luồn vừa một – hai ngón tay dưới cằm.",
    ],
    quizId: "nguoi-di-bo",
    body: `## Ai phải đội mũ bảo hiểm?

Người điều khiển và người được chở trên **xe mô tô, xe gắn máy, xe máy điện, xe đạp điện** phải đội mũ bảo hiểm và cài quai đúng quy cách. Khi được bố mẹ chở đi học bằng xe máy, em cũng phải đội mũ.

## Chọn mũ thế nào?

- Có **tem hợp quy (dấu CR)** trên mũ.
- **Vừa cỡ đầu**: đội vào, lắc đầu nhẹ mà mũ không xoay lệch.
- Vỏ mũ cứng, có lớp **xốp hấp thụ va đập** bên trong. Mũ chỉ có vỏ nhựa mỏng, không có xốp thì không bảo vệ được.

## Đội mũ đúng cách — 3 bước

1. Đội mũ **ngay ngắn**, vành trước cách lông mày khoảng hai ngón tay.
2. Chỉnh **dây quai** để hai dây tạo hình chữ V ôm dưới tai.
3. **Cài khóa** và kéo vừa khít — luồn vừa một đến hai ngón tay dưới cằm.

## Khi nào phải thay mũ?

Khi mũ đã bị va đập mạnh, vỏ nứt, lớp xốp bị móp — dù nhìn bên ngoài còn lành lặn.`,
  },
  {
    slug: "bien-bao-co-ban",
    title: "Nhận biết biển báo đường bộ",
    level: "Cơ bản",
    minutes: 8,
    summary: "Năm nhóm biển báo chính và cách nhận ra chúng qua hình dạng, màu sắc.",
    keyPoints: [
      "Biển báo cấm: hình tròn, viền đỏ, nền trắng.",
      "Biển báo nguy hiểm và cảnh báo: hình tam giác, viền đỏ, nền vàng.",
      "Biển hiệu lệnh: hình tròn, nền xanh lam. Biển chỉ dẫn: hình vuông hoặc chữ nhật, nền xanh lam.",
    ],
    quizId: "bien-bao",
    body: `Hệ thống biển báo đường bộ Việt Nam được quy định trong Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ. Chỉ cần nhớ **hình dạng** và **màu sắc**, em đã đoán được ý nghĩa chung của biển.

| Nhóm | Hình dạng | Màu | Ý nghĩa |
| --- | --- | --- | --- |
| Biển báo cấm | Tròn | Viền đỏ, nền trắng | Điều **không được làm** |
| Biển nguy hiểm và cảnh báo | Tam giác | Viền đỏ, nền vàng | **Phía trước có nguy hiểm** |
| Biển hiệu lệnh | Tròn | Nền xanh lam | Điều **phải làm** |
| Biển chỉ dẫn | Vuông / chữ nhật | Nền xanh lam | **Thông tin, hướng đi** |
| Biển phụ | Chữ nhật | Nền trắng | Bổ sung cho biển chính |

## Một số biển học sinh hay gặp

- **Đường người đi bộ cắt ngang** (biển cảnh báo tam giác): phía trước có vạch qua đường — xe phải giảm tốc độ.
- **Trẻ em** (biển cảnh báo tam giác): gần trường học, khu vui chơi.
- **Đường không ưu tiên giao với đường ưu tiên**: nhường đường cho xe trên đường ưu tiên.
- **Cấm đi ngược chiều** (tròn đỏ, vạch trắng ngang).
- **Dừng lại (STOP)** (hình bát giác đỏ): phải dừng hẳn trước khi đi tiếp.

## Thứ tự tuân theo

Khi cùng lúc có nhiều hiệu lệnh, người tham gia giao thông tuân theo thứ tự: **người điều khiển giao thông → đèn tín hiệu → biển báo → vạch kẻ đường**.`,
  },
  {
    slug: "nut-giao-va-den-tin-hieu",
    title: "Nút giao và đèn tín hiệu",
    level: "Nâng cao",
    minutes: 8,
    summary: "Ý nghĩa của đèn xanh, vàng, đỏ và quy tắc nhường đường ở nút giao không có đèn.",
    keyPoints: [
      "Đèn đỏ: dừng trước vạch dừng. Đèn vàng: phải dừng, trừ khi đã đi quá vạch dừng.",
      "Nút giao không có đèn, không có biển ưu tiên: nhường đường cho xe đi đến từ bên phải.",
      "Giảm tốc độ, quan sát kỹ trước khi vào nút giao; bật xi nhan khi chuyển hướng.",
    ],
    scenario: "red-light",
    quizId: "nut-giao",
    mapQuery: "Nút giao",
    localContext:
      "Trên địa bàn xã có nhiều nút giao giữa các tuyến đường chính và đường liên thôn. Hãy mở Bản đồ, bật danh mục \"Nút giao\" để xem vị trí cụ thể.",
    body: `## Đèn tín hiệu giao thông

- **Đèn xanh**: được đi.
- **Đèn vàng**: phải **dừng lại trước vạch dừng**. Chỉ được đi tiếp nếu đã đi quá vạch dừng. Đèn vàng nhấp nháy: được đi nhưng phải giảm tốc độ, quan sát và nhường đường.
- **Đèn đỏ**: **cấm đi** — dừng trước vạch dừng.

## Vì sao vượt đèn đỏ rất nguy hiểm?

Khi hướng của em đèn đỏ thì **hướng cắt ngang đang đèn xanh**. Người lái xe hướng đó không chờ đợi có ai xuất hiện, nên không kịp phanh. Va chạm kiểu này thường xảy ra ở **giữa nút giao** và rất nghiêm trọng.

## Nút giao không có đèn

- Giảm tốc độ, quan sát cả bên trái và bên phải.
- Nhường đường cho xe đi trên **đường ưu tiên** (theo biển báo).
- Nếu không có biển ưu tiên: **nhường đường cho xe đi đến từ bên phải**.
- Khi rẽ trái, nhường đường cho xe đi ngược chiều đi thẳng.

## Chuyển hướng an toàn

Quan sát → bật xi nhan (hoặc giơ tay khi đi xe đạp) → giảm tốc độ → rẽ. Không chuyển hướng đột ngột.`,
  },
  {
    slug: "diem-mu-xe-lon",
    title: "Điểm mù của xe tải, xe khách",
    level: "Nâng cao",
    minutes: 5,
    summary: "Những vùng quanh xe lớn mà tài xế không nhìn thấy, và cách giữ mình luôn ở nơi được nhìn thấy.",
    keyPoints: [
      "Xe lớn có điểm mù phía trước sát đầu xe, hai bên thân xe và phía sau.",
      "Không dừng, đỗ sát bên phải xe tải, nhất là khi xe chuẩn bị rẽ phải.",
      "Nếu em không thấy gương chiếu hậu của tài xế, tài xế cũng không thấy em.",
    ],
    scenario: "blind-spot",
    quizId: "xe-dap",
    mapQuery: "Tuyến đường",
    localContext:
      "Các tuyến quốc lộ và đường tỉnh đi qua xã có xe tải, xe khách lưu thông. Học sinh đi xe đạp trên các tuyến này cần đặc biệt chú ý.",
    body: `## Điểm mù là gì?

Là những vùng quanh xe mà người lái **không nhìn thấy** dù đã nhìn qua kính và gương. Xe càng cao, càng dài thì điểm mù càng lớn.

## Bốn vùng điểm mù của xe tải

1. **Ngay trước đầu xe**: cabin cao che mất người đứng sát đầu xe, nhất là trẻ em.
2. **Bên phải thân xe**: vùng nguy hiểm nhất. Khi xe tải **rẽ phải**, bánh sau đi vào phía trong và có thể cuốn người đi xe đạp đứng ở đó.
3. **Bên trái thân xe**, sát cabin.
4. **Phía sau** đuôi xe.

## Giữ mình an toàn

- Dừng đèn đỏ: **lùi lại phía sau** xe tải, ở vị trí nhìn thấy được gương chiếu hậu.
- Không vượt xe tải bên phải.
- Khi xe tải bật xi nhan rẽ: **dừng lại, chờ xe rẽ xong**.

Nhìn lại sơ đồ phía trên: vùng tô đỏ là nơi tài xế không nhìn thấy em. Hãy luôn ở ngoài các vùng đó.`,
  },
  {
    slug: "xe-dap-dien-va-xe-may-dien",
    title: "Xe đạp điện, xe máy điện an toàn",
    level: "Cơ bản",
    minutes: 7,
    summary: "Kiểm tra xe, đội mũ, xử lý pin và tham gia giao thông có chủ động.",
    keyPoints: [
      "Người lái và người ngồi sau đều đội mũ bảo hiểm, cài quai đúng cách.",
      "Không dùng điện thoại, không buông tay và không tăng tốc đột ngột.",
      "Sạc pin đúng bộ sạc, nơi khô thoáng; dừng sạc khi pin hoặc sạc nóng bất thường.",
    ],
    quizId: "xe-dien",
    mapQuery: "Trường học",
    localContext: "Xe đạp điện và xe máy điện là phương tiện quen thuộc trên đường đến trường. Hãy cùng người thân chọn tuyến ít xe lớn và có chỗ dừng an toàn.",
    body: `## Trước mỗi chuyến đi

- Kiểm tra **hai phanh**, lốp, đèn, còi và gương nếu xe có trang bị.
- Đội **mũ bảo hiểm đúng cỡ, cài quai** cho cả người lái và người ngồi sau.
- Để giày dép gọn gàng, không để dây giày hoặc áo dài vướng vào bánh, xích xe.
- Pin, dây sạc hoặc bộ sạc có dấu hiệu nứt, phồng, cháy sờn thì **không tiếp tục sử dụng**; nhờ người lớn đưa đến nơi bảo hành.

## Điều khiển có chủ động

Xe điện có thể tăng tốc nhanh và ít phát tiếng động, nên người khác đôi khi không nhận ra xe đang đến gần. Hãy tăng tốc từ từ, đi đúng phần đường, giữ khoảng cách và giảm tốc trước cổng trường, chợ, ngõ giao.

**Không vừa lái vừa dùng điện thoại.** Nếu cần nghe máy hoặc xem đường, tìm vị trí an toàn ngoài luồng xe, dừng hẳn rồi mới sử dụng.

## Sạc và bảo quản pin

1. Dùng bộ sạc phù hợp theo hướng dẫn của nhà sản xuất.
2. Sạc ở nơi khô, thoáng, tránh nắng gắt và vật dễ cháy; không chặn lối thoát.
3. Không tự ý đấu, thay hoặc sửa pin. Ngắt điện và báo người lớn khi có mùi khét, khói hoặc nhiệt độ bất thường.

## Tình huống cần ghi nhớ

Khi xe phía trước phanh gấp, không chỉ nhìn vào đuôi xe. Duy trì khoảng cách đủ để quan sát hai bên và phanh từ từ. Khi trời mưa, mặt đường trơn làm quãng đường dừng xe dài hơn — giảm tốc sớm thay vì phanh gấp sát chướng ngại vật.`,
  },
  {
    slug: "duong-mua-va-tam-nhin-han-che",
    title: "Đi trong mưa, sương mù và ban đêm",
    level: "Nâng cao",
    minutes: 8,
    summary: "Nhận biết giới hạn tầm nhìn và điều chỉnh tốc độ, khoảng cách, ánh sáng.",
    keyPoints: [
      "Giảm tốc và tăng khoảng cách vì mặt đường ướt khiến xe khó dừng hơn.",
      "Không đi vào vùng nước chưa biết độ sâu, dòng chảy hoặc vật cản bên dưới.",
      "Giúp người khác nhìn thấy mình bằng đèn, áo sáng màu và vật phản quang.",
    ],
    quizId: "thoi-tiet-xau",
    mapQuery: "Tuyến đường",
    localContext: "Đường thôn, đường đê có thể thiếu ánh sáng và bị che bởi cây, nhà hoặc ngõ giao. Khi tầm nhìn hạn chế, cần đi chậm hơn cả khi con đường rất quen thuộc.",
    body: `## Vì sao đường quen vẫn cần thận trọng?

Mưa, sương và bóng tối làm giảm khả năng nhìn biển báo, người đi bộ và miệng cống. Mặt đường ướt cũng làm lốp giảm độ bám. **Đường quen không có nghĩa là không có bất ngờ.**

## Ba việc phải điều chỉnh

- **Tốc độ:** chậm hơn để có thời gian nhận ra và xử lý chướng ngại vật.
- **Khoảng cách:** xa hơn xe phía trước, tránh phanh gấp và chuyển hướng đột ngột.
- **Khả năng được nhìn thấy:** bật đèn phù hợp, mặc áo sáng màu hoặc dùng vật phản quang; giữ gương, kính chắn sạch.

## Khi gặp nước ngập

Không tự đi hoặc lái xe vào vùng nước khi chưa biết độ sâu, dòng chảy và tình trạng mặt đường bên dưới. Nước có thể che miệng cống, hố hoặc vật sắc nhọn. Hãy dừng ở nơi cao, khô, quan sát và xin hướng dẫn của người có trách nhiệm.

## Khi không thể tiếp tục an toàn

Chọn nơi dừng ngoài luồng xe, không che khuất ngõ giao hay tầm nhìn của người khác. Bật đèn cảnh báo nếu xe có, gọi người thân hoặc lực lượng hỗ trợ khi cần. **Không cố đi tiếp chỉ vì sợ trễ giờ.**

## Sau chuyến đi mưa

Kiểm tra phanh, lốp và đèn ở nơi an toàn. Nếu phanh hoạt động khác thường, không tiếp tục tự đi; nhờ người lớn hoặc cơ sở sửa chữa kiểm tra.`,
  },
];

export function getLesson(slug: string) {
  return LESSONS.find((l) => l.slug === slug) ?? null;
}
