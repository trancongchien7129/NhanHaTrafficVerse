import { LESSONS } from "../../data/lessons.js";
import { QUIZZES } from "../../data/quizzes.js";
import { renderLessonVisual } from "../components/lesson-visual.js";
import { renderSiteShell } from "../components/site-shell.js";
import {
  createLoginUrl,
  getCurrentStudyUser,
  getStudyErrorMessage,
  loadLessonProgress,
  setLessonComplete,
} from "../services/study.js";

renderSiteShell();

const main = document.querySelector("#main-content");
const lessonContent = document.querySelector("[data-lesson-content]");
const notFound = document.querySelector("[data-lesson-not-found]");

if (!(main instanceof HTMLElement) || !(lessonContent instanceof HTMLElement) || !(notFound instanceof HTMLElement)) {
  throw new Error("Thiếu vùng hiển thị bài học.");
}

const pathParts = window.location.pathname.split("/").filter(Boolean);
let slug = "";
try {
  const querySlug = new URLSearchParams(window.location.search).get("slug");
  const pathSlug = pathParts[0] === "learning" ? pathParts[1] : "";
  slug = querySlug || decodeURIComponent(pathSlug || "");
} catch {
  slug = "";
}

const lessonIndex = LESSONS.findIndex((item) => item.slug === slug);
const lesson = LESSONS[lessonIndex];

function updateMeta(selector, content) {
  const element = document.querySelector(selector);
  if (!(element instanceof HTMLMetaElement)) {
    throw new Error(`Thiếu metadata: ${selector}`);
  }
  element.content = content;
}

function updateCanonical(href) {
  const element = document.querySelector('link[rel="canonical"]');
  if (!(element instanceof HTMLLinkElement)) {
    throw new Error("Thiếu canonical URL cho bài học.");
  }
  element.href = href;
}

function addStructuredData(data) {
  const element = document.createElement("script");
  element.type = "application/ld+json";
  element.textContent = JSON.stringify(data);
  document.head.append(element);
}

if (!lesson) {
  document.title = "Không tìm thấy bài học — Nhân Hà 3D Trafficverse";
  updateMeta('meta[name="description"]', "Không tìm thấy bài học an toàn giao thông.");
  updateMeta('meta[property="og:title"]', "Không tìm thấy bài học");
  updateMeta('meta[property="og:description"]', "Không tìm thấy bài học an toàn giao thông.");
  updateMeta('meta[name="robots"]', "noindex,follow");
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical instanceof HTMLLinkElement) canonical.remove();
  notFound.hidden = false;
} else {
  const title = document.querySelector("[data-lesson-title]");
  const summary = document.querySelector("[data-lesson-summary]");
  const position = document.querySelector("[data-lesson-position]");
  const meta = document.querySelector("[data-lesson-meta]");
  const keyPoints = document.querySelector("[data-lesson-keypoints]");
  const visual = document.querySelector("[data-lesson-visual]");
  const localContext = document.querySelector("[data-lesson-local]");
  const localText = document.querySelector("[data-lesson-local-text]");
  const mapLink = document.querySelector("[data-lesson-map]");
  const body = document.querySelector("[data-lesson-body]");
  const navigation = document.querySelector("[data-lesson-navigation]");

  if (
    !(title instanceof HTMLElement) ||
    !(summary instanceof HTMLElement) ||
    !(position instanceof HTMLElement) ||
    !(meta instanceof HTMLElement) ||
    !(keyPoints instanceof HTMLOListElement) ||
    !(visual instanceof HTMLElement) ||
    !(localContext instanceof HTMLElement) ||
    !(localText instanceof HTMLElement) ||
    !(mapLink instanceof HTMLAnchorElement) ||
    !(body instanceof HTMLElement) ||
    !(navigation instanceof HTMLElement)
  ) {
    throw new Error("Thiếu thành phần cần thiết để hiển thị bài học.");
  }

  document.title = `${lesson.title} — Nhân Hà 3D Trafficverse`;
  updateMeta('meta[name="description"]', lesson.summary);
  updateMeta('meta[property="og:title"]', lesson.title);
  updateMeta('meta[property="og:description"]', lesson.summary);
  const canonicalUrl = new URL(
    `/learning/${encodeURIComponent(lesson.slug)}`,
    "https://nhanhatrafficverse.vercel.app",
  );
  updateCanonical(canonicalUrl.href);
  updateMeta('meta[property="og:url"]', canonicalUrl.href);
  addStructuredData({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        name: lesson.title,
        description: lesson.summary,
        url: canonicalUrl.href,
        inLanguage: "vi-VN",
        learningResourceType: "Bài học an toàn giao thông",
        educationalLevel: lesson.level,
        timeRequired: `PT${lesson.minutes}M`,
        isPartOf: {
          "@type": "CreativeWorkSeries",
          name: "Bài học an toàn giao thông — Nhân Hà 3D Trafficverse",
          url: "https://nhanhatrafficverse.vercel.app/learning",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Trang chủ",
            item: "https://nhanhatrafficverse.vercel.app/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Học tập",
            item: "https://nhanhatrafficverse.vercel.app/learning",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: lesson.title,
            item: canonicalUrl.href,
          },
        ],
      },
    ],
  });

  title.textContent = lesson.title;
  summary.textContent = lesson.summary;
  position.textContent = `BÀI ${lessonIndex + 1} / ${LESSONS.length}`;
  const level = document.createElement("span");
  level.className = `lesson-tag ${lesson.level === "Nâng cao" ? "lesson-tag--advanced" : "lesson-tag--level"}`;
  level.textContent = lesson.level;
  const duration = document.createElement("span");
  duration.className = "lesson-tag lesson-tag--muted";
  duration.textContent = `${lesson.minutes} phút`;
  meta.append(level, duration);

  lesson.keyPoints.forEach((point, index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    number.className = "lesson-keypoint-number";
    number.textContent = String(index + 1);
    const text = document.createElement("span");
    text.textContent = point;
    item.append(number, text);
    keyPoints.append(item);
  });

  renderLessonVisual(lesson.slug, visual);

  if (lesson.localContext) {
    localContext.hidden = false;
    localText.textContent = lesson.localContext;
    if (lesson.mapQuery) {
      mapLink.href = `/pages/map.html?q=${encodeURIComponent(lesson.mapQuery)}`;
      mapLink.hidden = false;
    }
  }

  renderMarkdown(lesson.body, body);
  renderQuiz(lesson.quizId);
  renderLessonNavigation(lessonIndex, navigation);
  lessonContent.hidden = false;
  void renderLessonProgress(lesson.slug);
}

async function renderLessonProgress(lessonSlug) {
  const message = document.querySelector("[data-lesson-progress-message]");
  const toggle = document.querySelector("[data-lesson-progress-toggle]");
  const login = document.querySelector("[data-lesson-progress-login]");
  const progressPanel = message instanceof HTMLElement ? message.closest(".lesson-progress") : null;
  if (!(message instanceof HTMLElement) || !(toggle instanceof HTMLButtonElement) || !(login instanceof HTMLAnchorElement)) {
    throw new Error("Thiếu vùng hiển thị tiến độ bài học.");
  }
  if (!(progressPanel instanceof HTMLElement)) {
    throw new Error("Thiếu khung tiến độ bài học.");
  }

  login.href = createLoginUrl(`/pages/lesson.html?slug=${encodeURIComponent(lessonSlug)}`);
  try {
    const user = await getCurrentStudyUser();
    if (!user) {
      message.textContent = "Đăng nhập để lưu bài học đã hoàn thành vào tài khoản.";
      login.hidden = false;
      return;
    }

    const progress = await loadLessonProgress(user.id);
    let complete = progress.some((row) => row.lesson_slug === lessonSlug);
    message.textContent = complete ? "Bài học này đã được đồng bộ với tài khoản." : "Đánh dấu hoàn thành để đồng bộ tiến độ học tập.";
    toggle.textContent = complete ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành";
    toggle.setAttribute("aria-pressed", String(complete));
    toggle.hidden = false;
    toggle.addEventListener("click", async () => {
      toggle.disabled = true;
      toggle.textContent = "Đang lưu…";
      message.textContent = "Đang lưu thay đổi lên tài khoản…";
      message.setAttribute("role", "status");
      try {
        await setLessonComplete(user.id, lessonSlug, !complete);
        complete = !complete;
        message.textContent = complete ? "Đã lưu bài học hoàn thành." : "Đã xóa trạng thái hoàn thành.";
        message.setAttribute("role", "status");
        toggle.textContent = complete ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành";
        toggle.setAttribute("aria-pressed", String(complete));
      } catch (error) {
        message.textContent = `Không thể lưu tiến độ: ${getStudyErrorMessage(error)}. Hãy thử lại.`;
        message.setAttribute("role", "alert");
      } finally {
        toggle.disabled = false;
        toggle.textContent = complete ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành";
      }
    });
  } catch (error) {
    message.textContent = `Không thể tải tiến độ bài học: ${getStudyErrorMessage(error)}. Hãy thử tải lại trang.`;
    message.setAttribute("role", "alert");
  } finally {
    progressPanel.removeAttribute("aria-busy");
  }
}

function renderQuiz(quizId) {
  if (!quizId) return;
  const quiz = QUIZZES.find((item) => item.id === quizId);
  if (!quiz) return;

  const panel = document.querySelector("[data-lesson-quiz]");
  const title = document.querySelector("[data-lesson-quiz-title]");
  const description = document.querySelector("[data-lesson-quiz-description]");
  const link = document.querySelector("[data-lesson-quiz-link]");
  if (
    !(panel instanceof HTMLElement) ||
    !(title instanceof HTMLElement) ||
    !(description instanceof HTMLElement) ||
    !(link instanceof HTMLAnchorElement)
  ) {
    throw new Error("Thiếu vùng hiển thị bài kiểm tra liên quan.");
  }

  title.textContent = quiz.title;
  description.textContent = `${quiz.questions.length} câu hỏi, có giải thích đáp án.`;
  link.href = `/pages/quiz.html?id=${encodeURIComponent(quiz.id)}`;
  panel.hidden = false;
}

function renderLessonNavigation(index, target) {
  const previous = LESSONS[index - 1];
  const next = LESSONS[index + 1];
  if (previous) target.append(createNavigationLink(previous, "← Bài trước", "lesson-navigation-link--previous"));
  if (next) target.append(createNavigationLink(next, "Bài tiếp theo →", "lesson-navigation-link--next"));
}

function createNavigationLink(lessonItem, label, className) {
  const link = document.createElement("a");
  link.className = `lesson-navigation-link ${className}`;
  link.href = `/pages/lesson.html?slug=${encodeURIComponent(lessonItem.slug)}`;

  const direction = document.createElement("span");
  direction.className = "lesson-section-label";
  direction.textContent = label;
  const title = document.createElement("span");
  title.textContent = lessonItem.title;
  link.append(direction, title);
  return link;
}

function renderMarkdown(markdown, target) {
  const lines = markdown.trim().split(/\r?\n/);
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) {
      index++;
      continue;
    }

    if (line.startsWith("## ")) {
      const heading = document.createElement("h2");
      heading.textContent = line.slice(3);
      target.append(heading);
      index++;
      continue;
    }

    if (line.startsWith("|")) {
      const tableLines = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        tableLines.push(lines[index].trim());
        index++;
      }
      const wrapper = document.createElement("div");
      wrapper.className = "lesson-table-wrap";
      wrapper.append(createMarkdownTable(tableLines));
      target.append(wrapper);
      continue;
    }

    const listMatch = line.match(/^(?:[-*]\s+|\d+\.\s+)/);
    if (listMatch) {
      const ordered = /^\d+\./.test(line);
      const list = document.createElement(ordered ? "ol" : "ul");
      while (index < lines.length) {
        const itemText = lines[index].trim();
        const itemMatch = itemText.match(/^(?:[-*]\s+|\d+\.\s+)/);
        if (!itemMatch || /^\d+\./.test(itemText) !== ordered) break;
        const item = document.createElement("li");
        appendInlineMarkdown(item, itemText.slice(itemMatch[0].length));
        list.append(item);
        index++;
      }
      target.append(list);
      continue;
    }

    const paragraphLines = [line];
    index++;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !lines[index].trim().startsWith("## ") &&
      !lines[index].trim().startsWith("|") &&
      !/^(?:[-*]\s+|\d+\.\s+)/.test(lines[index].trim())
    ) {
      paragraphLines.push(lines[index].trim());
      index++;
    }
    const paragraph = document.createElement("p");
    appendInlineMarkdown(paragraph, paragraphLines.join(" "));
    target.append(paragraph);
  }
}

function appendInlineMarkdown(target, text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  parts.forEach((part) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      const strong = document.createElement("strong");
      strong.textContent = part.slice(2, -2);
      target.append(strong);
    } else {
      target.append(document.createTextNode(part));
    }
  });
}

function createMarkdownTable(lines) {
  const table = document.createElement("table");
  table.className = "lesson-markdown-table";
  const rows = lines.map((line) => line.replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim()));
  const hasDivider = rows.length > 1 && rows[1].every((cell) => /^:?-{3,}:?$/.test(cell));
  const headerCells = rows[0] ?? [];
  const header = document.createElement("thead");
  const headerRow = document.createElement("tr");
  headerCells.forEach((cell) => {
    const th = document.createElement("th");
    th.scope = "col";
    appendInlineMarkdown(th, cell);
    headerRow.append(th);
  });
  header.append(headerRow);
  table.append(header);

  const body = document.createElement("tbody");
  rows.slice(hasDivider ? 2 : 1).forEach((row) => {
    const tableRow = document.createElement("tr");
    row.forEach((cell) => {
      const td = document.createElement("td");
      appendInlineMarkdown(td, cell);
      tableRow.append(td);
    });
    body.append(tableRow);
  });
  table.append(body);
  return table;
}
