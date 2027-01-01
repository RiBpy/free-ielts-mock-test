import "server-only";
import { getAIConfig } from "./config";
import { createAnthropicProvider } from "./providers/anthropic";
import { createOpenAICompatibleProvider, PRESETS } from "./providers/openai-compatible";
import { getTranscriber } from "./transcription";
import { getPronunciationAssessor } from "./pronunciation";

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

export function getEvaluationProvider() {
  const { evaluation } = getAIConfig();
  const factory = FACTORIES[evaluation.provider];
  return factory ? factory(evaluation) : null;
}

/**
 * A second, independent model that checks daily Listening tests before they
 * are published: REVIEW_PROVIDER (default groq when GROQ_API_KEY is set) and
 * optional REVIEW_MODEL. Returns null when none is configured.
 */
export function getReviewProvider() {
  const provider = (process.env.REVIEW_PROVIDER || (process.env.GROQ_API_KEY ? "groq" : "")).toLowerCase();
  if (!provider) return null;
  const { evaluation } = getAIConfig();
  const factory = FACTORIES[provider];
  const config = {
    ...evaluation,
    provider,
    // A provider's own key variable (GROQ_API_KEY etc.) is read by the factory.
    apiKey: provider === "anthropic" ? process.env.ANTHROPIC_API_KEY || "" : "",
    model: process.env.REVIEW_MODEL || (provider === "anthropic" ? evaluation.model : ""),
    baseUrl: process.env.REVIEW_BASE_URL || "",
    jsonMode: "",
    maxOutputTokens: 0,
  };
  return factory ? factory(config) : null;
}

export function providerStatus() {
  const evaluation = getEvaluationProvider();
  const transcriber = getTranscriber();
  const pronunciation = getPronunciationAssessor();
  return {
    evaluation: evaluation ? { available: true, provider: evaluation.name, model: evaluation.model } : { available: false },
    transcription: transcriber ? { available: true, provider: transcriber.name, model: transcriber.model } : { available: false },
    pronunciation: pronunciation ? { available: true, provider: pronunciation.name } : { available: false },
  };
}
