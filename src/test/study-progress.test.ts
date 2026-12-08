import { describe, expect, it } from "vitest";

import { getQuiz } from "@/data/quizzes";
import { bestAttempts, parseAnswerDraft } from "@/lib/study";

describe("study progress", () => {
  it("keeps the best score for each quiz", () => {
    const best = bestAttempts([
      { quiz_id: "bien-bao", score: 4, total: 6, created_at: "2026-12-01T00:00:00Z" },
      { quiz_id: "bien-bao", score: 6, total: 6, created_at: "2026-12-02T00:00:00Z" },
      { quiz_id: "xe-dap", score: 3, total: 6, created_at: "2026-12-03T00:00:00Z" },
    ]);
    expect(best.get("bien-bao")?.score).toBe(6);
    expect(best.get("xe-dap")?.score).toBe(3);
  });

  it("uses the newer attempt when two best scores have the same ratio", () => {
    const best = bestAttempts([
      { quiz_id: "bien-bao", score: 5, total: 6, created_at: "2026-12-01T00:00:00Z" },
      { quiz_id: "bien-bao", score: 10, total: 12, created_at: "2026-12-02T00:00:00Z" },
    ]);
    expect(best.get("bien-bao")?.score).toBe(10);
  });

  it("restores only complete, valid answer drafts", () => {
    expect(parseAnswerDraft(JSON.stringify([1, null, 2]), 3)).toEqual([1, null, 2]);
    expect(parseAnswerDraft(JSON.stringify([1, 9, 2]), 3)).toBeNull();
    expect(parseAnswerDraft(JSON.stringify([1]), 3)).toBeNull();
    expect(parseAnswerDraft("not-json", 3)).toBeNull();
  });

  it("includes eight questions in each new road-safety review", () => {
    expect(getQuiz("xe-dien")?.questions).toHaveLength(8);
    expect(getQuiz("thoi-tiet-xau")?.questions).toHaveLength(8);
  });
});
