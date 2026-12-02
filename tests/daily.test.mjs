import { test } from "node:test";
import assert from "node:assert/strict";
import { DAILY_SLOTS, KEPT_TESTS, addDailyTest, asDailyTest, audioUrls, dayNumber, missingSlot } from "@/lib/tests/daily";
import { toPublicTest } from "@/lib/tests/public";
import { listening1 } from "@/lib/tests/data/listening-1";

/** A recorded daily test built from a ready-made one, as the daily job builds it from a generated test. */
function daily(date, slot) {
  const generated = { ...listening1, id: "gen-listening-x", generated: true };
  const recordings = listening1.sections.map((s) => ({ id: s.id, url: `https://blob.example/${date}-${slot}-${s.id}.mp3`, duration: 300, lines: s.audio.lines }));
  return asDailyTest(generated, { date, slot, script: listening1.script, recordings });
}

test("a daily test has a stable id, its slot, recorded audio and no generated flag", () => {
  const t = daily("2026-12-01", 2);
  assert.equal(t.id, "daily-listening-2026-12-01-2");
  assert.equal(t.script.id, t.id);
  assert.equal(t.title, "Daily Listening Test 2 · 1 December 2026");
  assert.equal(t.generated, undefined);
  assert.equal(t.durationMinutes, 22);
  assert.deepEqual(audioUrls(t), ["part1", "part2", "part3", "part4"].map((p) => `https://blob.example/2026-12-01-2-${p}.mp3`));
  // Stored on the server: the browser gets the recording but no answers or script.
  const pub = toPublicTest(t);
  assert.equal(pub.script, undefined);
  assert.equal(pub.speech, undefined);
  assert.equal(pub.sections[0].audio.src, "https://blob.example/2026-12-01-2-part1.mp3");
  assert.ok(!/"answer":\[/.test(JSON.stringify(pub)));
});

test("only today's and yesterday's tests are kept, so there are never more than four", () => {
  let list = [];
  const removed = [];
  for (const [date, slot] of [["2026-12-01", 1], ["2026-12-01", 2], ["2026-12-02", 1], ["2026-12-02", 2], ["2026-12-03", 1]]) {
    const r = addDailyTest(list, daily(date, slot));
    list = r.tests;
    removed.push(...r.removed.map((t) => t.id));
    assert.ok(list.length <= KEPT_TESTS);
  }
  assert.equal(KEPT_TESTS, 2 * DAILY_SLOTS);
  assert.deepEqual(list.map((t) => t.id), ["daily-listening-2026-12-03-1", "daily-listening-2026-12-02-1", "daily-listening-2026-12-02-2", "daily-listening-2026-12-01-2"]);
  assert.deepEqual(removed, ["daily-listening-2026-12-01-1"]);
  // Writing a slot again replaces it instead of pushing another test out.
  const again = addDailyTest(list, daily("2026-12-03", 1));
  assert.equal(again.tests.length, 4);
  assert.deepEqual(again.removed.map((t) => t.id), ["daily-listening-2026-12-03-1"]);
});

test("the next run fills the first empty slot of the day, then nothing", () => {
  const one = addDailyTest([daily("2026-11-30", 2)], daily("2026-12-01", 1)).tests;
  assert.equal(missingSlot([], "2026-12-01"), 1);
  assert.equal(missingSlot(one, "2026-12-01"), 2);
  const both = addDailyTest(one, daily("2026-12-01", 2)).tests;
  assert.equal(missingSlot(both, "2026-12-01"), null);
  assert.equal(missingSlot(both, "2026-12-02"), 1);
});

test("day numbers advance by one a day, so the two slots never share topics", () => {
  assert.equal(dayNumber("2026-12-02") - dayNumber("2026-12-01"), 1);
});
