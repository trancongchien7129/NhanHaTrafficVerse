import { PASS_RATIO, QUIZZES } from "../../data/quizzes.js";
import { renderSiteShell } from "../components/site-shell.js";
import {
  createLoginUrl,
  getBestQuizAttempts,
  getCurrentStudyUser,
  getStudyErrorMessage,
  loadQuizAttempts,
  saveQuizAttempt,
} from "../services/study.js";

renderSiteShell();

const title = document.querySelector("[data-quiz-title]");
const description = document.querySelector("[data-quiz-description]");
const content = document.querySelector("[data-quiz-content]");
const studyContextPromise = getCurrentStudyUser()
  .then((user) => ({ user, error: null }))
  .catch((error) => ({ user: null, error }));

if (!(title instanceof HTMLElement) || !(description instanceof HTMLElement) || !(content instanceof HTMLElement)) {
  throw new Error("Thiếu vùng hiển thị bài kiểm tra.");
}

const quizId = new URLSearchParams(window.location.search).get("id");
const quiz = quizId ? QUIZZES.find((item) => item.id === quizId) : null;

if (quiz) {
  renderQuiz(quiz);
} else {
  renderQuizList(Boolean(quizId));
}

function updateMeta(pageTitle, pageDescription) {
  document.title = `${pageTitle} — Nhân Hà 3D Trafficverse`;
  const descriptionMeta = document.querySelector('meta[name="description"]');
  const openGraphTitle = document.querySelector('meta[property="og:title"]');
  const openGraphDescription = document.querySelector('meta[property="og:description"]');

  if (
    !(descriptionMeta instanceof HTMLMetaElement) ||
    !(openGraphTitle instanceof HTMLMetaElement) ||
    !(openGraphDescription instanceof HTMLMetaElement)
  ) {
    throw new Error("Thiếu metadata cho trang kiểm tra.");
  }

  descriptionMeta.content = pageDescription;
  openGraphTitle.content = pageTitle;
  openGraphDescription.content = pageDescription;
}

function setIntro(pageTitle, pageDescription) {
  title.textContent = pageTitle;
  description.textContent = pageDescription;
  updateMeta(pageTitle, pageDescription);
}

function getPassMark(total) {
  return Math.ceil(PASS_RATIO * total - 1e-9);
}

function renderQuizList(unknownId) {
  const passPercentage = Math.round(PASS_RATIO * 100);
  setIntro(
    "Chọn bài kiểm tra",
    `${QUIZZES.length} bài trắc nghiệm có giải thích đáp án. Cần đúng từ ${passPercentage}% số câu để đạt.`,
  );

  if (unknownId) {
    const notice = document.createElement("p");
    notice.className = "quiz-notice";
    notice.setAttribute("role", "status");
    notice.textContent = "Không tìm thấy bài kiểm tra này. Hãy chọn một bài bên dưới.";
    content.append(notice);
  }

  const list = document.createElement("ol");
  list.className = "quiz-list";
  list.setAttribute("aria-label", "Danh sách bài kiểm tra");
  const bestBadges = new Map();

  QUIZZES.forEach((item, index) => {
    const link = document.createElement("a");
    link.className = "quiz-card";
    link.href = `/pages/quiz.html?id=${encodeURIComponent(item.id)}`;

    const number = document.createElement("span");
    number.className = "quiz-card-number";
    number.setAttribute("aria-hidden", "true");
    number.textContent = String(index + 1).padStart(2, "0");

    const details = document.createElement("span");
    details.className = "quiz-card-details";
    const cardTitle = document.createElement("span");
    cardTitle.className = "quiz-card-title";
    cardTitle.textContent = item.title;
    const cardDescription = document.createElement("span");
    cardDescription.className = "quiz-card-description";
    cardDescription.textContent = item.description;
    const cardMeta = document.createElement("span");
    cardMeta.className = "quiz-card-meta";
    cardMeta.textContent = `${item.questions.length} câu hỏi · Đạt từ ${getPassMark(item.questions.length)} câu đúng`;
    const best = document.createElement("span");
    best.className = "lesson-tag lesson-tag--local";
    best.hidden = true;
    bestBadges.set(item.id, best);
    details.append(cardTitle, cardDescription, cardMeta, best);

    const arrow = document.createElement("span");
    arrow.className = "quiz-card-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    link.append(number, details, arrow);

    const listItem = document.createElement("li");
    listItem.append(link);
    list.append(listItem);
  });

  const studyStatus = document.createElement("p");
  studyStatus.className = "quiz-notice";
  studyStatus.setAttribute("role", "status");
  studyStatus.hidden = true;

  const loginPrompt = document.createElement("p");
  loginPrompt.className = "quiz-notice";
  loginPrompt.hidden = true;
  const login = document.createElement("a");
  login.href = createLoginUrl("/pages/quiz.html");
  login.textContent = "Đăng nhập";
  loginPrompt.append(login, document.createTextNode(" để lưu kết quả và xem điểm cao nhất của mình."));
  content.append(studyStatus, loginPrompt, list);
  void loadQuizListResults(studyStatus, loginPrompt, bestBadges);
}

async function loadQuizListResults(studyStatus, loginPrompt, bestBadges) {
  try {
    const context = await studyContextPromise;
    if (context.error) throw context.error;
    if (!context.user) {
      loginPrompt.hidden = false;
      return;
    }

    const attempts = await loadQuizAttempts(context.user.id);
    const best = getBestQuizAttempts(attempts);
    for (const [quizId, badge] of bestBadges) {
      const attempt = best.get(quizId);
      if (!attempt) continue;
      badge.className = `lesson-tag ${attempt.score >= getPassMark(attempt.total) ? "lesson-tag--local" : "lesson-tag--advanced"}`;
      badge.textContent = `Tốt nhất ${attempt.score}/${attempt.total}`;
      badge.hidden = false;
    }
    studyStatus.textContent = "Kết quả tốt nhất đã được đồng bộ với tài khoản.";
    studyStatus.hidden = false;
  } catch (error) {
    studyStatus.textContent = `Không thể tải kết quả đã lưu: ${getStudyErrorMessage(error)}. Hãy thử tải lại trang.`;
    studyStatus.setAttribute("role", "alert");
    studyStatus.hidden = false;
  }
}

function renderQuiz(selectedQuiz) {
  setIntro(selectedQuiz.title, selectedQuiz.description);

  const runner = document.createElement("section");
  runner.className = "quiz-runner";
  runner.setAttribute("aria-label", `Bài kiểm tra: ${selectedQuiz.title}`);

  const backLink = document.createElement("a");
  backLink.className = "quiz-back";
  backLink.href = "/pages/quiz.html";
  backLink.textContent = "← Tất cả bài kiểm tra";

  const studyStatus = document.createElement("p");
  studyStatus.className = "quiz-notice";
  studyStatus.setAttribute("role", "status");
  studyStatus.hidden = true;

  const progress = document.createElement("div");
  progress.className = "quiz-progress";
  const progressLabel = document.createElement("p");
  progressLabel.className = "quiz-progress-label";
  progressLabel.setAttribute("aria-live", "polite");
  const progressBar = document.createElement("progress");
  progressBar.className = "quiz-progress-bar";
  progressBar.max = selectedQuiz.questions.length;
  progressBar.value = 0;
  progressBar.setAttribute("aria-label", "Tiến độ làm bài");
  progress.append(progressLabel, progressBar);

  const form = document.createElement("form");
  form.className = "quiz-form";
  form.noValidate = true;
  let isSubmitted = false;
  const questions = document.createElement("ol");
  questions.className = "quiz-questions";
  const answers = selectedQuiz.questions.map(() => null);
  const choices = [];

  selectedQuiz.questions.forEach((question, questionIndex) => {
    const item = document.createElement("li");
    item.className = "quiz-question";

    const fieldset = document.createElement("fieldset");
    fieldset.className = "quiz-fieldset";
    const legend = document.createElement("legend");
    legend.className = "quiz-question-title";
    const number = document.createElement("span");
    number.className = "quiz-question-number";
    number.textContent = `${questionIndex + 1}.`;
    const questionText = document.createElement("span");
    questionText.textContent = question.q;
    legend.append(number, questionText);
    fieldset.append(legend);

    const options = document.createElement("div");
    options.className = "quiz-options";
    question.options.forEach((option, optionIndex) => {
      const label = document.createElement("label");
      label.className = "quiz-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = `question-${questionIndex}`;
      input.value = String(optionIndex);
      input.addEventListener("change", () => {
        answers[questionIndex] = optionIndex;
        updateProgress();
      });

      const letter = document.createElement("span");
      letter.className = "quiz-option-letter";
      letter.setAttribute("aria-hidden", "true");
      letter.textContent = String.fromCharCode(65 + optionIndex);
      const optionText = document.createElement("span");
      optionText.className = "quiz-option-text";
      optionText.textContent = option;
      label.append(input, letter, optionText);
      options.append(label);
      choices.push(input);
    });

    fieldset.append(options);
    item.append(fieldset);
    questions.append(item);
  });

  const actions = document.createElement("div");
  actions.className = "quiz-actions";
  const submit = document.createElement("button");
  submit.className = "button button-primary";
  submit.type = "submit";
  submit.textContent = "Nộp bài";
  submit.disabled = true;
  const actionHint = document.createElement("p");
  actionHint.className = "quiz-action-hint";
  actions.append(submit, actionHint);
  form.append(questions, actions);

  runner.append(backLink, studyStatus, progress, form);
  content.append(runner);
  updateProgress();
  void loadQuizBest(selectedQuiz, studyStatus);

  function updateProgress() {
    const answered = answers.filter((answer) => answer !== null).length;
    const remaining = answers.length - answered;
    progressBar.value = answered;
    progressLabel.textContent = `Đã trả lời ${answered}/${answers.length} câu`;
    submit.disabled = remaining > 0;
    actionHint.textContent = remaining > 0 ? `Còn ${remaining} câu chưa trả lời.` : "Bạn đã trả lời đủ câu hỏi.";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitted || answers.some((answer) => answer === null)) return;
    isSubmitted = true;

    const score = selectedQuiz.questions.reduce(
      (total, question, index) => total + (answers[index] === question.answer ? 1 : 0),
      0,
    );
    const passed = score >= getPassMark(selectedQuiz.questions.length);

    choices.forEach((choice) => {
      choice.disabled = true;
    });
    actions.remove();

    selectedQuiz.questions.forEach((question, questionIndex) => {
      const item = questions.children[questionIndex];
      const chosenAnswer = answers[questionIndex];
      const correct = chosenAnswer === question.answer;
      item.classList.add(correct ? "quiz-question--correct" : "quiz-question--incorrect");

      const feedback = document.createElement("p");
      feedback.className = `quiz-feedback ${correct ? "quiz-feedback--correct" : "quiz-feedback--incorrect"}`;
      const result = document.createElement("strong");
      result.textContent = correct
        ? "Đúng. "
        : `Chưa đúng — đáp án ${String.fromCharCode(65 + question.answer)}. `;
      const explanation = document.createElement("span");
      explanation.textContent = question.explain;
      feedback.append(result, explanation);
      item.append(feedback);
    });

    const resultPanel = document.createElement("section");
    resultPanel.className = `quiz-result ${passed ? "quiz-result--passed" : "quiz-result--failed"}`;
    resultPanel.setAttribute("aria-live", "polite");
    const resultTitle = document.createElement("h2");
    resultTitle.tabIndex = -1;
    resultTitle.textContent = passed ? "Đạt — làm tốt lắm!" : "Chưa đạt — hãy ôn tập và thử lại.";
    const resultScore = document.createElement("p");
    resultScore.className = "quiz-result-score";
    resultScore.textContent = `${score}/${selectedQuiz.questions.length} câu đúng`;
    const passCondition = document.createElement("p");
    passCondition.textContent = `Điều kiện đạt: đúng ít nhất ${getPassMark(selectedQuiz.questions.length)}/${selectedQuiz.questions.length} câu.`;
    const resultNote = document.createElement("p");
    resultNote.className = "quiz-result-note";
    resultNote.setAttribute("role", "status");
    resultNote.textContent = "Đang kiểm tra phiên đăng nhập…";
    const resultLogin = document.createElement("a");
    resultLogin.className = "button button-secondary";
    resultLogin.href = createLoginUrl(`/pages/quiz.html?id=${encodeURIComponent(selectedQuiz.id)}`);
    resultLogin.textContent = "Đăng nhập để lưu kết quả";
    resultLogin.hidden = true;

    const resultActions = document.createElement("div");
    resultActions.className = "quiz-result-actions";
    const retry = document.createElement("button");
    retry.className = "button button-primary";
    retry.type = "button";
    retry.textContent = "Làm lại";
    retry.addEventListener("click", () => window.location.reload());
    const lessonLink = document.createElement("a");
    lessonLink.className = "button button-secondary";
    lessonLink.href = `/pages/lesson.html?slug=${encodeURIComponent(selectedQuiz.lessonSlug)}`;
    lessonLink.textContent = "Ôn lại bài học";
    resultActions.append(retry, lessonLink, resultLogin);

    resultPanel.append(resultTitle, resultScore, passCondition, resultNote, resultActions);
    runner.insertBefore(resultPanel, form);
    resultTitle.focus();
    await persistQuizResult(selectedQuiz, answers, score, resultNote, resultLogin);
  });
}

async function loadQuizBest(selectedQuiz, status) {
  try {
    const context = await studyContextPromise;
    if (context.error) throw context.error;
    if (!context.user) {
      const login = document.createElement("a");
      login.href = createLoginUrl(`/pages/quiz.html?id=${encodeURIComponent(selectedQuiz.id)}`);
      login.textContent = "Đăng nhập";
      status.append(login, document.createTextNode(" để lưu kết quả và xem điểm tốt nhất."));
      status.hidden = false;
      return;
    }
    const attempts = await loadQuizAttempts(context.user.id);
    const best = getBestQuizAttempts(attempts).get(selectedQuiz.id);
    if (!best) return;
    status.textContent = `Kết quả tốt nhất của bạn: ${best.score}/${best.total}.`;
    status.hidden = false;
  } catch (error) {
    status.textContent = `Không thể tải kết quả tốt nhất: ${getStudyErrorMessage(error)}.`;
    status.setAttribute("role", "alert");
    status.hidden = false;
  }
}

async function persistQuizResult(selectedQuiz, answers, score, resultNote, resultLogin) {
  const context = await studyContextPromise;
  if (context.error) {
    resultNote.textContent = `Không thể kiểm tra đăng nhập nên kết quả chưa được lưu: ${getStudyErrorMessage(context.error)}. Hãy thử tải lại trang.`;
    resultNote.setAttribute("role", "alert");
    return;
  }
  if (!context.user) {
    resultNote.textContent = "Kết quả này chưa được lưu. Đăng nhập để lưu kết quả và xem điểm tốt nhất.";
    resultLogin.hidden = false;
    return;
  }

  resultNote.textContent = "Đang lưu kết quả lên tài khoản…";
  try {
    await saveQuizAttempt(context.user.id, {
      quizId: selectedQuiz.id,
      score,
      total: selectedQuiz.questions.length,
      answers,
    });
  } catch (error) {
    resultNote.textContent = `Không thể lưu kết quả: ${getStudyErrorMessage(error)}. Hãy kiểm tra kết nối rồi thử lại.`;
    resultNote.setAttribute("role", "alert");
    return;
  }

  try {
    const attempts = await loadQuizAttempts(context.user.id);
    const best = getBestQuizAttempts(attempts).get(selectedQuiz.id);
    resultNote.textContent = best
      ? `Đã lưu kết quả. Điểm tốt nhất của bạn: ${best.score}/${best.total}.`
      : "Đã lưu kết quả.";
  } catch (error) {
    resultNote.textContent = `Đã lưu lần làm, nhưng không thể tải điểm tốt nhất: ${getStudyErrorMessage(error)}.`;
    resultNote.setAttribute("role", "alert");
  }
}
