import { getQueryParam, safeInternalRedirect } from "../services/url.js";
import { getAuthErrorMessage } from "../services/auth-error.js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "../config.js";

const form = document.querySelector("[data-auth-form]");

if (!(form instanceof HTMLFormElement)) {
  throw new Error("Không tìm thấy biểu mẫu đăng nhập.");
}

const title = document.querySelector("[data-login-title]");
const description = document.querySelector("[data-auth-description]");
const emailField = form.querySelector("[data-auth-email-field]");
const passwordField = form.querySelector("[data-auth-password-field]");
const confirmationField = form.querySelector("[data-auth-confirmation-field]");
const emailInput = form.querySelector("[data-auth-email]");
const passwordInput = form.querySelector("[data-auth-password]");
const confirmationInput = form.querySelector("[data-auth-confirmation]");
const submitButton = form.querySelector("[data-auth-submit]");
const modeButton = document.querySelector("[data-auth-mode-toggle]");
const forgotButton = document.querySelector("[data-auth-forgot]");
const backButton = document.querySelector("[data-auth-back]");
const googleButton = document.querySelector("[data-auth-google]");
const social = document.querySelector("[data-auth-social]");
const feedback = form.querySelector("[data-auth-feedback]");
const redirectPath = safeInternalRedirect(getQueryParam("redirect", window.location.search));
const redirectUrl = new URL(redirectPath, window.location.origin).href;
const requestedChangePassword = getQueryParam("mode", window.location.search) === "change-password";
let mode = requestedChangePassword ? "change-password" : "sign-in";

{
  if (
    !(title instanceof HTMLElement) ||
    !(description instanceof HTMLElement) ||
    !(emailField instanceof HTMLElement) ||
    !(passwordField instanceof HTMLElement) ||
    !(confirmationField instanceof HTMLElement) ||
    !(emailInput instanceof HTMLInputElement) ||
    !(passwordInput instanceof HTMLInputElement) ||
    !(confirmationInput instanceof HTMLInputElement) ||
    !(submitButton instanceof HTMLButtonElement) ||
    !(modeButton instanceof HTMLButtonElement) ||
    !(forgotButton instanceof HTMLButtonElement) ||
    !(backButton instanceof HTMLButtonElement) ||
    !(googleButton instanceof HTMLButtonElement) ||
    !(social instanceof HTMLElement) ||
    !(feedback instanceof HTMLElement)
  ) {
    throw new Error("Không thể khởi tạo biểu mẫu đăng nhập.");
  }

  const emailError = form.querySelector('[data-field-error="email"]');
  const passwordError = form.querySelector('[data-field-error="password"]');
  const confirmationError = form.querySelector('[data-field-error="password-confirmation"]');
  if (
    !(emailError instanceof HTMLElement) ||
    !(passwordError instanceof HTMLElement) ||
    !(confirmationError instanceof HTMLElement)
  ) {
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
    const validatesEmail = mode === "sign-in" || mode === "sign-up" || mode === "forgot-password";
    const validatesPassword = mode === "sign-in" || mode === "sign-up" || mode === "change-password";
    const needsConfirmation = mode === "change-password";
    const emailMessage = !validatesEmail
      ? ""
      : !emailInput.value
        ? "Vui lòng nhập email."
        : !emailInput.validity.valid
          ? "Vui lòng nhập địa chỉ email hợp lệ."
          : "";
    const passwordMessage = !validatesPassword
      ? ""
      : !passwordInput.value
        ? "Vui lòng nhập mật khẩu."
        : (mode === "sign-up" || needsConfirmation) && passwordInput.value.length < 6
          ? "Mật khẩu cần có ít nhất 6 ký tự."
          : "";
    const confirmationMessage = !needsConfirmation
      ? ""
      : !confirmationInput.value
        ? "Vui lòng xác nhận mật khẩu mới."
        : confirmationInput.value !== passwordInput.value
          ? "Mật khẩu xác nhận không khớp."
          : "";

    setFieldError(emailInput, emailError, emailMessage);
    setFieldError(passwordInput, passwordError, passwordMessage);
    setFieldError(confirmationInput, confirmationError, confirmationMessage);
    const errors = [
      [emailInput, emailMessage],
      [passwordInput, passwordMessage],
      [confirmationInput, confirmationMessage],
    ].filter(([, message]) => message);

    if (errors.length) {
      showFeedback(errors.map(([, message]) => message).join(" "), true);
      errors[0][0].focus();
      return false;
    }

    showFeedback("");
    return true;
  }

  function updateMode() {
    const signingUp = mode === "sign-up";
    const forgotPassword = mode === "forgot-password";
    const changingPassword = mode === "change-password";
    title.textContent = signingUp
      ? "Tạo tài khoản"
      : forgotPassword
        ? "Quên mật khẩu?"
        : changingPassword
          ? "Đổi mật khẩu"
          : "Đăng nhập";
    description.textContent = forgotPassword
      ? "Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu."
      : changingPassword
        ? "Chọn mật khẩu mới cho tài khoản của bạn."
        : "Lưu tiến độ học tập và kết quả kiểm tra của bạn.";
    emailField.hidden = changingPassword;
    passwordField.hidden = forgotPassword;
    confirmationField.hidden = !changingPassword;
    emailInput.required = !changingPassword;
    passwordInput.required = !forgotPassword;
    passwordInput.autocomplete = signingUp || changingPassword ? "new-password" : "current-password";
    passwordInput.minLength = signingUp || changingPassword ? 6 : 1;
    confirmationInput.required = changingPassword;
    forgotButton.hidden = mode !== "sign-in";
    backButton.hidden = !forgotPassword && !changingPassword;
    modeButton.hidden = !signingUp && mode !== "sign-in";
    social.hidden = forgotPassword || changingPassword;
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    setFieldError(confirmationInput, confirmationError, "");
    showFeedback("");

    submitButton.textContent = signingUp
      ? "Đăng ký"
      : forgotPassword
        ? "Gửi liên kết đặt lại mật khẩu"
        : changingPassword
          ? "Lưu mật khẩu mới"
          : "Đăng nhập";
    modeButton.textContent = signingUp
      ? "Đã có tài khoản? Đăng nhập"
      : "Chưa có tài khoản? Đăng ký";
    backButton.textContent = forgotPassword ? "Quay lại đăng nhập" : "Quay lại trang trước";
  }

  function setBusy(isBusy, message = "") {
    form.setAttribute("aria-busy", String(isBusy));
    for (const button of [submitButton, modeButton, forgotButton, backButton, googleButton]) {
      button.disabled = isBusy;
    }
    submitButton.textContent = isBusy
      ? message
      : mode === "sign-up"
        ? "Đăng ký"
        : mode === "forgot-password"
          ? "Gửi liên kết đặt lại mật khẩu"
          : mode === "change-password"
            ? "Lưu mật khẩu mới"
            : "Đăng nhập";
  }

  if (requestedChangePassword) form.hidden = true;
  updateMode();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateFields()) return;

    const busyMessage = mode === "sign-up"
      ? "Đang đăng ký..."
      : mode === "forgot-password"
        ? "Đang gửi liên kết..."
        : mode === "change-password"
          ? "Đang đổi mật khẩu..."
          : "Đang đăng nhập...";
    setBusy(true, busyMessage);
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

      if (mode === "forgot-password") {
        const localServer = ["localhost", "127.0.0.1"].includes(window.location.hostname);
        const resetPath = localServer ? "pages/reset-password.html" : "reset-password";
        const resetUrl = new URL(`${document.body.dataset.siteRoot}${resetPath}`, window.location.origin);
        const { error } = await supabase.auth.resetPasswordForEmail(emailInput.value, {
          redirectTo: resetUrl.href,
        });
        if (error) throw error;
        showFeedback("Nếu địa chỉ email này có tài khoản, liên kết đặt lại mật khẩu sẽ được gửi. Hãy kiểm tra hộp thư đến và thư rác.");
        return;
      }

      if (mode === "change-password") {
        const { error } = await supabase.auth.updateUser({ password: passwordInput.value });
        if (error) throw error;
        showFeedback("Đổi mật khẩu thành công. Đang quay lại trang trước...");
        window.setTimeout(() => window.location.assign(redirectUrl), 1200);
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: emailInput.value,
        password: passwordInput.value,
      });
      if (error) throw error;
      window.location.assign(redirectUrl);
    } catch (error) {
      console.error("Xác thực tài khoản thất bại.", error);
      showFeedback(getAuthErrorMessage(error), true);
    } finally {
      setBusy(false);
    }
  });

  modeButton.addEventListener("click", () => {
    mode = mode === "sign-in" ? "sign-up" : "sign-in";
    updateMode();
  });

  forgotButton.addEventListener("click", () => {
    mode = "forgot-password";
    passwordInput.value = "";
    updateMode();
    emailInput.focus();
  });

  backButton.addEventListener("click", () => {
    if (mode === "change-password") {
      window.location.assign(redirectUrl);
      return;
    }
    mode = "sign-in";
    updateMode();
    emailInput.focus();
  });

  emailInput.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") !== "true") return;
    const message = !emailInput.value.trim()
      ? "Vui lòng nhập email."
      : !emailInput.validity.valid
        ? "Vui lòng nhập địa chỉ email hợp lệ."
        : "";
    setFieldError(emailInput, emailError, message);
    if (!message) showFeedback("");
  });

  passwordInput.addEventListener("input", () => {
    if (passwordInput.getAttribute("aria-invalid") === "true") {
      const message = !passwordInput.value
        ? "Vui lòng nhập mật khẩu."
        : (mode === "sign-up" || mode === "change-password") && passwordInput.value.length < 6
          ? "Mật khẩu cần có ít nhất 6 ký tự."
          : "";
      setFieldError(passwordInput, passwordError, message);
      if (!message) showFeedback("");
    }
    if (confirmationInput.getAttribute("aria-invalid") === "true") {
      const message = !confirmationInput.value
        ? "Vui lòng xác nhận mật khẩu mới."
        : confirmationInput.value !== passwordInput.value
          ? "Mật khẩu xác nhận không khớp."
          : "";
      setFieldError(confirmationInput, confirmationError, message);
      if (!message) showFeedback("");
    }
  });

  confirmationInput.addEventListener("input", () => {
    if (confirmationInput.getAttribute("aria-invalid") !== "true") return;
    const message = !confirmationInput.value
      ? "Vui lòng xác nhận mật khẩu mới."
      : confirmationInput.value !== passwordInput.value
        ? "Mật khẩu xác nhận không khớp."
        : "";
    setFieldError(confirmationInput, confirmationError, message);
    if (!message) showFeedback("");
  });

  googleButton.addEventListener("click", async () => {
    showFeedback("Đang chuyển đến Google...");
    setBusy(true, "Đang chuyển đến Google...");
    try {
      const { supabase } = await import("../services/supabase.js");
      const settingsResponse = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
        headers: { apikey: SUPABASE_ANON_KEY },
        cache: "no-store",
      });
      if (!settingsResponse.ok) throw new Error("Không thể kiểm tra cấu hình đăng nhập Google.");
      const settings = await settingsResponse.json();
      if (settings?.external?.google !== true) {
        throw new Error("Unsupported provider: provider is not enabled");
      }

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
      if (requestedChangePassword) {
        if (data.session) {
          form.hidden = false;
        } else {
          mode = "sign-in";
          updateMode();
          form.hidden = false;
          const url = new URL(window.location.href);
          url.searchParams.delete("mode");
          window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
          showFeedback("Vui lòng đăng nhập để đổi mật khẩu.", true);
        }
        return;
      }
      if (data.session) {
        window.location.replace(redirectUrl);
        return;
      }
      if (getQueryParam("password-reset", window.location.search) === "success") {
        showFeedback("Mật khẩu đã được đặt lại thành công. Bạn có thể đăng nhập bằng mật khẩu mới.");
      }
    })
    .catch((error) => {
      console.error("Không thể khôi phục phiên Supabase.", error);
      if (requestedChangePassword) {
        mode = "sign-in";
        updateMode();
        form.hidden = false;
      }
      showFeedback("Không thể kiểm tra phiên đăng nhập. Hãy tải lại trang để thử lại.", true);
    });
}
