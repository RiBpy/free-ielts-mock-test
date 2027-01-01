import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { z } from "zod";
import { createOpenAICompatibleProvider } from "@/lib/ai/providers/openai-compatible";

// A fake OpenAI-compatible server that replies with each queued answer in turn.
async function fakeServer(replies) {
  const requests = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      requests.push({ auth: req.headers.authorization, body: JSON.parse(body) });
      const next = replies.shift();
      res.writeHead(next.status ?? 200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(next.body ?? (next.status ? { error: "x" } : { choices: [{ finish_reason: "stop", message: { content: next.content } }] })));
    });
  });
  await new Promise((r) => server.listen(0, r));
  return { url: `http://127.0.0.1:${server.address().port}/v1`, requests, close: () => server.close() };
}

const Schema = z.object({ band: z.number(), note: z.string() });
const base = { timeoutMs: 5000 };

test("a hosted preset without a key is not available", () => {
  const saved = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  assert.equal(createOpenAICompatibleProvider({ ...base, provider: "groq" }), null);
  process.env.GROQ_API_KEY = saved ?? "";
  if (saved === undefined) delete process.env.GROQ_API_KEY;
});

test("fenced JSON is parsed and a schema mismatch gets one repair attempt", async () => {
  const srv = await fakeServer([{ content: '```json\n{"band": "seven"}\n```' }, { content: '<think>ok</think>{"band": 7, "note": "fine"}' }]);
  try {
    const p = createOpenAICompatibleProvider({ ...base, provider: "groq", apiKey: "k", baseUrl: srv.url });
    const out = await p.generateStructured({ system: "s", prompt: "p", schema: Schema, maxTokens: 50000 });
    assert.deepEqual(out, { band: 7, note: "fine" });
    assert.equal(srv.requests.length, 2);
    assert.equal(srv.requests[0].auth, "Bearer k");
    assert.equal(srv.requests[0].body.max_tokens, 16000);
    assert.equal(srv.requests[0].body.response_format.type, "json_object");
    assert.match(srv.requests[0].body.messages[0].content, /JSON Schema/);
    assert.equal(srv.requests[1].body.messages.at(-1).role, "user");
  } finally {
    srv.close();
  }
});

test("schema mode falls back to JSON mode when the endpoint rejects the schema", async () => {
  const srv = await fakeServer([{ status: 400 }, { content: '{"band": 6.5, "note": "n"}' }]);
  try {
    const p = createOpenAICompatibleProvider({ ...base, provider: "gemini", apiKey: "k", baseUrl: srv.url });
    const out = await p.generateStructured({ system: "s", prompt: "p", schema: Schema });
    assert.equal(out.band, 6.5);
    assert.equal(srv.requests[0].body.response_format.type, "json_schema");
    assert.equal(srv.requests[1].body.response_format.type, "json_object");
  } finally {
    srv.close();
  }
});

test("a retired or busy default model falls back to the next one, but a pinned model does not", async () => {
  const srv = await fakeServer([{ status: 404 }, { status: 503 }, { content: '{"band": 7, "note": "n"}' }, { content: '{"band": 6, "note": "n"}' }, { status: 404 }]);
  try {
    const p = createOpenAICompatibleProvider({ ...base, provider: "gemini", apiKey: "k", baseUrl: srv.url });
    assert.equal((await p.generateStructured({ system: "s", prompt: "p", schema: Schema })).band, 7);
    assert.deepEqual(srv.requests.map((r) => r.body.model), ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-flash-latest"]);
    // The retired model is skipped from now on; the busy one is tried again.
    await p.generateStructured({ system: "s", prompt: "p", schema: Schema });
    assert.equal(srv.requests[3].body.model, "gemini-3.5-flash");

    const pinned = createOpenAICompatibleProvider({ ...base, provider: "gemini", apiKey: "k", baseUrl: srv.url, model: "my-model" });
    srv.requests.length = 0;
    await assert.rejects(pinned.generateStructured({ system: "s", prompt: "p", schema: Schema }));
    assert.deepEqual(srv.requests.map((r) => r.body.model), ["my-model"]);
  } finally {
    srv.close();
  }
});

// What Gemini sends when a model's free daily quota is used up.
const dailyQuota = (model, seconds = 7200) => ({
  status: 429,
  body: [
    {
      error: {
        code: 429,
        status: "RESOURCE_EXHAUSTED",
        details: [
          { "@type": "type.googleapis.com/google.rpc.QuotaFailure", violations: [{ quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier", quotaDimensions: { model } }] },
          { "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: `${seconds}s` },
        ],
      },
    },
  ],
});

test("a model out of daily quota falls back to the next one and is skipped afterwards", async () => {
  const srv = await fakeServer([dailyQuota("gemini-3.8-flash"), { content: '{"band": 7, "note": "n"}' }, { content: '{"band": 6, "note": "n"}' }]);
  try {
    const p = createOpenAICompatibleProvider({ ...base, provider: "gemini", apiKey: "k", baseUrl: srv.url });
    assert.equal((await p.generateStructured({ system: "s", prompt: "p", schema: Schema })).band, 7);
    // A new provider (as each site request makes) still remembers the used-up quota.
    const again = createOpenAICompatibleProvider({ ...base, provider: "gemini", apiKey: "k", baseUrl: srv.url });
    assert.equal((await again.generateStructured({ system: "s", prompt: "p", schema: Schema })).band, 6);
    assert.deepEqual(srv.requests.map((r) => r.body.model), ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-3.5-flash"]);
  } finally {
    srv.close();
  }
});

test("AI_MODEL can list fallbacks, and a used-up daily quota says when it resets", async () => {
  const srv = await fakeServer([dailyQuota("a", 3 * 3600), dailyQuota("b", 3 * 3600)]);
  try {
    const p = createOpenAICompatibleProvider({ ...base, provider: "gemini", apiKey: "k", baseUrl: srv.url, model: "a, b" });
    assert.equal(p.model, "a");
    await assert.rejects(p.generateStructured({ system: "s", prompt: "p", schema: Schema }), (e) => e.code === "quota_exhausted" && /about 3 hours/.test(e.message));
    // Both are known to be used up, so no request is spent finding out again.
    await assert.rejects(p.generateStructured({ system: "s", prompt: "p", schema: Schema }), (e) => e.code === "quota_exhausted");
    assert.deepEqual(srv.requests.map((r) => r.body.model), ["a", "b"]);
  } finally {
    srv.close();
  }
});

test("Ollama needs no key, and a usage limit is reported as rate limiting", async () => {
  const srv = await fakeServer([{ status: 429 }]);
  try {
    const p = createOpenAICompatibleProvider({ ...base, provider: "ollama", baseUrl: srv.url });
    assert.equal(p.model, "qwen2.5:14b");
    await assert.rejects(p.generateStructured({ system: "s", prompt: "p", schema: Schema }), (e) => e.code === "rate_limited");
    assert.equal(srv.requests[0].auth, undefined);
  } finally {
    srv.close();
  }
});

test("the backup key is used when the first key is out of quota, busy or rejected", async () => {
  const daily = { status: 429, body: { error: { details: [{ violations: [{ quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier" }] }, { retryDelay: "3600s" }] } } };
  const srv = await fakeServer([daily, daily, { content: '{"band": 7, "note": "n"}' }, { content: '{"band": 6, "note": "n"}' }]);
  try {
    const p = createOpenAICompatibleProvider({ ...base, provider: "gemini", apiKey: "one", backupApiKey: "two", baseUrl: srv.url + "/quota", model: "a,b" });
    assert.equal((await p.generateStructured({ system: "s", prompt: "p", schema: Schema })).band, 7);
    assert.deepEqual(srv.requests.map((r) => `${r.auth} ${r.body.model}`), ["Bearer one a", "Bearer one b", "Bearer two a"]);
    // Later requests go straight to the key that still has quota.
    assert.equal((await p.generateStructured({ system: "s", prompt: "p", schema: Schema })).band, 6);
    assert.equal(srv.requests.at(-1).auth, "Bearer two");
  } finally {
    srv.close();
  }
  const bad = await fakeServer([{ status: 401 }, { content: '{"band": 5, "note": "n"}' }]);
  try {
    const p = createOpenAICompatibleProvider({ ...base, provider: "gemini", apiKey: "wrong", backupApiKey: "right", baseUrl: bad.url, model: "a" });
    assert.equal((await p.generateStructured({ system: "s", prompt: "p", schema: Schema })).band, 5);
    assert.deepEqual(bad.requests.map((r) => r.auth), ["Bearer wrong", "Bearer right"]);
  } finally {
    bad.close();
  }
});

test("listModels reports the models a key can use, or why the key was refused", async () => {
  const { listModels, PRESETS } = await import("@/lib/ai/providers/openai-compatible");
  const srv = http.createServer((req, res) => {
    const ok = req.headers.authorization === "Bearer good";
    res.writeHead(ok ? 200 : 401, { "Content-Type": "application/json" });
    res.end(JSON.stringify(ok ? { data: [{ id: "models/a" }, { id: "b" }] } : { message: "Unauthorized" }));
  });
  await new Promise((r) => srv.listen(0, r));
  const saved = PRESETS.mistral.baseUrl;
  PRESETS.mistral.baseUrl = `http://127.0.0.1:${srv.address().port}/v1`;
  try {
    assert.deepEqual(await listModels("mistral", { apiKey: " good\n" }), { ok: true, models: ["a", "b"] });
    const bad = await listModels("mistral", { apiKey: "bad" });
    assert.equal(bad.ok, false);
    assert.equal(bad.status, 401);
    assert.equal((await listModels("mistral", { apiKey: "" })).ok, false);
  } finally {
    PRESETS.mistral.baseUrl = saved;
    srv.close();
  }
});

test("the daily tests' reviewer is Groq when its key is set, and the model can be changed", async () => {
  const { getReviewProvider } = await import("@/lib/ai/provider");
  const NAMES = ["REVIEW_PROVIDER", "REVIEW_MODEL", "GROQ_API_KEY", "ANTHROPIC_API_KEY"];
  const saved = NAMES.map((n) => [n, process.env[n]]);
  try {
    for (const n of NAMES) delete process.env[n];
    assert.equal(getReviewProvider(), null);
    process.env.GROQ_API_KEY = "test";
    assert.equal(getReviewProvider().name, "groq");
    assert.equal(getReviewProvider().model, "openai/gpt-oss-120b");
    process.env.REVIEW_MODEL = "another-model";
    assert.equal(getReviewProvider().model, "another-model");
    process.env.REVIEW_PROVIDER = "anthropic";
    assert.equal(getReviewProvider(), null, "no key for it");
  } finally {
    for (const [n, v] of saved) v === undefined ? delete process.env[n] : (process.env[n] = v);
  }
});
