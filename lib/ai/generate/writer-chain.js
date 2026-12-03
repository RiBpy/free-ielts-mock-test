/**
 * Several AI providers used as one writer, for the daily Listening tests.
 * Free tiers run out (a daily quota) or get overloaded, so when the current
 * provider fails with one of those errors, the next one in the list takes
 * over, for that request and every later one. Parts already written are
 * kept by the caller, so a test can be finished by a second provider.
 */
import { EvaluationError } from "../errors";

// Errors that mean "this provider can't help right now"; anything else (a bad
// reply, a rejected part) is handled by the caller's own retries.
const SWITCH_ON = new Set(["quota_exhausted", "rate_limited", "unavailable", "timeout", "provider_config", "provider_error"]);

export function createWriterChain(providers, { log = () => {} } = {}) {
  const list = providers.filter(Boolean);
  if (!list.length) return null;
  let current = 0;
  return {
    get name() {
      return list[current].name;
    },
    get model() {
      return list[current].model;
    },
    describe: () => list.map((p) => `${p.name} (${p.model})`).join(" → "),
    async generateStructured(args) {
      let lastErr;
      for (let i = current; i < list.length; i++) {
        try {
          const out = await list[i].generateStructured(args);
          current = i;
          return out;
        } catch (err) {
          lastErr = err;
          if (!SWITCH_ON.has(err?.code) || i === list.length - 1) throw err;
          log(`  ${list[i].name} failed (${err.code}: ${err.message}); switching to ${list[i + 1].name} (${list[i + 1].model})`);
          current = i + 1;
        }
      }
      throw lastErr ?? new EvaluationError("unavailable", "No writer is available.");
    },
  };
}
