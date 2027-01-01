import { LICENSE_CHAPTERS } from "../../data/license-chapters.js";
import { renderSaHinhPractice } from "../components/license-sa-hinh.js";
import { renderChapterIllustration } from "../components/license-visual.js";
import { renderSiteShell } from "../components/site-shell.js";
import { getPassMark, LICENSE_QUESTION_SOURCE, loadLicenseData, scoreQuestions } from "../services/license-data.js";
import {
  createLoginUrl,
  getBestQuizAttempts,
  getCurrentStudyUser,
  getLicenseAttemptId,
  getStudyErrorMessage,
  loadQuizAttempts,
  saveQuizAttempt,
} from "../services/study.js";

renderSiteShell();

const intro = document.querySelector("[data-license-intro]");
const count = document.querySelector("[data-license-count]");
const chapterNavigation = document.querySelector("[data-license-chapters]");
const chapterView = document.querySelector("[data-license-chapter]");
const errorPanel = document.querySelector("[data-license-error]");
const studyStatus = document.querySelector("[data-license-study-status]");
const studyMessage = document.querySelector("[data-license-study-message]");
const studySummary = document.querySelector("[data-license-study-summary]");
const studyLogin = document.querySelector("[data-license-login]");
const licenseLayout = chapterNavigation instanceof HTMLElement ? chapterNavigation.closest(".license-layout") : null;
const studyOverview = studyStatus instanceof HTMLElement ? studyStatus.closest(".license-overview") : null;

if (
  !(intro instanceof HTMLElement) ||
  !(count instanceof HTMLElement) ||
  !(chapterNavigation instanceof HTMLElement) ||
  !(chapterView instanceof HTMLElement) ||
  !(errorPanel instanceof HTMLElement) ||
  !(studyStatus instanceof HTMLElement) ||
  !(studyMessage instanceof HTMLElement) ||
  !(studySummary instanceof HTMLElement) ||
  !(studyLogin instanceof HTMLAnchorElement) ||
  !(licenseLayout instanceof HTMLElement) ||
  !(studyOverview instanceof HTMLElement)
) {
  throw new Error("Thiếu vùng hiển thị nội dung ôn GPLX.");
}

loadLicenseData()
  .then((data) => {
    initialize(data);
    licenseLayout.removeAttribute("aria-busy");
  })
  .catch((error) => {
    console.error("Không thể khởi tạo trang ôn GPLX.", error);
    licenseLayout.removeAttribute("aria-busy");
    studyOverview.removeAttribute("aria-busy");
    studyStatus.textContent = "Không tải được dữ liệu";
    studyMessage.textContent = "Không thể tải tiến độ khi dữ liệu ôn GPLX chưa sẵn sàng.";
    studyMessage.setAttribute("role", "alert");
    const detail = document.querySelector("[data-license-error-detail]");
    if (detail instanceof HTMLElement && error instanceof Error) detail.textContent = error.message;
    errorPanel.hidden = false;
  });

function initialize(data) {
  const { chapters, questionsByChapter, questionTotal, roadSigns } = data;
  const studyContextPromise = getCurrentStudyUser()
    .then((user) => ({ user, error: null }))
    .catch((error) => ({ user: null, error }));
  let studyUser = null;
  let attempts = [];
  let bestAttempts = new Map();
  const resultMessages = new Map();
  const resultErrors = new Set();
  let activeChapterId = chapters[0]?.id;
  if (!activeChapterId) throw new Error("Không có chương ôn GPLX nào.");
  let activeMode = "learn";
  let picks = [];
  let done = false;
  let reviewWrong = false;
  let score = 0;
  let draftMessage = "";

  intro.textContent = `${chapters.length} chương với ${questionTotal} câu từ bộ 600 câu sát hạch, hình biển báo và sa hình gốc. Câu trả lời đang làm được lưu nháp trên thiết bị; đăng nhập để lưu kết quả ôn tập.`;
  count.textContent = `${chapters.length} CHƯƠNG · ${questionTotal} CÂU`;
  studyLogin.href = createLoginUrl("/pages/license.html");

  function getActiveChapter() {
    return chapters.find((chapter) => chapter.id === activeChapterId);
  }

  function activateChapter(chapterId) {
    if (!chapters.some((chapter) => chapter.id === chapterId)) return;
    activeChapterId = chapterId;
    activeMode = "learn";
    done = false;
    reviewWrong = false;
    score = 0;
    const questions = questionsByChapter.get(chapterId);
    const draft = readDraft(chapterId, questions);
    picks = draft.picks;
    draftMessage = draft.message;
    render();
  }

  function render() {
    chapterNavigation.replaceChildren(...chapters.map((chapter) => createChapterButton(chapter)));
    renderChapter(getActiveChapter());
  }

  function updateStudyOverview() {
    if (!studyUser) return;
    const chapterAttempts = attempts.filter((attempt) => attempt.quiz_id.startsWith("gplx-"));
    const bestByChapter = chapters.map((chapter) => bestAttempts.get(getLicenseAttemptId(chapter.id)));
    const passedChapters = bestByChapter.filter((attempt) => attempt && attempt.score >= getPassMark(attempt.total)).length;
    const bestScore = bestByChapter.reduce((total, attempt) => total + (attempt?.score ?? 0), 0);

    studyStatus.textContent = `${passedChapters}/${chapters.length} chương đạt`;
    studyMessage.textContent = "Kết quả tốt nhất đã được đồng bộ với tài khoản.";
    studyMessage.setAttribute("role", "status");
    studySummary.textContent = `Tổng điểm tốt nhất: ${bestScore}/${questionTotal} · ${chapterAttempts.length} lượt đã nộp`;
    studySummary.hidden = false;
    studyLogin.hidden = true;
  }

  async function loadStudyResults() {
    try {
      const context = await studyContextPromise;
      if (context.error) throw context.error;
      if (!context.user) {
        studyStatus.textContent = "Chưa đăng nhập";
        studyMessage.textContent = "Đăng nhập để lưu kết quả và xem điểm tốt nhất của các chương. Bản nháp vẫn được lưu trên thiết bị.";
        studyLogin.hidden = false;
        return;
      }

      studyUser = context.user;
      attempts = await loadQuizAttempts(studyUser.id);
      bestAttempts = getBestQuizAttempts(attempts);
      updateStudyOverview();
      render();
    } catch (error) {
      studyStatus.textContent = "Không tải được kết quả";
      studyMessage.textContent = `Không thể tải kết quả ôn GPLX: ${getStudyErrorMessage(error)}. Hãy thử tải lại trang.`;
      studyMessage.setAttribute("role", "alert");
      studySummary.hidden = true;
    } finally {
      studyOverview.removeAttribute("aria-busy");
    }
  }

  async function saveLicenseResult(chapterId, answers, resultScore, total) {
    const context = await studyContextPromise;
    if (context.error) {
      const message = `Không thể kiểm tra đăng nhập nên kết quả chưa được lưu: ${getStudyErrorMessage(context.error)}. Hãy thử tải lại trang.`;
      resultMessages.set(chapterId, message);
      resultErrors.add(chapterId);
      studyMessage.textContent = message;
      studyMessage.setAttribute("role", "alert");
      if (activeChapterId === chapterId) renderChapter(getActiveChapter());
      return;
    }
    if (!context.user) {
      resultMessages.set(chapterId, "Kết quả này chưa được lưu. Đăng nhập để lưu và xem điểm tốt nhất.");
      resultErrors.delete(chapterId);
      if (activeChapterId === chapterId) renderChapter(getActiveChapter());
      return;
    }

    studyUser = context.user;
    resultMessages.set(chapterId, "Đang lưu kết quả lên tài khoản…");
    resultErrors.delete(chapterId);
    if (activeChapterId === chapterId) renderChapter(getActiveChapter());
    try {
      await saveQuizAttempt(studyUser.id, {
        quizId: getLicenseAttemptId(chapterId),
        score: resultScore,
        total,
        answers,
      });
    } catch (error) {
      resultMessages.set(chapterId, `Không thể lưu kết quả: ${getStudyErrorMessage(error)}. Hãy kiểm tra kết nối rồi thử lại.`);
      resultErrors.add(chapterId);
      if (activeChapterId === chapterId) renderChapter(getActiveChapter());
      return;
    }

    resultMessages.set(chapterId, "Đã lưu kết quả.");
    try {
      attempts = await loadQuizAttempts(studyUser.id);
      bestAttempts = getBestQuizAttempts(attempts);
      const best = bestAttempts.get(getLicenseAttemptId(chapterId));
      if (best) resultMessages.set(chapterId, `Đã lưu kết quả. Điểm tốt nhất chương này: ${best.score}/${best.total}.`);
      updateStudyOverview();
    } catch (error) {
      const message = `Đã lưu lần làm, nhưng không thể tải điểm tốt nhất: ${getStudyErrorMessage(error)}.`;
      resultMessages.set(chapterId, message);
      resultErrors.add(chapterId);
      studyMessage.textContent = message;
      studyMessage.setAttribute("role", "alert");
    }
    render();
  }

  function createChapterButton(chapter) {
    const button = createElement("button", "license-chapter-button");
    button.type = "button";
    button.setAttribute("aria-pressed", String(chapter.id === activeChapterId));
    button.addEventListener("click", () => activateChapter(chapter.id));

    const title = createElement("span", "license-chapter-button-title", chapter.title);
    const detail = createElement("span", "license-chapter-button-detail", "20 câu luyện tập");
    const best = bestAttempts.get(getLicenseAttemptId(chapter.id));
    const scoreBadge = createElement(
      "span",
      `license-chapter-button-best ${best ? (best.score >= getPassMark(best.total) ? "license-chapter-button-best--pass" : "license-chapter-button-best--retry") : ""}`,
      best ? `Tốt nhất ${best.score}/${best.total}` : "",
    );
    button.append(title, detail);
    if (best) button.append(scoreBadge);
    return button;
  }

  function renderChapter(chapter) {
    const article = createElement("article", "license-chapter");
    const header = createElement("header", "license-chapter-header");
    header.append(
      createElement("h2", "", chapter.title),
      createElement("p", "license-chapter-summary", chapter.summary),
    );

    const modes = createElement("div", "license-mode-switch");
    modes.append(
      createModeButton("learn", "Nội dung học"),
      createModeButton("practice", "Luyện 20 câu"),
    );
    article.append(header, modes);

    if (activeMode === "learn") {
      renderLearningContent(chapter, article);
    } else {
      renderPractice(chapter, questionsByChapter.get(chapter.id), article);
    }

    chapterView.replaceChildren(article);
  }

  function createModeButton(mode, label) {
    const button = createElement("button", `button ${activeMode === mode ? "button-primary" : "button-secondary"}`, label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(activeMode === mode));
    button.addEventListener("click", () => {
      activeMode = mode;
      renderChapter(getActiveChapter());
    });
    return button;
  }

  function renderLearningContent(chapter, target) {
    if (chapter.id === "tinh-huong") {
      renderSaHinhPractice(target);
    } else {
      const illustration = createElement("div", "license-illustration");
      renderChapterIllustration(chapter.id, roadSigns, illustration);

      const points = createElement("div", "license-points");
      chapter.points.forEach((point) => {
        const card = createElement("article", "license-point");
        card.append(createElement("h3", "", point.title), createElement("p", "", point.text));
        points.append(card);
      });
      if (chapter.id === "luat-co-ban") {
        const theory = createElement("section", "license-learning-block");
        theory.setAttribute("aria-label", "Lý thuyết trọng tâm");
        theory.append(createElement("h3", "", "Lý thuyết trọng tâm"), illustration, points);
        target.append(theory);
      } else {
        target.append(illustration, points);
      }

      if (Array.isArray(chapter.scenarios) && chapter.scenarios.length) {
        const scenarios = createElement("section", "license-scenarios");
        scenarios.setAttribute("aria-label", "Chọn tình huống giao thông muốn xem");
        scenarios.append(
          createElement("h3", "", "Thực hành tình huống giao thông"),
          createElement("p", "license-scenarios-hint", `${chapter.scenarios.length} tình huống · Chọn một mục để xem cách xử lý.`),
        );

        const scenarioGroups = new Map();
        for (const scenario of chapter.scenarios) {
          const group = scenarioGroups.get(scenario.group) ?? [];
          group.push(scenario);
          scenarioGroups.set(scenario.group, group);
        }

        const groupList = createElement("div", "license-scenario-groups");
        for (const [groupTitle, groupScenarios] of scenarioGroups) {
          const groupSection = createElement("section", "license-scenario-group");
          groupSection.append(createElement("h4", "", groupTitle));
          const scenarioButtons = createElement("div", "license-scenario-buttons");
          scenarioButtons.setAttribute("role", "group");
          scenarioButtons.setAttribute("aria-label", `Tình huống: ${groupTitle}`);
          const scenarioDetail = createElement("article", "license-point license-scenario");
          scenarioDetail.setAttribute("aria-live", "polite");

          const showScenario = (selectedScenario) => {
            for (const button of scenarioButtons.querySelectorAll("button")) {
              button.setAttribute("aria-pressed", String(button.dataset.scenarioTitle === selectedScenario.title));
            }
            const situation = createElement("p", "license-scenario-situation");
            situation.append(createElement("strong", "", "Tình huống: "), document.createTextNode(selectedScenario.situation));
            const action = createElement("p", "license-scenario-action");
            action.append(createElement("strong", "", "Cách xử lý: "), document.createTextNode(selectedScenario.action));
            const source = createElement("p", "license-scenario-source");
            source.append(createElement("strong", "", "Nguồn đối chiếu: "), document.createTextNode(selectedScenario.source));
            scenarioDetail.replaceChildren(
              createElement("h5", "", selectedScenario.title),
              situation,
              action,
              source,
            );
          };

          groupScenarios.forEach((scenario, index) => {
            const button = createElement("button", "license-scenario-button", `${index + 1}. ${scenario.title}`);
            button.type = "button";
            button.dataset.scenarioTitle = scenario.title;
            button.setAttribute("aria-pressed", "false");
            button.addEventListener("click", () => showScenario(scenario));
            scenarioButtons.append(button);
          });
          groupSection.append(scenarioButtons, scenarioDetail);
          groupList.append(groupSection);
          showScenario(groupScenarios[0]);
        }
        scenarios.append(groupList);
        target.append(scenarios);
      }
    }

    const start = createElement("section", "license-start-practice");
    const copy = createElement("div");
    copy.append(
      createElement("h3", "", chapter.id === "luat-co-ban" ? "Đã học xong lý thuyết?" : "Đã đọc phần lý thuyết?"),
      createElement("p", "", "Chuyển sang 20 câu có chấm điểm để ghi nhớ lâu hơn."),
    );
    const button = createElement("button", "button button-primary", "Bắt đầu luyện tập");
    button.type = "button";
    button.addEventListener("click", () => {
      activeMode = "practice";
      renderChapter(chapter);
    });
    start.append(copy, button);

    const source = createElement("p", "license-source");
    source.append(document.createTextNode("Nguồn câu hỏi: "));
    const sourceLink = createElement("a", "", "Bộ 600 câu sát hạch lái xe áp dụng từ 01/06/2025");
    sourceLink.href = LICENSE_QUESTION_SOURCE;
    sourceLink.target = "_blank";
    sourceLink.rel = "noreferrer";
    source.append(sourceLink, document.createTextNode(". Hình biển: QCVN 41:2024/BGTVT."));

    target.append(start, source);
  }

  function renderPractice(chapter, questions, target) {
    if (!Array.isArray(questions) || questions.length !== 20) {
      throw new Error(`Chương ${chapter.id} không có đủ 20 câu luyện tập.`);
    }
    if (picks.length !== questions.length) picks = questions.map(() => null);

    const practice = createElement("section", "license-practice");
    practice.setAttribute("aria-label", `Luyện tập ${chapter.title}`);
    const progress = createPracticeProgress(questions.length);
    practice.append(progress.wrapper);

    if (done) practice.append(createResultPanel(questions));

    const questionList = createElement("ol", "license-question-list");
    const shown = questions
      .map((question, index) => ({ question, index }))
      .filter(({ index }) => !reviewWrong || picks[index] !== questions[index].answer);
    shown.forEach(({ question, index }) => questionList.append(createQuestion(question, index)));
    practice.append(questionList);

    if (!done) practice.append(createSubmitPanel(questions, progress));
    else practice.append(createResultActions(questions));

    target.append(practice);
    updatePracticeProgress(progress, questions.length);
  }

  function createPracticeProgress(total) {
    const wrapper = createElement("div", "license-practice-progress");
    const row = createElement("div", "license-practice-progress-row");
    const answered = createElement("span", "license-practice-progress-count");
    answered.dataset.answeredCount = "";
    const draftLabel = createElement("span", "license-draft-label", "Bản nháp lưu trên thiết bị");
    row.append(answered, draftLabel);

    const bar = createElement("div", "license-progress-track");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "Tiến độ trả lời");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(total));
    const fill = createElement("span", "license-progress-fill");
    fill.dataset.progressFill = "";
    bar.append(fill);

    const guidance = createElement("p", "license-practice-guidance");
    guidance.dataset.practiceGuidance = "";
    const draftStatus = createElement("p", "license-draft-status", draftMessage);
    draftStatus.setAttribute("role", "status");
    draftStatus.dataset.draftStatus = "";
    wrapper.append(row, bar, guidance, draftStatus);
    return { wrapper, answered, bar, fill, guidance, draftStatus };
  }

  function createQuestion(question, index) {
    const item = createElement("li", "license-question");
    item.id = `license-question-${index}`;
    const heading = createElement("div", "license-question-heading");
    heading.append(createElement("span", "license-question-number", String(index + 1)));
    const questionText = createElement("div", "license-question-prompt");
    if (question.sourceNumber) {
      questionText.append(createElement("p", "license-question-source-number", `CÂU GỐC ${question.sourceNumber}`));
    }
    questionText.append(createElement("p", "license-question-text", question.q));
    heading.append(questionText);
    item.append(heading);

    if (question.image) {
      const image = createElement("img", "license-question-image");
      image.src = question.image;
      image.alt = `Hình minh họa câu ${question.sourceNumber}`;
      image.loading = "lazy";
      item.append(image);
    }

    const fieldset = createElement("fieldset", "license-question-options");
    const legend = createElement("legend", "visually-hidden", `Chọn đáp án cho câu ${index + 1}`);
    fieldset.append(legend);
    question.options.forEach((option, optionIndex) => {
      const label = createElement("label", "license-option");
      const input = createElement("input");
      input.type = "radio";
      input.name = `license-answer-${index}`;
      input.value = String(optionIndex);
      input.checked = picks[index] === optionIndex;
      input.disabled = done;
      input.addEventListener("change", () => selectAnswer(index, optionIndex, questionsForActiveChapter()));
      const letter = createElement("span", "license-option-letter", String.fromCharCode(65 + optionIndex));
      const text = createElement("span", "license-option-text", option);
      label.append(input, letter, text);

      if (done && optionIndex === question.answer) label.classList.add("license-option--correct");
      if (done && picks[index] === optionIndex && optionIndex !== question.answer) {
        label.classList.add("license-option--incorrect");
      }
      fieldset.append(label);
    });
    item.append(fieldset);

    if (done) {
      const correct = picks[index] === question.answer;
      const explanation = createElement("div", `license-explanation ${correct ? "license-explanation--correct" : "license-explanation--incorrect"}`);
      explanation.append(
        createElement("p", "license-explanation-title", correct ? "Chính xác." : `Chưa đúng — đáp án ${String.fromCharCode(65 + question.answer)}.`),
        createElement("p", "", question.explain),
      );
      item.append(explanation);
    }
    return item;
  }

  function questionsForActiveChapter() {
    return questionsByChapter.get(activeChapterId);
  }

  function selectAnswer(index, answer, questions) {
    if (done) return;
    picks[index] = answer;
    draftMessage = saveDraft(activeChapterId, picks);

    const progress = chapterView.querySelector(".license-practice-progress");
    if (progress instanceof HTMLElement) {
      const answeredCount = progress.querySelector("[data-answered-count]");
      const bar = progress.querySelector('[role="progressbar"]');
      const fill = progress.querySelector("[data-progress-fill]");
      const guidance = progress.querySelector("[data-practice-guidance]");
      const draftStatus = progress.querySelector("[data-draft-status]");
      if (
        answeredCount instanceof HTMLElement &&
        bar instanceof HTMLElement &&
        fill instanceof HTMLElement &&
        guidance instanceof HTMLElement &&
        draftStatus instanceof HTMLElement
      ) {
        updatePracticeProgress(
          { answered: answeredCount, bar, fill, guidance, draftStatus },
          questions.length,
        );
      }
    }
  }

  function updatePracticeProgress(progress, total) {
    const answeredCount = picks.filter((answer) => answer !== null).length;
    const percent = total ? (answeredCount / total) * 100 : 0;
    progress.answered.textContent = `Đã trả lời ${answeredCount}/${total}`;
    progress.bar.setAttribute("aria-valuenow", String(answeredCount));
    progress.fill.style.width = `${percent}%`;
    progress.guidance.textContent =
      answeredCount < total ? `Còn ${total - answeredCount} câu chưa trả lời.` : "Đã đủ câu trả lời, có thể nộp bài.";
    progress.draftStatus.textContent = draftMessage;
  }

  function createSubmitPanel(questions, progress) {
    const panel = createElement("div", "license-submit-panel");
    const submit = createElement("button", "button button-primary", "Nộp bài 20 câu");
    submit.type = "button";
    submit.addEventListener("click", () => {
      const missingIndex = picks.findIndex((answer) => answer === null);
      if (missingIndex !== -1) {
        progress.guidance.textContent = `Còn ${picks.length - picks.filter((answer) => answer !== null).length} câu chưa trả lời. Hãy hoàn thành câu ${missingIndex + 1} trước khi nộp.`;
        progress.guidance.classList.add("license-practice-guidance--error");
        const missingQuestion = document.getElementById(`license-question-${missingIndex}`);
        missingQuestion?.scrollIntoView({ behavior: "smooth", block: "center" });
        missingQuestion?.querySelector("input")?.focus({ preventScroll: true });
        return;
      }

      done = true;
      reviewWrong = false;
      score = scoreQuestions(questions, picks);
      draftMessage = removeDraft(activeChapterId);
      resultMessages.set(activeChapterId, "Đang kiểm tra đăng nhập…");
      resultErrors.delete(activeChapterId);
      const submittedChapterId = activeChapterId;
      const submittedAnswers = [...picks];
      renderChapter(getActiveChapter());
      void saveLicenseResult(submittedChapterId, submittedAnswers, score, questions.length);
    });
    panel.append(submit);
    return panel;
  }

  function createResultPanel(questions) {
    const passed = score >= getPassMark(questions.length);
    const hasError = resultErrors.has(activeChapterId);
    const result = createElement("section", `license-result ${passed ? "license-result--pass" : "license-result--retry"}`);
    result.setAttribute("role", hasError ? "alert" : "status");
    const storageMessage = createElement(
      "p",
      `license-result-storage${hasError ? " license-result-storage--error" : ""}`,
      resultMessages.get(activeChapterId) ?? "",
    );
    result.append(
      createElement("p", "license-result-score", `${score}/${questions.length} câu đúng`),
      createElement(
        "p",
        "license-result-verdict",
        passed ? "Đạt — hãy tiếp tục chương tiếp theo." : `Chưa đạt — cần ít nhất ${getPassMark(questions.length)} câu đúng.`,
      ),
      storageMessage,
    );
    if (!studyUser && !resultErrors.has(activeChapterId)) {
      const login = createElement("a", "license-result-login", "Đăng nhập để lưu kết quả");
      login.href = createLoginUrl("/pages/license.html");
      result.append(login);
    }
    return result;
  }

  function createResultActions(questions) {
    const actions = createElement("div", "license-result-actions");
    const retry = createElement("button", "button button-primary", "Làm lại 20 câu");
    retry.type = "button";
    retry.addEventListener("click", () => {
      picks = questions.map(() => null);
      done = false;
      reviewWrong = false;
      draftMessage = removeDraft(activeChapterId);
      resultMessages.delete(activeChapterId);
      resultErrors.delete(activeChapterId);
      renderChapter(getActiveChapter());
    });
    actions.append(retry);

    const wrongCount = questions.length - score;
    if (wrongCount > 0) {
      const review = createElement(
        "button",
        "button button-secondary",
        reviewWrong ? "Xem tất cả câu" : `Chỉ xem ${wrongCount} câu cần ôn`,
      );
      review.type = "button";
      review.addEventListener("click", () => {
        reviewWrong = !reviewWrong;
        renderChapter(getActiveChapter());
      });
      actions.append(review);
    }
    return actions;
  }

  function readDraft(chapterId, questions) {
    const empty = questions.map(() => null);
    try {
      const raw = localStorage.getItem(getDraftKey(chapterId));
      if (!raw) return { picks: empty, message: "" };
      const saved = JSON.parse(raw);
      const valid =
        Array.isArray(saved) &&
        saved.length === questions.length &&
        saved.every((answer, index) => answer === null || (Number.isInteger(answer) && answer >= 0 && answer < questions[index].options.length));
      if (valid) return { picks: saved, message: "Đã khôi phục bản nháp trên thiết bị." };
      return { picks: empty, message: "Bản nháp cũ không hợp lệ; đã bắt đầu lượt mới." };
    } catch (error) {
      console.error("Không thể đọc bản nháp ôn GPLX.", error);
      return { picks: empty, message: "Không thể đọc bản nháp trên thiết bị." };
    }
  }

  function saveDraft(chapterId, answers) {
    try {
      localStorage.setItem(getDraftKey(chapterId), JSON.stringify(answers));
      return "Bản nháp đã được lưu trên thiết bị.";
    } catch (error) {
      console.error("Không thể lưu bản nháp ôn GPLX.", error);
      return "Không lưu được bản nháp trên thiết bị.";
    }
  }

  function removeDraft(chapterId) {
    try {
      localStorage.removeItem(getDraftKey(chapterId));
      return "";
    } catch (error) {
      console.error("Không thể xóa bản nháp ôn GPLX.", error);
      return "Không thể xóa bản nháp cũ trên thiết bị.";
    }
  }

  void loadStudyResults();
  render();
}

function createElement(tagName, className = "", text = "") {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function getDraftKey(chapterId) {
  return `nhanha:draft:gplx:guest:${chapterId}`;
}
