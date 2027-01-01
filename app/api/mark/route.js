import { NextResponse } from "next/server";
import { getTest } from "@/lib/tests/test-data";
import { markObjectiveAttempt, validateAnswers } from "@/lib/scoring/mark-objective";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const { module, testId, answers } = body ?? {};
  if (module !== "listening") {
    return NextResponse.json({ error: "Only Listening is marked by answer key." }, { status: 400 });
  }
  const test = getTest(module, testId);
  if (!test) return NextResponse.json({ error: "Test not found." }, { status: 404 });

  const problem = validateAnswers(test, answers);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const marked = markObjectiveAttempt(test, answers);
  // Tests without recordings are spoken by the browser, so there are no audio files or timings.
  const recorded = Boolean(test.script) && test.sections.every((s) => s.audio?.src);
  return NextResponse.json({
    ...marked,
    transcript: test.script ?? null,
    audio: recorded ? Object.fromEntries(test.sections.map((s) => [s.id, s.audio.src])) : null,
    timings: recorded ? Object.fromEntries(test.sections.map((s) => [s.id, s.audio.lines])) : null,
    conversionTable: test.conversionTable,
  });
}
