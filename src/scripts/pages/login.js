import { getQueryParam, safeInternalRedirect } from "../services/url.js";

const form = document.querySelector("[data-auth-form]");

if (!(form instanceof HTMLFormElement)) {
  throw new Error("Không tìm thấy biểu mẫu đăng nhập.");
}

const title = document.querySelector("[data-login-title]");
const emailInput = form.querySelector("[data-auth-email]");
const passwordInput = form.querySelector("[data-auth-password]");
const submitButton = form.querySelector("[data-auth-submit]");
const modeButton = document.querySelector("[data-auth-mode-toggle]");
const googleButton = document.querySelector("[data-auth-google]");
const feedback = form.querySelector("[data-auth-feedback]");
const redirectPath = safeInternalRedirect(getQueryParam("redirect", window.location.search));
const redirectUrl = new URL(redirectPath, window.location.origin).href;
let mode = "sign-in";

{
  if (
    !(title instanceof HTMLElement) ||
    !(emailInput instanceof HTMLInputElement) ||
    !(passwordInput instanceof HTMLInputElement) ||
    !(submitButton instanceof HTMLButtonElement) ||
    !(modeButton instanceof HTMLButtonElement) ||
    !(googleButton instanceof HTMLButtonElement) ||
    !(feedback instanceof HTMLElement)
  ) {
    throw new Error("Không thể khởi tạo biểu mẫu đăng nhập.");
  }

  const emailError = form.querySelector('[data-field-error="email"]');
  const passwordError = form.querySelector('[data-field-error="password"]');
  if (!(emailError instanceof HTMLElement) || !(passwordError instanceof HTMLElement)) {
    throw new Error("Thiếu vùng thông báo lỗi của biểu mẫu đăng nhập.");
  }

  function showFeedback(message, isError = false) {
    feedback.textContent = message;
    feedback.hidden = !message;
    feedback.classList.toggle("auth-feedback--error", isError);
    feedback.classList.toggle("auth-feedback--success", !isError);
    feedback.setAttribute("role", isError ? "alert" : "status");
    feedback.setAttribute("aria-live", isError ? "assertive" : "polite");
  }

  function setFieldError(input, errorElement, message) {
    input.setAttribute("aria-invalid", String(Boolean(message)));
    errorElement.textContent = message;
    errorElement.hidden = !message;
  }

  function validateFields() {
    emailInput.value = emailInput.value.trim();
    const errors = [];
    const emailMessage = !emailInput.value
      ? "Vui lòng nhập email."
      : !emailInput.validity.valid
        ? "Vui lòng nhập địa chỉ email hợp lệ."
        : "";
    const passwordMessage = !passwordInput.value
      ? "Vui lòng nhập mật khẩu."
      : mode === "sign-up" && passwordInput.value.length < 6
        ? "Mật khẩu cần có ít nhất 6 ký tự."
        : "";

    setFieldError(emailInput, emailError, emailMessage);
    setFieldError(passwordInput, passwordError, passwordMessage);
    if (emailMessage) errors.push({ input: emailInput, message: emailMessage });
    if (passwordMessage) errors.push({ input: passwordInput, message: passwordMessage });

    if (errors.length) {
      showFeedback(errors.map(({ message }) => message).join(" "), true);
      errors[0].input.focus();
      return false;
    }

    showFeedback("");
    return true;
  }

  function updateMode() {
    const signingUp = mode === "sign-up";
    title.textContent = signingUp ? "Tạo tài khoản" : "Đăng nhập";
    submitButton.textContent = signingUp ? "Đăng ký" : "Đăng nhập";
    modeButton.textContent = signingUp
      ? "Đã có tài khoản? Đăng nhập"
      : "Chưa có tài khoản? Đăng ký";
    passwordInput.autocomplete = signingUp ? "new-password" : "current-password";
    passwordInput.minLength = signingUp ? 6 : 1;
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    showFeedback("");
  }

  function setBusy(isBusy, message = "") {
    form.setAttribute("aria-busy", String(isBusy));
    submitButton.disabled = isBusy;
    modeButton.disabled = isBusy;
    googleButton.disabled = isBusy;
    submitButton.textContent = isBusy
      ? message
      : mode === "sign-up"
        ? "Đăng ký"
        : "Đăng nhập";
  }

  function getAuthErrorMessage(error) {
    const message = error instanceof Error ? error.message : String(error);
    const normalized = message.toLowerCase();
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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateFields()) return;

    setBusy(true, mode === "sign-up" ? "Đang đăng ký..." : "Đang đăng nhập...");
    try {
      const { supabase } = await import("../services/supabase.js");
      if (mode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({
          email: emailInput.value,
          password: passwordInput.value,
          options: { emailRedirectTo: redirectUrl },
        });
        if (error) throw error;

        if (data.session) {
          window.location.assign(redirectUrl);
          return;
        }

        showFeedback("Đăng ký thành công. Hãy kiểm tra email để xác nhận tài khoản.");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: emailInput.value,
        password: passwordInput.value,
      });
      if (error) throw error;
      window.location.assign(redirectUrl);
    } catch (error) {
      console.error("Xác thực email thất bại.", error);
      showFeedback(getAuthErrorMessage(error), true);
    } finally {
      setBusy(false);
    }
  });

  modeButton.addEventListener("click", () => {
    mode = mode === "sign-in" ? "sign-up" : "sign-in";
    updateMode();
  });

  for (const [input, errorElement] of [
    [emailInput, emailError],
    [passwordInput, passwordError],
  ]) {
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") !== "true") return;
      const previousMode = mode;
      const message =
        input === emailInput
          ? !input.value.trim()
            ? "Vui lòng nhập email."
            : !input.validity.valid
              ? "Vui lòng nhập địa chỉ email hợp lệ."
              : ""
          : !input.value
            ? "Vui lòng nhập mật khẩu."
            : previousMode === "sign-up" && input.value.length < 6
              ? "Mật khẩu cần có ít nhất 6 ký tự."
              : "";
      setFieldError(input, errorElement, message);
      if (!message) showFeedback("");
    });
  }

  googleButton.addEventListener("click", async () => {
    showFeedback("Đang chuyển đến Google...");
    setBusy(true, "Đang chuyển đến Google...");
    try {
      const { supabase } = await import("../services/supabase.js");
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: redirectUrl },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Đăng nhập Google thất bại.", error);
      showFeedback(getAuthErrorMessage(error), true);
      setBusy(false);
    }
  });

  void import("../services/supabase.js")
    .then(({ supabase }) => supabase.auth.getSession())
    .then(({ data, error }) => {
      if (error) throw error;
      if (data.session) window.location.replace(redirectUrl);
    })
    .catch((error) => {
      console.error("Không thể khôi phục phiên Supabase.", error);
      showFeedback("Không thể kiểm tra phiên đăng nhập. Hãy tải lại trang để thử lại.", true);
    });
}
