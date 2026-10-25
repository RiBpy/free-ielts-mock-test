import { NextResponse } from "next/server";
import { getEvaluationProvider } from "@/lib/ai/provider";
import { getPronunciationAssessor } from "@/lib/ai/pronunciation";
import { getAIConfig } from "@/lib/ai/config";
import { evaluateSpeaking, prepareSpeakingResponses } from "@/lib/ai/evaluate-speaking";
import { EvaluationError, errorStatus } from "@/lib/ai/errors";
import { checkRateLimit, clientKey } from "@/lib/server/rate-limit";
import { isGeneratedId, resolveTest } from "@/lib/tests/resolve";
import { findSpeakingQuestion } from "@/lib/tests/speaking";

export const maxDuration = 300;

function fail(code, message) {
  return NextResponse.json({ error: message, code }, { status: errorStatus(code) });
}

function validWords(words) {
  return (
    Array.isArray(words) &&
    words.length <= 2000 &&
    words.every((w) => w && typeof w.word === "string" && w.word.length <= 64 && Number.isFinite(w.start) && Number.isFinite(w.end))
  );
}

export async function POST(request) {
  const provider = getEvaluationProvider();
  if (!provider) return fail("not_configured", "AI evaluation is not configured on this server.");

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("invalid_input", "Request body must be JSON.");
  }
  const test = resolveTest("speaking", body?.testId, body?.token);
  if (!test) return fail("invalid_input", isGeneratedId(body?.testId) ? "This AI-generated test could not be verified (it may be more than 30 days old)." : "Unknown speaking test.");
  const responses = body.responses;
  if (!Array.isArray(responses) || responses.length === 0 || responses.length > 30) return fail("invalid_input", "No responses were provided.");
  for (const r of responses) {
    if (typeof r?.id !== "string" || !findSpeakingQuestion(test, r.id)) return fail("invalid_input", "Unknown question in responses.");
    if (r.transcript != null && (typeof r.transcript !== "string" || r.transcript.length > 6000)) return fail("invalid_input", "Invalid transcript.");
    if (r.words != null && !validWords(r.words)) return fail("invalid_input", "Invalid word timings.");
    if (!Number.isFinite(r.durationSec) || r.durationSec < 0 || r.durationSec > 200) return fail("invalid_input", "Invalid recording duration.");
  }

  const limit = checkRateLimit("speaking", clientKey(request), getAIConfig().limits.speakingPerHour);
  if (!limit.ok) return fail("local_rate_limited", "You have reached the hourly limit for free Speaking evaluations. Please try again later.");

  const prepared = prepareSpeakingResponses(test, responses);
  const pronunciationAvailable = Boolean(getPronunciationAssessor()) && prepared.every((r) => !r.transcript || r.pronunciation);
  try {
    const result = await evaluateSpeaking({ provider, prepared, pronunciationAvailable });
    return NextResponse.json({
      ...result,
      responses: prepared.map(({ pronunciation, ...r }) => r),
      evaluator: { provider: provider.name, model: provider.model },
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    if (err instanceof EvaluationError) {
      console.error(`[speaking] evaluation failed: ${err.code}`);
      return fail(err.code, err.message);
    }
    console.error("[speaking] unexpected error", err?.message);
    return fail("provider_error", "Something went wrong while evaluating your speaking.");
  }
}
