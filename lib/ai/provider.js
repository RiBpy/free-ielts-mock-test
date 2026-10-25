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
