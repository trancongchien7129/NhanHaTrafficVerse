import raw from "./nhanha-osm.json";
import { REFERENCE_SCHOOLS } from "./schools-reference";

export type LatLng = [number, number];
export type CategoryId = "school" | "market" | "admin" | "road" | "junction" | "residential" | "public";
export type AreaId = "Nhân Thịnh" | "Nhân Mỹ" | "Xuân Khê";

export type PoiInfo = {
  level?: string;
  address?: string;
  facts?: string[];
  sources?: { label: string; url: string }[];
};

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
  /** "osm" (default) or "reference" for places compiled from public directories, not yet on OSM. */
  source?: "osm" | "reference";
  info?: PoiInfo;
};

export type MajorRoad = {
  id: number;
  name: string | null;
  ref: string | null;
  class: string;
  coords: LatLng[];
  bridge?: boolean;
  oldRef?: string | null;
};

/** A road junction derived from the OSM road graph (nodes shared by 3+ road arms). */
export type Intersection = {
  lat: number;
  lon: number;
  /** Named main roads meeting here. */
  roads: string[];
  /** Number of road arms leaving the junction (3 = T-junction, 4 = crossroads). */
  arms: number;
  /** Highest OSM road class at the junction. */
  topClass: string;
  /** Number of main-road ways (tertiary or higher) meeting here. */
  majorWays: number;
  /** A residential/village road joins here. */
  hasLocal: boolean;
};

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

/** OSM places plus reference schools for Nhân Thịnh and Xuân Khê. */
export const ALL_POIS: Poi[] = [...OSM.pois, ...REFERENCE_SCHOOLS];

/** Centre from the Google Maps link supplied for the project (Nhân Hà, Ninh Bình). */
export const NHAN_HA_CENTER: LatLng = [20.545604, 106.140451];

export const CATEGORIES: Record<CategoryId, { label: string; colorVar: string; description: string }> = {
  school: { label: "Trường học", colorVar: "--cat-school", description: "Điểm đông học sinh vào giờ tan trường." },
  market: { label: "Chợ", colorVar: "--cat-market", description: "Mật độ người và xe cao, nhiều xe dừng đỗ." },
  admin: { label: "Trụ sở hành chính", colorVar: "--cat-admin", description: "Cơ quan, trụ sở của địa phương." },
  road: { label: "Tuyến đường", colorVar: "--cat-road", description: "Quốc lộ, đường tỉnh, đường huyện." },
  junction: { label: "Nút giao", colorVar: "--cat-junction", description: "Nơi các tuyến đường giao nhau." },
  residential: { label: "Khu dân cư", colorVar: "--cat-residential", description: "Thôn, xóm, khu dân cư." },
  public: { label: "Công trình công cộng", colorVar: "--cat-public", description: "Cửa hàng, công trình phục vụ cộng đồng." },
};

export const AREAS: { id: AreaId; note: string }[] = [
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

/** General traffic profile for each road class, used in the road detail panel. */
export const ROAD_CLASS_PROFILE: Record<string, { traffic: string; tips: string[] }> = {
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

/** Speed limits from Thông tư 38/2024/TT-BGTVT (effective 01/01/2025), excluding expressways. */
export const SPEED_RULES = {
  source: "Thông tư 38/2024/TT-BGTVT",
  insideTwoWay: 50,
  insideDivided: 60,
  outsideMotorbikeTwoWay: 60,
  moped: 40,
};

/** Facts about specific roads, with their source. */
export const ROAD_NOTES: Record<string, { text: string; source: { label: string; url: string } }> = {
  "Quốc lộ 38B": {
    text: "Tuyến quốc lộ nối Hải Dương với Ninh Bình, đi qua địa bàn Xuân Khê (cũ) ở phía nam xã.",
    source: { label: "Địa Ốc Thông Thái – Xã Xuân Khê", url: "https://diaocthongthai.com/xa-xuan-khe-ly-nhan/" },
  },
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

/** Shortest distance in metres from a point to a polyline (local flat projection). */
export function distanceToPath(p: LatLng, path: LatLng[]) {
  if (path.length === 0) return Infinity;
  if (path.length === 1) return haversine(p, path[0]!);
  const kx = 111320 * Math.cos((p[0] * Math.PI) / 180);
  const ky = 110540;
  let best = Infinity;
  for (let i = 1; i < path.length; i++) {
    const ax = (path[i - 1]![1] - p[1]) * kx, ay = (path[i - 1]![0] - p[0]) * ky;
    const bx = (path[i]![1] - p[1]) * kx, by = (path[i]![0] - p[0]) * ky;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

/** Nearest place of a category within `maxM` metres, or null. */
export function nearestPoi(p: LatLng, category: CategoryId, maxM: number, pois: Poi[] = ALL_POIS) {
  let best: { poi: Poi; m: number } | null = null;
  for (const x of pois) {
    if (x.category !== category) continue;
    const m = haversine(p, [x.lat, x.lon]);
    if (m <= maxM && (!best || m < best.m)) best = { poi: x, m };
  }
  return best;
}

const BEARINGS = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];
function compass(a: LatLng, b: LatLng) {
  const deg = (Math.atan2((b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180), b[0] - a[0]) * 180) / Math.PI;
  return BEARINGS[Math.round(((deg + 360) % 360) / 45) % 8]!;
}

export const ROAD_NEARBY_M = 300;

/** Everything the road detail panel shows, derived from OSM data. */
export function roadDetails(name: string) {
  const g = namedRoads().find((r) => r.name === name);
  if (!g) return null;
  const coords = g.segments.flatMap((s) => s.coords);
  // Direction across the commune: compare the two extreme points of the road.
  let a = coords[0]!, b = coords[0]!, far = -1;
  for (const p of coords) {
    const m = haversine(coords[0]!, p);
    if (m > far) { far = m; b = p; }
  }
  far = -1;
  for (const p of coords) {
    const m = haversine(b, p);
    if (m > far) { far = m; a = p; }
  }
  const near = (cat: CategoryId) =>
    ALL_POIS.filter((p) => p.category === cat)
      .map((p) => ({ poi: p, m: Math.min(...g.segments.map((s) => distanceToPath([p.lat, p.lon], s.coords))) }))
      .filter((x) => x.m <= ROAD_NEARBY_M)
      .sort((x, y) => x.m - y.m);
  const junctions = OSM.intersections.filter((j) => j.roads.includes(name));
  return {
    name: g.name,
    ref: g.ref,
    class: g.class,
    oldRef: g.segments.find((s) => s.oldRef)?.oldRef ?? null,
    km: roadLengthKm(g.segments),
    bridges: g.segments.filter((s) => s.bridge).length,
    junctions: junctions.length,
    crossroads: junctions.filter((j) => j.arms >= 4).length,
    direction: `${compass(a, b)} – ${compass(b, a)}`,
    schools: near("school"),
    markets: near("market"),
    profile: ROAD_CLASS_PROFILE[g.class] ?? null,
    note: ROAD_NOTES[g.name] ?? null,
  };
}

export type RiskLevel = "high" | "medium" | "low";
export const RISK_LABEL: Record<RiskLevel, string> = { high: "Cần chú ý cao", medium: "Cần chú ý", low: "Thông thường" };

/**
 * Estimated attention level for a junction from map features only (road class, shape, nearby school/market).
 * It is a teaching aid, not accident data.
 */
export function junctionRisk(
  j: Pick<Intersection, "roads" | "arms" | "topClass" | "hasLocal">,
  near: { school?: { name: string; m: number } | null; market?: { name: string; m: number } | null } = {},
) {
  let score = 0;
  const reasons: string[] = [];
  if (j.topClass === "primary" || j.topClass === "trunk") {
    score += 2;
    reasons.push("Có quốc lộ đi qua: nhiều xe tải, xe khách chạy nhanh.");
  } else if (j.topClass === "secondary") {
    score += 1;
    reasons.push("Nằm trên đường tỉnh: lưu lượng xe lớn.");
  }
  if (j.roads.length >= 2) {
    score += 1;
    reasons.push("Giao giữa hai tuyến đường chính.");
  }
  if (j.arms >= 4) {
    score += 1;
    reasons.push("Ngã tư: xe có thể đến từ bốn hướng.");
  }
  if (j.hasLocal) {
    score += 1;
    reasons.push("Đường dân sinh nhập vào đường chính, dễ bị khuất tầm nhìn.");
  }
  if (near.school && near.school.m <= ROAD_NEARBY_M) {
    score += 2;
    reasons.push(`Cách ${near.school.name} khoảng ${Math.round(near.school.m / 10) * 10} m: đông học sinh giờ tan trường.`);
  }
  if (near.market && near.market.m <= ROAD_NEARBY_M) {
    score += 1;
    reasons.push(`Gần ${near.market.name}: nhiều xe dừng đỗ, người đi bộ.`);
  }
  const level: RiskLevel = score >= 4 ? "high" : score >= 2 ? "medium" : "low";
  return { score, level, reasons };
}

export function junctionKind(arms: number) {
  return arms >= 4 ? "Ngã tư" : "Ngã ba";
}

export function junctionBaseName(j: Pick<Intersection, "roads" | "arms">) {
  const kind = junctionKind(j.arms);
  if (j.roads.length >= 2) return `${kind} ${j.roads.join(" – ")}`;
  if (j.roads.length === 1) return `${kind} trên ${j.roads[0]}`;
  return `${kind} đường liên xã`;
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

/** The kinds of data shown in the app, so users can tell base map, reference, derived and verified data apart. */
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
] as const;
export type DataTierId = (typeof DATA_TIERS)[number]["id"];
