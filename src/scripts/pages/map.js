import {
  AREAS,
  CATEGORIES,
  HAZARD_CATEGORIES,
  NHAN_HA_CENTER,
  ROAD_CLASS_LABEL,
  RISK_LABEL,
} from "../../data/nhanha.js";
import { REFERENCE_SCHOOLS } from "../../data/schools-reference.js";
import { getHazardReportValidationErrors } from "../services/hazard-report-validation.js";

const MAP_CATEGORIES = {
  ...CATEGORIES,
  hazard: { label: "Báo cáo nguy hiểm" },
};

const CATEGORY_COLORS = {
  school: "--color-cat-school",
  market: "--color-cat-market",
  admin: "--color-cat-admin",
  road: "--color-cat-road",
  junction: "--color-cat-junction",
  residential: "--color-cat-residential",
  public: "--color-cat-public",
  hazard: "--color-cat-hazard",
};

const CATEGORY_ICONS = {
  school: '<svg viewBox="0 0 24 24"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>',
  market: '<svg viewBox="0 0 24 24"><path d="M3 9h18l-2-5H5z"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/></svg>',
  admin: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M9 21v-6h6v6"/></svg>',
  road: '<svg viewBox="0 0 24 24"><path d="M8 3 4 21"/><path d="m16 3 4 18"/><path d="M12 5v2M12 11v2M12 17v2"/></svg>',
  junction: '<svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20"/><circle cx="12" cy="12" r="3"/></svg>',
  residential: '<svg viewBox="0 0 24 24"><path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
  public: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  hazard: '<svg viewBox="0 0 24 24"><path d="M12 3 2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/></svg>',
};

const RELATED_LESSONS = {
  school: ["di-bo-an-toan", "Đi bộ và qua đường an toàn"],
  junction: ["nut-giao-va-den-tin-hieu", "Nút giao và đèn tín hiệu"],
  road: ["diem-mu-xe-lon", "Điểm mù của xe tải, xe khách"],
  market: ["di-bo-an-toan", "Đi bộ và qua đường an toàn"],
  residential: ["xe-dap-an-toan", "Đi xe đạp an toàn"],
  public: ["bien-bao-co-ban", "Nhận biết biển báo đường bộ"],
  hazard: ["nut-giao-va-den-tin-hieu", "Nút giao và đèn tín hiệu"],
};

const SAFETY_TIPS = {
  school: [
    "Giờ tan trường mật độ học sinh cao: giảm tốc độ, sẵn sàng dừng.",
    "Phụ huynh đón con nên dừng xe sát lề, không dừng giữa lòng đường.",
    "Khi qua đường, quan sát hai phía và đi theo nhóm.",
  ],
  market: [
    "Xe dừng đỗ và người đi bộ có thể lấn ra lòng đường: đi chậm, quan sát xe lùi.",
    "Không dừng xe mua hàng giữa đường.",
  ],
  admin: ["Chú ý xe chuyển hướng và người ra vào khu vực trụ sở."],
  road: [
    "Đi đúng phần đường, làn đường; không dàn hàng ngang.",
    "Giữ khoảng cách với xe lớn và tránh điểm mù.",
  ],
  junction: [
    "Giảm tốc độ khi tới gần nút giao, quan sát cả hai phía.",
    "Nơi không có đèn tín hiệu: chú ý nhường đường theo quy tắc.",
    "Bật xi nhan trước khi chuyển hướng.",
  ],
  residential: ["Đường thôn hẹp, trẻ nhỏ có thể chạy ra bất ngờ: đi chậm, chú ý ở khúc cua khuất."],
  public: ["Chú ý xe ra vào và người đi bộ quanh khu vực."],
  hazard: ["Đây là điểm được cộng đồng báo cáo và đã được duyệt. Hãy đặc biệt cẩn thận khi đi qua."],
};

const elements = {
  canvas: document.querySelector("#map-canvas"),
  loading: document.querySelector("[data-map-loading]"),
  error: document.querySelector("[data-map-error]"),
  errorMessage: document.querySelector("[data-map-error-message]"),
  search: document.querySelector("[data-map-search]"),
  clearSearch: document.querySelector("[data-clear-search]"),
  categories: document.querySelector("[data-category-filters]"),
  areas: document.querySelector("[data-area-filters]"),
  areaNote: document.querySelector("[data-area-note]"),
  results: document.querySelector("[data-map-results]"),
  resultCount: document.querySelector("[data-result-count]"),
  emptyResults: document.querySelector("[data-empty-results]"),
  hazardStatus: document.querySelector("[data-hazard-status]"),
  detail: document.querySelector("[data-map-detail]"),
  detailContent: document.querySelector("[data-map-detail-content]"),
  status: document.querySelector("[data-map-status]"),
  locate: document.querySelector("[data-locate]"),
  openReport: document.querySelector("[data-open-report]"),
  reportDialog: document.querySelector("[data-report-dialog]"),
  reportForm: document.querySelector("[data-report-form]"),
  reportFeedback: document.querySelector("[data-report-feedback]"),
  reportLocationStatus: document.querySelector("[data-report-location-status]"),
  pickReportLocation: document.querySelector("[data-pick-report-location]"),
  cancelReportLocation: document.querySelector("[data-cancel-report-location]"),
  reportSubmit: document.querySelector("[data-report-submit]"),
  sidebar: document.querySelector("#map-sidebar"),
  backdrop: document.querySelector("[data-map-backdrop]"),
  openSidebar: document.querySelector("[data-open-sidebar]"),
};

const reportFields = {
  category: document.querySelector("#report-category"),
  title: document.querySelector("#report-title"),
  description: document.querySelector("#report-description"),
  latitude: document.querySelector("#report-latitude"),
  longitude: document.querySelector("#report-longitude"),
  photo: document.querySelector("#report-photo"),
};

const reportFieldErrors = Object.fromEntries(
  Object.keys(reportFields).map((name) => [name, document.querySelector(`[data-report-error="${name}"]`)]),
);

const state = {
  categories: new Set(Object.keys(MAP_CATEGORIES)),
  area: "all",
  query: new URLSearchParams(window.location.search).get("q") || "",
  boundary: true,
  localRoads: true,
  labels: true,
  baseStyle: "dark",
  selectedId: null,
  tileError: false,
  hazardsLoading: false,
  hazardsError: false,
  selectingReportLocation: false,
};

let map;
let L;
let osm;
let features = [];
let visibleFeatures = [];
let activeLayers = new Map();
let userLocationLayer;
let reportLocationLayer;
let leafletLoading;
let localRoadLayer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function normalized(value) {
  return String(value)
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function distanceMeters(a, b) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(b[0] - a[0]);
  const longitudeDelta = radians(b[1] - a[1]);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(a[0])) * Math.cos(radians(b[0])) * Math.sin(longitudeDelta / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(haversine));
}

function roadLengthKm(segments) {
  let meters = 0;
  for (const segment of segments) {
    for (let index = 1; index < segment.coords.length; index += 1) {
      meters += distanceMeters(segment.coords[index - 1], segment.coords[index]);
    }
  }
  return meters / 1000;
}

function groupedRoads(roads) {
  const groups = new Map();
  for (const road of roads) {
    if (!road.name) continue;
    const group = groups.get(road.name) || {
      name: road.name,
      ref: road.ref,
      class: road.class,
      segments: [],
    };
    group.segments.push(road);
    groups.set(road.name, group);
  }
  return [...groups.values()];
}

function nearestPoi(position, category, pois, maxMeters) {
  let nearest = null;
  for (const poi of pois) {
    if (poi.category !== category) continue;
    const meters = distanceMeters(position, [poi.lat, poi.lon]);
    if (meters <= maxMeters && (!nearest || meters < nearest.meters)) {
      nearest = { poi, meters };
    }
  }
  return nearest;
}

function junctionRisk(junction, pois) {
  let score = 0;
  const reasons = [];
  if (junction.topClass === "primary" || junction.topClass === "trunk") {
    score += 2;
    reasons.push("Có quốc lộ đi qua: nhiều xe tải, xe khách chạy nhanh.");
  } else if (junction.topClass === "secondary") {
    score += 1;
    reasons.push("Nằm trên đường tỉnh: lưu lượng xe lớn.");
  }
  if (junction.roads.length >= 2) {
    score += 1;
    reasons.push("Giao giữa hai tuyến đường chính.");
  }
  if (junction.arms >= 4) {
    score += 1;
    reasons.push("Ngã tư: xe có thể đến từ bốn hướng.");
  }
  if (junction.hasLocal) {
    score += 1;
    reasons.push("Đường dân sinh nhập vào đường chính, có thể khuất tầm nhìn.");
  }
  const nearbySchool = nearestPoi([junction.lat, junction.lon], "school", pois, 300);
  const nearbyMarket = nearestPoi([junction.lat, junction.lon], "market", pois, 300);
  if (nearbySchool) {
    score += 2;
    reasons.push(`Cách ${nearbySchool.poi.name} khoảng ${Math.round(nearbySchool.meters / 10) * 10} m: đông học sinh giờ tan trường.`);
  }
  if (nearbyMarket) {
    score += 1;
    reasons.push(`Gần ${nearbyMarket.poi.name}: nhiều xe dừng đỗ, người đi bộ.`);
  }
  return {
    score,
    level: score >= 4 ? "high" : score >= 2 ? "medium" : "low",
    reasons,
  };
}

function junctionName(junction) {
  const kind = junction.arms >= 4 ? "Ngã tư" : "Ngã ba";
  if (junction.roads.length >= 2) return `${kind} ${junction.roads.join(" – ")}`;
  if (junction.roads.length === 1) return `${kind} trên ${junction.roads[0]}`;
  return `${kind} đường liên xã`;
}

function buildFeatures(data) {
  if (
    !Array.isArray(data.boundary) ||
    !Array.isArray(data.majorRoads) ||
    !Array.isArray(data.localRoads) ||
    !Array.isArray(data.intersections) ||
    !Array.isArray(data.pois)
  ) {
    throw new Error("Tệp dữ liệu bản đồ thiếu ranh giới, đường, địa điểm hoặc nút giao.");
  }

  const pois = [...data.pois, ...REFERENCE_SCHOOLS];
  const result = pois.map((poi) => ({
    id: poi.id,
    kind: "poi",
    name: poi.name,
    category: poi.category,
    position: [poi.lat, poi.lon],
    area: poi.area || null,
    data: poi,
  }));

  data.intersections.forEach((junction, index) => {
    const risk = junctionRisk(junction, pois);
    result.push({
      id: `junction/${index}`,
      kind: "junction",
      name: junctionName(junction),
      category: "junction",
      position: [junction.lat, junction.lon],
      area: null,
      data: {
        ...junction,
        risk,
        major:
          junction.topClass === "primary" ||
          junction.topClass === "trunk" ||
          junction.topClass === "secondary" ||
          risk.level === "high",
      },
    });
  });

  for (const road of groupedRoads(data.majorRoads)) {
    const firstSegment = road.segments[0];
    const middle = firstSegment.coords[Math.floor(firstSegment.coords.length / 2)] || firstSegment.coords[0];
    if (!middle) continue;
    result.push({
      id: `road/${road.name}`,
      kind: "road",
      name: road.name,
      category: "road",
      position: middle,
      area: null,
      data: { ...road, km: roadLengthKm(road.segments) },
    });
    if (window.matchMedia("(max-width: 850px)").matches) {
      elements.sidebar.dataset.open = "false";
      elements.sidebar.inert = true;
    }
  }
  return result;
}

function getVisibleFeatures() {
  const terms = normalized(state.query).trim().split(/\s+/).filter(Boolean);
  return features.filter((feature) => {
    if (!state.categories.has(feature.category)) return false;
    if (state.area !== "all" && feature.area !== state.area) return false;
    if (!terms.length) return true;
    const categoryName = normalized(MAP_CATEGORIES[feature.category].label);
    const ref = normalized(feature.data.ref || "");
    const areaName = normalized(feature.area || "");
    const tags = feature.kind === "poi" ? normalized(Object.values(feature.data.tags || {}).join(" ")) : "";
    const haystack = normalized(`${feature.name} ${categoryName} ${areaName} ${ref} ${tags}`);
    return terms.every((term) => haystack.includes(term));
  });
}

function updateQueryInUrl() {
  const params = new URLSearchParams(window.location.search);
  if (state.query.trim()) params.set("q", state.query.trim());
  else params.delete("q");
  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  window.history.replaceState(null, "", nextUrl);
}

function categoryColor(category) {
  const property = CATEGORY_COLORS[category];
  return property ? getComputedStyle(document.documentElement).getPropertyValue(property).trim() : "#76d5e7";
}

function categoryStyle(category) {
  return `--category-color:${categoryColor(category)}`;
}

function renderCategoryFilters() {
  const counts = new Map(Object.keys(MAP_CATEGORIES).map((category) => [category, 0]));
  for (const feature of features) counts.set(feature.category, (counts.get(feature.category) || 0) + 1);
  elements.categories.innerHTML = Object.entries(MAP_CATEGORIES)
    .map(([category, info]) => `
      <button class="map-category-button" type="button" data-category="${escapeHtml(category)}"
        aria-pressed="${state.categories.has(category)}" style="${categoryStyle(category)}">
        <span class="map-category-dot" aria-hidden="true"></span>
        <span>${escapeHtml(info.label)}</span>
        <span class="map-category-count">${counts.get(category) || 0}</span>
      </button>`)
    .join("");

  elements.areas.innerHTML = [
    ["all", "Tất cả"],
    ...AREAS.map((area) => [area.id, area.id]),
  ]
    .map(([id, label]) => `
      <button class="map-area-button" type="button" data-area="${escapeHtml(id)}"
        aria-pressed="${state.area === id}">${escapeHtml(label)}</button>`)
    .join("");
  renderAreaNote();
}

function renderAreaNote() {
  const area = AREAS.find((item) => item.id === state.area);
  elements.areaNote.hidden = !area;
  elements.areaNote.textContent = area ? area.note : "";
}

function resultMeta(feature) {
  const category = MAP_CATEGORIES[feature.category].label;
  return `${category}${feature.area ? ` · ${feature.area}` : ""}`;
}

function renderResults() {
  visibleFeatures = getVisibleFeatures();
  elements.resultCount.textContent = `${visibleFeatures.length} kết quả`;
  elements.emptyResults.hidden = visibleFeatures.length > 0;
  elements.results.innerHTML = visibleFeatures
    .map((feature) => `
      <li>
        <button class="map-result-button" type="button" data-feature-id="${escapeHtml(feature.id)}"
          aria-current="${state.selectedId === feature.id}" style="${categoryStyle(feature.category)}">
          <span class="map-result-dot" aria-hidden="true"></span>
          <span class="map-result-copy">
            <span class="map-result-name">${escapeHtml(feature.name)}</span>
            <span class="map-result-meta">${escapeHtml(resultMeta(feature))}</span>
          </span>
        </button>
      </li>`)
    .join("");
  elements.clearSearch.hidden = !state.query;
  elements.search.value = state.query;
  renderMapLayers();
}

function focusArea(areaId) {
  if (!map) return;
  if (areaId === "all") {
    map.fitBounds(osm.boundary, { padding: [24, 24] });
    return;
  }
  const positions = features.filter((feature) => feature.area === areaId).map((feature) => feature.position);
  if (positions.length) map.fitBounds(L.latLngBounds(positions), { padding: [34, 34], maxZoom: 15 });
}

function replaceLayer(name, layer, shouldShow = true) {
  const previous = activeLayers.get(name);
  if (previous) map.removeLayer(previous);
  if (shouldShow) layer.addTo(map);
  activeLayers.set(name, layer);
}

function renderBoundary() {
  const boundary = L.polygon(osm.boundary, {
    color: categoryColor("school"),
    weight: 2,
    opacity: 0.9,
    fillColor: categoryColor("school"),
    fillOpacity: 0.045,
    interactive: false,
  });
  replaceLayer("boundary", boundary, state.boundary);
}

function renderLocalRoads() {
  if (!localRoadLayer) {
    const renderer = L.canvas({ padding: 0.5 });
    localRoadLayer = L.layerGroup(
      osm.localRoads.map((path) =>
        L.polyline(path, {
          color: "#b3c3cf",
          weight: 1.25,
          opacity: 0.42,
          interactive: false,
          renderer,
        }),
      ),
    );
  }
  replaceLayer("local-roads", localRoadLayer, state.localRoads);
}

function renderMajorRoads() {
  const visibleRoads = visibleFeatures.filter((feature) => feature.kind === "road");
  const selectedRoadName = features.find((feature) => feature.id === state.selectedId)?.name;
  const roads = L.layerGroup();
  for (const feature of visibleRoads) {
    const { data } = feature;
    const width = data.class === "primary" || data.class === "trunk" ? 5 : data.class === "secondary" ? 4 : 3;
    for (const segment of data.segments) {
      L.polyline(segment.coords, {
        color: "#142033",
        weight: width + (feature.name === selectedRoadName ? 7 : 3),
        opacity: 0.9,
        interactive: false,
      }).addTo(roads);
      L.polyline(segment.coords, {
        color: feature.name === selectedRoadName ? categoryColor("school") : categoryColor("road"),
        weight: width + (feature.name === selectedRoadName ? 3 : 0),
        opacity: 0.92,
      })
        .on("click", (event) => {
          L.DomEvent.stopPropagation(event);
          if (state.selectingReportLocation) {
            chooseReportLocation(event.latlng);
            return;
          }
          selectFeature(feature.id);
        })
        .addTo(roads);
    }
  }
  replaceLayer("major-roads", roads);
}

function renderMarkers() {
  const markers = L.layerGroup();
  for (const feature of visibleFeatures) {
    if (feature.kind === "road") continue;
    const isMajorJunction = feature.kind === "junction" && feature.data.major;
    const color = isMajorJunction ? "#ef6b68" : categoryColor(feature.category);
    const icon = L.divIcon({
      className: "",
      html: `<div class="th-marker${feature.id === state.selectedId ? " is-active" : ""}" style="--marker-color:${color}" title="${escapeHtml(feature.name)}">${CATEGORY_ICONS[feature.category]}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
    const marker = L.marker(feature.position, {
      icon,
      title: feature.name,
      keyboard: true,
      zIndexOffset: feature.id === state.selectedId ? 1000 : 0,
    }).on("click", (event) => {
      L.DomEvent.stopPropagation(event);
      if (state.selectingReportLocation) {
        chooseReportLocation(event.latlng);
        return;
      }
      selectFeature(feature.id);
    });
    if (
      state.labels &&
      (feature.kind === "poi" || (isMajorJunction && feature.data.roads.length > 0))
    ) {
      marker.bindTooltip(feature.name, {
        permanent: true,
        direction: "right",
        offset: [14, 0],
        className: "map-label",
      });
    }
    marker.addTo(markers);
  }
  replaceLayer("markers", markers);
}

function renderMapLayers() {
  if (!map || !osm) return;
  renderBoundary();
  renderLocalRoads();
  renderMajorRoads();
  renderMarkers();
}

function reportTileError() {
  if (state.tileError) return;
  state.tileError = true;
  elements.status.textContent = "Không tải được nền bản đồ. Kiểm tra kết nối mạng hoặc thử đổi kiểu nền.";
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function placePhotoUrl(latitude, longitude, view) {
  if (view === "satellite") {
    return `https://maps.google.com/maps?q=${latitude},${longitude}&t=k&z=19&output=embed`;
  }
  return `https://www.google.com/maps?layer=c&cbll=${latitude},${longitude}&cbp=11,0,0,0,0&output=svembed`;
}

function renderPlacePhoto(feature) {
  const [latitude, longitude] = feature.position;
  const name = escapeHtml(feature.name);
  return `
    <section class="map-detail-photo" aria-labelledby="map-photo-title">
      <div class="map-detail-photo-heading">
        <h3 id="map-photo-title">Hình ảnh thực tế</h3>
        <div class="map-detail-photo-views" role="group" aria-label="Chọn loại hình ảnh">
          <button type="button" data-map-view="street" aria-pressed="true">Đường phố</button>
          <button type="button" data-map-view="satellite" aria-pressed="false">Vệ tinh</button>
        </div>
      </div>
      <iframe
        data-map-place-photo
        data-latitude="${latitude}"
        data-longitude="${longitude}"
        data-place-name="${name}"
        title="Hình ảnh thực tế: ${name} — Đường phố"
        src="${placePhotoUrl(latitude, longitude, "street")}"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        allowfullscreen
      ></iframe>
      <p>Nếu không có ảnh Street View tại đây, hãy chọn ảnh vệ tinh.</p>
    </section>`;
}

function detailRows(feature) {
  const rows = [];
  if (feature.kind === "poi") {
    rows.push(["Vùng", feature.area || "Toàn xã"]);
    if (feature.data.areaBasis === "nearest") rows.push(["Vị trí", "Ước tính theo khu dân cư gần nhất"]);
    if (feature.data.tags?.grades) rows.push(["Khối lớp", feature.data.tags.grades.replace("-", " – ")]);
    if (feature.data.tags?.["addr:street"]) rows.push(["Địa chỉ", feature.data.tags["addr:street"]]);
    if (feature.data.info?.level) rows.push(["Cấp học", feature.data.info.level]);
    if (feature.data.info?.address) rows.push(["Địa chỉ", feature.data.info.address]);
    if (feature.data.source === "reference") rows.push(["Nguồn dữ liệu", "Tham khảo công khai; vị trí gần đúng"]);
  }
  if (feature.kind === "road") {
    rows.push(["Cấp đường", ROAD_CLASS_LABEL[feature.data.class] || "Đường địa phương"]);
    if (feature.data.ref) rows.push(["Ký hiệu", feature.data.ref]);
    rows.push(["Chiều dài", `Khoảng ${feature.data.km.toFixed(1)} km trong xã`]);
  }
  if (feature.kind === "junction") {
    rows.push(["Các tuyến", feature.data.roads.length ? feature.data.roads.join(", ") : "Đường liên thôn"]);
    rows.push(["Mức cần chú ý", RISK_LABEL[feature.data.risk.level]]);
    rows.push(["Nguồn đánh giá", "Ước tính từ đặc điểm đường và địa điểm gần đó; không phải số liệu tai nạn"]);
  }
  if (feature.kind === "hazard") {
    const category = HAZARD_CATEGORIES.find((item) => item.id === feature.data.category);
    rows.push(["Loại báo cáo", category?.label || "Khác"]);
    rows.push(["Trạng thái", "Đã duyệt"]);
    rows.push(["Nguồn", "Cộng đồng báo cáo, đã duyệt thủ công"]);
    if (feature.data.description) rows.push(["Mô tả", feature.data.description]);
  }
  rows.push(["Tọa độ", `${feature.position[0].toFixed(5)}, ${feature.position[1].toFixed(5)}`]);
  return rows;
}

function renderDetail(feature) {
  const color = feature.kind === "junction" && feature.data.major ? "#ef6b68" : categoryColor(feature.category);
  const category = MAP_CATEGORIES[feature.category].label;
  const pill =
    feature.kind === "hazard"
      ? `<span class="map-detail-pill map-detail-pill--approved">Đã duyệt thủ công</span>`
      : feature.kind === "junction"
      ? `<span class="map-detail-pill">Dự án tổng hợp</span>`
      : feature.kind === "poi" && feature.data.source === "reference"
        ? `<span class="map-detail-pill map-detail-pill--warning">Tham khảo công khai</span>`
        : `<span class="map-detail-pill">OpenStreetMap</span>`;
  const rows = detailRows(feature)
    .map(([label, value]) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`)
    .join("");
  const reasons =
    feature.kind === "junction"
      ? `<ul>${feature.data.risk.reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>`
      : "";
  const facts =
    feature.kind === "poi" && Array.isArray(feature.data.info?.facts)
      ? `<ul>${feature.data.info.facts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join("")}</ul>`
      : "";
  const safetyTips = SAFETY_TIPS[feature.category] || [];
  const lesson = RELATED_LESSONS[feature.category];
  const coordinates = feature.position;
  const streetView = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${coordinates[0]},${coordinates[1]}`;
  const googleMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(feature.kind === "poi" ? feature.name : `${coordinates[0]},${coordinates[1]}`)}`;
  const osmLink =
    feature.kind === "poi" && !feature.id.startsWith("ref/")
      ? `<a href="https://www.openstreetmap.org/${encodeURIComponent(feature.id).replace(/%2F/g, "/")}" target="_blank" rel="noreferrer">Xem trên OSM</a>`
      : "";
  const sourceLinks =
    feature.kind === "poi" && Array.isArray(feature.data.info?.sources)
      ? feature.data.info.sources
          .map((source) => {
            const href = safeExternalUrl(source.url);
            return href
              ? `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${escapeHtml(source.label)}</a>`
              : "";
          })
          .join("")
      : "";
  const hazardPhoto = feature.kind === "hazard" && feature.data.photo_path;

  elements.detailContent.innerHTML = `
    <span class="map-detail-category" style="--category-color:${color}">
      <span class="map-result-dot" aria-hidden="true"></span>${escapeHtml(category)}
    </span>
    <h2 id="map-detail-title" tabindex="-1">${escapeHtml(feature.name)}</h2>
    ${pill}
    <dl class="map-detail-data">${rows}</dl>
    ${reasons ? `<div class="map-detail-note"><strong>Lưu ý tại nút giao</strong>${reasons}</div>` : ""}
    ${facts ? `<div class="map-detail-note"><strong>Thông tin địa điểm</strong>${facts}</div>` : ""}
    ${
      safetyTips.length
        ? `<div class="map-detail-note"><strong>Lưu ý an toàn</strong><ul>${safetyTips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join("")}</ul></div>`
        : ""
    }
    ${
      hazardPhoto
        ? `<div class="map-hazard-photo" data-hazard-photo role="status">Đang tải ảnh báo cáo…</div>`
        : renderPlacePhoto(feature)
    }
    <nav class="map-detail-links" aria-label="Liên kết địa điểm">
      ${lesson ? `<a href="/pages/lesson.html?slug=${encodeURIComponent(lesson[0])}">Học bài: ${escapeHtml(lesson[1])}</a>` : ""}
      <a href="${streetView}" target="_blank" rel="noreferrer">Ảnh thực tế (Street View)</a>
      <a href="${googleMaps}" target="_blank" rel="noreferrer">Mở trên Google Maps</a>
      ${osmLink}
      ${sourceLinks}
    </nav>`;
  elements.detail.hidden = false;
  elements.detail.setAttribute("aria-labelledby", "map-detail-title");
  elements.detailContent.querySelector("h2").focus({ preventScroll: true });
  if (hazardPhoto) void loadHazardPhoto(feature);
}

async function loadHazardPhoto(feature) {
  const container = elements.detailContent.querySelector("[data-hazard-photo]");
  if (!container) return;
  container.setAttribute("role", "status");
  container.textContent = "Đang tải ảnh báo cáo…";

  try {
    const { createHazardPhotoUrl } = await import("../services/hazards.js");
    const signedUrl = await createHazardPhotoUrl(feature.data.photo_path);
    const photoUrl = safeExternalUrl(signedUrl);
    if (!photoUrl) throw new Error("Supabase trả về đường dẫn ảnh không hợp lệ.");
    if (state.selectedId !== feature.id || !container.isConnected) return;
    container.removeAttribute("role");
    container.innerHTML = `
      <figure>
        <a href="${escapeHtml(photoUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Mở ảnh lớn: ${escapeHtml(feature.name)}">
          <img src="${escapeHtml(photoUrl)}" alt="Ảnh hiện trường do người dân gửi: ${escapeHtml(feature.name)}" loading="lazy" decoding="async" />
        </a>
        <figcaption>Ảnh do người báo cáo cung cấp</figcaption>
      </figure>`;
  } catch (error) {
    console.error("Không thể tải ảnh báo cáo nguy hiểm đã duyệt.", error);
    if (state.selectedId !== feature.id || !container.isConnected) return;
    container.setAttribute("role", "alert");
    container.innerHTML = `
      <p>Không tải được ảnh báo cáo.</p>
      <button class="map-text-button" type="button" data-retry-hazard-photo>Thử tải lại ảnh</button>`;
  }
}

function closeDetails(restoreFocus = false) {
  const selectedId = state.selectedId;
  elements.detail.hidden = true;
  state.selectedId = null;
  renderResults();
  if (!restoreFocus) return;
  if (window.matchMedia("(max-width: 850px)").matches) {
    elements.openSidebar.focus();
    return;
  }
  const resultButton = [...elements.results.querySelectorAll("[data-feature-id]")].find(
    (button) => button.dataset.featureId === selectedId,
  );
  resultButton?.focus();
}

function renderHazardStatus() {
  const count = features.filter((feature) => feature.kind === "hazard").length;
  elements.hazardStatus.dataset.state = state.hazardsLoading
    ? "loading"
    : state.hazardsError
      ? "error"
      : count
        ? "ready"
        : "empty";
  elements.hazardStatus.setAttribute("role", state.hazardsError ? "alert" : "status");
  if (state.hazardsLoading) {
    elements.hazardStatus.textContent = "Đang tải báo cáo nguy hiểm đã duyệt…";
  } else if (state.hazardsError) {
    elements.hazardStatus.innerHTML = `
      <span>Không tải được báo cáo nguy hiểm đã duyệt. Vui lòng kiểm tra kết nối và thử lại.</span>
      <button class="map-text-button" type="button" data-retry-hazards>Thử tải lại</button>`;
  } else if (!count) {
    elements.hazardStatus.textContent = "Chưa có báo cáo nguy hiểm nào được duyệt.";
  } else {
    elements.hazardStatus.textContent = `${count} báo cáo nguy hiểm đã duyệt đang hiển thị trên bản đồ.`;
  }
}

async function loadHazards() {
  if (state.hazardsLoading) return;
  state.hazardsLoading = true;
  state.hazardsError = false;
  renderHazardStatus();

  try {
    const { loadApprovedHazardReports } = await import("../services/hazards.js");
    const reports = await loadApprovedHazardReports();
    features = [
      ...features.filter((feature) => feature.kind !== "hazard"),
      ...reports.map((report) => ({
        id: `hazard/${report.id}`,
        kind: "hazard",
        name: report.title,
        category: "hazard",
        position: [report.lat, report.lng],
        area: null,
        data: report,
      })),
    ];
    renderCategoryFilters();
    renderResults();
  } catch (error) {
    console.error("Không thể tải báo cáo nguy hiểm đã duyệt.", error);
    state.hazardsError = true;
  } finally {
    state.hazardsLoading = false;
    renderHazardStatus();
  }
}

function selectFeature(id) {
  const feature = features.find((item) => item.id === id);
  if (!feature) return;
  state.selectedId = id;
  renderResults();
  renderDetail(feature);
  closeSidebar();
  if (feature.kind === "road") {
    const points = feature.data.segments.flatMap((segment) => segment.coords);
    if (points.length) map.fitBounds(L.latLngBounds(points), { padding: [34, 34], maxZoom: 15 });
  } else {
    map.flyTo(feature.position, 16, { duration: 0.65 });
  }
}

function setBaseStyle(style) {
  state.baseStyle = style;
  elements.canvas.classList.toggle("map-light", style === "light");
  elements.canvas.classList.toggle("map-satellite", style === "satellite");
  if (style === "satellite") {
    osm.street.remove();
    osm.satellite.addTo(map);
  } else {
    osm.satellite.remove();
    osm.street.addTo(map);
  }
}

function setSidebarOpen(open) {
  elements.sidebar.dataset.open = String(open);
  elements.backdrop.dataset.open = String(open);
  elements.openSidebar.setAttribute("aria-expanded", String(open));
  const isMobile = window.matchMedia("(max-width: 850px)").matches;
  elements.sidebar.inert = isMobile && !open;
  if (isMobile) {
    if (open) elements.sidebar.querySelector("[data-map-search]").focus();
    else elements.openSidebar.focus();
    window.setTimeout(() => map?.invalidateSize(), 200);
  }
}

function closeSidebar() {
  if (elements.sidebar.dataset.open === "true") setSidebarOpen(false);
}

async function loadLeaflet() {
  if (window.L) return window.L;
  if (leafletLoading) return leafletLoading;
  leafletLoading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => (window.L ? resolve(window.L) : reject(new Error("Leaflet không khởi tạo được.")));
    script.onerror = () => reject(new Error("Không tải được Leaflet từ CDN. Hãy kiểm tra kết nối mạng rồi thử lại."));
    document.head.append(script);
  });
  try {
    return await leafletLoading;
  } finally {
    leafletLoading = null;
  }
}

async function loadMapData() {
  const response = await fetch(new URL("../../data/nhanha-osm.json", import.meta.url));
  if (!response.ok) throw new Error(`Không tải được dữ liệu bản đồ (HTTP ${response.status}).`);
  return response.json();
}

async function initializeMap() {
  elements.error.hidden = true;
  elements.loading.hidden = false;
  try {
    L = await loadLeaflet();
    osm = await loadMapData();
    features = buildFeatures(osm);
    map = L.map(elements.canvas, {
      center: NHAN_HA_CENTER,
      zoom: 14,
      zoomControl: false,
      preferCanvas: true,
      scrollWheelZoom: true,
    });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    osm.street = L
      .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      })
      .on("tileerror", reportTileError)
      .addTo(map);
    osm.satellite = L.layerGroup([
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19, attribution: "Ảnh vệ tinh &copy; Esri, Maxar, Earthstar Geographics" },
      ),
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19 },
      ),
    ]);
    osm.satellite.eachLayer((layer) => layer.on("tileerror", reportTileError));
    map.fitBounds(osm.boundary, { padding: [24, 24] });
    map.on("click", (event) => {
      if (state.selectingReportLocation) {
        chooseReportLocation(event.latlng);
        return;
      }
      if (!elements.detail.hidden) {
        closeDetails();
      }
    });
    elements.loading.hidden = true;
    renderCategoryFilters();
    renderResults();
    if (state.area !== "all") focusArea(state.area);
    elements.pickReportLocation.disabled = false;
    elements.search.value = state.query;
    setBaseStyle(state.baseStyle);
    map.invalidateSize();
    void loadHazards();
  } catch (error) {
    if (map) {
      map.remove();
      map = null;
    }
    elements.loading.hidden = true;
    elements.errorMessage.textContent = error instanceof Error ? error.message : "Đã xảy ra lỗi không xác định khi tải bản đồ.";
    elements.error.hidden = false;
    console.error("Không thể khởi tạo bản đồ Nhân Hà.", error);
  }
}

function renderReportCategories() {
  for (const category of HAZARD_CATEGORIES) {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.label;
    reportFields.category.append(option);
  }
}

function setReportFieldError(name, message) {
  const field = reportFields[name];
  field.setCustomValidity(message);
  field.setAttribute("aria-invalid", String(Boolean(message)));
  reportFieldErrors[name].textContent = message;
}

function clearReportFeedback() {
  elements.reportFeedback.replaceChildren();
  elements.reportFeedback.setAttribute("role", "status");
}

function showReportFeedback(message, isError = false) {
  elements.reportFeedback.textContent = message;
  elements.reportFeedback.setAttribute("role", isError ? "alert" : "status");
}

function chooseReportLocation(position) {
  if (!state.selectingReportLocation) return;
  state.selectingReportLocation = false;
  elements.cancelReportLocation.hidden = true;
  elements.canvas.classList.remove("is-picking-report-location");
  elements.status.textContent = "";
  reportFields.latitude.value = position.lat.toFixed(6);
  reportFields.longitude.value = position.lng.toFixed(6);
  setReportFieldError("latitude", "");
  setReportFieldError("longitude", "");
  elements.reportLocationStatus.textContent =
    `Đã chọn ${position.lat.toFixed(6)}, ${position.lng.toFixed(6)}. Có thể chỉnh tọa độ bên dưới.`;
  reportLocationLayer?.remove();
  reportLocationLayer = L.circleMarker(position, {
    radius: 9,
    color: "#102033",
    weight: 2,
    fillColor: categoryColor("hazard"),
    fillOpacity: 0.95,
  }).addTo(map);
  elements.reportDialog.showModal();
  reportFields.title.focus();
}

function startReportLocationPick() {
  if (!map) {
    showReportFeedback("Bản đồ chưa sẵn sàng để chọn vị trí.", true);
    return;
  }
  state.selectingReportLocation = true;
  elements.cancelReportLocation.hidden = false;
  elements.canvas.classList.add("is-picking-report-location");
  elements.reportDialog.close();
  elements.status.textContent = "Chạm hoặc nhấp vào vị trí nguy hiểm trên bản đồ.";
}

function cancelReportLocationPick() {
  if (!state.selectingReportLocation) return;
  state.selectingReportLocation = false;
  elements.cancelReportLocation.hidden = true;
  elements.canvas.classList.remove("is-picking-report-location");
  elements.status.textContent = "";
  elements.reportDialog.showModal();
  elements.pickReportLocation.focus();
}

function validateReportForm() {
  const values = {
    category: reportFields.category.value,
    title: reportFields.title.value,
    description: reportFields.description.value,
    latitude: reportFields.latitude.value,
    longitude: reportFields.longitude.value,
    photo: reportFields.photo.files[0] || null,
  };
  const errors = getHazardReportValidationErrors(values);
  for (const name of Object.keys(reportFields)) {
    setReportFieldError(name, errors[name] || "");
  }
  if (Object.keys(errors).length) {
    const firstInvalidField = reportFields[Object.keys(errors)[0]];
    firstInvalidField.focus();
    firstInvalidField.reportValidity();
    return null;
  }
  return values;
}

function showLoginRequiredFeedback() {
  const link = document.createElement("a");
  link.href = "/pages/login.html?redirect=%2Fpages%2Fmap.html";
  link.textContent = "Đăng nhập để gửi báo cáo.";
  elements.reportFeedback.replaceChildren(link);
  elements.reportFeedback.setAttribute("role", "alert");
}

async function submitReportForm(event) {
  event.preventDefault();
  clearReportFeedback();
  const values = validateReportForm();
  if (!values) return;

  elements.reportSubmit.disabled = true;
  elements.reportSubmit.setAttribute("aria-busy", "true");
  elements.reportSubmit.textContent = "Đang gửi…";
  elements.reportForm.setAttribute("aria-busy", "true");
  try {
    const { createHazardReport } = await import("../services/hazards.js");
    await createHazardReport(values);
    elements.reportForm.reset();
    for (const name of Object.keys(reportFields)) setReportFieldError(name, "");
    elements.reportLocationStatus.textContent = "Nhập tọa độ hoặc chọn một điểm trên bản đồ.";
    reportLocationLayer?.remove();
    reportLocationLayer = null;
    elements.reportDialog.close();
    elements.status.textContent = "Báo cáo đã gửi và đang chờ duyệt.";
  } catch (error) {
    if (error?.code === "AUTH_REQUIRED") {
      showLoginRequiredFeedback();
    } else {
      console.error("Không thể gửi báo cáo nguy hiểm.", error);
      showReportFeedback(error?.message || "Không thể gửi báo cáo. Vui lòng thử lại.", true);
    }
  } finally {
    elements.reportSubmit.disabled = false;
    elements.reportSubmit.removeAttribute("aria-busy");
    elements.reportSubmit.textContent = "Gửi báo cáo";
    elements.reportForm.removeAttribute("aria-busy");
  }
}

function bindEvents() {
  elements.openReport.addEventListener("click", () => {
    clearReportFeedback();
    elements.reportDialog.showModal();
    reportFields.category.focus();
  });
  document.querySelectorAll("[data-close-report]").forEach((button) => {
    button.addEventListener("click", () => elements.reportDialog.close());
  });
  elements.reportDialog.addEventListener("click", (event) => {
    if (event.target === elements.reportDialog) elements.reportDialog.close();
  });
  elements.pickReportLocation.addEventListener("click", startReportLocationPick);
  elements.cancelReportLocation.addEventListener("click", cancelReportLocationPick);
  elements.reportForm.addEventListener("submit", submitReportForm);
  for (const [name, field] of Object.entries(reportFields)) {
    field.addEventListener(name === "category" || name === "photo" ? "change" : "input", () => {
      if (field.getAttribute("aria-invalid") === "true") setReportFieldError(name, "");
    });
  }

  elements.search.addEventListener("input", () => {
    state.query = elements.search.value;
    updateQueryInUrl();
    renderResults();
  });
  elements.search.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && visibleFeatures[0]) selectFeature(visibleFeatures[0].id);
  });
  elements.clearSearch.addEventListener("click", () => {
    state.query = "";
    updateQueryInUrl();
    renderResults();
    elements.search.focus();
  });
  elements.categories.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    if (state.categories.has(button.dataset.category)) state.categories.delete(button.dataset.category);
    else state.categories.add(button.dataset.category);
    renderCategoryFilters();
    renderResults();
  });
  elements.areas.addEventListener("click", (event) => {
    const button = event.target.closest("[data-area]");
    if (!button) return;
    state.area = button.dataset.area;
    renderCategoryFilters();
    renderResults();
    closeSidebar();
    focusArea(state.area);
  });
  elements.results.addEventListener("click", (event) => {
    const button = event.target.closest("[data-feature-id]");
    if (button) selectFeature(button.dataset.featureId);
  });
  elements.emptyResults.querySelector("[data-reset-filters]").addEventListener("click", () => {
    state.query = "";
    state.area = "all";
    state.categories = new Set(Object.keys(MAP_CATEGORIES));
    updateQueryInUrl();
    renderCategoryFilters();
    renderResults();
    elements.search.focus();
  });
  document.querySelector("[data-layer-boundary]").addEventListener("change", (event) => {
    state.boundary = event.target.checked;
    renderMapLayers();
  });
  document.querySelector("[data-layer-local]").addEventListener("change", (event) => {
    state.localRoads = event.target.checked;
    renderMapLayers();
  });
  document.querySelector("[data-layer-labels]").addEventListener("change", (event) => {
    state.labels = event.target.checked;
    renderMapLayers();
  });
  document.querySelectorAll('input[name="map-base"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) setBaseStyle(input.value);
    });
  });
  elements.locate.addEventListener("click", () => {
    if (!navigator.geolocation) {
      elements.status.textContent = "Trình duyệt này không hỗ trợ định vị.";
      state.tileError = false;
      return;
    }
    elements.status.textContent = "Đang xin quyền truy cập vị trí. Vị trí chỉ hiển thị trên thiết bị của bạn.";
    state.tileError = false;
    elements.locate.disabled = true;
    elements.locate.setAttribute("aria-busy", "true");
    const finishLocate = (message) => {
      elements.locate.disabled = false;
      elements.locate.removeAttribute("aria-busy");
      elements.status.textContent = message;
    };
    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          try {
            userLocationLayer?.remove();
            userLocationLayer = L.layerGroup([
              L.circle([position.coords.latitude, position.coords.longitude], {
                radius: position.coords.accuracy,
                color: categoryColor("school"),
                weight: 1,
                fillOpacity: 0.12,
              }),
              L.circleMarker([position.coords.latitude, position.coords.longitude], {
                radius: 7,
                color: "#102033",
                weight: 2,
                fillColor: categoryColor("school"),
                fillOpacity: 1,
              }),
            ]).addTo(map);
            map.flyTo([position.coords.latitude, position.coords.longitude], 16);
            finishLocate("Vị trí của bạn chỉ hiển thị trên thiết bị này, không được lưu.");
          } catch (error) {
            console.error("Không thể hiển thị vị trí trên bản đồ.", error);
            finishLocate("Đã xác định được vị trí nhưng không thể hiển thị trên bản đồ.");
          }
        },
        (error) => {
          const message =
            error.code === 1
              ? "Bạn đã từ chối quyền truy cập vị trí."
              : error.code === 2
                ? "Thiết bị hiện không thể xác định vị trí. Hãy thử lại ở nơi có tín hiệu tốt hơn."
                : error.code === 3
                  ? "Hết thời gian chờ vị trí. Hãy thử lại ở nơi có tín hiệu tốt hơn."
                  : "Đã xảy ra lỗi khi xác định vị trí. Vui lòng thử lại.";
          finishLocate(message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      );
    } catch (error) {
      console.error("Không thể truy cập dịch vụ định vị.", error);
      finishLocate("Không thể truy cập dịch vụ định vị trên thiết bị này.");
    }
  });
  elements.hazardStatus.addEventListener("click", (event) => {
    if (event.target.closest("[data-retry-hazards]")) void loadHazards();
  });
  elements.detailContent.addEventListener("click", (event) => {
    const viewButton = event.target.closest("[data-map-view]");
    if (viewButton) {
      const frame = elements.detailContent.querySelector("[data-map-place-photo]");
      if (!frame) return;
      const view = viewButton.dataset.mapView;
      frame.src = placePhotoUrl(frame.dataset.latitude, frame.dataset.longitude, view);
      frame.title = `Hình ảnh thực tế: ${frame.dataset.placeName} — ${view === "satellite" ? "Vệ tinh" : "Đường phố"}`;
      elements.detailContent.querySelectorAll("[data-map-view]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button === viewButton));
      });
      return;
    }
    if (event.target.closest("[data-retry-hazard-photo]")) {
      const feature = features.find((item) => item.id === state.selectedId);
      if (feature?.kind === "hazard") void loadHazardPhoto(feature);
    }
  });
  elements.openSidebar.addEventListener("click", () => setSidebarOpen(true));
  elements.backdrop.addEventListener("click", closeSidebar);
  document.querySelector("[data-close-sidebar]").addEventListener("click", closeSidebar);
  document.querySelector("[data-close-detail]").addEventListener("click", () => {
    closeDetails(true);
  });
  document.querySelector("[data-retry-map]").addEventListener("click", () => {
    if (map) {
      map.remove();
      map = null;
    }
    activeLayers = new Map();
    localRoadLayer = null;
    void initializeMap();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (elements.sidebar.dataset.open === "true") closeSidebar();
      else if (!elements.detail.hidden) {
        closeDetails(true);
      }
    }
  });
}

function verifyElements() {
  const missing = [
    ...Object.entries(elements).filter(([, element]) => !element).map(([name]) => name),
    ...Object.entries(reportFields).filter(([, field]) => !field).map(([name]) => `reportField:${name}`),
    ...Object.entries(reportFieldErrors).filter(([, element]) => !element).map(([name]) => `reportError:${name}`),
  ];
  if (missing.length) throw new Error(`Thiếu vùng giao diện bản đồ: ${missing.join(", ")}.`);
}

try {
  verifyElements();
  renderReportCategories();
  bindEvents();
  void initializeMap();
} catch (error) {
  console.error("Không thể khởi tạo giao diện bản đồ.", error);
  elements.loading.hidden = true;
  elements.errorMessage.textContent = error instanceof Error ? error.message : "Không thể khởi tạo giao diện bản đồ.";
  elements.error.hidden = false;
}
