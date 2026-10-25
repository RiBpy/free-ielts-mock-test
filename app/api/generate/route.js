import { NextResponse } from "next/server";
import { getEvaluationProvider } from "@/lib/ai/provider";
import { getAIConfig } from "@/lib/ai/config";
import { GENERATORS } from "@/lib/ai/generate";
import { EvaluationError, errorStatus } from "@/lib/ai/errors";
import { checkRateLimit, clientKey } from "@/lib/server/rate-limit";
import { sealTest } from "@/lib/tests/sealed";
import { toPublicTest } from "@/lib/tests/public";

export const maxDuration = 300;

function fail(code, message) {
  return NextResponse.json({ error: message, code }, { status: errorStatus(code) });
}

/**
 * Writes a brand-new test with the configured AI provider. The browser gets
 * the test without its answers, plus a sealed token holding the full test,
 * which it sends back for marking or evaluation.
 */
export async function POST(request) {
  const provider = getEvaluationProvider();
  if (!provider) return fail("not_configured", "AI is not configured on this server, so new tests cannot be generated. You can still take the ready-made tests.");

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("invalid_input", "Request body must be JSON.");
  }
  const generate = GENERATORS[body?.module];
  if (!generate) return fail("invalid_input", "Unknown module.");

  const limit = checkRateLimit("generate", clientKey(request), getAIConfig().limits.generationsPerHour);
  if (!limit.ok) return fail("local_rate_limited", "You have generated the maximum number of new tests for this hour. Please try again later, or take a ready-made test.");

  try {
    const test = await generate(provider);
    return NextResponse.json({
      test: toPublicTest(test),
      token: sealTest(test),
      generator: { provider: provider.name, model: provider.model },
    });
  } catch (err) {
    if (err instanceof EvaluationError) {
      console.error(`[generate:${body.module}] failed: ${err.code}`, err.cause?.message ?? "");
      return fail(err.code, err.message);
    }
    console.error(`[generate:${body.module}] unexpected error`, err?.message);
    return fail("provider_error", "Something went wrong while writing your test. Please try again.");
  }
}
