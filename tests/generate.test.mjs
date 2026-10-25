import { test } from "node:test";
import assert from "node:assert/strict";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GENERATORS } from "@/lib/ai/generate";
import { stripOptionLetters } from "@/lib/ai/generate/shared";
import { allNumbers, groupNumbers, scriptLineIndex } from "@/lib/tests/test-data";
import { exceedsLimit } from "@/lib/scoring/answer-check";
import { markObjectiveAttempt } from "@/lib/scoring/mark-objective";
import { sealTest, openTest } from "@/lib/tests/sealed";
import { toPublicTest } from "@/lib/tests/public";
import { examinerLines, speakingSteps } from "@/lib/tests/speaking";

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

const para = (topic, n) => `${topic} paragraph ${n} describes an important idea. It explains how people studied ${topic} over many years. Scholars still discuss the evidence today.`;
const judge = (statement, answer, evidence) => ({ statement, answer, evidence, explanation: "See the passage." });
const rgap = (before, answer, evidence, after = "") => ({ before, after, answer, evidence, explanation: "See the passage." });
const rmcq = (question, correct, evidence) => ({ question, options: ["one", "two", "three", "four"], correct, evidence, explanation: "See the passage." });

const READING = {
  1: {
    title: "The History of Salt",
    paragraphs: ["Salt was traded across deserts by camel caravans.", "Roman soldiers were sometimes paid an allowance to buy salt.", "Salt preserved fish and meat for long voyages.", "Many towns grew up near salt mines.", "Taxes on salt caused anger in several countries.", "Today salt is cheap and widely available."],
    tfng: [
      judge("Salt crossed deserts.", "TRUE", "Salt was traded across deserts by camel caravans."),
      judge("Soldiers were paid in salt only.", "FALSE", "paid an allowance to buy salt"),
      judge("Salt was used on voyages.", "TRUE", "Salt preserved fish and meat for long voyages."),
      judge("Salt mines were dangerous.", "NOT GIVEN", "Many towns grew up near salt mines."),
      judge("Salt taxes were popular.", "FALSE", "Taxes on salt caused anger in several countries."),
      judge("Salt is expensive today.", "FALSE", "Today salt is cheap and widely available."),
      judge("Caravans used horses.", "NOT GIVEN", "traded across deserts by camel caravans"),
    ],
    notesHeading: "Salt",
    notes: [
      { ...rgap("Carried by", "camel", "by camel caravans", "caravans"), section: "Trade" },
      { ...rgap("Soldiers received an", "allowance", "paid an allowance to buy salt"), section: "Trade" },
      { ...rgap("Preserved fish and", "meat", "Salt preserved fish and meat"), section: "Uses" },
      { ...rgap("Towns grew near", "mines", "near salt mines"), section: "Uses" },
      { ...rgap("Taxes caused", "anger", "caused anger"), section: "Politics" },
      { ...rgap("Now salt is", "cheap", "salt is cheap"), section: "Politics" },
    ],
  },
  2: {
    title: "How Bridges Survive Earthquakes",
    paragraphs: ["A", "B", "C", "D", "E", "F"].map((l, i) => ({ text: para("Bridges", i + 1) + ` Section ${l} mentions flexible bearings.`, heading: `Main idea ${l}` })),
    extraHeadings: ["An unrelated idea", "A second distractor", "A third distractor"],
    mcq: [rmcq("Q19?", "A", "Section A mentions flexible bearings."), rmcq("Q20?", "B", "Scholars still discuss the evidence today."), rmcq("Q21?", "C", "not in the passage at all"), rmcq("Q22?", "D", "explains how people studied Bridges")],
    sentences: [rgap("Engineers use flexible", "bearings", "mentions flexible bearings"), rgap("People studied", "Bridges", "people studied Bridges"), rgap("Scholars discuss the", "evidence", "discuss the evidence"), rgap("It describes an important", "idea", "an important idea")],
  },
  3: {
    title: "In Defence of Slow Travel",
    paragraphs: ["I believe trains are better than planes for short trips.", "In my view, the journey itself has value.", "Critics say trains are too slow, and they are partly right.", "Prices must fall before most people will switch.", "Governments should invest in night trains.", "Slow travel will never suit everyone."],
    ynng: [
      judge("Trains suit short trips.", "YES", "I believe trains are better than planes for short trips."),
      judge("Journeys have no value.", "NO", "the journey itself has value"),
      judge("Critics are always wrong.", "NO", "they are partly right"),
      judge("Trains are safer.", "NOT GIVEN", "Critics say trains are too slow"),
      judge("Night trains need investment.", "YES", "Governments should invest in night trains."),
    ],
    mcq: [rmcq("Q32?", "A", "I believe trains"), rmcq("Q33?", "B", "the journey itself has value"), rmcq("Q34?", "C", "Prices must fall"), rmcq("Q35?", "D", "will never suit everyone")],
    summaryHeading: "Slow travel",
    summary: [
      { before: "The writer prefers", answer: "trains", after: "for short trips.", evidence: "trains are better", explanation: "x" },
      { before: "The journey has", answer: "value", after: ".", evidence: "has value", explanation: "x" },
      { before: "Critics are partly", answer: "right", after: ".", evidence: "partly right", explanation: "x" },
      { before: "Prices must", answer: "fall", after: ".", evidence: "Prices must fall", explanation: "x" },
      { before: "Governments should fund night", answer: "services", after: ".", evidence: "invest in night trains", explanation: "x" },
    ],
    distractors: ["planes", "cars", "rise", "wrong"],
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

const SPEAKING = {
  part1: [
    { topic: "Music", questions: ["Let's talk about music. Do you like music", "What music do you listen to?", "Did you learn an instrument?"] },
    { topic: "Mornings", questions: ["Let's talk about mornings. Are you a morning person?", "What do you do first?", "Do weekends differ?"] },
  ],
  cueCard: { task: "Describe a journey you remember well.", bullets: ["where you went", "who you went with", "what happened"], closing: "and explain why you remember it.", shortTopic: "a journey you remember well" },
  roundOff: "Do you enjoy long journeys",
  part3: [
    { question: "Why do people travel?", followUp: "Is that changing?" },
    { question: "Is travel too cheap?", followUp: "" },
    { question: "How will travel change?", followUp: "Why?" },
    { question: "Should flights be taxed?", followUp: "" },
    { question: "Is tourism good for cities?", followUp: "Can you give an example?" },
  ],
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
      const reading = prompt.match(/Passage (\d) \(questions/);
      if (listening) raw = LISTENING[listening[1]];
      else if (reading) raw = READING[reading[1]];
      else if (/four tasks of an original IELTS Writing/.test(prompt)) raw = WRITING;
      else if (/original IELTS Speaking test/.test(prompt)) raw = SPEAKING;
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
  const t = await GENERATORS.listening(fakeProvider());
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
  const t = await GENERATORS.listening(fakeProvider());
  const pub = toPublicTest(t);
  const json = JSON.stringify(pub);
  assert.equal(pub.script, undefined);
  assert.ok(!/"answer"|"explanation"|"ref"/.test(json));
  assert.equal(pub.speech.parts.length, 4);
  assert.ok(pub.speech.parts[0].lines.every((l) => !("id" in l)));
  assert.deepEqual(Object.keys(pub.sections[0].audio).sort(), ["duration", "tts"]);
});

test("a generated Reading test is complete and every evidence quote is in its passage", async () => {
  const t = await GENERATORS.reading(fakeProvider());
  checkObjective(t);
  for (const s of t.sections) {
    const text = s.passage.paragraphs.map((p) => p.text).join("\n");
    for (const g of s.groups) {
      for (const q of g.questions) {
        if (q.evidence) assert.ok(text.includes(q.evidence), `Q${q.number} evidence: ${q.evidence}`);
        if (g.inputType === "text") assert.ok(q.answer.some((a) => q.evidence.toLowerCase().includes(a.toLowerCase())), `Q${q.number} answer in evidence`);
      }
    }
  }
  // Evidence that is not in the passage is dropped rather than shown.
  assert.equal(t.sections[1].groups[1].questions[2].evidence, undefined);
  // Headings: the example heading is not used again, and every answer is a different heading.
  const headings = t.sections[1].groups[0];
  const answers = headings.questions.map((q) => q.answer[0]);
  assert.equal(new Set(answers).size, 5);
  assert.ok(!answers.includes(headings.example.answer));
  assert.equal(headings.options.length, 9);
});

test("generated Writing and Speaking tests have the shape the runners expect", async () => {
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

  const s = await GENERATORS.speaking(fakeProvider());
  assert.equal(s.tts, true);
  const steps = speakingSteps(s);
  assert.equal(steps.filter((x) => x.kind === "question").length, 6 + 1 + 5);
  assert.equal(s.parts[2].questions.filter((q) => q.followUp).length, 3);
  assert.ok(examinerLines(s).every((l) => l.text && l.id));
  assert.equal(s.parts[1].roundOff.text, "Do you enjoy long journeys?");
});

test("letters the AI adds to option texts are removed, but only when every option has one", () => {
  assert.deepEqual(stripOptionLetters(["A the cost", "B) the time", "C. the place"]), ["the cost", "the time", "the place"]);
  assert.deepEqual(stripOptionLetters(["A protective apron", "a name badge", "formal clothing"]), ["A protective apron", "a name badge", "formal clothing"]);
});

test("sealed tokens round-trip and reject tampering or the wrong test", async () => {
  const t = await GENERATORS.speaking(fakeProvider());
  const token = sealTest(t);
  assert.deepEqual(openTest(token, { module: "speaking", testId: t.id }), t);
  assert.equal(openTest(token, { module: "writing" }), null);
  assert.equal(openTest(token, { testId: "gen-speaking-other" }), null);
  const parts = token.split(".");
  const flipped = parts[3][0] === "A" ? "B" : "A";
  assert.equal(openTest([...parts.slice(0, 3), flipped + parts[3].slice(1)].join("."), {}), null);
  assert.equal(openTest("nonsense"), null);
});
