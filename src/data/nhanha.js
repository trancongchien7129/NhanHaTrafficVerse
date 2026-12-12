export const NHAN_HA_CENTER = [20.545604, 106.140451];

export const CATEGORIES = {
  school: { label: "Trường học", colorVar: "--cat-school", description: "Điểm đông học sinh vào giờ tan trường." },
  market: { label: "Chợ", colorVar: "--cat-market", description: "Mật độ người và xe cao, nhiều xe dừng đỗ." },
  admin: { label: "Trụ sở hành chính", colorVar: "--cat-admin", description: "Cơ quan, trụ sở của địa phương." },
  road: { label: "Tuyến đường", colorVar: "--cat-road", description: "Quốc lộ, đường tỉnh, đường huyện." },
  junction: { label: "Nút giao", colorVar: "--cat-junction", description: "Nơi các tuyến đường giao nhau." },
  residential: { label: "Khu dân cư", colorVar: "--cat-residential", description: "Thôn, xóm, khu dân cư." },
  public: { label: "Công trình công cộng", colorVar: "--cat-public", description: "Cửa hàng, công trình phục vụ cộng đồng." },
};

export const AREAS = [
  {
    id: "Nhân Thịnh",
    note: "Phía đông bắc, ven đê sông Hồng; gồm các thôn Lam Cầu, Đồng Thủy, Nội, Giá, Bàng Ba (Sổ), Hùng Tiến, Bàng Nhì, Guộc, Do Đạo. Có Chợ Đòng, trụ sở UBND xã Nhân Thịnh (cũ) và 3 trường: Mầm non, Tiểu học, THCS Nhân Thịnh.",
  },
  {
    id: "Nhân Mỹ",
    note: "Khu trung tâm hành chính mới: trụ sở xã Nhân Hà đặt tại trụ sở xã Nhân Mỹ (cũ). Cụm trường Tiểu học, THCS Nhân Mỹ và THPT Nam Cao.",
  },
  {
    id: "Xuân Khê",
    note: "Phía tây nam, nằm bên Quốc lộ 38B; là xã nông thôn mới kiểu mẫu đầu tiên của tỉnh Hà Nam (2019). Có Trường Mầm non và Trường Tiểu học và THCS Xuân Khê (2 điểm trường).",
  },
];

export const COMMUNE_FACTS = {
  areaKm2: 23.98,
  population: 24535,
  formedFrom: ["Nhân Thịnh", "Nhân Mỹ", "Xuân Khê"],
  effectiveDate: "01/07/2025",
  resolution: "Nghị quyết số 1674/NQ-UBTVQH15",
  headquarters: "Trụ sở xã Nhân Mỹ (cũ)",
};

export const ROAD_CLASS_LABEL = {
  primary: "Quốc lộ",
  secondary: "Đường tỉnh",
  tertiary: "Đường huyện",
  unclassified: "Đường liên xã/liên thôn",
  trunk: "Quốc lộ",
};

export const ROAD_CLASS_PROFILE = {
  primary: {
    traffic: "Trục giao thông liên tỉnh: nhiều xe tải, xe khách, xe container, tốc độ cao.",
    tips: [
      "Không dàn hàng ngang, không đi xe đạp vào giữa làn.",
      "Tránh đứng hoặc đi sát bên hông, phía sau xe tải: đó là điểm mù của tài xế.",
      "Chỉ sang đường ở nơi có vạch kẻ hoặc người điều khiển giao thông.",
    ],
  },
  trunk: {
    traffic: "Trục giao thông liên tỉnh: nhiều xe tải, xe khách, tốc độ cao.",
    tips: ["Không dàn hàng ngang.", "Tránh điểm mù của xe lớn."],
  },
  secondary: {
    traffic: "Đường tỉnh nối các xã, huyện: lưu lượng xe máy, ô tô lớn vào giờ cao điểm.",
    tips: ["Đi sát lề phải, quan sát kỹ khi qua cầu và khúc cua.", "Bật đèn khi trời tối hoặc sương mù."],
  },
  tertiary: {
    traffic: "Đường huyện qua khu dân cư: xe máy, xe đạp học sinh, máy nông nghiệp.",
    tips: ["Chú ý người và vật nuôi ra đường bất ngờ.", "Giảm tốc khi qua cổng trường, chợ và ngõ xóm."],
  },
  unclassified: {
    traffic: "Đường liên thôn hẹp, ít biển báo.",
    tips: ["Đi chậm, bấm còi nhẹ ở khúc cua khuất."],
  },
};

export const SPEED_RULES = {
  source: "Thông tư 38/2024/TT-BGTVT",
  insideTwoWay: 50,
  insideDivided: 60,
  outsideMotorbikeTwoWay: 60,
  moped: 40,
};

export const ROAD_NOTES = {
  "Quốc lộ 38B": {
    text: "Tuyến quốc lộ nối Hải Dương với Ninh Bình, đi qua địa bàn Xuân Khê (cũ) ở phía nam xã.",
    source: { label: "Địa Ốc Thông Thái – Xã Xuân Khê", url: "https://diaocthongthai.com/xa-xuan-khe-ly-nhan/" },
  },
};

export const ROAD_NEARBY_M = 300;

export const RISK_LABEL = { high: "Cần chú ý cao", medium: "Cần chú ý", low: "Thông thường" };

export const HAZARD_CATEGORIES = [
  { id: "crossing", label: "Thiếu vạch qua đường" },
  { id: "visibility", label: "Tầm nhìn bị che khuất" },
  { id: "speed", label: "Xe chạy tốc độ cao" },
  { id: "road", label: "Mặt đường hư hỏng" },
  { id: "lighting", label: "Thiếu chiếu sáng" },
  { id: "school", label: "Ùn tắc cổng trường" },
  { id: "other", label: "Khác" },
];

export const DATA_TIERS = [
  {
    id: "base",
    label: "Bản đồ nền",
    source: "OpenStreetMap",
    description:
      "Ranh giới xã, tuyến đường, trường học, chợ, trụ sở lấy nguyên từ OpenStreetMap. Dự án không tự sửa tọa độ hay địa giới.",
  },
  {
    id: "reference",
    label: "Tham khảo công khai",
    source: "Danh bạ trường học, báo địa phương",
    description:
      "Trường học ở Nhân Thịnh và Xuân Khê chưa có trên OpenStreetMap được bổ sung từ danh bạ và báo chí công khai, kèm đường dẫn nguồn. Vị trí là gần đúng.",
  },
  {
    id: "derived",
    label: "Dự án tổng hợp",
    source: "Tính từ dữ liệu OSM",
    description:
      "Nút giao được tính tự động từ mạng lưới đường. Mức cần chú ý ước tính theo cấp đường, hình dạng nút giao và trường học, chợ ở gần — không phải số liệu tai nạn.",
  },
  {
    id: "verified",
    label: "Đã xác minh",
    source: "Cộng đồng báo cáo, quản trị viên duyệt",
    description:
      "Điểm cần chú ý do người dùng gửi (kèm ảnh nếu có) chỉ hiển thị công khai sau khi quản trị viên kiểm tra và duyệt. Dự án không tự tạo điểm nguy hiểm.",
  },
];
