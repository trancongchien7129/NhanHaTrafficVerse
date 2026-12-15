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
  if (normalized.includes("already registered") || normalized.includes("already been registered")) {
    return "Email này đã có tài khoản. Hãy đăng nhập thay vì đăng ký.";
  }
  if (normalized.includes("password should be at least") || normalized.includes("weak_password")) {
    return "Mật khẩu chưa đáp ứng yêu cầu. Hãy chọn mật khẩu dài hơn.";
  }
  return "Không thể xác thực tài khoản lúc này. Hãy kiểm tra thông tin và thử lại.";
}
