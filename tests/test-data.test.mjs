import { test } from "node:test";
import assert from "node:assert/strict";
import { MODULES } from "@/lib/tests/test-data";
import { listeningProblems } from "@/lib/tests/validate";

// Every Listening test, ready-made or daily, must pass the same checks the
// daily job applies before publishing (lib/tests/validate.js).
for (const t of MODULES.listening.tests) {
  test(`${t.id}: numbering, answers, word limits, script references and audio timings`, () => {
    assert.deepEqual(listeningProblems(t), []);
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
