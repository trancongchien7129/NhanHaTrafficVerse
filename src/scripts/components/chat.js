// Khởi tạo widget chat một lần, giữ lịch sử trình duyệt và tránh tạo trùng khi shell render lại.
export function initializeChatWidget() {
  if (document.querySelector("[data-chat-widget]")) return;

  const widget = document.createElement("aside");
  widget.className = "chat-widget";
  widget.dataset.chatWidget = "";
  widget.innerHTML = `
    <section class="chat-widget__panel" id="chat-widget-panel" role="dialog" aria-label="Chat với AI" aria-modal="false" hidden>
      <header class="chat-widget__header">
        <div>
          <p class="chat-widget__heading">Chat với AI</p>
          <p class="chat-widget__status">
            <span class="chat-widget__status-dot" aria-hidden="true"></span>
            Sẵn sàng hỗ trợ
          </p>
        </div>
        <div class="chat-widget__header-actions">
          <button class="chat-widget__clear" type="button" aria-label="Xóa cuộc trò chuyện" data-chat-clear>
            Xóa
          </button>
          <button class="chat-widget__close" type="button" aria-label="Đóng Chat với AI" data-chat-close>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18"></path>
            </svg>
          </button>
        </div>
      </header>
      <div class="chat-widget__messages" role="log" aria-live="polite" aria-relevant="additions text" data-chat-messages></div>
      <form class="chat-widget__form" data-chat-form>
        <textarea class="chat-widget__input" rows="1" maxlength="2000" aria-label="Nội dung tin nhắn" placeholder="Nhập tin nhắn..." required data-chat-input></textarea>
        <button class="chat-widget__send" type="submit" aria-label="Gửi tin nhắn" data-chat-send>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m22 2-7 20-4-9-9-4Z"></path>
            <path d="M22 2 11 13"></path>
          </svg>
        </button>
      </form>
    </section>
    <button class="chat-widget__toggle" type="button" aria-expanded="false" aria-controls="chat-widget-panel" data-chat-toggle>
      <span class="chat-widget__toggle-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"></path>
          <path d="M8 10h8M8 14h5"></path>
        </svg>
      </span>
      <span>Chat với AI</span>
    </button>`;
  document.body.append(widget);

  const panel = widget.querySelector(".chat-widget__panel");
  const toggle = widget.querySelector("[data-chat-toggle]");
  const closeButton = widget.querySelector("[data-chat-close]");
  const clearButton = widget.querySelector("[data-chat-clear]");
  const form = widget.querySelector("[data-chat-form]");
  const input = widget.querySelector("[data-chat-input]");
  const sendButton = widget.querySelector("[data-chat-send]");
  const messagesContainer = widget.querySelector("[data-chat-messages]");
  if (
    !(panel instanceof HTMLElement) ||
    !(toggle instanceof HTMLButtonElement) ||
    !(closeButton instanceof HTMLButtonElement) ||
    !(clearButton instanceof HTMLButtonElement) ||
    !(form instanceof HTMLFormElement) ||
    !(input instanceof HTMLTextAreaElement) ||
    !(sendButton instanceof HTMLButtonElement) ||
    !(messagesContainer instanceof HTMLElement)
  ) {
    throw new Error("Không thể khởi tạo giao diện Chat với AI.");
  }

  let closeTimer = null;
  let activeRequestId = 0;
  let activeController = null;
  const messages = [];
  const STORAGE_KEY = "nhanha-chat-history";
  const SUGGESTIONS = [
    "Biển báo nào có ý nghĩa cấm?",
    "Cách giữ khoảng cách an toàn?",
    "Làm gì khi xe mất lái?",
  ];

  // Mở khung bằng class chuyển tiếp để hoạt ảnh xuất hiện rõ ràng.
  function openChat() {
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(() => {
      panel.classList.add("is-open");
      input.focus();
    });
  }

  // Đóng khung sau animation để tránh mất mượt khi dùng chuột hoặc bàn phím.
  function closeChat() {
    panel.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    closeTimer = window.setTimeout(() => {
      panel.hidden = true;
      closeTimer = null;
    }, 160);
  }

  // Thêm tin nhắn vào vùng cuộn và luôn đưa tin mới nhất vào khung nhìn.
  function appendMessage(role, text) {
    const message = document.createElement("p");
    message.className = `chat-widget__message chat-widget__message--${role}`;
    message.textContent = text;
    messagesContainer.append(message);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Đọc lịch sử hợp lệ trong sessionStorage để khôi phục cuộc trò chuyện khi tải lại trang.
  function loadStoredMessages() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(stored)) return [];

      return stored
        .filter(
          (message) =>
            message &&
            (message.role === "user" || message.role === "assistant") &&
            typeof message.content === "string",
        )
        .slice(-20)
        .map((message) => ({
          role: message.role,
          content: message.content.trim().slice(0, 2000),
        }))
        .filter((message) => message.content.length > 0);
    } catch {
      return [];
    }
  }

  // Lưu lịch sử an toàn vào phiên trình duyệt để tải lại trang không làm mất hội thoại.
  function saveStoredMessages() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Trình duyệt có thể chặn bộ nhớ phiên; chat vẫn hoạt động trong bộ nhớ hiện tại.
    }
  }

  // Hiển thị lời chào đầu tiên và ba nút gợi ý câu hỏi cho người dùng.
  function renderWelcome() {
    const welcome = document.createElement("div");
    welcome.className = "chat-widget__welcome";

    const greeting = document.createElement("p");
    greeting.className = "chat-widget__message chat-widget__message--ai";
    greeting.textContent =
      "Xin chào! Bạn cần hỏi gì về an toàn giao thông hôm nay?";
    welcome.append(greeting);

    const suggestions = document.createElement("div");
    suggestions.className = "chat-widget__suggestions";
    suggestions.setAttribute("aria-label", "Câu hỏi gợi ý");

    for (const suggestion of SUGGESTIONS) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chat-widget__suggestion";
      button.textContent = suggestion;
      button.addEventListener("click", () => {
        void sendText(suggestion);
      });
      suggestions.append(button);
    }

    welcome.append(suggestions);
    messagesContainer.append(welcome);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Hiển thị câu trả lời AI với xuống dòng và danh sách đơn giản mà không dùng innerHTML.
  function appendAIMessage(text) {
    const bubble = document.createElement("div");
    bubble.className =
      "chat-widget__message chat-widget__message--ai chat-widget__ai-bubble";
    const lines = text.replace(/\r/g, "").split("\n");

    let index = 0;
    while (index < lines.length) {
      const line = lines[index].trim();
      if (!line) {
        index += 1;
        continue;
      }

      const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
      if (bulletMatch) {
        const list = document.createElement("ul");
        list.className = "chat-widget__ai-list";
        while (index < lines.length) {
          const itemMatch = lines[index].trim().match(/^[-*•]\s+(.+)$/);
          if (!itemMatch) break;
          const item = document.createElement("li");
          item.textContent = itemMatch[1];
          list.append(item);
          index += 1;
        }
        bubble.append(list);
        continue;
      }

      const numberMatch = line.match(/^(\d+[.)])\s+(.+)$/);
      if (numberMatch) {
        const list = document.createElement("ol");
        list.className = "chat-widget__ai-list";
        while (index < lines.length) {
          const itemMatch = lines[index].trim().match(/^\d+[.)]\s+(.+)$/);
          if (!itemMatch) break;
          const item = document.createElement("li");
          item.textContent = itemMatch[1];
          list.append(item);
          index += 1;
        }
        bubble.append(list);
        continue;
      }

      const paragraph = document.createElement("p");
      paragraph.className = "chat-widget__ai-line";
      paragraph.textContent = line;
      bubble.append(paragraph);
      index += 1;
    }

    messagesContainer.append(bubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Tạo hiệu ứng ba chấm nhấp nháy trong khi chờ phản hồi của AI.
  function appendTypingIndicator() {
    const indicator = document.createElement("p");
    indicator.className =
      "chat-widget__message chat-widget__message--ai chat-widget__typing";
    indicator.setAttribute("role", "status");
    indicator.setAttribute("aria-label", "AI đang trả lời");

    const label = document.createElement("span");
    label.textContent = "AI đang trả lời";
    indicator.append(label);

    const dots = document.createElement("span");
    dots.className = "chat-widget__typing-dots";
    dots.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 3; index += 1) {
      dots.append(document.createElement("span"));
    }
    indicator.append(dots);
    messagesContainer.append(indicator);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return indicator;
  }

  // Chuyển trạng thái HTTP hoặc lỗi mạng thành thông báo thân thiện bằng tiếng Việt.
  function getFriendlyErrorMessage(statusCode) {
    if (statusCode === 429) {
      return "AI đang quá tải hoặc hết lượt hôm nay. Bạn vui lòng thử lại sau ít phút nhé.";
    }
    return "Không thể kết nối với AI lúc này. Kiểm tra mạng hoặc thử lại sau nhé.";
  }

  // Gửi một câu nhắn và toàn bộ lịch sử tới API, đồng thời bảo vệ giao diện khi request kết thúc.
  async function sendText(text) {
    if (sendButton.disabled) return;
    if (!text) return;

    const welcome = messagesContainer.querySelector(".chat-widget__welcome");
    if (welcome) welcome.hidden = true;
    appendMessage("user", text);
    messages.push({ role: "user", content: text });
    saveStoredMessages();
    input.value = "";
    input.style.height = "44px";
    sendButton.disabled = true;

    const typingIndicator = appendTypingIndicator();
    const controller = new AbortController();
    activeController = controller;
    const requestId = ++activeRequestId;
    const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages }),
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (requestId !== activeRequestId) return;
      typingIndicator.remove();

      if (!response.ok) {
        appendAIMessage(getFriendlyErrorMessage(response.status));
        return;
      }

      if (typeof data?.reply !== "string" || !data.reply.trim()) {
        appendAIMessage(
          "AI vừa trả lời nhưng dữ liệu chưa sẵn sàng. Bạn vui lòng thử lại sau nhé.",
        );
        return;
      }

      const reply = data.reply.trim();
      appendAIMessage(reply);
      messages.push({ role: "assistant", content: reply });
      saveStoredMessages();
    } catch (error) {
      if (requestId !== activeRequestId) return;
      typingIndicator.remove();
      const statusCode = error?.name === "AbortError" ? 408 : null;
      appendAIMessage(getFriendlyErrorMessage(statusCode));
    } finally {
      window.clearTimeout(timeoutId);
      if (requestId === activeRequestId) {
        activeController = null;
        sendButton.disabled = false;
        input.focus();
      }
    }
  }

  // Chặn gửi trùng ở form và chuyển nội dung nhập sang hàm gửi chung.
  function handleFormSubmit(event) {
    event.preventDefault();
    void sendText(input.value.trim());
  }

  // Tự điều chỉnh chiều cao ô nhập trong giới hạn hợp lý trên điện thoại.
  function resizeInput() {
    input.style.height = "44px";
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
  }

  // Xóa hội thoại khỏi giao diện, request hiện tại và sessionStorage.
  function clearConversation() {
    activeRequestId += 1;
    if (activeController) activeController.abort();
    activeController = null;
    sendButton.disabled = false;
    messages.splice(0);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Khi bộ nhớ phiên bị chặn, xóa dữ liệu trong bộ nhớ vẫn đủ cho trang hiện tại.
    }
    input.value = "";
    input.style.height = "44px";
    messagesContainer.replaceChildren();
    renderWelcome();
  }

  // Khôi phục tin nhắn đã lưu và ẩn gợi ý sau khi cuộc trò chuyện đã bắt đầu.
  function restoreConversation() {
    renderWelcome();
    for (const message of loadStoredMessages()) {
      messages.push(message);
      if (message.role === "user") appendMessage("user", message.content);
      else appendAIMessage(message.content);
    }

    if (messages.length > 0) {
      const welcome = messagesContainer.querySelector(".chat-widget__welcome");
      if (welcome) welcome.hidden = true;
    }
  }

  // Gắn các sự kiện mở, đóng, gửi tin nhắn và hỗ trợ phím Escape.
  toggle.addEventListener("click", () => {
    if (toggle.getAttribute("aria-expanded") === "true") closeChat();
    else openChat();
  });
  closeButton.addEventListener("click", () => {
    closeChat();
    toggle.focus();
  });
  clearButton.addEventListener("click", clearConversation);
  form.addEventListener("submit", handleFormSubmit);
  input.addEventListener("input", resizeInput);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      closeChat();
      toggle.focus();
    }
  });

  // Nút trên trang hỏi đáp cũng có thể mở cùng cửa sổ chat.
  for (const button of document.querySelectorAll("[data-open-chat-widget], [data-open-ask-widget]")) {
    if (button instanceof HTMLButtonElement) {
      button.addEventListener("click", openChat);
    }
  }

  // Khôi phục lịch sử ngay khi widget được khởi tạo lần đầu.
  restoreConversation();

  // Tự mở khung trên trang hỏi đáp để người dùng xem chức năng ngay.
  if (document.body.dataset.page === "ask") openChat();
}
