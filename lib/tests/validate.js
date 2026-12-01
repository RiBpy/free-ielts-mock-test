import { allNumbers, groupNumbers, scriptLineIndex } from "./test-data";
import { exceedsLimit } from "@/lib/scoring/answer-check";

/**
 * Structural checks for a Listening test. Returns a list of problems (empty
 * when the test is sound). Used by the test suite for every test, and by the
 * daily job before a test is published.
 */
export function listeningProblems(t) {
  const problems = [];
  const fail = (msg) => problems.push(`${t.id}: ${msg}`);

  const numbers = allNumbers(t);
  const expected = Array.from({ length: t.questionCount }, (_, i) => i + 1);
  if (numbers.join(",") !== expected.join(",")) fail(`questions are not numbered 1-${t.questionCount} exactly once`);

  const index = t.script ? scriptLineIndex(t.script) : {};
  for (const s of t.sections) {
    if (!s.audio?.src || !(s.audio.duration > 0)) fail(`${s.id} has no recorded audio`);
    for (const g of s.groups) {
      const items = g.kind === "multi-select" ? [g] : g.questions;
      if (g.kind === "multi-select") {
        if (g.answer.length !== g.numbers.length) fail(`${g.id}: needs ${g.numbers.length} answers`);
        for (const a of g.answer) if (!g.options.some((o) => o.key === a)) fail(`${g.id}: answer ${a} is not an option`);
      }
      for (const q of g.kind === "multi-select" ? [] : g.questions) {
        if (!Array.isArray(q.answer) || !q.answer.length) fail(`Q${q.number} has no answer`);
        if (g.inputType === "text") {
          for (const a of q.answer ?? []) if (exceedsLimit(a, g.wordLimit)) fail(`Q${q.number}: "${a}" exceeds ${g.wordLimitLabel}`);
        } else {
          const keys = (g.options ?? q.options ?? (g.optionKeys ?? []).map((k) => ({ key: k }))).map((o) => o.key);
          for (const a of q.answer ?? []) if (!keys.includes(a)) fail(`Q${q.number}: answer ${a} is not among ${keys.join(",")}`);
        }
      }
      if (g.kind === "completion") {
        const text = g.lines.join("\n");
        for (const n of groupNumbers(g)) if (!text.includes(`{${n}}`)) fail(`gap {${n}} is missing in ${g.id}`);
      }
      for (const q of items) {
        const label = q.number ? `Q${q.number}` : g.id;
        if (!q.explanation) fail(`${label} has no explanation`);
        for (const ref of [q.ref, ...(q.refs ?? [])]) {
          if (!index[ref]) {
            fail(`${label}: unknown script line ${ref}`);
            continue;
          }
          if (index[ref].partId !== s.id) fail(`${label}: line ${ref} is not in ${s.id}`);
          if (s.audio?.lines?.[ref] === undefined) fail(`${label}: line ${ref} has no audio timing`);
        }
        if (g.inputType === "text" && index[q.ref]) {
          const line = index[q.ref].text.toLowerCase();
          if (!q.spokenDifferently && !q.answer.some((a) => line.includes(a.toLowerCase()))) fail(`${label}: no accepted answer appears in line ${q.ref}`);
        }
      }
    }
  }
  return problems;
}
