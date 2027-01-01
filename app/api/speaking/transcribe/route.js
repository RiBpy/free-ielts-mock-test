import { NextResponse } from "next/server";
import { getTranscriber } from "@/lib/ai/transcription";
import { getPronunciationAssessor } from "@/lib/ai/pronunciation";
import { getAIConfig } from "@/lib/ai/config";
import { EvaluationError, errorStatus } from "@/lib/ai/errors";
import { checkRateLimit, clientKey } from "@/lib/server/rate-limit";
import { resolveTest } from "@/lib/tests/resolve";
import { findSpeakingQuestion } from "@/lib/tests/speaking";

export const maxDuration = 120;

const MAX_BYTES = 4 * 1024 * 1024; // keeps uploads under common serverless body limits
const EXTENSIONS = { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-m4a": "m4a" };

function fail(code, message) {
  return NextResponse.json({ error: message, code }, { status: errorStatus(code) });
}

/**
 * Transcribes one recorded answer. The audio is forwarded to the configured
 * transcription provider and is not stored or logged by this application.
 */
export async function POST(request) {
  const transcriber = getTranscriber();
  if (!transcriber) return fail("not_configured", "Speech transcription is not configured on this server.");

  let form;
  try {
    form = await request.formData();
  } catch {
    return fail("invalid_input", "Expected a multipart form upload.");
  }
  const file = form.get("file");
  const testId = form.get("testId");
  const responseId = form.get("responseId");
  const test = resolveTest("speaking", testId, form.get("token"));
  if (!test || typeof responseId !== "string" || !findSpeakingQuestion(test, responseId)) return fail("invalid_input", "Unknown test or question.");
  if (!file || typeof file === "string") return fail("invalid_input", "No recording was uploaded.");
  if (file.size === 0) return fail("invalid_input", "The recording is empty.");
  if (file.size > MAX_BYTES) return fail("invalid_input", "The recording is too large to upload.");
  const baseType = (file.type || "").split(";")[0];
  const ext = EXTENSIONS[baseType];
  if (!ext) return fail("invalid_input", "Unsupported audio format.");

  const limit = checkRateLimit("transcribe", clientKey(request), getAIConfig().limits.transcriptionsPerHour);
  if (!limit.ok) return fail("local_rate_limited", "Too many recordings have been transcribed from this connection. Please try again later.");

  try {
    const result = await transcriber.transcribe({ file, filename: `answer.${ext}` });
    const assessor = getPronunciationAssessor();
    const pronunciation = assessor ? await assessor.assess({ file, filename: `answer.${ext}`, words: result.words }) : null;
    return NextResponse.json({ responseId, ...result, pronunciation });
  } catch (err) {
    if (err instanceof EvaluationError) {
      console.error(`[transcribe] failed: ${err.code}`);
      return fail(err.code, err.message);
    }
    console.error("[transcribe] unexpected error", err?.message);
    return fail("provider_error", "The recording could not be transcribed.");
  }
}
