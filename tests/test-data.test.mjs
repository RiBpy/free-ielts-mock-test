import { test } from "node:test";
import assert from "node:assert/strict";
import { MODULES, allNumbers, groupNumbers, scriptLineIndex } from "@/lib/tests/test-data";
import { exceedsLimit } from "@/lib/scoring/answer-check";

const objectiveTests = [...MODULES.listening.tests, ...MODULES.reading.tests];

for (const t of objectiveTests) {
  test(`${t.id}: questions are numbered 1-40 exactly once`, () => {
    const numbers = allNumbers(t);
    assert.equal(numbers.length, t.questionCount);
    assert.deepEqual(numbers, Array.from({ length: t.questionCount }, (_, i) => i + 1));
  });

  test(`${t.id}: every question has an answer and explanation`, () => {
    for (const s of t.sections) {
      for (const g of s.groups) {
        if (g.kind === "multi-select") {
          assert.equal(g.answer.length, g.numbers.length, g.id);
          assert.ok(g.explanation, g.id);
          for (const a of g.answer) assert.ok(g.options.some((o) => o.key === a), `${g.id} answer ${a}`);
          continue;
        }
        for (const q of g.questions) {
          assert.ok(Array.isArray(q.answer) && q.answer.length > 0, `Q${q.number} answer`);
          assert.ok(q.explanation, `Q${q.number} explanation`);
          if (g.inputType === "text") {
            for (const a of q.answer) {
              assert.ok(!exceedsLimit(a, g.wordLimit), `Q${q.number} accepted answer "${a}" exceeds ${g.wordLimitLabel}`);
            }
          } else {
            const keys = (g.options ?? q.options ?? (g.optionKeys ?? []).map((k) => ({ key: k }))).map((o) => o.key);
            for (const a of q.answer) assert.ok(keys.includes(a), `Q${q.number} answer ${a} not among options ${keys}`);
          }
        }
        if (g.kind === "completion" || g.kind === "summary-box") {
          const text = g.lines.join("\n");
          for (const n of groupNumbers(g)) assert.ok(text.includes(`{${n}}`), `gap {${n}} missing in ${g.id}`);
        }
      }
    }
  });
}

test("reading evidence quotes appear verbatim in the passage", () => {
  for (const t of MODULES.reading.tests) {
    for (const s of t.sections) {
      const text = s.passage.paragraphs.map((p) => p.text).join("\n");
      for (const g of s.groups) {
        for (const q of g.questions) {
          assert.ok(text.includes(q.evidence), `Q${q.number}: evidence not found: "${q.evidence}"`);
          if (g.inputType === "text") {
            const ev = q.evidence.toLowerCase();
            assert.ok(q.answer.some((a) => ev.includes(a.toLowerCase())), `Q${q.number}: answer not in evidence`);
          }
        }
      }
    }
  }
});

// Questions marked spokenDifferently are spelled letter by letter, or said in
// words but written as numbers, so the answer does not appear in the line text.
test("listening references point to real script lines that contain text answers", () => {
  for (const t of MODULES.listening.tests) {
    const index = scriptLineIndex(t.script);
    for (const s of t.sections) {
      for (const g of s.groups) {
        const items = g.kind === "multi-select" ? [g] : g.questions;
        for (const q of items) {
          for (const ref of [q.ref, ...(q.refs ?? [])]) {
            assert.ok(index[ref], `${g.id}: unknown ref ${ref}`);
            assert.equal(index[ref].partId, s.id, `${ref} is not in ${s.id}`);
            // Daily tests are read aloud by the browser, so they have no recorded timings.
            if (!s.audio.tts) assert.ok(s.audio.lines[ref] !== undefined, `${ref} has no audio timing`);
          }
          if (g.inputType === "text") {
            const line = index[q.ref].text.toLowerCase();
            assert.ok(
              q.answer.some((a) => line.includes(a.toLowerCase())) || q.spokenDifferently,
              `Q${q.number}: no accepted answer appears in line ${q.ref}`,
            );
          }
        }
      }
    }
  }
});
