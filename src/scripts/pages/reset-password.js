import { getAuthErrorMessage } from "../services/auth-error.js";

const form = document.querySelector("[data-reset-form]");
const feedback = document.querySelector("[data-reset-feedback]");
const passwordInput = form?.querySelector("[data-reset-password]");
const confirmationInput = form?.querySelector("[data-reset-confirmation]");
const submitButton = form?.querySelector("[data-reset-submit]");
const passwordError = form?.querySelector('[data-field-error="password"]');
const confirmationError = form?.querySelector('[data-field-error="password-confirmation"]');

if (
  !(form instanceof HTMLFormElement) ||
  !(feedback instanceof HTMLElement) ||
  !(passwordInput instanceof HTMLInputElement) ||
  !(confirmationInput instanceof HTMLInputElement) ||
  !(submitButton instanceof HTMLButtonElement) ||
  !(passwordError instanceof HTMLElement) ||
  !(confirmationError instanceof HTMLElement)
) {
  throw new Error("Không thể khởi tạo biểu mẫu đặt lại mật khẩu.");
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
  const passwordMessage = !passwordInput.value
    ? "Vui lòng nhập mật khẩu mới."
    : passwordInput.value.length < 6
      ? "Mật khẩu cần có ít nhất 6 ký tự."
      : "";
  const confirmationMessage = !confirmationInput.value
    ? "Vui lòng xác nhận mật khẩu mới."
    : confirmationInput.value !== passwordInput.value
      ? "Mật khẩu xác nhận không khớp."
      : "";
  setFieldError(passwordInput, passwordError, passwordMessage);
  setFieldError(confirmationInput, confirmationError, confirmationMessage);
  if (passwordMessage || confirmationMessage) {
    showFeedback("Hãy kiểm tra lại mật khẩu mới.", true);
    (passwordMessage ? passwordInput : confirmationInput).focus();
    return false;
  }
  showFeedback("");
  return true;
}

async function initializeRecovery() {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const recoveryType = query.get("type") || hash.get("type");
  const token = query.get("oob_code") || query.get("token_hash") ||
    (recoveryType === "recovery" ? query.get("token") : null);
  let subscription;
  try {
    const { supabase } = await import("../services/supabase.js");
    let receivedRecoveryEvent = false;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") receivedRecoveryEvent = true;
    });
    subscription = data.subscription;

    if (token) {
      const { error } = await supabase.auth.verifyOtp({ token, type: "recovery" });
      if (error) throw error;
    }

    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    const recoveryInUrl = recoveryType === "recovery" && (
      query.has("code") ||
      hash.has("access_token") ||
      hash.has("refresh_token") ||
      query.has("access_token")
    );
    if (!data.session || !(token || receivedRecoveryEvent || recoveryInUrl)) {
      throw new Error("invalid recovery link");
    }

    form.hidden = false;
    feedback.hidden = true;
    passwordInput.focus();
  } catch (error) {
    console.error("Không thể xác minh liên kết đặt lại mật khẩu.", error);
    showFeedback(getAuthErrorMessage(error), true);
  } finally {
    subscription?.unsubscribe();
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateFields()) return;

  form.setAttribute("aria-busy", "true");
  submitButton.disabled = true;
  submitButton.textContent = "Đang cập nhật mật khẩu...";
  try {
    const { supabase } = await import("../services/supabase.js");
    const { error } = await supabase.auth.updateUser({ password: passwordInput.value });
    if (error) throw error;

    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      console.error("Không thể đăng xuất sau khi đặt lại mật khẩu.", signOutError);
      showFeedback("Mật khẩu đã được cập nhật nhưng không thể đăng xuất. Hãy đăng xuất thủ công trước khi tiếp tục.", true);
      return;
    }

    showFeedback("Đặt lại mật khẩu thành công. Đang chuyển về trang đăng nhập...");
    const siteRoot = document.body.dataset.siteRoot;
    const loginUrl = new URL(`${siteRoot}pages/login.html`, window.location.origin);
    loginUrl.searchParams.set("password-reset", "success");
    window.setTimeout(() => window.location.assign(loginUrl.href), 1200);
  } catch (error) {
    console.error("Không thể cập nhật mật khẩu.", error);
    showFeedback(getAuthErrorMessage(error), true);
  } finally {
    form.setAttribute("aria-busy", "false");
    submitButton.disabled = false;
    submitButton.textContent = "Đặt lại mật khẩu";
  }
});

for (const input of [passwordInput, confirmationInput]) {
  input.addEventListener("input", () => {
    if (
      passwordInput.getAttribute("aria-invalid") === "true" ||
      confirmationInput.getAttribute("aria-invalid") === "true"
    ) {
      validateFields();
    }
  });
}

void initializeRecovery();
