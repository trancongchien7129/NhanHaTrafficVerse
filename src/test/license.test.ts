import { describe, expect, it } from "vitest";
import { LICENSE_CHAPTERS, getLicensePractice, scoreLicense, scoreLicenseQuestions } from "@/data/license";
import { ROAD_SIGNS } from "@/data/road-signs";

describe("license quiz scoring", () => {
  it("counts only correct answers", () => {
    const chapter = LICENSE_CHAPTERS[0]!;
    expect(scoreLicense(chapter, chapter.quiz.map((question) => question.answer))).toBe(chapter.quiz.length);
    expect(scoreLicense(chapter, chapter.quiz.map(() => null))).toBe(0);
  });

  it("scores all twenty official practice questions", () => {
    const questions = getLicensePractice("luat-co-ban");
    expect(scoreLicenseQuestions(questions, questions.map((question) => question.answer))).toBe(20);
    expect(scoreLicenseQuestions(questions, questions.map(() => null))).toBe(0);
  });
});

describe("official GPLX practice bank", () => {
  it("provides four chapters with at least twenty sourced questions each", () => {
    expect(LICENSE_CHAPTERS).toHaveLength(4);
    for (const chapter of LICENSE_CHAPTERS) {
      const questions = getLicensePractice(chapter.id);
      expect(questions.length).toBeGreaterThanOrEqual(20);
      expect(new Set(questions.map((question) => question.sourceNumber)).size).toBe(20);
      for (const question of questions) {
        expect(question.sourceNumber).toBeTypeOf("number");
        expect(question.options[question.answer]).toBeTruthy();
      }
    }
  });

  it("keeps an original illustration for every sign and situation question", () => {
    for (const chapterId of ["bien-bao", "tinh-huong"]) {
      const questions = getLicensePractice(chapterId);
      expect(questions).toHaveLength(20);
      expect(questions.every((question) => question.image?.startsWith("data:") || question.image?.includes("cau-"))).toBe(true);
    }
  });

  it("keeps four separate options for the two formerly merged sign questions", () => {
    const questions = getLicensePractice("bien-bao");
    expect(questions.find((question) => question.sourceNumber === 301)?.options).toEqual([
      "Biển 1.", "Biển 2.", "Biển 1 và biển 3.", "Cả ba biển.",
    ]);
    expect(questions.find((question) => question.sourceNumber === 302)?.options).toHaveLength(4);
  });

  it("maps all 197 extracted figures to a name, code and bundled image", () => {
    expect(ROAD_SIGNS).toHaveLength(197);
    expect(ROAD_SIGNS.every((sign) => sign.name && sign.code && sign.image)).toBe(true);
    expect(ROAD_SIGNS.find((sign) => sign.id === "B.2")).toMatchObject({ code: "P.102", name: "Cấm đi ngược chiều" });
  });
});
