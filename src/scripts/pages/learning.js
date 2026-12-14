import { LESSONS } from "../../data/lessons.js";
import { PASS_RATIO, QUIZZES } from "../../data/quizzes.js";
import { renderSiteShell } from "../components/site-shell.js";
import {
  createLoginUrl,
  getBestQuizAttempts,
  getCurrentStudyUser,
  getStudyErrorMessage,
  loadLessonProgress,
  loadQuizAttempts,
} from "../services/study.js";

renderSiteShell();

const description = document.querySelector("[data-lesson-intro]");
const lessonList = document.querySelector("[data-lesson-list]");
const studyStatus = document.querySelector("[data-learning-status]");
const studyMessage = document.querySelector("[data-learning-message]");
const loginLink = document.querySelector("[data-learning-login]");

if (
  !(description instanceof HTMLElement) ||
  !(lessonList instanceof HTMLElement) ||
  !(studyStatus instanceof HTMLElement) ||
  !(studyMessage instanceof HTMLElement) ||
  !(loginLink instanceof HTMLAnchorElement)
) {
  throw new Error("Thiếu vùng hiển thị danh sách bài học.");
}

const progressPanel = studyStatus.closest(".learning-progress");
if (!(progressPanel instanceof HTMLElement)) {
  throw new Error("Thiếu vùng hiển thị tiến độ học tập.");
}

description.textContent = `${LESSONS.length} bài học có hình minh họa, tình huống thực hành và ${QUIZZES.length} bài kiểm tra có giải thích. Đánh dấu bài đã học để theo dõi tiến độ.`;
loginLink.href = createLoginUrl("/pages/learning.html");

const completedBadges = new Map();
const bestScoreBadges = new Map();

function createTag(label, className) {
  const tag = document.createElement("span");
  tag.className = `lesson-tag ${className}`;
  tag.textContent = label;
  return tag;
}

const lessons = document.createDocumentFragment();

LESSONS.forEach((lesson, index) => {
  const card = document.createElement("a");
  card.className = "learning-card";
  card.href = `/pages/lesson.html?slug=${encodeURIComponent(lesson.slug)}`;
  card.dataset.lessonSlug = lesson.slug;

  const top = document.createElement("div");
  top.className = "learning-card-top";

  const number = document.createElement("span");
  number.className = "learning-card-number";
  number.textContent = `BÀI ${String(index + 1).padStart(2, "0")}`;
  const completed = createTag("Đã học", "lesson-tag--local");
  completed.hidden = true;
  completedBadges.set(lesson.slug, completed);
  top.append(number, completed);

  const title = document.createElement("h2");
  title.className = "learning-card-title";
  title.id = `lesson-title-${index + 1}`;
  title.textContent = lesson.title;
  card.setAttribute("aria-labelledby", title.id);

  const summary = document.createElement("p");
  summary.className = "learning-card-summary";
  summary.textContent = lesson.summary;

  const details = document.createElement("div");
  details.className = "learning-card-details";
  details.append(
    createTag(lesson.level, lesson.level === "Nâng cao" ? "lesson-tag--advanced" : "lesson-tag--level"),
    createTag(`${lesson.minutes} phút`, "lesson-tag--muted"),
  );
  const bestScore = createTag("", "lesson-tag--local");
  bestScore.hidden = true;
  if (lesson.quizId && QUIZZES.some((quiz) => quiz.id === lesson.quizId)) {
    bestScoreBadges.set(lesson.quizId, bestScore);
    details.append(bestScore);
  }
  if (lesson.localContext) details.append(createTag("Địa phương", "lesson-tag--local"));

  const openLabel = document.createElement("span");
  openLabel.className = "learning-card-open";
  openLabel.textContent = "Mở bài học";

  const arrow = document.createElement("span");
  arrow.className = "learning-card-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";

  const footer = document.createElement("div");
  footer.className = "learning-card-footer";
  footer.append(openLabel, arrow);

  card.append(top, title, summary, details, footer);
  lessons.append(card);
});

lessonList.append(lessons);
void loadLearningProgress();

async function loadLearningProgress() {
  try {
    const user = await getCurrentStudyUser();
    if (!user) {
      studyStatus.textContent = "Chưa đăng nhập";
      studyMessage.textContent = "Đăng nhập để đồng bộ bài đã học và điểm kiểm tra. Bạn vẫn có thể học mà không cần tài khoản.";
      loginLink.hidden = false;
      return;
    }

    const [progressResult, attemptsResult] = await Promise.allSettled([
      loadLessonProgress(user.id),
      loadQuizAttempts(user.id),
    ]);
    const errors = [];
    const messages = [];
    if (progressResult.status === "fulfilled") {
      const savedSlugs = new Set(progressResult.value.map((row) => row.lesson_slug));
      const completed = new Set(LESSONS.filter((lesson) => savedSlugs.has(lesson.slug)).map((lesson) => lesson.slug));
      studyStatus.textContent = `Hoàn thành ${completed.size}/${LESSONS.length} bài`;
      for (const [slug, badge] of completedBadges) badge.hidden = !completed.has(slug);
    } else {
      studyStatus.textContent = "Không tải được tiến độ bài học";
      errors.push(`tiến độ học tập: ${getStudyErrorMessage(progressResult.reason)}`);
    }

    if (attemptsResult.status === "fulfilled") {
      const best = getBestQuizAttempts(attemptsResult.value);
      const passed = QUIZZES.filter((quiz) => {
        const attempt = best.get(quiz.id);
        return attempt && attempt.score >= Math.ceil(PASS_RATIO * attempt.total - 1e-9);
      }).length;
      for (const [quizId, badge] of bestScoreBadges) {
        const attempt = best.get(quizId);
        if (!attempt) continue;
        badge.className = `lesson-tag ${attempt.score >= Math.ceil(PASS_RATIO * attempt.total - 1e-9) ? "lesson-tag--local" : "lesson-tag--advanced"}`;
        badge.textContent = `Tốt nhất ${attempt.score}/${attempt.total}`;
        badge.hidden = false;
      }
      messages.push(`Đã đạt ${passed}/${QUIZZES.length} bài kiểm tra.`);
    } else {
      errors.push(`kết quả kiểm tra: ${getStudyErrorMessage(attemptsResult.reason)}`);
    }
    if (errors.length) {
      studyMessage.textContent = `${messages.join(" ")}${messages.length ? " " : ""}Không thể tải ${errors.join("; ")}. Hãy thử tải lại trang.`;
      studyMessage.setAttribute("role", "alert");
    } else {
      studyMessage.textContent = `${messages.join(" ")} Tiến độ và kết quả đã đồng bộ với tài khoản.`;
      studyMessage.setAttribute("role", "status");
    }
  } catch (error) {
    studyStatus.textContent = "Không tải được dữ liệu";
    studyMessage.textContent = `Không thể tải tiến độ học tập: ${getStudyErrorMessage(error)}. Hãy thử tải lại trang.`;
    studyMessage.setAttribute("role", "alert");
  } finally {
    progressPanel.removeAttribute("aria-busy");
  }
}
