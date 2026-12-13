const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_TOTAL_LENGTH = 24000;
const DEFAULT_MODEL = "deepseek/deepseek-v4.1-flash-free";
const REQUEST_TIMEOUT_MS = 8000;
const SYSTEM_INSTRUCTION = "Bạn là trợ lý học tập của Nhân Hà Trafficverse. Chỉ hỗ trợ kiến thức về giao thông, luật giao thông và an toàn đường bộ. Nếu câu hỏi ngoài phạm vi này, hãy lịch sự từ chối và hướng người dùng về chủ đề giao thông. Trả lời bằng tiếng Việt, rõ ràng và không thay thế tư vấn pháp lý chính thức.";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      code: "METHOD_NOT_ALLOWED",
      message: "Chỉ hỗ trợ gửi câu hỏi bằng POST.",
    });
  }

  const messages = req.body && req.body.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    return res.status(400).json({
      code: "INVALID_MESSAGES",
      message: "Cuộc trò chuyện không hợp lệ.",
    });
  }

  let totalLength = 0;
  for (const message of messages) {
    if (
      !message ||
      !["user", "assistant"].includes(message.role) ||
      typeof message.content !== "string" ||
      !message.content.trim() ||
      message.content.length > MAX_MESSAGE_LENGTH
    ) {
      return res.status(400).json({
        code: "INVALID_MESSAGE",
        message: "Tin nhắn không hợp lệ hoặc vượt quá giới hạn.",
      });
    }
    totalLength += message.content.length;
  }

  if (totalLength > MAX_TOTAL_LENGTH || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({
      code: "INVALID_CONVERSATION",
      message: "Cuộc trò chuyện vượt giới hạn hoặc thiếu câu hỏi mới.",
    });
  }

  const apiKey = (process.env.XKIRO_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(503).json({
      code: "AI_PROVIDER_NOT_CONFIGURED",
      message: "Chưa cấu hình xKiro API key trên máy chủ.",
    });
  }

  const model = process.env.XKIRO_MODEL || DEFAULT_MODEL;

  let response;
  try {
    response = await fetch(
      "https://api.xkiro.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_INSTRUCTION },
            ...messages.map(({ role, content }) => ({ role, content })),
          ],
          max_tokens: 800,
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );
  } catch (error) {
    if (error && error.name === "TimeoutError") {
      return res.status(504).json({
        code: "XKIRO_TIMEOUT",
        message: "xKiro phản hồi quá lâu. Hãy thử lại sau.",
      });
    }

    console.error("Không thể kết nối xKiro API.", error instanceof Error ? error.message : "Lỗi không xác định.");
    return res.status(502).json({
      code: "XKIRO_UNAVAILABLE",
      message: "Không thể kết nối xKiro lúc này. Hãy thử lại sau.",
    });
  }

  if (response.status === 401 || response.status === 403) {
    return res.status(503).json({
      code: "XKIRO_AUTH_FAILED",
      message: "xKiro từ chối API key. Hãy kiểm tra cấu hình XKIRO_API_KEY trên máy chủ.",
    });
  }

  if (response.status === 429) {
    return res.status(503).json({
      code: "XKIRO_RATE_LIMITED",
      message: "xKiro đang giới hạn yêu cầu. Hãy kiểm tra hạn mức API key/model hoặc thử lại sau.",
    });
  }

  if (!response.ok) {
    console.error("xKiro API trả về HTTP", response.status);
    return res.status(502).json({
      code: "XKIRO_REQUEST_FAILED",
      message: "xKiro chưa thể xử lý câu hỏi lúc này.",
    });
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    console.error("xKiro API trả về JSON không hợp lệ.", error instanceof Error ? error.message : "Lỗi không xác định.");
    return res.status(502).json({
      code: "XKIRO_INVALID_RESPONSE",
      message: "xKiro trả về phản hồi không hợp lệ. Hãy thử lại sau.",
    });
  }

  const choice = result && Array.isArray(result.choices) && result.choices[0];
  const answer = choice && choice.message && typeof choice.message.content === "string"
    ? choice.message.content.trim()
    : "";

  if (!answer) {
    return res.status(422).json({
      code: "XKIRO_EMPTY_RESPONSE",
      message: "xKiro chưa tạo được câu trả lời cho nội dung này. Hãy thử diễn đạt lại.",
    });
  }

  return res.status(200).json({ answer });
};
