import raw from "./nhanha-osm.json";

export type LatLng = [number, number];
export type CategoryId = "school" | "market" | "admin" | "road" | "junction" | "residential" | "public";
export type AreaId = "Nhân Thịnh" | "Nhân Mỹ" | "Xuân Khê";

export type Poi = {
  id: string;
  name: string;
  category: CategoryId;
  lat: number;
  lon: number;
  area: AreaId | null;
  /** How the historical area was determined: address tag, name, or nearest settlement node. */
  areaBasis: "address" | "name" | "nearest" | null;
  tags: Record<string, string>;
};

export type MajorRoad = { id: number; name: string | null; ref: string | null; class: string; coords: LatLng[] };
export type Intersection = { lat: number; lon: number; roads: string[] };

type Raw = {
  source: string;
  fetchedAt: string;
  boundary: LatLng[];
  majorRoads: MajorRoad[];
  localRoads: LatLng[][];
  intersections: Intersection[];
  pois: Poi[];
};

export const OSM = raw as unknown as Raw;

/** Centre from the Google Maps link supplied for the project (Nhân Hà, Ninh Bình). */
export const NHAN_HA_CENTER: LatLng = [20.545604, 106.140451];

export const CATEGORIES: Record<CategoryId, { label: string; colorVar: string; description: string }> = {
  school: { label: "Trường học", colorVar: "--cat-school", description: "Điểm đông học sinh vào giờ tan trường." },
  market: { label: "Chợ", colorVar: "--cat-market", description: "Mật độ người và xe cao, nhiều xe dừng đỗ." },
  admin: { label: "Trụ sở hành chính", colorVar: "--cat-admin", description: "Cơ quan, trụ sở của địa phương." },
  road: { label: "Tuyến đường", colorVar: "--cat-road", description: "Quốc lộ, đường tỉnh, đường huyện." },
  junction: { label: "Nút giao", colorVar: "--cat-junction", description: "Nơi các tuyến đường chính giao nhau." },
  residential: { label: "Khu dân cư", colorVar: "--cat-residential", description: "Thôn, xóm, khu dân cư." },
  public: { label: "Công trình công cộng", colorVar: "--cat-public", description: "Cửa hàng, công trình phục vụ cộng đồng." },
};

export const AREAS: { id: AreaId; note: string }[] = [
  { id: "Nhân Thịnh", note: "Phía đông, ven đê sông Hồng. Có Chợ Đòng và trụ sở UBND xã Nhân Thịnh (cũ)." },
  { id: "Nhân Mỹ", note: "Khu trung tâm hành chính mới: trụ sở xã Nhân Hà đặt tại trụ sở xã Nhân Mỹ (cũ). Cụm trường Tiểu học, THCS Nhân Mỹ và THPT Nam Cao." },
  { id: "Xuân Khê", note: "Chưa có điểm địa danh nào của Xuân Khê trên OpenStreetMap. Bạn có thể đóng góp dữ liệu lên OpenStreetMap." },
];

/** Verified facts. Source: Nghị quyết 1674/NQ-UBTVQH15 (16/6/2025) and published summaries of it. */
export const COMMUNE_FACTS = {
  areaKm2: 23.98,
  population: 24535,
  formedFrom: ["Nhân Thịnh", "Nhân Mỹ", "Xuân Khê"] as AreaId[],
  effectiveDate: "01/07/2025",
  resolution: "Nghị quyết số 1674/NQ-UBTVQH15",
  headquarters: "Trụ sở xã Nhân Mỹ (cũ)",
};

export function roadLabel(r: MajorRoad) {
  return r.name ?? r.ref ?? "Đường liên thôn";
}

export const ROAD_CLASS_LABEL: Record<string, string> = {
  primary: "Quốc lộ",
  secondary: "Đường tỉnh",
  tertiary: "Đường huyện",
  unclassified: "Đường liên xã/liên thôn",
  trunk: "Quốc lộ",
};

/** Named major roads grouped by name for listing. */
export function namedRoads() {
  const map = new Map<string, { name: string; ref: string | null; class: string; segments: MajorRoad[] }>();
  for (const r of OSM.majorRoads) {
    if (!r.name) continue;
    const g = map.get(r.name) ?? { name: r.name, ref: r.ref, class: r.class, segments: [] };
    g.segments.push(r);
    map.set(r.name, g);
  }
  return [...map.values()];
}

export function roadLengthKm(segments: MajorRoad[]) {
  let m = 0;
  for (const s of segments) {
    for (let i = 1; i < s.coords.length; i++) m += haversine(s.coords[i - 1]!, s.coords[i]!);
  }
  return m / 1000;
}

export function haversine(a: LatLng, b: LatLng) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const HAZARD_CATEGORIES = [
  { id: "crossing", label: "Thiếu vạch qua đường" },
  { id: "visibility", label: "Tầm nhìn bị che khuất" },
  { id: "speed", label: "Xe chạy tốc độ cao" },
  { id: "road", label: "Mặt đường hư hỏng" },
  { id: "lighting", label: "Thiếu chiếu sáng" },
  { id: "school", label: "Ùn tắc cổng trường" },
  { id: "other", label: "Khác" },
] as const;

/** The three kinds of data shown in the app, so users can tell base map, derived and verified data apart. */
export const DATA_TIERS = [
  {
    id: "base",
    label: "Bản đồ nền",
    source: "OpenStreetMap",
    description:
      "Ranh giới xã, tuyến đường, trường học, chợ, trụ sở lấy nguyên từ OpenStreetMap. Dự án không tự sửa tọa độ hay địa giới.",
  },
  {
    id: "derived",
    label: "Dự án tổng hợp",
    source: "Tính từ dữ liệu OSM",
    description:
      "Nút giao được tính tự động từ giao điểm các tuyến đường chính. Vùng địa phương cũ ước tính theo khu dân cư gần nhất. Lưu ý an toàn biên soạn theo quy tắc giao thông chung.",
  },
  {
    id: "verified",
    label: "Đã xác minh",
    source: "Cộng đồng báo cáo, quản trị viên duyệt",
    description:
      "Điểm cần chú ý do người dùng gửi chỉ hiển thị công khai sau khi quản trị viên kiểm tra và duyệt. Dự án không tự tạo điểm nguy hiểm.",
  },
] as const;
export type DataTierId = (typeof DATA_TIERS)[number]["id"];
