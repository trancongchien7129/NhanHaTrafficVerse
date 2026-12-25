export function getAuthErrorMessage(error) {
  const message = error instanceof Error ? error.message : String(error);
  const normalized = message.toLowerCase();
  if (normalized.includes("không thể kiểm tra cấu hình đăng nhập google")) {
    return "Không thể kiểm tra cấu hình đăng nhập Google. Hãy thử lại sau.";
  }
  if (normalized.includes("unsupported provider") || normalized.includes("provider is not enabled")) {
    return "Đăng nhập Google chưa được bật trong Supabase. Hãy bật Google ở Authentication → Sign In / Providers và lưu cấu hình OAuth.";
  }
  if (normalized.includes("invalid login credentials")) {
    return "Email hoặc mật khẩu chưa chính xác. Hãy kiểm tra lại rồi thử lại.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Email chưa được xác nhận. Hãy kiểm tra hộp thư đến và thư rác.";
  }
  if (
    normalized.includes("otp_expired") ||
    normalized.includes("email link is invalid or has expired") ||
    normalized.includes("token has expired") ||
    normalized.includes("invalid flow state") ||
    normalized.includes("invalid token") ||
    normalized.includes("invalid recovery link")
  ) {
    return "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Hãy yêu cầu một liên kết mới.";
  }
  if (
    normalized.includes("rate limit") ||
    normalized.includes("too many requests") ||
    normalized.includes("for security purposes")
  ) {
    return "Bạn đã gửi yêu cầu quá nhiều lần. Hãy chờ một lúc rồi thử lại.";
  }
  if (normalized.includes("already registered") || normalized.includes("already been registered")) {
    return "Email này đã có tài khoản. Hãy đăng nhập thay vì đăng ký.";
  }
  if (normalized.includes("password should be at least") || normalized.includes("weak_password")) {
    return "Mật khẩu chưa đáp ứng yêu cầu. Hãy chọn mật khẩu dài hơn.";
  }
  if (
    normalized.includes("password should be different") ||
    normalized.includes("same password")
  ) {
    return "Mật khẩu mới phải khác mật khẩu hiện tại.";
  }
  return "Không thể xác thực hoặc cập nhật tài khoản lúc này. Hãy kiểm tra thông tin và thử lại.";
}
