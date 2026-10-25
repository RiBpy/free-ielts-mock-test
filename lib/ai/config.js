/**
 * Server-only configuration read from environment variables.
 * Never import this from a client component.
 */
import "server-only";

function int(name, fallback) {
  const v = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

export function getAIConfig() {
  const provider = (process.env.AI_PROVIDER || "anthropic").toLowerCase();
  const anthropic = provider === "anthropic";
  return {
    evaluation: {
      provider,
      // Each hosted provider also reads its own key variable (GEMINI_API_KEY etc.).
      apiKey: (anthropic ? process.env.ANTHROPIC_API_KEY : process.env.AI_API_KEY) || "",
      // Empty means the provider's default model.
      model: process.env.AI_MODEL || (anthropic ? "claude-opus-5-5" : ""),
      baseUrl: process.env.AI_BASE_URL || "",
      jsonMode: process.env.AI_JSON_MODE || "",
      maxOutputTokens: int("AI_MAX_OUTPUT_TOKENS", 0),
      effort: process.env.AI_EFFORT || "high",
      useFallbacks: (process.env.AI_FALLBACKS || "default") !== "off",
      timeoutMs: int("AI_TIMEOUT_MS", 240000),
    },
    transcription: {
      provider: (process.env.TRANSCRIPTION_PROVIDER || "none").toLowerCase(),
      apiKey: process.env.TRANSCRIPTION_API_KEY || "",
      baseUrl: (process.env.TRANSCRIPTION_BASE_URL || "").replace(/\/$/, ""),
      model: process.env.TRANSCRIPTION_MODEL || "",
      timeoutMs: int("TRANSCRIPTION_TIMEOUT_MS", 90000),
    },
    pronunciation: {
      provider: (process.env.PRONUNCIATION_PROVIDER || "none").toLowerCase(),
    },
    limits: {
      writingPerHour: int("RATE_LIMIT_WRITING_PER_HOUR", 6),
      speakingPerHour: int("RATE_LIMIT_SPEAKING_PER_HOUR", 4),
      transcriptionsPerHour: int("RATE_LIMIT_TRANSCRIPTIONS_PER_HOUR", 60),
      generationsPerHour: int("RATE_LIMIT_GENERATE_PER_HOUR", 8),
    },
  };
}
