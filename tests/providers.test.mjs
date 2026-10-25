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
      res.end(JSON.stringify(next.status ? { error: "x" } : { choices: [{ finish_reason: "stop", message: { content: next.content } }] }));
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
