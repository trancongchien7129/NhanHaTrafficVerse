const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");
const chatHandler = require("../api/chat");

const originalFetch = global.fetch;
const originalEnvironment = {
  XKIRO_API_KEY: process.env.XKIRO_API_KEY,
  XKIRO_BASE_URL: process.env.XKIRO_BASE_URL,
  XKIRO_MODEL: process.env.XKIRO_MODEL,
};

afterEach(() => {
  global.fetch = originalFetch;
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

async function getSystemPrompt(question) {
  process.env.XKIRO_API_KEY = "test-key";
  process.env.XKIRO_BASE_URL = "https://example.test";
  process.env.XKIRO_MODEL = "test-model";

  let payload;
  global.fetch = async (_url, options) => {
    payload = JSON.parse(options.body);
    return {
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({ choices: [{ message: { content: "Trả lời mẫu" } }] }),
    };
  };

  const result = await new Promise((resolve) => {
    const response = {
      setHeader() {},
      status(statusCode) {
        this.statusCode = statusCode;
        return this;
      },
      json(body) {
        resolve({ statusCode: this.statusCode, body });
      },
    };

    chatHandler(
      {
        method: "POST",
        headers: {},
        socket: { remoteAddress: `test-${Math.random()}` },
        body: { messages: [{ role: "user", content: question }] },
      },
      response,
    );
  });

  assert.equal(result.statusCode, 200);
  return payload.messages[0].content;
}

test("adds the matching traffic law and source to the system prompt", async () => {
  const prompt = await getSystemPrompt("Đỗ xe cách ngã tư bao nhiêu mét?");

  assert.match(prompt, /Điều 18: Dừng xe, đỗ xe/);
  assert.match(prompt, /phạm vi 05 mét tính từ mép đường giao nhau/);
  assert.doesNotMatch(prompt, /Điều 9: Các hành vi bị nghiêm cấm/);
});

test("instructs specific legal answers with grounded citations and limits", async () => {
  const prompt = await getSystemPrompt("Đỗ xe cách ngã tư bao nhiêu mét?");

  assert.match(prompt, /Trả lời thẳng câu hỏi cụ thể trước/);
  assert.match(prompt, /Nêu rõ các khác biệt làm thay đổi kết luận/);
  assert.match(
    prompt,
    /Khi dữ liệu luật được cung cấp hỗ trợ câu trả lời, nêu căn cứ và trích đúng tên văn bản, điều\/khoản có trong nguồn/,
  );
  assert.match(prompt, /Nếu dữ liệu được cung cấp không đủ để kết luận, nói rõ giới hạn đó/);
  assert.match(prompt, /không khẳng định đó là quy định hiện hành nếu chưa được xác minh/);
});

test("uses the explicitly requested article without unrelated laws", async () => {
  const prompt = await getSystemPrompt("Điều 9 cấm những hành vi nào?");

  assert.match(prompt, /Điều 9: Các hành vi bị nghiêm cấm/);
  assert.doesNotMatch(prompt, /Điều 18: Dừng xe, đỗ xe/);
});

test("does not add law context when no law matches", async () => {
  const prompt = await getSystemPrompt("Làm sao giữ khoảng cách an toàn?");

  assert.doesNotMatch(prompt, /DỮ LIỆU LUẬT THAM KHẢO/);
  assert.match(prompt, /không tự suy đoán số điều, khoản hoặc mức phạt/);
});
