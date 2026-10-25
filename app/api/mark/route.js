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
  if (module !== "listening" && module !== "reading") {
    return NextResponse.json({ error: "Only Listening and Reading are marked by answer key." }, { status: 400 });
  }
  const test = getTest(module, testId);
  if (!test) return NextResponse.json({ error: "Test not found." }, { status: 404 });

  const problem = validateAnswers(test, answers);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const marked = markObjectiveAttempt(test, answers);
  return NextResponse.json({
    ...marked,
    transcript: test.script ?? null,
    audio: test.script ? Object.fromEntries(test.sections.map((s) => [s.id, s.audio.src])) : null,
    timings: test.script ? Object.fromEntries(test.sections.map((s) => [s.id, s.audio.lines])) : null,
    passages: test.module === "reading" ? test.sections.map((s) => ({ id: s.id, title: s.title, passage: s.passage })) : null,
    conversionTable: test.conversionTable,
  });
}
