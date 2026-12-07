export type StudyAttempt = {
  quiz_id: string;
  score: number;
  total: number;
  created_at: string;
};

/** Keep the best result for each quiz; a newer result wins when ratios are equal. */
export function bestAttempts(attempts: StudyAttempt[]) {
  const best = new Map<string, StudyAttempt>();
  for (const attempt of attempts) {
    if (attempt.total <= 0) continue;
    const previous = best.get(attempt.quiz_id);
    if (!previous) {
      best.set(attempt.quiz_id, attempt);
      continue;
    }
    const ratio = attempt.score / attempt.total;
    const previousRatio = previous.score / previous.total;
    if (ratio > previousRatio || (ratio === previousRatio && attempt.created_at > previous.created_at)) {
      best.set(attempt.quiz_id, attempt);
    }
  }
  return best;
}

export function licenseAttemptId(chapterId: string) {
  return `gplx-${chapterId}`;
}

/** Read a saved answer draft without allowing malformed storage to break a lesson. */
export function parseAnswerDraft(value: string | null, questionCount: number): (number | null)[] | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length !== questionCount) return null;
    if (!parsed.every((answer) => answer === null || (Number.isInteger(answer) && Number(answer) >= 0 && Number(answer) < 6))) return null;
    return parsed as (number | null)[];
  } catch {
    return null;
  }
}
