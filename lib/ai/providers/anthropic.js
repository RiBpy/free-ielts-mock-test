import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { EvaluationError } from "../errors";

/**
 * Anthropic implementation of the evaluation provider interface.
 * generateStructured() returns data already validated against the Zod schema.
 */
export function createAnthropicProvider(config) {
  const client = new Anthropic({ apiKey: config.apiKey, timeout: config.timeoutMs, maxRetries: 2 });

  return {
    name: "anthropic",
    model: config.model,

    // `temperature` is accepted for interface compatibility and ignored (see below).
    // `effort` overrides the configured effort level, e.g. "low" for test generation.
    async generateStructured({ system, prompt, schema, maxTokens = 32000, effort }) {
      const format = zodOutputFormat(schema);
      const request = {
        model: config.model,
        max_tokens: maxTokens,
        system,
        messages: [{ role: "user", content: prompt }],
        // Sampling parameters (temperature etc.) are not accepted by current models.
        // Consistency comes from the rubric, the schema and a fixed effort level.
        output_config: { effort: effort ?? config.effort, format: { type: format.type, schema: format.schema } },
      };

      let message;
      try {
        if (config.useFallbacks) {
          // Server-side fallback re-runs a request declined by a safety classifier on another model.
          const stream = client.beta.messages.stream({ ...request, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" });
          message = await stream.finalMessage();
        } else {
          message = await client.messages.stream(request).finalMessage();
        }
      } catch (err) {
        if (err instanceof Anthropic.RateLimitError) throw new EvaluationError("rate_limited", "The evaluation service is busy. Please try again in a few minutes.", err);
        if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
          throw new EvaluationError("provider_config", "The evaluation service is not configured correctly on this server.", err);
        }
        if (err instanceof Anthropic.APIConnectionTimeoutError) throw new EvaluationError("timeout", "The evaluation took too long and was stopped.", err);
        if (err instanceof Anthropic.APIConnectionError) throw new EvaluationError("unavailable", "The evaluation service could not be reached.", err);
        if (err instanceof Anthropic.APIError) throw new EvaluationError("provider_error", `The evaluation service returned an error (${err.status ?? "unknown"}).`, err);
        throw err;
      }

      if (message.stop_reason === "refusal") {
        throw new EvaluationError("refused", "The evaluation service declined to assess this response.");
      }
      if (message.stop_reason === "max_tokens") {
        throw new EvaluationError("truncated", "The evaluation was cut off before it finished. Please try again.");
      }
      const text = message.content.filter((b) => b.type === "text").map((b) => b.text).join("");
      try {
        return format.parse(text);
      } catch (err) {
        throw new EvaluationError("malformed", "The evaluation service returned a report that failed validation.", err);
      }
    },
  };
}
