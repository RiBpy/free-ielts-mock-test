import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";

/**
 * AI-generated tests are not stored on the server. Instead, the complete test
 * (answer key, explanations, transcript) is compressed and encrypted with
 * AES-256-GCM into a token that the browser keeps and sends back with the
 * answers. The browser cannot read the answers early, and GCM authentication
 * means a modified token is rejected, so marking and evaluation can trust it.
 */

const VERSION = "v1";
const MAX_AGE_MS = 30 * 24 * 3600 * 1000;
let processSecret;

function key() {
  // An explicit secret is best. Otherwise derive one from a provider key that is
  // already secret and shared by every instance; as a last resort, use a
  // per-process random key (tokens then stop working after a restart).
  const material =
    process.env.GENERATED_TEST_SECRET ||
    process.env.ANTHROPIC_API_KEY ||
    process.env.AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.GROQ_API_KEY ||
    process.env.OPENROUTER_API_KEY ||
    (processSecret ??= randomBytes(32).toString("hex"));
  return createHash("sha256").update(`bandscope-generated-test:${material}`).digest();
}

export function sealTest(test) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = deflateRawSync(Buffer.from(JSON.stringify({ test, sealedAt: Date.now() })));
  const data = Buffer.concat([cipher.update(body), cipher.final()]);
  return [VERSION, iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

/** Returns the test, or null if the token is missing, tampered with, expired or for another test. */
export function openTest(token, { module, testId } = {}) {
  if (typeof token !== "string" || token.length > 400000) return null;
  const [version, iv, tag, data] = token.split(".");
  if (version !== VERSION || !iv || !tag || !data) return null;
  try {
    const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    const body = Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]);
    const { test, sealedAt } = JSON.parse(inflateRawSync(body).toString("utf8"));
    if (Date.now() - sealedAt > MAX_AGE_MS) return null;
    if (module && test.module !== module) return null;
    if (testId && test.id !== testId) return null;
    return test;
  } catch {
    return null;
  }
}
