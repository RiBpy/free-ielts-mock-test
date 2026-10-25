import { test } from "node:test";
import assert from "node:assert/strict";
import { rawToBand, roundToHalfBand, writingOverall, speakingOverall, taskBand, overallBand } from "@/lib/scoring/ielts-bands";
import { normalizeAnswer, exceedsLimit, isAcceptedText, markGroup } from "@/lib/scoring/answer-check";

test("half-band rounding follows the .25/.75 convention", () => {
  assert.equal(roundToHalfBand(6.125), 6);
  assert.equal(roundToHalfBand(6.25), 6.5);
  assert.equal(roundToHalfBand(6.625), 6.5);
  assert.equal(roundToHalfBand(6.75), 7);
  assert.equal(roundToHalfBand(7), 7);
});

test("raw score conversion", () => {
  assert.equal(rawToBand(40, "listening"), 9);
  assert.equal(rawToBand(30, "listening"), 7);
  assert.equal(rawToBand(29, "listening"), 6.5);
  assert.equal(rawToBand(9, "listening"), null);
  assert.equal(rawToBand(30, "reading-academic"), 7);
  assert.equal(rawToBand(30, "reading-general"), 6);
  assert.throws(() => rawToBand(41, "listening"));
});

test("writing overall weights Task 2 double", () => {
  // Task 1 mean 5, Task 2 mean 7 -> (5 + 14) / 3 = 6.33 -> 6.5
  assert.equal(writingOverall([5, 5, 5, 5], [7, 7, 7, 7]), 6.5);
  // Task 1 mean 7, Task 2 mean 5 -> (7 + 10) / 3 = 5.67 -> 5.5
  assert.equal(writingOverall([7, 7, 7, 7], [5, 5, 5, 5]), 5.5);
  assert.equal(writingOverall([6, 6, 6], [6, 6, 6, 6]), null);
});

test("task band is the rounded mean of four whole-band criteria", () => {
  assert.equal(taskBand([6, 6, 7, 6]), 6.5); // 6.25 -> 6.5
  assert.equal(taskBand([6, 6, 6, 7]), 6.5);
  assert.equal(taskBand([5, 6, 6, 6]), 6); // 5.75 -> 6
  assert.equal(taskBand([6, 6, 6.5, 6]), null);
});

test("speaking and overall", () => {
  assert.equal(speakingOverall([6, 7, 6, 6]), 6.5);
  assert.equal(speakingOverall([6, 6, 6, 7]), 6.5);
  assert.equal(speakingOverall([6, 6, 6, 6]), 6);
  assert.equal(overallBand([6.5, 6.5, 5, 7]), 6.5); // 6.25 -> 6.5
  assert.equal(overallBand([6.5, 6, 5.5, 6.5]), 6); // 6.125 -> 6
});

test("answer normalisation and word limits", () => {
  assert.equal(normalizeAnswer("  The Boathouse. "), "the boathouse");
  assert.equal(normalizeAnswer("1,500"), "1500");
  assert.ok(isAcceptedText("BOATHOUSE", ["boathouse"]));
  assert.ok(!isAcceptedText("boat", ["boathouse"]));
  assert.ok(!exceedsLimit("9.30", { words: 1, number: true }));
  assert.ok(!exceedsLimit("14 July", { words: 1, number: true }));
  assert.ok(exceedsLimit("the Supreme Court", { words: 2, number: false }));
  assert.ok(exceedsLimit("big lake", { words: 1, number: true }));
});

test("multi-select groups score one mark per correct letter", () => {
  const group = { kind: "multi-select", numbers: [21, 22], answer: ["B", "D"], questions: [] };
  const r1 = markGroup(group, { 21: ["D", "B"] });
  assert.deepEqual(r1.map((r) => r.isCorrect), [true, true]);
  const r2 = markGroup(group, { 21: ["B", "C"] });
  assert.deepEqual(r2.map((r) => r.isCorrect), [true, false]);
  const r3 = markGroup(group, {});
  assert.deepEqual(r3.map((r) => r.isCorrect), [false, false]);
});
