const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_TOTAL_LENGTH = 24000;
const DEFAULT_MODEL = "gemini-4-neon";
const REQUEST_TIMEOUT_MS = 8000;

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

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(503).json({
      code: "AI_PROVIDER_NOT_CONFIGURED",
      message: "Chưa cấu hình Gemini API key trên máy chủ.",
    });
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));

  let response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "Bạn là trợ lý học tập của Nhân Hà Trafficverse. Chỉ hỗ trợ kiến thức về giao thông, luật giao thông và an toàn đường bộ. Nếu câu hỏi ngoài phạm vi này, hãy lịch sự từ chối và hướng người dùng về chủ đề giao thông. Trả lời bằng tiếng Việt, rõ ràng và không thay thế tư vấn pháp lý chính thức.",
            }],
          },
          contents,
          generationConfig: {
            maxOutputTokens: 800,
          },
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );
  } catch (error) {
    if (error && error.name === "TimeoutError") {
      return res.status(504).json({
        code: "GEMINI_TIMEOUT",
        message: "Gemini phản hồi quá lâu. Hãy thử lại sau.",
      });
    }

    console.error("Không thể kết nối Gemini API.", error instanceof Error ? error.message : "Lỗi không xác định.");
    return res.status(502).json({
      code: "GEMINI_UNAVAILABLE",
      message: "Không thể kết nối Gemini lúc này. Hãy thử lại sau.",
    });
  }

  if (response.status === 401 || response.status === 403) {
    return res.status(503).json({
      code: "GEMINI_AUTH_FAILED",
      message: "Gemini từ chối API key. Hãy kiểm tra cấu hình GEMINI_API_KEY trên máy chủ.",
    });
  }

  if (response.status === 429) {
    return res.status(503).json({
      code: "GEMINI_RATE_LIMITED",
      message: "Gemini đang giới hạn yêu cầu. Hãy thử lại sau.",
    });
  }

  if (!response.ok) {
    console.error("Gemini API trả về HTTP", response.status);
    return res.status(502).json({
      code: "GEMINI_REQUEST_FAILED",
      message: "Gemini chưa thể xử lý câu hỏi lúc này.",
    });
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    console.error("Gemini API trả về JSON không hợp lệ.", error instanceof Error ? error.message : "Lỗi không xác định.");
    return res.status(502).json({
      code: "GEMINI_INVALID_RESPONSE",
      message: "Gemini trả về phản hồi không hợp lệ. Hãy thử lại sau.",
    });
  }

  const candidate = result && Array.isArray(result.candidates) && result.candidates[0];
  const parts = candidate && candidate.content && candidate.content.parts;
  const answer = Array.isArray(parts)
    ? parts.map((part) => part && typeof part.text === "string" ? part.text : "").join("").trim()
    : "";

  if (!answer) {
    return res.status(422).json({
      code: "GEMINI_EMPTY_RESPONSE",
      message: "Gemini chưa tạo được câu trả lời cho nội dung này. Hãy thử diễn đạt lại.",
    });
  }

  return res.status(200).json({ answer });
};
