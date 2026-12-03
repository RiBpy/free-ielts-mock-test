import { test } from "node:test";
import assert from "node:assert/strict";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GENERATORS } from "@/lib/ai/generate";
import { generateListeningTest } from "@/lib/ai/generate/listening";
import { GenerationProblem } from "@/lib/ai/generate/shared";
import { LISTENING_PART1 } from "@/lib/ai/generate/topics";
import { stripOptionLetters } from "@/lib/ai/generate/shared";
import { allNumbers, groupNumbers, scriptLineIndex } from "@/lib/tests/test-data";
import { exceedsLimit } from "@/lib/scoring/answer-check";
import { markObjectiveAttempt } from "@/lib/scoring/mark-objective";
import { sealTest, openTest } from "@/lib/tests/sealed";
import { toPublicTest } from "@/lib/tests/public";

/* ---------- Canned AI output, chosen by what the prompt asks for ---------- */

const say = (speakers, texts) => texts.map((text, i) => ({ speaker: speakers[i % speakers.length], text }));
const gap = (before, answers, line, after = "") => ({ before, after, answers, line, explanation: "Because the speaker says so." });
const mcq = (question, line, correct = "B") => ({ question, options: ["first option", "second option", "third option"], correct, line, explanation: "Stated in the script." });
const match = (item, correct, line) => ({ item, correct, line, explanation: "Stated in the script." });

const LISTENING = {
  1: {
    title: "Hiring bikes",
    context: "A telephone call about hiring bikes",
    narratorIntro: "You will hear a man hiring bikes for a day out",
    speakers: [
      { name: "Agent", gender: "female" },
      { name: "Tom", gender: "male" },
    ],
    formHeading: "Bike hire booking",
    formScript: say(["Agent", "Tom"], ["Hello, Cycle Hire.", "Hi, my name is Tom Baxter.", "How many bikes?", "Three bikes, please.", "Which day?", "On Friday.", "Where are you going?", "We want to ride round the reservoir. Sorry, I mean the lake.", "What time?", "At nine thirty.", "Anything else?", "A helmet for my son."]),
    form: [gap("Surname:", ["Baxter"], 2), gap("Number of bikes:", ["3", "three"], 4), gap("Day:", ["Friday"], 6), gap("Route: around the", ["lake"], 7), gap("Start time:", ["9.30", "nine thirty"], 10), gap("Also needs: a", ["helmet"], 12)],
    notesHeading: "Practical details",
    notesScript: say(["Agent", "Tom"], ["The cost is twenty pounds.", "Great.", "Bring your licence.", "Okay.", "Park at the station.", "Thanks.", "Return them by six."]),
    notes: [gap("Cost: £", ["20", "twenty"], 1), gap("Bring your", ["licence"], 3), gap("Park at the", ["station"], 5), gap("Return by", ["6", "six"], 7)],
  },
  2: {
    title: "A garden tour",
    context: "A guide introducing a historic garden.",
    narratorIntro: "You will hear a guide talking to visitors.",
    speakers: [{ name: "Guide", gender: "female" }],
    mcqScript: say(["Guide"], ["Welcome. The garden opened in the spring.", "The café now serves soup.", "Please stay on the paths.", "Tickets include a map."]),
    mcq: [mcq("When did it open?", 1), mcq("What is new?", 2, "A"), mcq("What must visitors do?", 3, "C"), mcq("What do tickets include?", 4)],
    matchingInstruction: "What does the guide say about each area?",
    matchingOptionsTitle: "Comments",
    matchingOptions: ["It is closed.", "It is new.", "It is busy.", "It is free.", "It is quiet.", "It is wet.", "It is far."],
    matchingScript: say(["Guide"], ["The rose garden is new.", "The maze is busy.", "The lake path is wet.", "The tower is closed.", "The orchard is quiet.", "The shop is far."]),
    matching: [match("rose garden", "B", 1), match("maze", "C", 2), match("lake path", "F", 3), match("tower", "A", 4), match("orchard", "E", 5), match("shop", "G", 6)],
  },
  3: {
    title: "A project on playgrounds",
    context: "Two students discussing a project.",
    narratorIntro: "You will hear two students discussing their project.",
    speakers: [
      { name: "Ana", gender: "female" },
      { name: "Leo", gender: "male" },
    ],
    firstScript: say(["Ana", "Leo"], ["Let's list the problems.", "The survey was short and late.", "The museum source is old.", "We drop it.", "The interview is good.", "Keep it for the end.", "The study is strong.", "Use it most.", "And the website?", "Check it."]),
    multiPrompt: "Which TWO problems do they mention?",
    multiOptions: ["too short", "too late", "too long", "too expensive", "too early"],
    multiCorrect: ["B", "A"],
    multiLine: 2,
    multiExplanation: "They say it was short and late.",
    matchingInstruction: "What do they decide about each source?",
    matchingOptionsTitle: "Decisions",
    matchingOptions: ["drop it", "use it at the end", "use it most", "check it", "ignore it"],
    matching: [match("museum source", "A", 4), match("interview", "B", 6), match("study", "C", 8), match("website", "D", 10)],
    mcqScript: say(["Leo", "Ana"], ["Who presents?", "I will.", "When do we practise?", "Thursday.", "How long?", "Ten minutes.", "Slides?", "Fewer words."]),
    mcq: [mcq("Who presents?", 2, "A"), mcq("When?", 4), mcq("How long?", 6, "C"), mcq("Slides?", 8)],
  },
  4: {
    title: "Lighthouses",
    context: "A lecture on lighthouses.",
    narratorIntro: "You will hear part of a lecture about lighthouses.",
    speakers: [{ name: "Lecturer", gender: "male" }],
    notesHeading: "Lighthouses",
    script: say(["Lecturer"], [
      "Early lighthouses burned wood on towers.",
      "Later, oil lamps and mirrors were used.",
      "A lens made the light far stronger.",
      "Keepers lived in the tower with their families.",
      "Today most lights are automatic and powered by solar panels.",
      "Some old towers are now museums or hotels.",
    ]),
    notes: [
      { ...gap("Early fires burned", ["wood"], 1), section: "History" },
      { ...gap("Later lamps used", ["oil"], 2), section: "History" },
      { ...gap("Light reflected by", ["mirrors"], 2), section: "History" },
      { ...gap("A", ["lens"], 3, "made the light stronger"), section: "Technology" },
      { ...gap("Keepers lived with their", ["families"], 4), section: "Keepers" },
      { ...gap("Lights are now", ["automatic"], 5), section: "Today" },
      { ...gap("Powered by", ["solar"], 5, "panels"), section: "Today" },
      { ...gap("Old towers became", ["museums"], 6), section: "Today" },
      { ...gap("Others became", ["hotels"], 6), section: "Today" },
      { ...gap("Early towers burned", ["wood"], 1, "(again)"), section: "Today" },
    ],
  },
};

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
      const listening = prompt.match(/Write Part (\d) of an original IELTS Listening/);
      if (listening) raw = LISTENING[listening[1]];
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
  // The wrong line given for "lake" is corrected to the line that says it.
  const q4 = t.sections[0].groups[0].questions[3];
  assert.ok(lines[q4.ref].text.includes("lake"));
  // "nine thirty" exceeds the word limit and is dropped; the digits are spoken as words.
  const q5 = t.sections[0].groups[0].questions[4];
  assert.deepEqual(q5.answer, ["9.30"]);
  assert.equal(q5.spokenDifferently, true);
  // The two-answer question is stored in letter order.
  assert.deepEqual(t.sections[2].groups[0].answer, ["A", "B"]);

  const marked = markObjectiveAttempt(t, { 1: "baxter", 21: ["A", "B"] });
  assert.equal(marked.raw, 3);
  assert.equal(marked.results[0].evidence[0].gender, "male");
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
