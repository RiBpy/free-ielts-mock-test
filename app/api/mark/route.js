import { NextResponse } from "next/server";
import { isGeneratedId, resolveTest } from "@/lib/tests/resolve";
import { markObjectiveAttempt, validateAnswers } from "@/lib/scoring/mark-objective";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const { module, testId, answers, token } = body ?? {};
  if (module !== "listening" && module !== "reading") {
    return NextResponse.json({ error: "Only Listening and Reading are marked by answer key." }, { status: 400 });
  }
  const test = resolveTest(module, testId, token);
  if (!test) {
    const error = isGeneratedId(testId) ? "This AI-generated test could not be verified (it may be more than 30 days old)." : "Test not found.";
    return NextResponse.json({ error }, { status: 404 });
  }

  const problem = validateAnswers(test, answers);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const marked = markObjectiveAttempt(test, answers);
  // Generated Listening tests are spoken by the browser, so there are no audio files or timings.
  const recorded = Boolean(test.script) && test.sections.every((s) => s.audio?.src);
  return NextResponse.json({
    ...marked,
    transcript: test.script ?? null,
    audio: recorded ? Object.fromEntries(test.sections.map((s) => [s.id, s.audio.src])) : null,
    timings: recorded ? Object.fromEntries(test.sections.map((s) => [s.id, s.audio.lines])) : null,
    passages: test.module === "reading" ? test.sections.map((s) => ({ id: s.id, title: s.title, passage: s.passage })) : null,
    conversionTable: test.conversionTable,
  });
}
