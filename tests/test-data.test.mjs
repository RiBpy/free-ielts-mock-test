import { test } from "node:test";
import assert from "node:assert/strict";
import { MODULES, getTest } from "@/lib/tests/test-data";
import { toPublicTest } from "@/lib/tests/public";
import { listeningProblems } from "@/lib/tests/validate";

// Every Listening test, ready-made or daily, must pass the same checks the
// daily job applies before publishing (lib/tests/validate.js).
for (const t of MODULES.listening.tests) {
  test(`${t.id}: numbering, answers, word limits, script references and audio timings`, () => {
    assert.deepEqual(listeningProblems(t), []);
  });
}

test("Listening is the only test", () => {
  assert.deepEqual(Object.keys(MODULES), ["listening"]);
  assert.equal(getTest("writing", "writing-1"), null);
  assert.equal(getTest("speaking", "speaking-1"), null);
});

test("public tests contain no answers, explanations or transcripts", () => {
  for (const t of [...MODULES.listening.tests, ...MODULES.listening.unlisted]) {
    const json = JSON.stringify(toPublicTest(t));
    assert.ok(!json.includes('"explanation"'), `${t.id} leaks explanations`);
    assert.ok(!json.includes('"evidence"'), `${t.id} leaks evidence`);
    assert.ok(!/"answer":\[/.test(json), `${t.id} leaks answers`);
    assert.ok(!json.includes('"script"'), `${t.id} leaks the transcript`);
  }
});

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
