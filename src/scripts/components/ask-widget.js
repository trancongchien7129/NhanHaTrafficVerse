export function initializeAskWidget(siteRoot) {
  if (document.querySelector("[data-ask-widget]")) return;

  const widget = document.createElement("section");
  widget.className = "ask-widget";
  widget.dataset.askWidget = "";
  widget.innerHTML = `
    <section class="ask-widget__panel" id="ask-widget-panel" aria-label="Trợ lý hỏi đáp giao thông" hidden>
      <header class="ask-widget__header">
        <div>
          <p class="ask-widget__title">Hỏi đáp giao thông</p>
          <p class="ask-widget__subtitle">Trợ lý học tập Nhân Hà</p>
        </div>
        <div class="ask-widget__header-actions">
          <a class="ask-widget__page-link" href="${siteRoot}pages/ask.html">Trang hỏi đáp</a>
          <button class="ask-widget__close" type="button" aria-label="Đóng cửa sổ hỏi đáp" data-ask-close>×</button>
        </div>
      </header>
      <div class="ask-widget__conversation" role="log" aria-live="polite" aria-relevant="additions text">
        <p class="ask-widget__message">Xin chào! Trợ lý này sẽ hỗ trợ các câu hỏi về giao thông và an toàn đường bộ.</p>
        <p class="ask-widget__notice" role="status" data-ask-status>
          Backend chưa có nhà cung cấp AI. Tin nhắn gửi tới endpoint của website sẽ không được chuyển tiếp hoặc lưu.
        </p>
      </div>
      <form class="ask-widget__form" data-ask-form>
        <label class="ask-widget__label" for="ask-widget-input">Câu hỏi của bạn</label>
        <textarea id="ask-widget-input" rows="2" maxlength="2000" placeholder="Nhập câu hỏi về giao thông..." required></textarea>
        <div class="ask-widget__form-footer">
          <span>Chỉ hỏi về giao thông và an toàn đường bộ.</span>
          <button class="ask-widget__send" type="submit" data-ask-send>Gửi</button>
        </div>
      </form>
    </section>
    <button class="ask-widget__toggle" type="button" aria-expanded="false" aria-controls="ask-widget-panel" data-ask-toggle>
      <span class="ask-widget__toggle-icon" aria-hidden="true">?</span>
      <span>Hỏi AI</span>
    </button>`;
  document.body.append(widget);

  const panel = widget.querySelector("[id='ask-widget-panel']");
  const toggle = widget.querySelector("[data-ask-toggle]");
  const close = widget.querySelector("[data-ask-close]");
  const form = widget.querySelector("[data-ask-form]");
  const textarea = widget.querySelector("#ask-widget-input");
  const sendButton = widget.querySelector("[data-ask-send]");
  const status = widget.querySelector("[data-ask-status]");
  const conversation = widget.querySelector(".ask-widget__conversation");
  if (
    !(panel instanceof HTMLElement) ||
    !(toggle instanceof HTMLButtonElement) ||
    !(close instanceof HTMLButtonElement) ||
    !(form instanceof HTMLFormElement) ||
    !(textarea instanceof HTMLTextAreaElement) ||
    !(sendButton instanceof HTMLButtonElement) ||
    !(status instanceof HTMLElement) ||
    !(conversation instanceof HTMLElement)
  ) {
    throw new Error("Không thể khởi tạo cửa sổ hỏi đáp.");
  }
  const pageOpenButton = document.querySelector("[data-open-ask-widget]");
  const history = [];

  function appendMessage(role, text) {
    const message = document.createElement("p");
    message.className = `ask-widget__message ask-widget__message--${role}`;
    message.textContent = text;
    conversation.insertBefore(message, status);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = textarea.value.trim();
    if (!text || sendButton.disabled) return;

    sendButton.disabled = true;
    textarea.disabled = true;
    status.textContent = "Đang gửi câu hỏi tới endpoint của website...";
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...history, { role: "user", content: text }].slice(-12),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.message || "Chưa thể xử lý câu hỏi. Hãy thử lại sau.";
        return;
      }
      if (typeof result.answer !== "string" || !result.answer.trim()) {
        throw new Error("Phản hồi từ endpoint không có nội dung trả lời.");
      }

      history.push({ role: "user", content: text }, { role: "assistant", content: result.answer });
      if (history.length > 12) history.splice(0, history.length - 12);
      appendMessage("user", text);
      appendMessage("assistant", result.answer);
      textarea.value = "";
      status.textContent = "Câu trả lời chỉ nhằm mục đích học tập.";
    } catch (error) {
      console.error("Không thể gửi câu hỏi tới endpoint hỏi đáp.", error);
      status.textContent = "Không kết nối được endpoint hỏi đáp. Hãy thử lại sau.";
    } finally {
      sendButton.disabled = false;
      textarea.disabled = false;
      textarea.focus();
    }
  });

  function setOpen(isOpen) {
    panel.hidden = !isOpen;
    toggle.setAttribute("aria-expanded", String(isOpen));
  }

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  close.addEventListener("click", () => {
    setOpen(false);
    toggle.focus();
  });
  if (pageOpenButton instanceof HTMLButtonElement) {
    pageOpenButton.addEventListener("click", () => {
      setOpen(true);
      close.focus();
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });

  if (document.body.dataset.page === "ask") setOpen(true);
}
