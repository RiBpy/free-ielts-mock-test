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
    model: "gemini-2.5-flash",
    jsonMode: "schema",
    maxOutputTokens: 32000,
  },
  groq: {
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    keyEnv: "GROQ_API_KEY",
    model: "openai/gpt-oss-120b",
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

export function createOpenAICompatibleProvider(config) {
  const preset = PRESETS[config.provider];
  if (!preset) return null;
  const baseUrl = (config.baseUrl || preset.baseUrl).replace(/\/$/, "");
  const apiKey = config.apiKey || (preset.keyEnv ? process.env[preset.keyEnv] || "" : "");
  const model = config.model || preset.model;
  let jsonMode = config.jsonMode || preset.jsonMode;
  const maxOutputTokens = config.maxOutputTokens || preset.maxOutputTokens;
  // A hosted preset needs a key; Ollama and custom endpoints may not.
  if (!baseUrl || !model || (preset.keyEnv && !apiKey)) return null;

  async function chat(messages, format, maxTokens) {
    const body = {
      model,
      messages,
      max_tokens: Math.min(maxTokens, maxOutputTokens),
      temperature: 0,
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
        headers: { "Content-Type": "application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      if (err.name === "AbortError") throw new EvaluationError("timeout", "The evaluation took too long and was stopped.", err);
      throw new EvaluationError("unavailable", "The evaluation service could not be reached.", err);
    } finally {
      clearTimeout(timer);
    }
    // Some endpoints reject parts of the schema; fall back to plain JSON mode for good.
    if (res.status === 400 && jsonMode === "schema") {
      jsonMode = "object";
      return chat(messages, format, maxTokens);
    }
    if (res.status === 429) {
      throw new EvaluationError("rate_limited", "The free evaluation service has reached its usage limit. Please try again later.");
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

    async generateStructured({ system, prompt, schema, maxTokens = 16000 }) {
      const format = zodOutputFormat(schema);
      const instructions =
        `${system}\n\nReply with a single JSON object and nothing else. It must match this JSON Schema exactly ` +
        `(every required field present, no extra fields):\n${JSON.stringify(format.schema)}`;
      const messages = [
        { role: "system", content: instructions },
        { role: "user", content: prompt },
      ];

      let text = await chat(messages, format, maxTokens);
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
