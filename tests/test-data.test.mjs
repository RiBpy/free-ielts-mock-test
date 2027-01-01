import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { MODULES } from "@/lib/tests/test-data";
import { listeningProblems } from "@/lib/tests/validate";
import { examinerAudioSrc, examinerLines, findSpeakingQuestion, speakingSteps } from "@/lib/tests/speaking";
import { ESSAY_TYPE_LABELS } from "@/lib/tests/data/writing-1";

// Every Listening test, ready-made or daily, must pass the same checks the
// daily job applies before publishing (lib/tests/validate.js).
for (const t of MODULES.listening.tests) {
  test(`${t.id}: numbering, answers, word limits, script references and audio timings`, () => {
    assert.deepEqual(listeningProblems(t), []);
  });
}

for (const t of MODULES.speaking.tests) {
  test(`${t.id}: three parts, unique ids and a recording for every line the examiner says`, () => {
    assert.deepEqual(t.parts.map((p) => p.id), ["part1", "part2", "part3"]);
    assert.equal(t.parts[0].questions.length, 6);
    assert.equal(t.parts[1].cueCard.bullets.length, 3);
    assert.match(t.parts[1].cueCard.closing, /^and explain .*\.$/);
    assert.equal(t.parts[2].questions.length, 5);
    const lines = examinerLines(t);
    assert.equal(new Set(lines.map((l) => l.id)).size, lines.length, "line ids are unique");
    for (const line of lines) {
      const file = new URL(`../public${examinerAudioSrc(t.id, line.id)}`, import.meta.url);
      assert.ok(existsSync(file) && statSync(file).size > 2000, `no recording for ${line.id}`);
    }
    for (const step of speakingSteps(t).filter((s) => s.kind !== "intro")) assert.ok(findSpeakingQuestion(t, step.id), step.id);
  });
}

const flatten = (figure) => (figure.kind === "mixed" ? figure.figures : [figure]);

for (const t of MODULES.writing.tests) {
  test(`${t.id}: both versions have two complete tasks, and the figure's data is sound`, () => {
    for (const v of Object.values(t.variants)) {
      assert.equal(v.task1.minWords, 150);
      assert.equal(v.task2.minWords, 250);
      assert.ok(ESSAY_TYPE_LABELS[v.task2.type], v.task2.type);
      assert.match(v.task2.prompt, /Give reasons for your answer and include any relevant examples/);
    }
    const letter = t.variants.general.task1;
    assert.equal(letter.prompt.match(/^• /gm).length, 3);
    assert.equal(/Dear Sir or Madam,$/.test(letter.prompt), letter.register === "formal");
    for (const f of flatten(t.variants.academic.task1.figure)) {
      if (f.series) for (const s of f.series) assert.equal(s.values.length, f.categories.length, `${f.title}: ${s.name}`);
      if (f.max) assert.ok(Math.max(...f.series.flatMap((s) => s.values)) <= f.max, "the axis covers every value");
      if (f.kind === "pie") for (const s of f.series) assert.equal(s.values.reduce((a, b) => a + b, 0), 100, `${f.title}: ${s.name} adds up to 100%`);
      if (f.kind === "table") for (const r of f.rows) assert.equal(r.length, f.columns.length);
      if (f.kind === "process") assert.ok(f.steps.length <= 9, "the diagram has room for nine steps");
      if (f.kind === "map") {
        for (const m of f.maps) for (const { label } of m.features) assert.ok(!label || m.description.toLowerCase().includes(label.toLowerCase()), `${m.name}: "${label}" is missing from the description`);
      }
    }
  });
}

test("the checks catch a broken test", () => {
  const t = structuredClone(MODULES.listening.tests.at(-1));
  const q = t.sections[0].groups[0].questions[0];
  q.answer = ["a phrase that is far too long for the limit"];
  q.ref = "nowhere";
  delete t.sections[3].audio.src;
  const problems = listeningProblems(t).join("\n");
  assert.match(problems, /exceeds/);
  assert.match(problems, /unknown script line nowhere/);
  assert.match(problems, /part4 has no recorded audio/);
});
