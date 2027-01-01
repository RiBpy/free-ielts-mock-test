import { test } from "node:test";
import assert from "node:assert/strict";
import { SPEAKING_SAMPLES, WRITING_SECTIONS, countWords, findSpeakingSample, findWritingSample, markPhrases, speakingAnswers } from "@/lib/samples";

const WRITING = WRITING_SECTIONS.flatMap((section) => section.items.map((item) => ({ section, item })));

/** Each phrase must appear in the answers, so that it can be marked there, and must come with a meaning. */
function checkPhrases(phrases, text) {
  for (const [words, meaning] of phrases) {
    assert.ok(text.includes(words), `"${words}" is not in the answer`);
    assert.ok(meaning?.length > 3, `"${words}" has no meaning`);
  }
}

for (const { section, item } of WRITING) {
  test(`writing sample ${item.id}: complete, long enough and not padded`, () => {
    assert.ok(item.title && item.type && item.question);
    assert.equal(item.ideas.length, 4);
    assert.equal(item.phrases.length, 4);
    const answer = item.answer.join("\n");
    const words = countWords(answer);
    assert.ok(words >= section.minWords, `${words} words is under the minimum`);
    assert.ok(words <= section.minWords * 1.45, `${words} words is too long to be a realistic answer`);
    checkPhrases(item.phrases, answer);
    if (section.id === "reports") assert.ok(item.figure, "has a figure");
    if (section.id === "essays") {
      assert.ok(item.task.endsWith("?") || item.task.endsWith("."));
      assert.match(item.answer.at(-1), /^In conclusion, /);
    }
    if (section.id === "letters") {
      assert.equal(item.bullets.length, 3);
      const formal = item.opening === "Dear Sir or Madam,";
      assert.equal(item.type === "Formal letter", formal);
      assert.equal(item.answer[0] === "Dear Sir or Madam,", formal);
      assert.equal(item.answer.at(-1).startsWith("Yours faithfully,"), formal);
    }
  });
}

const flatten = (figure) => (figure.kind === "mixed" ? figure.figures : [figure]);

for (const item of WRITING_SECTIONS[0].items) {
  test(`figure for ${item.id}: the data is sound`, () => {
    for (const f of flatten(item.figure)) {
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

/** Figures in the data, in the forms an answer may use them. */
function numbersIn(figure) {
  const out = new Set();
  for (const f of flatten(figure)) {
    for (const c of [...(f.categories ?? []), ...(f.columns ?? []), ...(f.maps ?? []).map((m) => m.name)]) for (const n of String(c).match(/\d+/g) ?? []) out.add(Number(n));
    for (const v of [...(f.series ?? []).flatMap((s) => s.values), ...(f.rows ?? []).flat()]) if (!Number.isNaN(Number(v))) out.add(Number(v)).add(Number(v) * 1000);
    for (const s of f.steps ?? []) for (const n of s.detail?.match(/\d+/g) ?? []) out.add(Number(n));
  }
  return out;
}

test("every number in a Task 1 report comes from its figure", () => {
  // Worked out from the data: 250,000 to 260,000; 22 - 10 hours; 920,000 - 20,000 and 480,000 - 410,000 books.
  const WORKED_OUT = { "museum-visitors": [10000, 18], "leisure-time": [12], "library-use": [900000, 70000] };
  for (const item of WRITING_SECTIONS[0].items) {
    const known = numbersIn(item.figure);
    for (const year of item.question.match(/\d{4}/g) ?? []) known.add(Number(year));
    for (const raw of item.answer.join(" ").match(/\d+(?:,\d{3})*/g) ?? []) {
      const n = Number(raw.replaceAll(",", ""));
      assert.ok(known.has(n) || WORKED_OUT[item.id]?.includes(n), `${item.id}: ${raw} is not in the figure`);
    }
  }
});

for (const set of SPEAKING_SAMPLES) {
  test(`speaking set ${set.id}: three parts, each question answered at a natural length`, () => {
    assert.deepEqual(set.part1.map((t) => t.questions.length), [3, 3]);
    assert.equal(set.part2.bullets.length, 3);
    assert.match(set.part2.closing, /^and explain .*\.$/);
    assert.equal(set.part2.notes.length, 4);
    assert.equal(set.part3.length, 8);
    for (const { q, a } of [...set.part1.flatMap((t) => t.questions), set.part2.roundOff, ...set.part3]) {
      assert.match(q, /[?]$/);
      const words = countWords(a);
      assert.ok(words >= 25 && words <= 110, `${words} words for: ${q}`);
    }
    // One to two minutes at a normal speaking rate.
    const talk = countWords(set.part2.answer.join(" "));
    assert.ok(talk >= 200 && talk <= 320, `the long turn has ${talk} words`);
    assert.equal(set.phrases.length, 6);
    checkPhrases(set.phrases, speakingAnswers(set).map((x) => x.a).join("\n"));
  });
}

test("addresses are unique and lead to the right sample", () => {
  const ids = WRITING.map((w) => w.item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => /^[a-z0-9-]+$/.test(id)));
  const second = findWritingSample(ids[1]);
  assert.equal(second.item.id, ids[1]);
  assert.equal(second.previous.id, ids[0]);
  assert.equal(second.next.id, ids[2]);
  assert.equal(findWritingSample(ids[0]).previous, null);
  assert.equal(findSpeakingSample(SPEAKING_SAMPLES.at(-1).id).next, null);
  assert.equal(findWritingSample("nothing-here"), null);
});

test("no question or answer appears twice", () => {
  const all = [...WRITING.flatMap((w) => [w.item.question, ...w.item.answer.slice(1, -1)]), ...SPEAKING_SAMPLES.flatMap((s) => speakingAnswers(s).flatMap((x) => [x.a]))];
  assert.equal(new Set(all).size, all.length);
});

test("phrases are marked where they are used, and the text is unchanged", () => {
  const text = "As a result, costs (which are high) rose. As a result, we left.";
  const pieces = markPhrases(text, [["As a result", ""], ["(which are high)", ""]]);
  assert.equal(pieces.map((p) => p.text).join(""), text);
  assert.deepEqual(pieces.filter((p) => p.phrase).map((p) => p.text), ["As a result", "(which are high)", "As a result"]);
  assert.deepEqual(markPhrases("plain", []), [{ text: "plain", phrase: false }]);
});
