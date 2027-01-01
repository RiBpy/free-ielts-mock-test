import "server-only";
import { getAIConfig } from "./config";
import { EvaluationError } from "./errors";

/**
 * Speech-to-text through an OpenAI-compatible /audio/transcriptions endpoint
 * that returns word timestamps (for example OpenAI whisper-1, or a
 * self-hosted Whisper server exposing the same API).
 *
 * Returns { text, words: [{ word, start, end }], duration, language }.
 */

// Whisper tends to drop hesitation markers unless the prompt contains some.
// They matter for assessing fluency, so the prompt models a disfluent style.
const DISFLUENCY_PROMPT = "Umm, let me think, like, hmm... Okay, so, er, I mean, uh, what I'm, like, trying to say is...";

const PRESETS = {
  openai: { baseUrl: "https://api.openai.com/v1", model: "whisper-1", keyEnv: "OPENAI_API_KEY" },
  // Groq hosts Whisper large-v3 with a free tier and returns word timestamps.
  groq: { baseUrl: "https://api.groq.com/openai/v1", model: "whisper-large-v3-turbo", keyEnv: "GROQ_API_KEY" },
};

export function getTranscriber() {
  const config = getAIConfig().transcription;
  const preset = PRESETS[config.provider];
  if (!preset) return null;
  const transcription = {
    ...config,
    apiKey: config.apiKey || process.env[preset.keyEnv] || "",
    baseUrl: config.baseUrl || preset.baseUrl,
    model: config.model || preset.model,
  };
  if (!transcription.apiKey) return null;

  return {
    name: config.provider,
    model: transcription.model,
    async transcribe({ file, filename }) {
      const form = new FormData();
      form.append("file", file, filename);
      form.append("model", transcription.model);
      form.append("response_format", "verbose_json");
      form.append("timestamp_granularities[]", "word");
      form.append("timestamp_granularities[]", "segment");
      form.append("language", "en");
      form.append("temperature", "0");
      form.append("prompt", DISFLUENCY_PROMPT);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), transcription.timeoutMs);
      let res;
      try {
        res = await fetch(`${transcription.baseUrl}/audio/transcriptions`, {
          method: "POST",
          headers: { Authorization: `Bearer ${transcription.apiKey}` },
          body: form,
          signal: controller.signal,
        });
      } catch (err) {
        if (err.name === "AbortError") throw new EvaluationError("timeout", "Transcription took too long.", err);
        throw new EvaluationError("unavailable", "The transcription service could not be reached.", err);
      } finally {
        clearTimeout(timer);
      }
      if (res.status === 429) throw new EvaluationError("rate_limited", "The transcription service is busy. Please try again shortly.");
      if (res.status === 401 || res.status === 403) throw new EvaluationError("provider_config", "The transcription service is not configured correctly on this server.");
      if (!res.ok) throw new EvaluationError("provider_error", `The transcription service returned an error (${res.status}).`);

      const data = await res.json().catch(() => null);
      if (!data || typeof data.text !== "string") throw new EvaluationError("malformed", "The transcription service returned an unexpected response.");
      const words = Array.isArray(data.words)
        ? data.words
            .filter((w) => typeof w.word === "string" && Number.isFinite(w.start) && Number.isFinite(w.end))
            .map((w) => ({ word: w.word, start: w.start, end: w.end }))
        : [];
      return { text: data.text.trim(), words, duration: Number.isFinite(data.duration) ? data.duration : null, language: data.language ?? null, hasWordTimestamps: words.length > 0 };
    },
  };
}
