const assert = require("node:assert/strict");
const { test } = require("node:test");
const handler = require("../api/ask");

async function withEnvironment(values, callback) {
  const previous = {};
  const originalFetch = global.fetch;
  for (const [key, value] of Object.entries(values)) {
    previous[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }

  try {
    await callback();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    global.fetch = originalFetch;
  }
}

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

async function callHandler(body, method = "POST") {
  const response = createResponse();
  await handler({ method, body }, response);
  return response;
}

test("returns a clear configuration error when the xKiro key is missing", async () => {
  await withEnvironment({ XKIRO_API_KEY: undefined }, async () => {
    let called = false;
    global.fetch = async () => {
      called = true;
      throw new Error("Fetch should not run");
    };

    const response = await callHandler({ messages: [{ role: "user", content: "Biển báo cấm là gì?" }] });

    assert.equal(response.statusCode, 503);
    assert.equal(response.body.code, "AI_PROVIDER_NOT_CONFIGURED");
    assert.equal(called, false);
  });
});

test("sends conversation to xKiro using the server-side key and returns its answer", async () => {
  await withEnvironment({ XKIRO_API_KEY: "test-secret", XKIRO_MODEL: undefined }, async () => {
    let requestUrl;
    let requestOptions;
    global.fetch = async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: "Hãy tuân thủ biển báo." } }],
        }),
      };
    };

    const response = await callHandler({
      messages: [
        { role: "user", content: "Biển báo cấm là gì?" },
        { role: "assistant", content: "Bạn hỏi về biển báo cấm." },
        { role: "user", content: "Tôi cần chú ý gì?" },
      ],
    });

    const body = JSON.parse(requestOptions.body);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body, { answer: "Hãy tuân thủ biển báo." });
    assert.equal(requestUrl, "https://api.xkiro.com/v1/chat/completions");
    assert.equal(requestOptions.headers.Authorization, "Bearer test-secret");
    assert.equal(body.model, "deepseek/deepseek-v4.1-flash-free");
    assert.equal(body.messages[0].role, "system");
    assert.equal(body.messages[2].role, "assistant");
    assert.equal(body.messages[3].role, "user");
    assert.equal(requestOptions.body.includes("test-secret"), false);
  });
});

test("rejects invalid conversations before calling xKiro", async () => {
  await withEnvironment({ XKIRO_API_KEY: "test-secret" }, async () => {
    let called = false;
    global.fetch = async () => {
      called = true;
      throw new Error("Fetch should not run");
    };

    const response = await callHandler({ messages: [{ role: "system", content: "invalid" }] });

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.code, "INVALID_MESSAGE");
    assert.equal(called, false);
  });
});

test("returns a retryable error when xKiro rate-limits a request", async () => {
  await withEnvironment({ XKIRO_API_KEY: "test-secret" }, async () => {
    global.fetch = async () => ({ ok: false, status: 429 });

    const response = await callHandler({ messages: [{ role: "user", content: "Hỏi đáp" }] });

    assert.equal(response.statusCode, 503);
    assert.equal(response.body.code, "XKIRO_RATE_LIMITED");
    assert.match(response.body.message, /giới hạn/i);
    assert.match(response.body.message, /xKiro/);
  });
});
