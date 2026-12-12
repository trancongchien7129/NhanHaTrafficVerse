const DEFAULT_MESSAGES = {
  loading: "Đang tải dữ liệu…",
  error: "Không thể tải dữ liệu. Vui lòng thử lại.",
  empty: "Chưa có dữ liệu để hiển thị.",
};

function assertElement(element) {
  if (!(element instanceof Element)) {
    throw new TypeError("Cần truyền vào một phần tử HTML.");
  }
}

function assertMessage(message) {
  if (typeof message !== "string" || message.trim() === "") {
    throw new TypeError("Nội dung thông báo không được để trống.");
  }
}

export function renderFeedback(target, state, message = DEFAULT_MESSAGES[state], options = {}) {
  assertElement(target);
  if (!Object.hasOwn(DEFAULT_MESSAGES, state)) {
    throw new TypeError(`Trạng thái không hợp lệ: ${state}`);
  }
  assertMessage(message);

  const { retryLabel, onRetry } = options;
  if (retryLabel !== undefined || onRetry !== undefined) {
    if (state !== "error" || typeof retryLabel !== "string" || retryLabel.trim() === "" || typeof onRetry !== "function") {
      throw new TypeError("Nút thử lại chỉ dùng cho trạng thái lỗi và cần nhãn cùng hàm xử lý.");
    }
  }

  const panel = document.createElement("div");
  panel.className = `feedback feedback--${state}`;
  panel.dataset.feedback = state;
  panel.setAttribute("role", state === "error" ? "alert" : "status");
  panel.setAttribute("aria-live", state === "error" ? "assertive" : "polite");

  if (state === "loading") {
    const spinner = document.createElement("span");
    spinner.className = "feedback__spinner";
    spinner.setAttribute("aria-hidden", "true");
    panel.append(spinner);
  }

  const text = document.createElement("span");
  text.className = "feedback__message";
  text.textContent = message;
  panel.append(text);

  if (onRetry) {
    const button = document.createElement("button");
    button.className = "feedback__retry";
    button.type = "button";
    button.textContent = retryLabel;
    button.addEventListener("click", onRetry);
    panel.append(button);
  }

  target.replaceChildren(panel);
  return panel;
}

export function renderLoading(target, message = DEFAULT_MESSAGES.loading) {
  return renderFeedback(target, "loading", message);
}

export function renderError(target, message = DEFAULT_MESSAGES.error, options = {}) {
  return renderFeedback(target, "error", message, options);
}

export function renderEmpty(target, message = DEFAULT_MESSAGES.empty) {
  return renderFeedback(target, "empty", message);
}

export function showNotification(message, { type = "info", duration = 5000 } = {}) {
  assertMessage(message);
  if (!["info", "success", "error"].includes(type)) {
    throw new TypeError(`Loại thông báo không hợp lệ: ${type}`);
  }
  if (!Number.isFinite(duration) || duration < 0) {
    throw new TypeError("Thời gian hiển thị phải là số không âm.");
  }
  if (!document.body) {
    throw new Error("Không thể hiển thị thông báo khi trang chưa có body.");
  }

  let stack = document.querySelector("[data-notification-stack]");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "notification-stack";
    stack.dataset.notificationStack = "";
    stack.setAttribute("aria-live", "polite");
    stack.setAttribute("aria-relevant", "additions");
    document.body.append(stack);
  }

  const notification = document.createElement("div");
  notification.className = `notification notification--${type}`;
  notification.setAttribute("role", type === "error" ? "alert" : "status");

  const text = document.createElement("span");
  text.className = "notification__message";
  text.textContent = message;

  const close = document.createElement("button");
  close.className = "notification__close";
  close.type = "button";
  close.setAttribute("aria-label", "Đóng thông báo");
  close.textContent = "×";
  notification.append(text, close);
  stack.append(notification);

  let timer;
  const dismiss = () => {
    if (timer !== undefined) window.clearTimeout(timer);
    notification.remove();
    if (stack.childElementCount === 0) stack.remove();
  };
  close.addEventListener("click", dismiss);
  if (duration > 0) timer = window.setTimeout(dismiss, duration);

  return dismiss;
}
