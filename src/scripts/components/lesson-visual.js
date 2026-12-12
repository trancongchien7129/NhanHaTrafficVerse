const STEP_VISUALS = {
  "di-bo-an-toan": {
    title: "Qua đường trong 4 bước",
    steps: [
      ["Dừng lại", "Đứng trên vỉa hè hoặc sát mép đường."],
      ["Trái – phải – trái", "Quan sát cả hai phía, rồi nhìn lại bên trái."],
      ["Chờ an toàn", "Chỉ đi khi không có xe tới gần hoặc xe đã dừng hẳn."],
      ["Đi thẳng, đi đều", "Không chạy, không quay lại giữa đường."],
    ],
  },
  "xe-dap-an-toan": {
    title: "Kiểm tra xe trước khi đi",
    steps: [
      ["Phanh", "Bóp phanh, xe phải dừng chắc chắn."],
      ["Lốp", "Lốp đủ hơi, không nứt, không mòn."],
      ["Xích", "Xích không lỏng, không bị trượt."],
      ["Tối đa 2 xe", "Chỉ đi song song tối đa hai xe; đường đông đi hàng một."],
    ],
  },
  "mu-bao-hiem": {
    title: "Đội mũ đúng cách — 3 bước",
    steps: [
      ["Đội ngay ngắn", "Vành trước cách lông mày khoảng hai ngón tay."],
      ["Chỉnh quai chữ V", "Hai dây quai ôm dưới tai thành hình chữ V."],
      ["Cài khóa vừa khít", "Luồn vừa một đến hai ngón tay dưới cằm."],
    ],
  },
  "xe-dap-dien-va-xe-may-dien": {
    title: "Xe điện an toàn trước – trong – sau chuyến đi",
    steps: [
      ["Kiểm tra", "Phanh, lốp, đèn và mũ bảo hiểm đều sẵn sàng."],
      ["Quan sát", "Đi đúng phần đường, giảm tốc trước ngõ giao."],
      ["Không phân tâm", "Dừng ở nơi an toàn mới dùng điện thoại."],
      ["Sạc đúng cách", "Bộ sạc phù hợp, nơi khô thoáng, xa vật dễ cháy."],
    ],
  },
  "duong-mua-va-tam-nhin-han-che": {
    title: "Ba điều chỉnh khi tầm nhìn hạn chế",
    steps: [
      ["Đi chậm hơn", "Quan sát sớm và xử lý chướng ngại vật kịp lúc."],
      ["Giữ khoảng cách", "Mặt đường ướt khiến quãng đường phanh dài hơn."],
      ["Dễ được nhìn thấy", "Dùng đèn phù hợp, áo sáng màu và vật phản quang."],
    ],
  },
};

const SVG_NS = "http://www.w3.org/2000/svg";

export function renderLessonVisual(slug, target) {
  const steps = STEP_VISUALS[slug];
  if (steps) {
    renderSteps(target, steps);
  } else if (slug === "bien-bao-co-ban") {
    renderSignGroups(target);
  } else if (slug === "nut-giao-va-den-tin-hieu") {
    renderTrafficLight(target);
  } else if (slug === "diem-mu-xe-lon") {
    renderBlindSpot(target);
  }
}

function createFigure(title) {
  const figure = document.createElement("figure");
  figure.className = "lesson-visual";
  const caption = document.createElement("figcaption");
  caption.textContent = title;
  figure.append(caption);
  return figure;
}

function renderSteps(target, visual) {
  const figure = createFigure(visual.title);
  const list = document.createElement("ol");
  list.className = "lesson-steps";

  visual.steps.forEach(([title, description], index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    number.className = "lesson-step-number";
    number.textContent = `BƯỚC ${index + 1}`;
    const heading = document.createElement("h3");
    heading.textContent = title;
    const text = document.createElement("p");
    text.textContent = description;
    item.append(number, heading, text);
    list.append(item);
  });

  figure.append(list);
  target.append(figure);
}

function renderSignGroups(target) {
  const figure = createFigure("Nhận biết qua hình dạng và màu sắc");
  const items = [
    { title: "Biển báo cấm", meaning: "Không được làm", shape: createSignCircle() },
    { title: "Nguy hiểm, cảnh báo", meaning: "Phía trước có nguy hiểm", shape: createWarningSign() },
    { title: "Biển hiệu lệnh", meaning: "Phải làm theo", shape: createMandatorySign() },
    { title: "Biển chỉ dẫn", meaning: "Thông tin, hướng đi", shape: createGuideSign() },
    { title: "Dừng lại (STOP)", meaning: "Dừng hẳn rồi mới đi", shape: createStopSign() },
  ];
  const list = document.createElement("ul");
  list.className = "lesson-sign-grid";

  items.forEach(({ title, meaning, shape }) => {
    const item = document.createElement("li");
    const label = document.createElement("h3");
    label.textContent = title;
    const description = document.createElement("p");
    description.textContent = meaning;
    item.append(shape, label, description);
    list.append(item);
  });

  figure.append(list);
  target.append(figure);
}

function createSignCircle() {
  const svg = createSvg("svg", { viewBox: "0 0 60 60", "aria-hidden": "true" });
  svg.append(createSvg("circle", {
    cx: "30", cy: "30", r: "24", fill: "var(--color-text)",
    stroke: "var(--color-danger)", "stroke-width": "7",
  }));
  return svg;
}

function createWarningSign() {
  const svg = createSvg("svg", { viewBox: "0 0 60 60", "aria-hidden": "true" });
  svg.append(createSvg("path", {
    d: "M30 6 L55 52 H5 Z", fill: "var(--color-warning)",
    stroke: "var(--color-danger)", "stroke-width": "5", "stroke-linejoin": "round",
  }));
  svg.append(createSvg("path", {
    d: "M30 22 V38 M30 44 V45", stroke: "var(--color-background)",
    "stroke-width": "4", "stroke-linecap": "round",
  }));
  return svg;
}

function createMandatorySign() {
  const svg = createSvg("svg", { viewBox: "0 0 60 60", "aria-hidden": "true" });
  svg.append(createSvg("circle", { cx: "30", cy: "30", r: "25", fill: "var(--color-secondary)" }));
  svg.append(createSvg("path", {
    d: "M30 44 V18 M21 27 L30 18 L39 27", stroke: "var(--color-text)",
    "stroke-width": "4", fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round",
  }));
  return svg;
}

function createGuideSign() {
  const svg = createSvg("svg", { viewBox: "0 0 60 60", "aria-hidden": "true" });
  svg.append(createSvg("rect", { x: "6", y: "6", width: "48", height: "48", rx: "4", fill: "var(--color-secondary)" }));
  const text = createSvg("text", {
    x: "30", y: "40", "text-anchor": "middle", "font-size": "28",
    "font-weight": "700", fill: "var(--color-text)",
  });
  text.textContent = "P";
  svg.append(text);
  return svg;
}

function createStopSign() {
  const svg = createSvg("svg", { viewBox: "0 0 60 60", "aria-hidden": "true" });
  svg.append(createSvg("path", {
    d: "M20 4 H40 L56 20 V40 L40 56 H20 L4 40 V20 Z", fill: "var(--color-danger)",
  }));
  const text = createSvg("text", {
    x: "30", y: "35", "text-anchor": "middle", "font-size": "13",
    "font-weight": "700", fill: "var(--color-text)",
  });
  text.textContent = "STOP";
  svg.append(text);
  return svg;
}

function renderTrafficLight(target) {
  const figure = createFigure("Đèn tín hiệu và thứ tự ưu tiên");
  const layout = document.createElement("div");
  layout.className = "lesson-traffic-layout";

  const signal = document.createElement("div");
  signal.className = "lesson-traffic-signal";
  ["danger", "warning", "success"].forEach((color) => {
    const light = document.createElement("span");
    light.className = `lesson-traffic-light lesson-traffic-light--${color}`;
    signal.append(light);
  });

  const details = document.createElement("div");
  details.className = "lesson-traffic-details";
  [
    ["Đèn đỏ", "Cấm đi — dừng trước vạch dừng."],
    ["Đèn vàng", "Phải dừng trước vạch, trừ khi đã đi quá vạch. Nhấp nháy: đi chậm, nhường đường."],
    ["Đèn xanh", "Được đi, vẫn quan sát người đi bộ và xe rẽ."],
  ].forEach(([name, text], index) => {
    const row = document.createElement("p");
    row.className = `lesson-traffic-rule lesson-traffic-rule--${["danger", "warning", "success"][index]}`;
    const label = document.createElement("strong");
    label.textContent = `${name}: `;
    row.append(label, document.createTextNode(text));
    details.append(row);
  });

  const priority = document.createElement("div");
  priority.className = "lesson-priority";
  const priorityTitle = document.createElement("p");
  priorityTitle.className = "lesson-section-label";
  priorityTitle.textContent = "KHI CÓ NHIỀU HIỆU LỆNH, LÀM THEO THỨ TỰ";
  const priorityList = document.createElement("ol");
  ["Người điều khiển giao thông", "Đèn tín hiệu", "Biển báo", "Vạch kẻ đường"].forEach((label) => {
    const item = document.createElement("li");
    item.textContent = label;
    priorityList.append(item);
  });
  priority.append(priorityTitle, priorityList);
  details.append(priority);
  layout.append(signal, details);
  figure.append(layout);
  target.append(figure);
}

function renderBlindSpot(target) {
  const figure = createFigure("Sơ đồ điểm mù quanh xe tải (nhìn từ trên xuống)");
  const layout = document.createElement("div");
  layout.className = "lesson-blindspot-layout";

  const svg = createSvg("svg", {
    viewBox: "0 0 220 300",
    role: "img",
    "aria-label": "Xe tải hướng lên trên, các vùng điểm mù tô đỏ ở phía trước, bên phải, bên trái sát cabin và phía sau",
  });
  svg.append(createSvg("rect", { x: "0", y: "0", width: "220", height: "300", fill: "var(--color-background)" }));
  svg.append(createSvg("path", {
    d: "M110 0 V300", stroke: "var(--color-muted)", "stroke-dasharray": "10 10", "stroke-opacity": "0.4",
  }));

  const zones = createSvg("g", {
    fill: "var(--color-danger)", "fill-opacity": "0.28", stroke: "var(--color-danger)", "stroke-opacity": "0.7",
  });
  zones.append(createSvg("rect", { x: "70", y: "30", width: "80", height: "40", rx: "4" }));
  zones.append(createSvg("path", { d: "M150 85 L215 70 L215 270 L150 250 Z" }));
  zones.append(createSvg("path", { d: "M70 85 L35 90 L35 140 L70 135 Z" }));
  zones.append(createSvg("rect", { x: "70", y: "252", width: "80", height: "40", rx: "4" }));
  svg.append(zones);
  svg.append(createSvg("rect", {
    x: "78", y: "72", width: "64", height: "40", rx: "6", fill: "var(--color-secondary)",
  }));
  svg.append(createSvg("rect", {
    x: "74", y: "114", width: "72", height: "136", rx: "4", fill: "var(--color-surface)",
    stroke: "var(--color-primary)", "stroke-opacity": "0.6",
  }));
  svg.append(createSvg("rect", {
    x: "86", y: "78", width: "48", height: "12", rx: "2", fill: "var(--color-background)", "fill-opacity": "0.6",
  }));
  const truckLabel = createSvg("text", {
    x: "110", y: "185", "text-anchor": "middle", "font-size": "12",
    fill: "var(--color-muted)", "font-family": "monospace",
  });
  truckLabel.textContent = "XE TẢI";
  svg.append(truckLabel);

  const numbers = createSvg("g", {
    "font-size": "11", "font-weight": "600", fill: "var(--color-text)", "text-anchor": "middle",
  });
  [
    ["110", "55", "1"],
    ["185", "170", "2"],
    ["52", "118", "3"],
    ["110", "276", "4"],
  ].forEach(([x, y, label]) => {
    const number = createSvg("text", { x, y });
    number.textContent = label;
    numbers.append(number);
  });
  svg.append(numbers);

  const list = document.createElement("ol");
  list.className = "lesson-blindspot-list";
  [
    ["1. Trước đầu xe:", "cabin cao che mất người đứng sát đầu xe."],
    ["2. Bên phải thân xe — nguy hiểm nhất:", "khi xe rẽ phải, bánh sau đi vào phía trong."],
    ["3. Bên trái, sát cabin.", ""],
    ["4. Phía sau đuôi xe.", ""],
  ].forEach(([label, description]) => {
    const item = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = label;
    item.append(strong);
    if (description) item.append(document.createTextNode(` ${description}`));
    list.append(item);
  });

  const reminder = document.createElement("li");
  reminder.className = "lesson-blindspot-reminder";
  reminder.textContent = "Nếu em nhìn thấy gương chiếu hậu của tài xế, tài xế mới có thể nhìn thấy em.";
  list.append(reminder);

  layout.append(svg, list);
  figure.append(layout);
  target.append(figure);
}

function createSvg(tagName, attributes) {
  const element = document.createElementNS(SVG_NS, tagName);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}
