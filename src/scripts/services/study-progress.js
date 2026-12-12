// Chọn kết quả tốt nhất cho từng bài kiểm tra mà không phụ thuộc giao diện hay mạng.
export function getBestQuizAttempts(attempts) {
  const best = new Map();

  // Bỏ qua dữ liệu không hợp lệ để không làm sai kết quả của người học.
  for (const attempt of attempts) {
    if (
      !attempt?.quiz_id ||
      !Number.isFinite(attempt.score) ||
      !Number.isFinite(attempt.total) ||
      attempt.total <= 0
    ) {
      continue;
    }

    const previous = best.get(attempt.quiz_id);
    const ratio = attempt.score / attempt.total;
    const previousRatio = previous ? previous.score / previous.total : -1;

    // Chọn tỷ lệ đúng cao hơn; nếu bằng nhau thì lấy lần làm mới hơn.
    if (
      !previous ||
      ratio > previousRatio ||
      (ratio === previousRatio && attempt.created_at > previous.created_at)
    ) {
      best.set(attempt.quiz_id, attempt);
    }
  }

  return best;
}
