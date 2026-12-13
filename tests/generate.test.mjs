import { test } from "node:test";
import assert from "node:assert/strict";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GENERATORS } from "@/lib/ai/generate";
import { generateListeningTest } from "@/lib/ai/generate/listening";
import { GenerationProblem } from "@/lib/ai/generate/shared";
import { LISTENING_PART1 } from "@/lib/ai/generate/topics";
import { LAYOUTS } from "@/lib/ai/generate/listening";
import { stripOptionLetters } from "@/lib/ai/generate/shared";
import { allNumbers, groupNumbers, scriptLineIndex } from "@/lib/tests/test-data";
import { exceedsLimit } from "@/lib/scoring/answer-check";
import { markObjectiveAttempt } from "@/lib/scoring/mark-objective";
import { sealTest, openTest } from "@/lib/tests/sealed";
import { toPublicTest } from "@/lib/tests/public";

/* ---------- Canned AI output, chosen by what the prompt asks for ---------- */

const WORDS = ["apple", "river", "garden", "ticket", "museum", "bridge", "candle", "forest", "harbour", "island", "jacket", "kitchen", "ladder", "market", "needle", "orchard", "pencil", "rocket", "saddle", "tunnel", "violin", "window", "yogurt", "basket", "copper", "dolphin", "engine", "feather", "glacier", "helmet"];
const LETTERS = "ABCDEFGH".split("");

/**
 * Canned AI output for any layout: every answer is said in its own line. Part 1
 * opens with three special cases: a surname, a time said in words (its digit
 * form is the only answer within the word limit) and a wrong line reference.
 */
function fakePart(partNo, layout) {
  const speakers = partNo === 2 || partNo === 4 ? [{ name: partNo === 4 ? "Lecturer" : "Sam", gender: "male" }] : [{ name: "Ana", gender: "female" }, { name: "Tom", gender: "male" }];
  const raw = { title: `Topic of part ${partNo}`, context: "A context sentence", narratorIntro: "You will hear something", speakers };
  let w = 0;
  layout.sections.forEach((blocks, si) => {
    const script = [];
    const say = (text, speaker = speakers[script.length % speakers.length].name) => script.push({ speaker, text });
    const section = { script };
    blocks.forEach((block, bi) => {
      const key = `q${bi + 1}`;
      if (["form", "notes", "sentences"].includes(block.type)) {
        const gaps = [];
        for (let i = 0; i < block.count; i++) {
          let answers;
          let line;
          if (partNo === 1 && si === 0 && bi === 0 && i === 0) {
            say("Hello, how can I help?", "Ana");
            line = say("Hi, my name is Tom Baxter.", "Tom");
            answers = ["Baxter"];
          } else if (partNo === 1 && si === 0 && bi === 0 && i === 1) {
            line = say("We start at nine thirty.");
            answers = ["9.30", "nine thirty"];
          } else if (partNo === 1 && si === 0 && bi === 0 && i === 2) {
            say("We'll ride round the reservoir.");
            line = say("Sorry, I mean the lake.") - 1; // deliberately one line too early
            answers = ["lake"];
          } else {
            const word = WORDS[w++ % WORDS.length];
            line = say(`The answer here is ${word}.`);
            answers = [word];
          }
          gaps.push({ before: "Item:", after: "", answers, line, explanation: "The speaker says so.", ...(block.type === "notes" && { section: i < block.count / 2 ? "First" : "Second" }) });
        }
        section[key] = { heading: "Heading", gaps };
      } else if (block.type === "mcq") {
        section[key] = {
          questions: Array.from({ length: block.count }, (_, i) => ({ question: `Question ${i + 1}?`, options: ["one", "two", "three"], correct: "B", line: say("It is two, not one."), explanation: "Stated." })),
        };
      } else if (block.type === "multi") {
        section[key] = { prompt: "Which TWO are chosen?", options: ["a", "b", "c", "d", "e"], correct: ["C", "B"], line: say("We chose b and c."), explanation: "Stated." };
      } else {
        section[key] = {
          instruction: "What is said about each item?",
          optionsTitle: "Comments",
          options: LETTERS.slice(0, block.options).map((l) => `comment ${l}`),
          items: Array.from({ length: block.count }, (_, i) => ({ item: `item ${i + 1}`, correct: LETTERS[i], line: say(`Item ${i + 1} gets comment ${LETTERS[i]}.`), explanation: "Stated." })),
        };
      }
    });
    raw[`section${si + 1}`] = section;
  });
  return raw;
}

const WRITING = {
  academicTask1: {
    chartKind: "line",
    description: "The graph below shows the number of visitors to three parks between 2000 and 2020.",
    title: "Park visitors (thousands)",
    unit: "",
    seriesLabel: "Park",
    categories: ["2000", "2010", "2020"],
    series: [
      { name: "North Park", values: [12, 18, 25] },
      { name: "River Park", values: [30, 22, 15] },
      { name: "Hill Park", values: [8, 9, 11] },
    ],
  },
  academicTask2: { type: "opinion", statement: "Some people think homework should be banned.", question: "To what extent do you agree or disagree?" },
  generalTask1: { register: "formal", situation: "Your neighbour's dog barks all night.", recipient: "your local council", bullets: ["describe the problem", "explain how it affects you", "say what you want the council to do"] },
  generalTask2: { type: "discussion", statement: "Some people prefer to work alone, while others prefer teams.", question: "Discuss both these views and give your own opinion." },
};

function fakeProvider() {
  const calls = [];
  return {
    name: "fake",
    model: "fake-1",
    calls,
    async generateStructured({ prompt, schema }) {
      calls.push(prompt);
      let raw;
      const listening = prompt.match(/Write Part (\d) of an original IELTS Listening test \(layout (\w+)\)/);
      if (listening) raw = fakePart(Number(listening[1]), LAYOUTS.flat().find((l) => l.id === listening[2]));
      else if (/four tasks of an original IELTS Writing/.test(prompt)) raw = WRITING;
      else throw new Error(`unexpected prompt: ${prompt.slice(0, 80)}`);
      // The canned output must itself satisfy the schema the generator asked for.
      return zodOutputFormat(schema).parse(JSON.stringify(raw));
    },
  };
}

/* ---------- Checks shared with the ready-made tests ---------- */

function checkObjective(t) {
  assert.deepEqual(allNumbers(t), Array.from({ length: 40 }, (_, i) => i + 1));
  for (const s of t.sections) {
    for (const g of s.groups) {
      const items = g.kind === "multi-select" ? [g] : g.questions;
      for (const q of items) {
        assert.ok(q.answer.length > 0, `${g.id} answer`);
        assert.ok(q.explanation, `${g.id} explanation`);
        if (g.inputType === "text") for (const a of q.answer) assert.ok(!exceedsLimit(a, g.wordLimit), `"${a}" exceeds ${g.wordLimitLabel}`);
        else {
          const keys = (g.options ?? q.options ?? (g.optionKeys ?? []).map((k) => ({ key: k }))).map((o) => o.key);
          for (const a of q.answer) assert.ok(keys.includes(a), `${g.id}: ${a} not in ${keys}`);
        }
      }
      if (g.lines) for (const n of groupNumbers(g)) assert.ok(g.lines.join("\n").includes(`{${n}}`), `gap ${n} missing`);
    }
  }
}

test("a generated Listening test is complete, valid and markable", async () => {
  const t = await generateListeningTest(fakeProvider());
  checkObjective(t);
  assert.match(t.id, /^gen-listening-/);
  const lines = scriptLineIndex(t.script);
  for (const s of t.sections) {
    assert.ok(s.audio.tts && s.audio.duration > 60, "estimated duration");
    for (const g of s.groups) {
      for (const q of g.kind === "multi-select" ? [g] : g.questions) {
        assert.ok(lines[q.ref] && lines[q.ref].partId === s.id, `${q.ref} is in ${s.id}`);
        if (g.inputType === "text" && !q.spokenDifferently) {
          assert.ok(q.answer.some((a) => lines[q.ref].text.toLowerCase().includes(a.toLowerCase())), `Q${q.number} answer is in ${q.ref}`);
        }
      }
    }
  }
  const [q1, q2, q3] = t.sections[0].groups[0].questions;
  assert.deepEqual(q1.answer, ["Baxter"]);
  // "nine thirty" exceeds the word limit and is dropped; the digits are spoken as words.
  assert.deepEqual(q2.answer, ["9.30"]);
  assert.equal(q2.spokenDifferently, true);
  // The wrong line given for "lake" is corrected to the line that says it.
  assert.ok(lines[q3.ref].text.includes("lake"));
  // A two-answer question is stored in letter order.
  const multi = t.sections.flatMap((s) => s.groups).find((g) => g.kind === "multi-select");
  if (multi) assert.deepEqual(multi.answer, ["B", "C"]);

  const marked = markObjectiveAttempt(t, { 1: "baxter", ...(multi && { [multi.numbers[0]]: ["B", "C"] }) });
  assert.equal(marked.raw, multi ? 3 : 1);
  assert.equal(marked.results[0].evidence[0].gender, "male");
});

test("every layout of every part assembles into ten valid questions", async () => {
  const { assemblePart } = await import("@/lib/ai/generate/listening");
  LAYOUTS.forEach((layouts, index) => {
    for (const layout of layouts) {
      const part = assemblePart(index, layout, fakePart(index + 1, layout));
      const numbers = part.groups.flatMap((g) => (g.kind === "multi-select" ? g.numbers : g.questions.map((q) => q.number)));
      assert.deepEqual(numbers, Array.from({ length: 10 }, (_, i) => index * 10 + 1 + i), layout.id);
      const sections = part.lines.filter((l) => /Now listen carefully/.test(l.text ?? "")).length;
      assert.equal(sections, layout.sections.length, `${layout.id}: narrator announces each section`);
    }
  });
});

test("with a seed, layouts and names change from test to test, and the accent is followed", async () => {
  const { partPlan } = await import("@/lib/ai/generate/listening");
  const { NAMES } = await import("@/lib/ai/generate/topics");
  for (let index = 0; index < 4; index++) {
    const ids = new Set(Array.from({ length: LAYOUTS[index].length }, (_, seed) => partPlan(index, { seed }).layout.id));
    assert.equal(ids.size, LAYOUTS[index].length, `Part ${index + 1} uses every layout in turn`);
  }
  const surnames = new Set(Array.from({ length: 20 }, (_, seed) => partPlan(0, { seed }).surname));
  assert.ok(surnames.size >= 14, "surnames vary");
  assert.deepEqual(partPlan(0, { seed: 7 }), partPlan(0, { seed: 7 }), "a seed always gives the same plan");
  const us = partPlan(2, { seed: 3, accent: "american" });
  for (const p of us.people) assert.ok(NAMES.american[p.gender].includes(p.name));
  assert.notEqual(us.people[0].name, us.people[1].name);

  const provider = fakeProvider();
  const t = await generateListeningTest(provider, { seed: 5, accent: "american" });
  assert.equal(t.accent, "american");
  assert.equal(t.layouts.length, 4);
  assert.ok(provider.calls.every((p) => /North American English/.test(p) && !/THORLEY|Thorley/.test(p)));
});

test("the public version of a generated Listening test carries speech but no answers", async () => {
  const t = await generateListeningTest(fakeProvider());
  const pub = toPublicTest(t);
  const json = JSON.stringify(pub);
  assert.equal(pub.script, undefined);
  assert.ok(!/"answer"|"explanation"|"ref"/.test(json));
  assert.equal(pub.speech.parts.length, 4);
  assert.ok(pub.speech.parts[0].lines.every((l) => !("id" in l)));
  assert.deepEqual(Object.keys(pub.sections[0].audio).sort(), ["duration", "tts"]);
});

test("a generated Writing test has the shape the runner expects", async () => {
  const w = await GENERATORS.writing(fakeProvider());
  const figure = w.variants.academic.task1.figure;
  if (figure.kind === "table") {
    assert.equal(w.variants.academic.task1.type, "academic-table");
    assert.deepEqual(figure.rows[0], ["North Park", "12", "18", "25"]);
  } else {
    assert.ok(["line", "grouped-bar"].includes(figure.kind));
    assert.equal(figure.max, 40);
    assert.ok(Number.isInteger(figure.max / figure.step));
  }
  assert.ok(w.variants.general.task1.prompt.includes("• say what you want the council to do"));
  assert.match(w.variants.academic.task2.prompt, /Give reasons for your answer/);

});

test("letters the AI adds to option texts are removed, but only when every option has one", () => {
  assert.deepEqual(stripOptionLetters(["A the cost", "B) the time", "C. the place"]), ["the cost", "the time", "the place"]);
  assert.deepEqual(stripOptionLetters(["A protective apron", "a name badge", "formal clothing"]), ["A protective apron", "a name badge", "formal clothing"]);
});

test("sealed tokens round-trip and reject tampering or the wrong test", async () => {
  const t = await GENERATORS.writing(fakeProvider());
  const token = sealTest(t);
  assert.deepEqual(openTest(token, { module: "writing", testId: t.id }), t);
  assert.equal(openTest(token, { module: "listening" }), null);
  assert.equal(openTest(token, { testId: "gen-writing-other" }), null);
  const parts = token.split(".");
  const flipped = parts[3][0] === "A" ? "B" : "A";
  assert.equal(openTest([...parts.slice(0, 3), flipped + parts[3].slice(1)].join("."), {}), null);
  assert.equal(openTest("nonsense"), null);
});

test("with a seed, topics are taken in turn, so consecutive tests differ", async () => {
  const topicOf = async (seed) => {
    const provider = fakeProvider();
    await generateListeningTest(provider, { seed });
    const prompt = provider.calls.find((c) => c.includes("Write Part 1"));
    return LISTENING_PART1.find((t) => prompt.includes(t));
  };
  assert.equal(await topicOf(0), LISTENING_PART1[0]);
  assert.equal(await topicOf(1), LISTENING_PART1[1]);
  assert.equal(await topicOf(LISTENING_PART1.length), LISTENING_PART1[0]);
});

test("a part the reviewer rejects is written again, with the objections in the prompt", async () => {
  const provider = fakeProvider();
  const reviewed = [];
  const review = async (partNo) => {
    reviewed.push(partNo);
    if (partNo === 2 && reviewed.filter((n) => n === 2).length === 1) throw new GenerationProblem("- Q12: two options are both correct.");
  };
  const t = await generateListeningTest(provider, { review, tries: 3 });
  assert.equal(allNumbers(t).length, 40);
  assert.equal(reviewed.filter((n) => n === 2).length, 2);
  const part2Prompts = provider.calls.filter((c) => c.includes("Write Part 2"));
  assert.equal(part2Prompts.length, 2);
  assert.match(part2Prompts[1], /A reviewer rejected an earlier draft[\s\S]*Q12: two options are both correct/);

  // A part the reviewer never accepts stops the test.
  const never = async () => {
    throw new GenerationProblem("- always wrong");
  };
  await assert.rejects(generateListeningTest(fakeProvider(), { review: never, tries: 2 }), (e) => e.code === "malformed");
});

test("the reviewer sees the script and answer key, rejects must-fix problems and waits out rate limits", async () => {
  const { createReviewer, describePart } = await import("@/lib/ai/generate/review");
  const t = await generateListeningTest(fakeProvider());
  const part = { lines: t.script.parts[0].lines, groups: t.sections[0].groups };
  const text = describePart(1, part);
  assert.match(text, /\[p1-02\] Tom: Hi, my name is Tom Baxter\./);
  assert.match(text, /Q1 → answer: Baxter \(line p1-02\)/);
  assert.ok(!text.includes("Part 1. You will hear"), "narrator lines are left out");

  const replies = [
    Object.assign(new Error("busy"), { code: "rate_limited" }),
    { problems: [{ question: 3, severity: "minor", issue: "Could be livelier." }], verdict: "publish" },
    { problems: [{ question: 4, severity: "must-fix", issue: "Both lake and reservoir fit." }], verdict: "rewrite" },
  ];
  const seen = [];
  const reviewerModel = {
    async generateStructured({ prompt }) {
      seen.push(prompt);
      const next = replies.shift();
      if (next instanceof Error) throw next;
      return next;
    },
  };
  const review = createReviewer(reviewerModel, { log: () => {}, rateLimitWaitMs: 1 });
  await review(1, part);
  await assert.rejects(review(1, part), (e) => e instanceof GenerationProblem && /Q4: Both lake and reservoir fit/.test(e.message));
  assert.equal(seen.length, 3);
});

test("one at a time, parts are written in order, and finished parts are kept for the next attempt", async () => {
  const provider = fakeProvider();
  let active = 0;
  let most = 0;
  const generate = provider.generateStructured;
  provider.generateStructured = async (args) => {
    most = Math.max(most, ++active);
    await new Promise((r) => setTimeout(r, 5));
    try {
      return await generate(args);
    } finally {
      active--;
    }
  };
  // Part 3 fails on the first attempt only.
  let failed = false;
  const review = async (partNo) => {
    if (partNo === 3 && !failed) {
      failed = true;
      throw Object.assign(new Error("busy"), { code: "unavailable" });
    }
  };
  const done = [];
  await assert.rejects(generateListeningTest(provider, { review, tries: 1, oneAtATime: true, done }), (e) => e.code === "unavailable");
  assert.equal(done.filter(Boolean).length, 2);
  assert.equal(provider.calls.length, 3);
  const t = await generateListeningTest(provider, { review, tries: 1, oneAtATime: true, done });
  assert.equal(t.sections.length, 4);
  assert.equal(provider.calls.length, 5, "only parts 3 and 4 were written again");
  assert.equal(most, 1, "never more than one request at a time");
  assert.deepEqual(provider.calls.map((p) => p.match(/Write Part (\d)/)[1]), ["1", "2", "3", "3", "4"]);
});

test("the writer chain moves to the next provider when one is out of quota, and stays there", async () => {
  const { createWriterChain } = await import("@/lib/ai/generate/writer-chain");
  const { EvaluationError } = await import("@/lib/ai/errors");
  const calls = [];
  const fake = (name, fail) => ({
    name,
    model: `${name}-1`,
    async generateStructured() {
      calls.push(name);
      if (fail) throw new EvaluationError(fail, "x");
      return { from: name };
    },
  });
  const logs = [];
  const chain = createWriterChain([fake("gemini", "quota_exhausted"), null, fake("mistral", "unavailable"), fake("groq")], { log: (m) => logs.push(m) });
  assert.deepEqual(await chain.generateStructured({}), { from: "groq" });
  assert.deepEqual(await chain.generateStructured({}), { from: "groq" });
  assert.deepEqual(calls, ["gemini", "mistral", "groq", "groq"]);
  assert.equal(chain.name, "groq");
  assert.equal(logs.length, 2);
  // Other errors (a bad reply) are left to the caller's own retries.
  const strict = createWriterChain([fake("a", "malformed"), fake("b")]);
  await assert.rejects(strict.generateStructured({}), (e) => e.code === "malformed");
  // The last provider's error is passed on.
  const none = createWriterChain([fake("a", "quota_exhausted"), fake("b", "rate_limited")]);
  await assert.rejects(none.generateStructured({}), (e) => e.code === "rate_limited");
});
