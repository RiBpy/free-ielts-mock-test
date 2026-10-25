import { NextResponse } from "next/server";
import { isGeneratedId, resolveTest } from "@/lib/tests/resolve";
import { getEvaluationProvider } from "@/lib/ai/provider";
import { getAIConfig } from "@/lib/ai/config";
import { evaluateWritingTask, combineWritingResults, MAX_RESPONSE_CHARS } from "@/lib/ai/evaluate-writing";
import { EvaluationError, errorStatus } from "@/lib/ai/errors";
import { checkRateLimit, clientKey } from "@/lib/server/rate-limit";

export const maxDuration = 300;

function fail(code, message, extra = {}) {
  return NextResponse.json({ error: message, code, ...extra }, { status: errorStatus(code) });
}

export async function POST(request) {
  const provider = getEvaluationProvider();
  if (!provider) {
    return fail("not_configured", "AI evaluation is not configured on this server, so Writing cannot be assessed here.");
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("invalid_input", "Request body must be JSON.");
  }
  const { testId, variant, task1, task2, token } = body ?? {};
  const test = resolveTest("writing", testId, token);
  if (!test) return fail("invalid_input", isGeneratedId(testId) ? "This AI-generated test could not be verified (it may be more than 30 days old)." : "Unknown writing test.");
  if (variant !== "academic" && variant !== "general") return fail("invalid_input", "Variant must be academic or general.");
  if (typeof task1 !== "string" || typeof task2 !== "string") return fail("invalid_input", "Both task responses must be text.");
  if (task1.length > MAX_RESPONSE_CHARS || task2.length > MAX_RESPONSE_CHARS) {
    return fail("invalid_input", `Each response must be under ${MAX_RESPONSE_CHARS.toLocaleString()} characters.`);
  }

  const limit = checkRateLimit("writing", clientKey(request), getAIConfig().limits.writingPerHour);
  if (!limit.ok) {
    return fail("local_rate_limited", "You have reached the hourly limit for free Writing evaluations. Please try again later.", {
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  const v = test.variants[variant];
  try {
    const [t1, t2] = await Promise.all([
      evaluateWritingTask({ provider, variant, taskNumber: 1, task: v.task1, response: task1 }),
      evaluateWritingTask({ provider, variant, taskNumber: 2, task: v.task2, response: task2 }),
    ]);
    return NextResponse.json({
      tasks: [t1, t2],
      overall: combineWritingResults(t1, t2),
      evaluator: { provider: provider.name, model: provider.model },
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    if (err instanceof EvaluationError) {
      console.error(`[writing] evaluation failed: ${err.code}`, err.cause?.message ?? "");
      return fail(err.code, err.message);
    }
    console.error("[writing] unexpected error", err?.message);
    return fail("provider_error", "Something went wrong while evaluating your writing.");
  }
}
