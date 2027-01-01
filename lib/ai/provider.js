import "server-only";
import { createAnthropicProvider } from "./providers/anthropic";
import { createOpenAICompatibleProvider, PRESETS } from "./providers/openai-compatible";

/**
 * Provider registry. To add another provider, implement
 *   { name, model, generateStructured({ system, prompt, schema, maxTokens }) }
 * returning schema-validated data, and register it here.
 */
const FACTORIES = {
  anthropic: (c) => (c.apiKey ? createAnthropicProvider(c) : null),
  // gemini, groq, openrouter, ollama and openai-compatible
  ...Object.fromEntries(Object.keys(PRESETS).map((id) => [id, createOpenAICompatibleProvider])),
};

/**
 * A second, independent model that checks daily Listening tests before they
 * are published: REVIEW_PROVIDER (default groq when GROQ_API_KEY is set) and
 * optional REVIEW_MODEL. Returns null when none is configured.
 */
export function getReviewProvider() {
  const provider = (process.env.REVIEW_PROVIDER || (process.env.GROQ_API_KEY ? "groq" : "")).toLowerCase();
  const factory = FACTORIES[provider];
  if (!factory) return null;
  const anthropic = provider === "anthropic";
  return factory({
    provider,
    // A provider's own key variable (GROQ_API_KEY etc.) is read by the factory.
    apiKey: anthropic ? process.env.ANTHROPIC_API_KEY || "" : "",
    model: process.env.REVIEW_MODEL || (anthropic ? "claude-opus-5-5" : ""),
    baseUrl: process.env.REVIEW_BASE_URL || "",
    jsonMode: "",
    maxOutputTokens: 0,
    effort: process.env.AI_EFFORT || "high",
    useFallbacks: (process.env.AI_FALLBACKS || "default") !== "off",
    timeoutMs: Number.parseInt(process.env.AI_TIMEOUT_MS ?? "", 10) || 240000,
  });
}
