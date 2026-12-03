import "server-only";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { EvaluationError } from "../errors";

/**
 * Evaluation provider for any OpenAI-compatible /chat/completions endpoint:
 * Google Gemini (OpenAI compatibility layer), Groq, OpenRouter, a local
 * Ollama server, or anything else that speaks the same API.
 *
 * Free models follow a JSON schema less reliably than the default provider,
 * so the schema is given in the prompt, the reply is validated with Zod, and
 * one repair attempt is made if validation fails.
 */

export const PRESETS = {
  gemini: {
    label: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    keyEnv: "GEMINI_API_KEY",
    // gemini-2.5-flash is no longer available to new keys; Google recommends gemini-3.8-flash.
    model: "gemini-3.8-flash",
    fallbackModels: ["gemini-3.5-flash", "gemini-flash-latest"],
    reasoningEffort: true,
    jsonMode: "schema",
    maxOutputTokens: 32000,
  },
  groq: {
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    keyEnv: "GROQ_API_KEY",
    model: "openai/gpt-oss-120b",
    jsonMode: "object",
    reasoningEffort: true,
    maxOutputTokens: 16000,
  },
  mistral: {
    // Free "Experiment" plan (phone verification, no card); requests may be used for training.
    label: "Mistral",
    baseUrl: "https://api.mistral.ai/v1",
    keyEnv: "MISTRAL_API_KEY",
    model: "mistral-large-latest",
    fallbackModels: ["mistral-medium-latest"],
    jsonMode: "object",
    maxOutputTokens: 16000,
  },
  openrouter: {
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    keyEnv: "OPENROUTER_API_KEY",
    model: "meta-llama/llama-3.3-70b-instruct:free",
    jsonMode: "object",
    maxOutputTokens: 16000,
  },
  ollama: {
    label: "Ollama (local)",
    baseUrl: "http://localhost:11434/v1",
    keyEnv: null, // no key needed
    model: "qwen2.5:14b",
    jsonMode: "object",
    maxOutputTokens: 16000,
  },
  "openai-compatible": {
    label: "OpenAI-compatible",
    baseUrl: "",
    keyEnv: null,
    model: "",
    jsonMode: "object",
    maxOutputTokens: 16000,
  },
};

const BUSY_RETRY_MS = 4000;
// When a 429 does not say when the limit resets, skip that model for this long.
const UNKNOWN_RESET_MS = 60 * 60_000;

/**
 * Models whose daily free quota is used up, with the time it resets, kept for
 * the life of the server process so later requests go straight to a model
 * that still has quota. Keyed by endpoint and model.
 */
const quotaResets = new Map();

/** What a 429 says about the limit: Gemini names the quota and the wait. */
async function limitInfo(res) {
  const body = await res.json().catch(() => null);
  const error = (Array.isArray(body) ? body[0] : body)?.error;
  const details = Array.isArray(error?.details) ? error.details : [];
  const quotas = details.flatMap((d) => (Array.isArray(d?.violations) ? d.violations : [])).map((v) => String(v?.quotaId ?? ""));
  const seconds = Number.parseFloat(details.find((d) => d?.retryDelay)?.retryDelay ?? "");
  return {
    daily: quotas.some((q) => /PerDay/i.test(q)),
    perMinute: quotas.length > 0 && quotas.every((q) => /PerMinute/i.test(q)),
    retryMs: Number.isFinite(seconds) ? seconds * 1000 : null,
  };
}

function waitLabel(ms) {
  const hours = Math.ceil(ms / 3600_000);
  return ms < 3600_000 ? "in under an hour" : `in about ${hours} hour${hours === 1 ? "" : "s"}`;
}

function limitError(info) {
  if (info.daily) {
    return new EvaluationError(
      "quota_exhausted",
      `The free AI service has used up today's allowance. It resets ${waitLabel(info.retryMs ?? UNKNOWN_RESET_MS)}. Until then, please take a ready-made test.`,
    );
  }
  if (info.perMinute) return new EvaluationError("rate_limited", "The free AI service is getting too many requests right now. Please try again in a minute.");
  return new EvaluationError("rate_limited", "The free evaluation service has reached its usage limit. Please try again later.");
}

/**
 * Ask a hosted provider which models its key can use (GET /models). Returns
 * { ok: true, models } or { ok: false, status, message }; never throws.
 */
export async function listModels(providerId, { apiKey, timeoutMs = 20000 } = {}) {
  const preset = PRESETS[providerId];
  const key = (apiKey ?? (preset?.keyEnv ? process.env[preset.keyEnv] || "" : "")).trim();
  if (!preset?.baseUrl || !key) return { ok: false, status: 0, message: "no key" };
  try {
    const res = await fetch(`${preset.baseUrl}/models`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { ok: false, status: res.status, message: body.replace(/\s+/g, " ").slice(0, 200) };
    }
    const data = await res.json();
    return { ok: true, models: (data?.data ?? []).map((m) => String(m.id).replace(/^models[/]/, "")) };
  } catch (err) {
    return { ok: false, status: 0, message: err.message };
  }
}

export function createOpenAICompatibleProvider(config) {
  const preset = PRESETS[config.provider];
  if (!preset) return null;
  const baseUrl = (config.baseUrl || preset.baseUrl).replace(/\/$/, "");
  // Keys pasted into a settings page often carry a stray space or line break.
  const apiKey = (config.apiKey || (preset.keyEnv ? process.env[preset.keyEnv] || "" : "")).trim();
  // A second key (e.g. GEMINI_API_KEY_2, from another Google project, which has its own
  // free quota) is used when the first is out of quota, rate-limited, busy or rejected.
  const backupKey = (config.backupApiKey ?? (preset.keyEnv ? process.env[`${preset.keyEnv}_2`] || "" : "")).trim();
  const keys = [apiKey, ...(backupKey && backupKey !== apiKey ? [backupKey] : [])];
  // AI_MODEL may list several models, comma-separated: the first is used, the rest are fallbacks.
  const pinned = String(config.model ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  const model = pinned[0] || preset.model;
  // Free models are retired, overloaded or out of quota without notice. Try the
  // alternatives (the preset's, or the rest of AI_MODEL's list) on 404, 429 or 503.
  const models = pinned.length ? pinned : [preset.model, ...(preset.fallbackModels ?? [])];
  const retired = new Set();
  let jsonMode = config.jsonMode || preset.jsonMode;
  const maxOutputTokens = config.maxOutputTokens || preset.maxOutputTokens;
  // A hosted preset needs a key; Ollama and custom endpoints may not.
  if (!baseUrl || !model || (preset.keyEnv && !apiKey)) return null;

  // Every key with every model, first key first: quotas are per project (key) and per model.
  const routes = keys.flatMap((key, keyNo) => models.map((m) => ({ key, keyNo, model: m })));
  const rejectedKeys = new Set();
  const resetAt = (r) => quotaResets.get(`${baseUrl}|${r.keyNo}|${r.model}`) ?? 0;
  const available = () => routes.filter((r) => !retired.has(r.model) && !rejectedKeys.has(r.keyNo) && resetAt(r) <= Date.now());

  let reasoningSupported = Boolean(preset.reasoningEffort);

  async function chat(messages, format, maxTokens, temperature = 0, candidates = available(), busyRetry = true, effort = null) {
    if (!candidates.length) {
      // Every model is retired or out of quota. Don't spend a request finding that out again.
      const resets = routes.map(resetAt).filter((t) => t > Date.now());
      if (resets.length) throw limitError({ daily: true, retryMs: Math.min(...resets) - Date.now() });
    }
    const route = candidates[0] ?? routes.at(-1);
    const current = route.model;
    const body = {
      model: current,
      messages,
      max_tokens: Math.min(maxTokens, maxOutputTokens),
      temperature,
      ...(effort && reasoningSupported && { reasoning_effort: effort }),
      response_format:
        jsonMode === "schema"
          ? { type: "json_schema", json_schema: { name: "assessment", schema: format.schema } }
          : jsonMode === "object"
            ? { type: "json_object" }
            : undefined,
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs);
    let res;
    try {
      res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(route.key ? { Authorization: `Bearer ${route.key}` } : {}) },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      if (err.name === "AbortError") throw new EvaluationError("timeout", "The evaluation took too long and was stopped.", err);
      throw new EvaluationError("unavailable", "The evaluation service could not be reached.", err);
    } finally {
      clearTimeout(timer);
    }
    // Some endpoints reject reasoning_effort or parts of the schema; stop sending them for good.
    if (res.status === 400 && body.reasoning_effort) {
      reasoningSupported = false;
      return chat(messages, format, maxTokens, temperature, candidates, busyRetry);
    }
    if (res.status === 400 && jsonMode === "schema") {
      jsonMode = "object";
      return chat(messages, format, maxTokens, temperature, candidates, busyRetry, effort);
    }
    if ((res.status === 404 || res.status === 503) && candidates.length > 1) {
      // A retired model is skipped from now on; a busy one only for this request.
      if (res.status === 404) retired.add(current);
      return chat(messages, format, maxTokens, temperature, candidates.slice(1), busyRetry, effort);
    }
    if (res.status === 503) {
      // Demand spikes on free tiers are usually brief: wait, then try every model once more.
      if (busyRetry) {
        await new Promise((r) => setTimeout(r, BUSY_RETRY_MS));
        return chat(messages, format, maxTokens, temperature, available(), false, effort);
      }
      throw new EvaluationError("unavailable", "The AI service is busy at the moment. Please try again in a few minutes.");
    }
    if (res.status === 429) {
      // Free quotas are per model, so another model may still have some left.
      const info = await limitInfo(res);
      if (info.daily) quotaResets.set(`${baseUrl}|${route.keyNo}|${current}`, Date.now() + (info.retryMs ?? UNKNOWN_RESET_MS));
      if (candidates.length > 1) return chat(messages, format, maxTokens, temperature, candidates.slice(1), busyRetry, effort);
      if (info.daily) {
        const resets = routes.map(resetAt).filter((t) => t > Date.now());
        throw limitError({ daily: true, retryMs: Math.min(...resets) - Date.now() });
      }
      throw limitError(info);
    }
    if ((res.status === 401 || res.status === 403) && candidates.some((r) => r.keyNo !== route.keyNo)) {
      // A wrong or revoked key: use the other one from now on.
      rejectedKeys.add(route.keyNo);
      return chat(messages, format, maxTokens, temperature, candidates.filter((r) => r.keyNo !== route.keyNo), busyRetry, effort);
    }
    if (res.status === 401 || res.status === 403) {
      throw new EvaluationError("provider_config", "The evaluation service is not configured correctly on this server.");
    }
    if (res.status === 413) {
      throw new EvaluationError("provider_error", "This response is too long for the configured free model's limits.");
    }
    if (!res.ok) throw new EvaluationError("provider_error", `The evaluation service returned an error (${res.status}).`);

    const data = await res.json().catch(() => null);
    const choice = data?.choices?.[0];
    if (!choice) throw new EvaluationError("malformed", "The evaluation service returned an unexpected response.");
    if (choice.finish_reason === "length") throw new EvaluationError("truncated", "The evaluation was cut off before it finished. Please try again.");
    if (choice.finish_reason === "content_filter") throw new EvaluationError("refused", "The evaluation service declined to assess this response.");
    return typeof choice.message?.content === "string" ? choice.message.content : "";
  }

  return {
    name: config.provider,
    model,

    // temperature: 0 for assessment (consistency); test generation passes a higher value for variety.
    // effort: "low" asks reasoning models to think less (faster), where the endpoint supports it.
    async generateStructured({ system, prompt, schema, maxTokens = 16000, temperature = 0, effort = null }) {
      const format = zodOutputFormat(schema);
      const instructions =
        `${system}\n\nReply with a single JSON object and nothing else. It must match this JSON Schema exactly ` +
        `(every required field present, no extra fields):\n${JSON.stringify(format.schema)}`;
      const messages = [
        { role: "system", content: instructions },
        { role: "user", content: prompt },
      ];

      let text = await chat(messages, format, maxTokens, temperature, undefined, true, effort);
      try {
        return format.parse(extractJson(text));
      } catch (firstErr) {
        // One repair attempt: show the model its reply and what was wrong with it.
        const problem = String(firstErr?.message ?? firstErr).slice(0, 2000);
        text = await chat(
          [
            ...messages,
            { role: "assistant", content: text.slice(0, 60000) },
            { role: "user", content: `That reply did not match the required JSON Schema:\n${problem}\nReturn the corrected JSON object only.` },
          ],
          format,
          maxTokens,
          temperature,
          undefined,
          true,
          effort,
        );
        try {
          return format.parse(extractJson(text));
        } catch (err) {
          throw new EvaluationError("malformed", "The evaluation service returned a report that failed validation.", err);
        }
      }
    },
  };
}

/** Strip code fences or reasoning text some models wrap around JSON. */
function extractJson(text) {
  const trimmed = text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : trimmed;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  return start >= 0 && end > start ? body.slice(start, end + 1) : body;
}
