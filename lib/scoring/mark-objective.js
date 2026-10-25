import { markTest } from "./answer-check";
import { rawToBand } from "./ielts-bands";
import { groupNumbers, scriptLineIndex } from "@/lib/tests/test-data";

/** Text shown for a question in the report, e.g. the note line containing its gap. */
function promptFor(group, number) {
  const q = group.questions.find((x) => x.number === number);
  if (q?.prompt) return q.prompt;
  if (group.kind === "multi-select") return group.prompt;
  const line = group.lines?.find((l) => l.includes(`{${number}}`));
  if (!line) return "";
  if (group.kind === "summary-box") {
    // Return only the sentence that contains the gap.
    const sentence = line.split(/(?<=\.)\s+/).find((s) => s.includes(`{${number}}`)) ?? line;
    return sentence.replace(/\{(\d+)\}/g, (_, n) => (Number(n) === number ? "______" : "…"));
  }
  return line.replace(/^## /, "").replace(/\{(\d+)\}/g, (_, n) => (Number(n) === number ? "______" : "…"));
}

function optionText(group, question, key) {
  const options = group.options ?? question?.options;
  return options?.find((o) => o.key === key)?.text ?? null;
}

/**
 * Marks a Listening or Reading attempt and returns everything the report
 * needs. Runs on the server so answer keys never reach the browser early.
 */
export function markObjectiveAttempt(test, answers) {
  const { raw, total, results } = markTest(test, answers);
  const lines = test.script ? scriptLineIndex(test.script) : null;

  const detailed = results.map((r) => {
    const section = test.sections.find((s) => s.id === r.sectionId);
    const group = section.groups.find((g) => g.id === r.groupId);
    const question = group.questions.find((q) => q.number === r.number);
    const source = group.kind === "multi-select" ? group : question;
    const isLetter = group.inputType === "choice" && group.kind !== "tfng" && group.kind !== "ynng";

    const item = {
      number: r.number,
      sectionId: section.id,
      sectionTitle: section.title,
      groupTitle: group.title,
      kind: group.kind,
      prompt: promptFor(group, r.number),
      userAnswer: r.userAnswer,
      userAnswerText: isLetter && r.userAnswer ? optionText(group, question, r.userAnswer) : null,
      correctAnswers: r.correctAnswers,
      correctAnswerTexts: isLetter ? r.correctAnswers.map((k) => optionText(group, question, k)) : null,
      isCorrect: r.isCorrect,
      note: r.note,
      explanation: source.explanation,
    };

    if (lines) {
      const refs = source.refs ?? [source.ref];
      item.evidence = refs.map((ref) => ({
        speaker: lines[ref].speaker,
        ...(lines[ref].gender && { gender: lines[ref].gender }),
        text: lines[ref].text,
        partId: section.id,
        time: section.audio?.lines?.[ref],
      }));
    } else if (source.evidence) {
      item.evidence = [{ text: source.evidence }];
    }
    return item;
  });

  const band = rawToBand(raw, test.conversionTable);
  return { raw, total, band, results: detailed };
}

export function validateAnswers(test, answers) {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) return "Answers must be an object.";
  const valid = new Set(test.sections.flatMap((s) => s.groups.flatMap(groupNumbers)).map(String));
  for (const [key, value] of Object.entries(answers)) {
    if (!valid.has(key)) return `Unknown question number: ${key}`;
    if (typeof value === "string") {
      if (value.length > 120) return `Answer ${key} is too long.`;
    } else if (Array.isArray(value)) {
      if (value.length > 5 || value.some((v) => typeof v !== "string" || v.length > 5)) return `Answer ${key} is invalid.`;
    } else if (value !== null) {
      return `Answer ${key} has an invalid type.`;
    }
  }
  return null;
}
