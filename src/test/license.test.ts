import { describe, expect, it } from "vitest";
import { LICENSE_CHAPTERS, scoreLicense } from "@/data/license";

describe("license quiz scoring", () => {
  it("counts only correct answers", () => {
    const ch = LICENSE_CHAPTERS[0]!;
    expect(scoreLicense(ch, ch.quiz.map((q) => q.answer))).toBe(ch.quiz.length);
    expect(scoreLicense(ch, ch.quiz.map(() => null))).toBe(0);
  });
});
