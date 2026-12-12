import { supabase } from "./supabase.js";

// Giữ nguyên hàm tiện ích thuần tại vị trí mà các trang hiện đang sử dụng.
export { getBestQuizAttempts } from "./study-progress.js";

export async function getCurrentStudyUser() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session?.user ?? null;
}

export async function loadLessonProgress(userId) {
  requireUserId(userId);
  const { data, error } = await supabase
    .from("lesson_progress")
    .select("lesson_slug,completed_at")
    .eq("user_id", userId);
  if (error) throw error;
  return data ?? [];
}

export async function setLessonComplete(userId, slug, complete) {
  requireUserId(userId);
  if (complete) {
    const { error } = await supabase
      .from("lesson_progress")
      .upsert({ user_id: userId, lesson_slug: slug }, { onConflict: "user_id,lesson_slug" });
    if (error) throw error;
    return;
  }

  const { error } = await supabase
    .from("lesson_progress")
    .delete()
    .eq("user_id", userId)
    .eq("lesson_slug", slug);
  if (error) throw error;
}

export async function loadQuizAttempts(userId) {
  requireUserId(userId);
  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("quiz_id,score,total,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return data ?? [];
}

export async function saveQuizAttempt(userId, attempt) {
  requireUserId(userId);
  const { error } = await supabase.from("quiz_attempts").insert({
    user_id: userId,
    quiz_id: attempt.quizId,
    score: attempt.score,
    total: attempt.total,
    answers: attempt.answers,
  });
  if (error) throw error;
}

export function getLicenseAttemptId(chapterId) {
  return `gplx-${chapterId}`;
}

export function createLoginUrl(redirectPath) {
  return `/pages/login.html?redirect=${encodeURIComponent(redirectPath)}`;
}

export function getStudyErrorMessage(error) {
  if (error instanceof Error && error.message) return error.message;
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return String(error);
}

function requireUserId(userId) {
  if (!userId) throw new Error("Bạn cần đăng nhập để lưu tiến độ học tập.");
}
