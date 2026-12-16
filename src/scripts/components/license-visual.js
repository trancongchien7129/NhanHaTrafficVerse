import { ROAD_SIGN_GROUPS } from "../services/license-data.js";
import { renderLessonVisual } from "./lesson-visual.js";

const GROUP_LABELS = new Map(ROAD_SIGN_GROUPS);
const SVG_NS = "http://www.w3.org/2000/svg";
const SIGN_EXPLANATIONS = new Map([
  ["prohibition", (name) => `Cấm hoặc hạn chế: ${name}. Không thực hiện hành vi hoặc điều khiển phương tiện trái với nội dung biển; chú ý biển phụ nếu có.`],
  ["mandatory", (name) => `Yêu cầu: ${name}. Người lái phải đi theo hướng hoặc thực hiện đúng chỉ dẫn trên biển.`],
  ["warning", (name) => `Cảnh báo: ${name}. Biển báo trước tình huống phía trước; giảm tốc độ và chú ý quan sát.`],
  ["guide", (name) => `Chỉ dẫn: ${name}. Dùng thông tin về hướng đi hoặc địa điểm trên biển để lựa chọn phù hợp.`],
  ["supplementary", (name) => `Bổ sung: ${name}. Đọc biển này cùng biển chính để biết phạm vi, đối tượng, thời gian hoặc hướng áp dụng.`],
]);

export function getSignExplanation(sign) {
  return SIGN_EXPLANATIONS.get(sign.group)?.(sign.name) ?? `Đọc nội dung biển "${sign.name}" và tuân thủ hướng dẫn giao thông tại hiện trường.`;
}

export function renderChapterIllustration(chapterId, roadSigns, target) {
  if (chapterId === "bien-bao") {
    renderSignLibrary(roadSigns, target);
  } else if (chapterId === "luat-co-ban") {
    renderLessonVisual("nut-giao-va-den-tin-hieu", target);
  } else if (chapterId === "nhuong-duong") {
    renderJunction(target);
  } else if (chapterId === "tinh-huong") {
    renderLessonVisual("diem-mu-xe-lon", target);
  }
}

function renderSignLibrary(roadSigns, target) {
  const section = document.createElement("section");
  section.className = "license-sign-library";
  section.setAttribute("aria-labelledby", "license-signs-title");

  const intro = document.createElement("div");
  const eyebrow = document.createElement("p");
  eyebrow.className = "license-overview-label";
  eyebrow.textContent = "THƯ VIỆN HÌNH TỪ QCVN 41:2024/BGTVT";
  const title = document.createElement("h3");
  title.id = "license-signs-title";
  title.textContent = `Tra cứu ${roadSigns.length} hình biển báo`;
  const note = document.createElement("p");
  note.className = "license-sign-library-note";
  note.textContent = "Tìm theo số hiệu hoặc tên biển, rồi chọn một hình để xem ý nghĩa và cách áp dụng.";
  intro.append(eyebrow, title, note);

  const search = document.createElement("input");
  search.className = "license-sign-search";
  search.type = "search";
  search.placeholder = "Ví dụ: P.102, trẻ em, cấm rẽ trái…";
  search.setAttribute("aria-label", "Tìm biển báo");

  const filters = document.createElement("div");
  filters.className = "license-sign-filters";
  filters.setAttribute("aria-label", "Lọc theo nhóm biển báo");
  const result = document.createElement("p");
  result.className = "license-sign-result";
  result.setAttribute("role", "status");
  const list = document.createElement("ul");
  list.className = "license-sign-grid";
  const empty = document.createElement("p");
  empty.className = "license-sign-empty";
  empty.textContent = "Không có biển phù hợp. Hãy thử từ khóa khác.";
  empty.hidden = true;
  const expand = document.createElement("button");
  expand.className = "button button-secondary license-sign-expand";
  expand.type = "button";
  const signDialog = createSignDialog();

  let activeGroup = "all";
  let expanded = false;
  const groupButtons = new Map();

  function addFilter(id, label) {
    const button = document.createElement("button");
    button.className = "button button-secondary";
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(id === activeGroup));
    button.addEventListener("click", () => {
      activeGroup = id;
      expanded = false;
      update();
    });
    groupButtons.set(id, button);
    filters.append(button);
  }

  addFilter("all", "Tất cả");
  ROAD_SIGN_GROUPS.forEach(([id, label]) => addFilter(id, label));

  function update() {
    const query = normalizeQuery(search.value);
    const filtered = roadSigns.filter((sign) => {
      if (activeGroup !== "all" && sign.group !== activeGroup) return false;
      return !query || normalizeQuery(`${sign.code} ${sign.name}`).includes(query);
    });
    const visible = expanded || query || activeGroup !== "all" ? filtered : filtered.slice(0, 24);
    result.textContent = `Hiển thị ${visible.length}/${filtered.length} hình phù hợp.`;
    list.replaceChildren(...visible.map((sign) => createSignCard(sign, signDialog.open)));
    empty.hidden = visible.length > 0;
    groupButtons.forEach((button, id) => button.setAttribute("aria-pressed", String(id === activeGroup)));
    expand.hidden = Boolean(query) || activeGroup !== "all" || filtered.length <= 24;
    expand.textContent = expanded ? "Thu gọn thư viện" : `Xem tất cả ${filtered.length} hình`;
  }

  search.addEventListener("input", update);
  expand.addEventListener("click", () => {
    expanded = !expanded;
    update();
  });

  section.append(intro, search, filters, result, list, empty, expand, signDialog.element);
  const footer = document.createElement("p");
  footer.className = "license-sign-library-footer";
  footer.textContent = "Thư viện gồm các hình đã trích xuất và đối chiếu từ quy chuẩn. Khi học thi, cần xem thêm phần ý nghĩa và cách sử dụng trong QCVN 41:2024/BGTVT.";
  section.append(footer);
  target.append(section);
  update();
}

function createSignCard(sign, onSelect) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.className = "license-sign-card";
  button.type = "button";
  button.setAttribute("aria-label", `Xem giải thích biển ${sign.code}: ${sign.name}`);
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-controls", "license-sign-dialog");
  button.addEventListener("click", () => onSelect(sign));
  const imageFrame = document.createElement("div");
  imageFrame.className = "license-sign-image-frame";
  const image = document.createElement("img");
  image.src = sign.image;
  image.alt = `Biển ${sign.code}: ${sign.name}`;
  image.loading = "lazy";
  imageFrame.append(image);

  const code = document.createElement("span");
  code.className = "license-sign-code";
  code.textContent = sign.code;
  const name = document.createElement("h4");
  name.textContent = sign.name.trim();
  const details = document.createElement("p");
  details.textContent = `${GROUP_LABELS.get(sign.group) ?? sign.group} · trang ${sign.page}`;
  button.append(imageFrame, code, name, details);
  item.append(button);
  return item;
}

function createSignDialog() {
  const dialog = document.createElement("dialog");
  dialog.className = "license-sign-dialog";
  dialog.id = "license-sign-dialog";
  dialog.setAttribute("aria-labelledby", "license-sign-dialog-title");
  const header = document.createElement("header");
  header.className = "license-sign-dialog-header";
  const heading = document.createElement("div");
  const eyebrow = document.createElement("p");
  eyebrow.className = "license-sign-dialog-kicker";
  eyebrow.textContent = "GIẢI THÍCH BIỂN BÁO";
  const title = document.createElement("h2");
  title.id = "license-sign-dialog-title";
  const close = document.createElement("button");
  close.className = "license-sign-dialog-close";
  close.type = "button";
  close.setAttribute("aria-label", "Đóng giải thích biển báo");
  close.append(createSvg("svg", {
    viewBox: "0 0 24 24",
    "aria-hidden": "true",
    focusable: "false",
  }));
  close.firstElementChild.append(createSvg("path", {
    d: "M6 6 L18 18 M18 6 L6 18",
    fill: "none",
    stroke: "currentColor",
    "stroke-linecap": "round",
    "stroke-width": "2",
  }));
  close.addEventListener("click", () => dialog.close());
  heading.append(eyebrow, title);
  header.append(heading, close);

  const content = document.createElement("div");
  content.className = "license-sign-dialog-content";
  const visual = document.createElement("div");
  visual.className = "license-sign-dialog-visual";
  const image = document.createElement("img");
  image.className = "license-sign-dialog-image";
  image.width = 240;
  image.height = 240;
  visual.append(image);
  const details = document.createElement("div");
  const badges = document.createElement("div");
  badges.className = "license-sign-dialog-badges";
  const code = document.createElement("span");
  code.className = "license-sign-dialog-code";
  const group = document.createElement("span");
  group.className = "license-sign-dialog-group";
  badges.append(code, group);
  const meaning = document.createElement("section");
  meaning.className = "license-sign-dialog-meaning";
  meaning.setAttribute("aria-labelledby", "license-sign-meaning-title");
  const meaningTitle = document.createElement("h3");
  meaningTitle.id = "license-sign-meaning-title";
  meaningTitle.textContent = "Ý nghĩa";
  const explanation = document.createElement("p");
  explanation.className = "license-sign-dialog-explanation";
  meaning.append(meaningTitle, explanation);
  details.append(badges, meaning);
  const footer = document.createElement("footer");
  footer.className = "license-sign-dialog-footer";
  const source = document.createElement("p");
  source.className = "license-sign-dialog-source";
  footer.append(source);
  content.append(visual, details);
  dialog.append(header, content, footer);

  let opener = null;
  dialog.addEventListener("close", () => {
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  return {
    element: dialog,
    open(sign) {
      opener = document.activeElement;
      title.textContent = sign.name.trim();
      image.src = sign.image;
      image.alt = `Biển ${sign.code}: ${sign.name}`;
      code.textContent = sign.code;
      group.textContent = GROUP_LABELS.get(sign.group) ?? sign.group;
      explanation.textContent = getSignExplanation(sign);
      source.textContent = `Nguồn: QCVN 41:2024/BGTVT, trang ${sign.page}.`;
      dialog.showModal();
      close.focus();
    },
  };
}

function renderJunction(target) {
  const figure = document.createElement("figure");
  figure.className = "lesson-visual";
  const caption = document.createElement("figcaption");
  caption.textContent = "Ngã tư không đèn, không biển: nhường xe bên phải";

  const layout = document.createElement("div");
  layout.className = "license-junction-layout";
  const svg = createSvg("svg", {
    viewBox: "0 0 220 220",
    role: "img",
    "aria-label": "Xe A đến từ bên phải được đi trước xe của bạn",
  });
  svg.append(createSvg("rect", {
    width: "220", height: "220", fill: "var(--color-success)", "fill-opacity": "0.24",
  }));
  svg.append(createSvg("rect", { x: "80", y: "0", width: "60", height: "220", fill: "var(--color-surface-raised)" }));
  svg.append(createSvg("rect", { x: "0", y: "80", width: "220", height: "60", fill: "var(--color-surface-raised)" }));
  svg.append(createSvg("path", {
    d: "M110 0 V78 M110 142 V220 M0 110 H78 M142 110 H220",
    stroke: "var(--color-text)", "stroke-dasharray": "8 8", "stroke-opacity": "0.6",
  }));
  svg.append(createCar(125, 185, "0", "var(--color-secondary)", "Bạn"));
  svg.append(createCar(185, 95, "-90", "var(--color-danger)", "A"));
  svg.append(createSvg("path", {
    d: "M170 95 H115", stroke: "var(--color-warning)", "stroke-width": "3",
    "marker-end": "url(#license-arrow)",
  }));
  const defs = createSvg("defs", {});
  const marker = createSvg("marker", {
    id: "license-arrow", viewBox: "0 0 10 10", refX: "5", refY: "5",
    markerWidth: "5", markerHeight: "5", orient: "auto",
  });
  marker.append(createSvg("path", { d: "M0 0 L10 5 L0 10 Z", fill: "var(--color-warning)" }));
  defs.append(marker);
  svg.append(defs);

  const rules = document.createElement("ol");
  rules.className = "license-junction-rules";
  [
    ["1. Xe ưu tiên", "(cứu thương, cứu hỏa, công an… có còi, đèn) luôn được đi trước."],
    ["2. Xe trên đường ưu tiên", "được đi trước xe từ đường nhánh."],
    ["3. Cùng cấp đường:", "nhường xe đến từ bên phải — trong hình, xe A đi trước."],
    ["4. Vòng xuyến:", "nhường xe đến từ bên trái (xe đã ở trong vòng)."],
  ].forEach(([heading, detail]) => {
    const item = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = heading;
    item.append(strong, document.createTextNode(` ${detail}`));
    rules.append(item);
  });

  layout.append(svg, rules);
  figure.append(caption, layout);
  target.append(figure);
}

function createCar(x, y, rotation, color, label) {
  const car = createSvg("g", { transform: `translate(${x} ${y}) rotate(${rotation})` });
  car.append(createSvg("rect", { x: "-10", y: "-16", width: "20", height: "32", rx: "4", fill: color }));
  car.append(createSvg("path", { d: "M-6 -12 H6", stroke: "var(--color-text)", "stroke-width": "2" }));
  const text = createSvg("text", {
    y: "5", "text-anchor": "middle", "font-size": label === "Bạn" ? "6" : "11",
    "font-weight": "700", fill: "var(--color-text)", transform: `rotate(${-rotation})`,
  });
  text.textContent = label;
  car.append(text);
  return car;
}

function createSvg(tagName, attributes) {
  const element = document.createElementNS(SVG_NS, tagName);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function normalizeQuery(value) {
  return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}
