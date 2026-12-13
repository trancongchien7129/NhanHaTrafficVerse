const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_TOTAL_LENGTH = 24000;

module.exports = function handler(req, res) {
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

  // Replace this response with a provider adapter that reads secrets only from server environment variables.
  return res.status(503).json({
    code: "AI_PROVIDER_NOT_CONFIGURED",
    message: "Chưa cấu hình nhà cung cấp AI. Câu hỏi chưa được chuyển tiếp hoặc lưu.",
  });
};
