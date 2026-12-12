import { LICENSE_CHAPTERS } from "../../data/license-chapters.js";
import { ROAD_SIGN_GROUP_LABELS } from "../../data/road-signs-data.js";

const QUESTION_COUNT_PER_CHAPTER = 20;
export const LICENSE_QUESTION_SOURCE = "https://trungtamgdnnlaixedaiphuc.hcm.edu.vn/hoat-dong-chuyen-mon/bo-600-cau-hoi-dung-de-sat-hach-lai-xe-co-gioi-duong-bo/ctmb/97156/529622";
export const PASS_RATIO = 0.8;
export const ROAD_SIGN_GROUPS = Object.entries(ROAD_SIGN_GROUP_LABELS);

export async function loadLicenseData() {
  const [officialQuestions, roadSigns] = await Promise.all([
    loadJson(new URL("../../data/license-official.json", import.meta.url)),
    loadJson(new URL("../../data/road-signs.json", import.meta.url)),
  ]);
  const questionsByChapter = new Map(
    LICENSE_CHAPTERS.map((chapter) => [chapter.id, getPracticeQuestions(chapter.id, officialQuestions)]),
  );
  const questionTotal = [...questionsByChapter.values()].reduce((total, questions) => total + questions.length, 0);

  if (!Array.isArray(roadSigns) || !roadSigns.length || questionTotal !== LICENSE_CHAPTERS.length * QUESTION_COUNT_PER_CHAPTER) {
    throw new Error("Dữ liệu câu hỏi hoặc biển báo GPLX không đầy đủ.");
  }

  return {
    chapters: LICENSE_CHAPTERS,
    questionsByChapter,
    questionTotal,
    roadSigns,
  };
}

export function scoreQuestions(questions, picks) {
  return questions.reduce((score, question, index) => score + (picks[index] === question.answer ? 1 : 0), 0);
}

export function getPassMark(total) {
  return Math.ceil(total * PASS_RATIO);
}

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Không tải được dữ liệu GPLX (${response.status}): ${url.pathname}`);
  }
  return response.json();
}

function getPracticeQuestions(chapterId, officialQuestions) {
  const source = officialQuestions[chapterId];
  if (!Array.isArray(source)) {
    throw new Error(`Không có bộ câu hỏi cho chương ${chapterId}.`);
  }

  const practice = source.map((question) => {
    const correctOption = question.options?.[question.answer] ?? "";
    if (!question.q || !correctOption || !Array.isArray(question.options)) {
      throw new Error(`Câu hỏi nguồn ${question.sourceNumber ?? "không rõ"} không hợp lệ.`);
    }

    return {
      difficulty:
        (question.image ? 2 : 0) +
        (question.q.length > 120 ? 1 : 0) +
        (question.options.some((option) => option.length > 150) ? 1 : 0),
      question: {
        sourceNumber: question.sourceNumber,
        q: question.q,
        options: question.options,
        answer: question.answer,
        image: question.image,
        explain: `Theo đáp án của câu ${question.sourceNumber} trong bộ 600 câu sát hạch lái xe: “${correctOption}”`,
      },
    };
  });

  practice.sort(
    (left, right) =>
      left.difficulty - right.difficulty ||
      (left.question.sourceNumber ?? 0) - (right.question.sourceNumber ?? 0),
  );

  const questions = practice.slice(0, QUESTION_COUNT_PER_CHAPTER).map(({ question }) => question);
  if (questions.length !== QUESTION_COUNT_PER_CHAPTER) {
    throw new Error(`Chương ${chapterId} cần có ${QUESTION_COUNT_PER_CHAPTER} câu luyện tập.`);
  }
  return questions;
}
