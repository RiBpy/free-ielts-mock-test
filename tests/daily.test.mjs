import { test } from "node:test";
import assert from "node:assert/strict";
import { DAILY_KEEP, addDailyTest, asDailyTest } from "@/lib/tests/daily";
import { toPublicTest } from "@/lib/tests/public";

const generated = () => ({
  id: "gen-listening-abc",
  module: "listening",
  generated: true,
  title: "AI Listening Test · 1 Dec 2026",
  summary: "s",
  script: { id: "gen-listening-abc", parts: [{ id: "part1", lines: [{ id: "p1-01", speaker: "A", gender: "female", text: "Hello." }] }] },
  sections: [{ id: "part1", audio: { tts: true, duration: 60, lines: {} }, groups: [{ id: "g", questions: [{ number: 1, answer: ["x"], ref: "p1-01", explanation: "e" }] }] }],
});

test("a generated test becomes the day's test with a stable id", () => {
  const t = asDailyTest(generated(), "2026-12-01");
  assert.equal(t.id, "daily-listening-2026-12-01");
  assert.equal(t.script.id, t.id);
  assert.equal(t.daily, "2026-12-01");
  assert.equal(t.title, "Daily Listening Test · 1 December 2026");
  assert.equal(t.generated, undefined);
  // Stored on the server: the browser gets the words to speak but no answers.
  const pub = toPublicTest(t);
  assert.ok(pub.speech);
  assert.equal(pub.script, undefined);
  assert.equal(pub.sections[0].groups[0].questions[0].answer, undefined);
});

test(`only the newest ${DAILY_KEEP} daily tests are kept, newest first`, () => {
  let list = [];
  const removed = [];
  for (const date of ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]) {
    const r = addDailyTest(list, asDailyTest(generated(), date));
    list = r.tests;
    removed.push(...r.removed);
  }
  assert.deepEqual(list.map((t) => t.daily), ["2026-12-05", "2026-12-04", "2026-12-03"]);
  assert.deepEqual(removed, ["daily-listening-2026-12-01", "daily-listening-2026-12-02"]);
});

test("writing a day's test again replaces it", () => {
  const first = addDailyTest([], { ...asDailyTest(generated(), "2026-12-01"), summary: "old" }).tests;
  const { tests, removed } = addDailyTest(first, { ...asDailyTest(generated(), "2026-12-01"), summary: "new" });
  assert.deepEqual(tests.map((t) => t.summary), ["new"]);
  assert.deepEqual(removed, []);
});
