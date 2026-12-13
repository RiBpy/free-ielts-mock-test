import "server-only";
import { z } from "zod";
import {
  AUTHOR_RULES,
  GENERATION_OPTIONS,
  GenerationProblem,
  LETTERS,
  cleanAnswers,
  containsAnswer,
  generatedTitle,
  isNumeric,
  newGeneratedId,
  pick,
  squash,
  stripOptionLetters,
  withRetries,
} from "./shared";
import { LISTENING_PART1, LISTENING_PART2, LISTENING_PART3, LISTENING_PART4, NAMES } from "./topics";
import { NARRATOR, buildTimeline } from "@/lib/listening/speech-timeline";

/* ---------- Schemas ---------- */

const Speaker = z.object({
  name: z.string().describe("First name, or a role such as 'Receptionist' or 'Lecturer'."),
  gender: z.enum(["female", "male"]),
});

const Line = z.object({
  speaker: z.string().describe("Exactly one of the speaker names."),
  text: z.string().describe("What the speaker says: natural spoken English, 1-4 sentences."),
});

const LineRef = z.number().int().describe("1-based number of the line in this script where the answer is given.");

const Gap = z.object({
  before: z.string().describe("Text before the gap. May be empty."),
  after: z.string().describe("Text after the gap. May be empty."),
  answers: z.array(z.string()).describe("Accepted answers. The first is the main answer, exactly as spoken. Add other accepted forms, e.g. '14' and 'fourteenth', or '9.30' and '9:30'."),
  line: LineRef,
  explanation: z.string().describe("One or two sentences: why this is the answer, mentioning any distractor."),
});

const Mcq3 = z.object({
  question: z.string(),
  options: z.array(z.string()).describe("Exactly three options, in the order A, B, C."),
  correct: z.enum(["A", "B", "C"]),
  line: LineRef,
  explanation: z.string(),
});

const Match = (letters) =>
  z.object({
    item: z.string().describe("The thing being matched, e.g. a place, person or idea."),
    correct: z.enum(letters),
    line: LineRef,
    explanation: z.string(),
  });

const Head = {
  title: z.string().describe("Short topic, e.g. 'Booking a pottery course'."),
  context: z.string().describe("One sentence shown to the candidate, e.g. 'A telephone conversation about booking a pottery course.'"),
  narratorIntro: z.string().describe("One sentence for the narrator, starting 'You will hear ...'."),
};

const NoteGap = Gap.extend({
  section: z.string().describe("Sub-heading of the notes this gap sits under (use 2-4 different sub-headings), or empty."),
});

const Multi = z.object({
  prompt: z.string().describe("A question with TWO correct answers, e.g. 'Which TWO facilities are new this year?'"),
  options: z.array(z.string()).describe("Exactly five options, A-E."),
  correct: z.array(z.enum(["A", "B", "C", "D", "E"])).describe("Exactly two different letters."),
  line: LineRef,
  explanation: z.string().describe("Why these two, and why the other three options (all mentioned) are wrong."),
});

/* ---------- Layouts ---------- */

/** Word limits used in the exam's instructions. */
const LIMITS = {
  oneWordNumber: { limit: { words: 1, number: true }, label: "ONE WORD AND/OR A NUMBER" },
  oneWord: { limit: { words: 1, number: false }, label: "ONE WORD ONLY" },
  twoWords: { limit: { words: 2, number: false }, label: "NO MORE THAN TWO WORDS" },
  twoWordsNumber: { limit: { words: 2, number: true }, label: "NO MORE THAN TWO WORDS AND/OR A NUMBER" },
};

const form = (count, limit = "oneWordNumber") => ({ type: "form", count, limit });
const notes = (count, limit = "oneWordNumber") => ({ type: "notes", count, limit });
const sentences = (count, limit) => ({ type: "sentences", count, limit });
const mcq = (count) => ({ type: "mcq", count });
const multi = () => ({ type: "multi", count: 2 });
const matching = (count, options) => ({ type: "matching", count, options });

/**
 * The question-type patterns of the real test, per part. Each layout lists
 * the sections of the recording (the narrator pauses between them) and the
 * question groups each section covers, in order. A test takes one layout per
 * part, in turn, so consecutive tests are built differently.
 */
export const LAYOUTS = [
  [
    { id: "1A", sections: [[form(6)], [notes(4)]] },
    { id: "1B", sections: [[notes(5)], [notes(5)]] },
    { id: "1C", sections: [[form(7)], [mcq(3)]] },
    { id: "1D", sections: [[form(5)], [sentences(5, "twoWordsNumber")]] },
    { id: "1E", sections: [[notes(6)], [form(4)]] },
  ],
  [
    { id: "2A", sections: [[mcq(4)], [matching(6, 7)]] },
    { id: "2B", sections: [[multi(), multi()], [matching(6, 8)]] },
    { id: "2C", sections: [[mcq(5)], [notes(5, "oneWord")]] },
    { id: "2D", sections: [[matching(5, 7)], [mcq(3), multi()]] },
    { id: "2E", sections: [[mcq(6)], [multi(), multi()]] },
  ],
  [
    { id: "3A", sections: [[multi(), matching(4, 5)], [mcq(4)]] },
    { id: "3B", sections: [[mcq(5)], [matching(5, 7)]] },
    { id: "3C", sections: [[multi(), multi()], [mcq(6)]] },
    { id: "3D", sections: [[mcq(4)], [matching(6, 8)]] },
  ],
  [
    { id: "4A", sections: [[notes(10, "oneWord")]] },
    { id: "4B", sections: [[mcq(3), notes(7, "oneWord")]] },
    { id: "4C", sections: [[notes(10, "oneWord")]] },
    { id: "4D", sections: [[sentences(4, "oneWord"), notes(6, "oneWord")]] },
  ],
];

const FIRST_QUESTION = [1, 11, 21, 31];
const SECTION_KIND = ["conversation", "talk", "discussion", "lecture"];
const COUNT_WORDS = ["", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT"];
const isCompletion = (block) => ["form", "notes", "sentences"].includes(block.type);

/** A small seeded random generator (mulberry32), so a seed always gives the same test plan. */
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Layout, people and accent for one part. With a seed, layouts are taken in
 * turn (each part steps through its own list at a different rate, so the
 * combinations keep changing) and names are drawn from the seed.
 */
export function partPlan(index, { seed, accent = "british" } = {}) {
  const seeded = Number.isInteger(seed);
  const random = seededRandom(seeded ? seed * 4 + index + 1 : Math.floor(Math.random() * 2 ** 31));
  const draw = (list) => list[Math.floor(random() * list.length)];
  const layouts = LAYOUTS[index];
  const layout = seeded ? layouts[(seed + index * 3 + Math.floor(seed / layouts.length)) % layouts.length] : draw(layouts);
  const pool = NAMES[accent] ?? NAMES.british;
  const used = new Set();
  const person = (gender) => {
    let name;
    do name = draw(pool[gender]);
    while (used.has(name));
    used.add(name);
    return { name, gender };
  };
  const gender = () => (random() < 0.5 ? "female" : "male");
  const people =
    index === 0
      ? [person(gender()), person(gender())]
      : index === 2
        ? (() => {
            const first = gender();
            return [person(first), person(random() < 0.7 ? (first === "female" ? "male" : "female") : first)];
          })()
        : [person(gender())];
  return { layout, accent, people, surname: draw(pool.surnames), lecturerGender: gender() };
}

/* ---------- Schemas built from a layout ---------- */

function blockSchema(block, first) {
  const last = first + block.count - 1;
  const range = `questions ${first}-${last}`;
  if (isCompletion(block)) {
    return z.object({
      heading: z.string().describe(block.type === "sentences" ? "A short heading for the sentences, or empty." : "Heading of the form or notes."),
      gaps: z
        .array(block.type === "notes" ? NoteGap : Gap)
        .describe(`Exactly ${block.count} gaps (${range}), in the order the answers are heard. Each answer: ${LIMITS[block.limit].label}.`),
    });
  }
  if (block.type === "mcq") return z.object({ questions: z.array(Mcq3).describe(`Exactly ${block.count} questions (${range}).`) });
  if (block.type === "multi") return Multi.describe(`${range}: one question with two answers.`);
  return z.object({
    instruction: z.string().describe("e.g. 'What does the speaker say about each of the following places?'"),
    optionsTitle: z.string(),
    options: z
      .array(z.string())
      .describe(`Exactly ${block.options} short options, A-${LETTERS[block.options - 1]}. ${block.count} are used once each; ${block.options - block.count} are distractors that are mentioned but do not fit any item.`),
    items: z.array(Match(LETTERS.slice(0, block.options))).describe(`Exactly ${block.count} items (${range}), in the order they are heard.`),
  });
}

function scriptLength(index, count) {
  if (index === 3) return `${count}-${count + 2} long lines (one paragraph each, 70-110 words) of the lecture`;
  if (index === 1) return `${count}-${count + 3} long lines (2-4 sentences each) of the talk`;
  return `${count * 2 + 3}-${count * 3 + 4} lines of conversation`;
}

function partSchema(index, layout) {
  let n = FIRST_QUESTION[index];
  const sections = {};
  layout.sections.forEach((blocks, si) => {
    const count = blocks.reduce((t, b) => t + b.count, 0);
    const shape = { script: z.array(Line).describe(`${scriptLength(index, count)}, giving the answers to questions ${n}-${n + count - 1} in order.`) };
    blocks.forEach((block, bi) => {
      shape[`q${bi + 1}`] = blockSchema(block, n);
      n += block.count;
    });
    sections[`section${si + 1}`] = z.object(shape);
  });
  const speakers = ["Exactly two speakers.", "Exactly one speaker.", "Exactly two speakers.", "Exactly one speaker: the lecturer."][index];
  return z.object({ ...Head, speakers: z.array(Speaker).describe(speakers), ...sections });
}

/* ---------- Prompts ---------- */

const ACCENTS = {
  british: `The whole test uses British English. Set this part in the UK; use British vocabulary and spelling (e.g. 'flat', 'postcode', 'mobile', 'colour', 'centre') and pounds (£) for prices.`,
  american: `The whole test uses North American English. Set this part in the USA or Canada; use North American vocabulary and spelling (e.g. 'apartment', 'zip code', 'cell phone', 'color', 'center') and dollars ($) for prices.`,
};

const SCRIPT_RULES = `Script rules:
- Write a realistic IELTS Listening script: natural spoken English with hesitations kept to a minimum, at an IELTS band 5-8 level of difficulty.
- The questions follow the order of the script. Every answer is clearly stated once, in the line you reference.
- Include IELTS-style distractors: a speaker mentions a wrong option first and then corrects it, or several options are mentioned and only one is confirmed. Answers are often paraphrased in the questions (the question says 'cost', the speaker says 'it's forty pounds').
- Text answers must be words the speaker actually says, copied exactly into "answers". If an answer word is spelled differently in British and American English, give both spellings in "answers".
- Write numbers in the script as they are spoken (e.g. 'twenty-five', 'half past nine'), and give both the digit and word forms in "answers" (e.g. "25", "twenty-five").
- Do not use stage directions, sound effects or speaker labels inside the text.`;

function blockText(block, first) {
  const range = block.count === 1 ? `Question ${first}` : `Questions ${first}-${first + block.count - 1}`;
  const label = block.limit ? LIMITS[block.limit].label : "";
  switch (block.type) {
    case "form":
      return `${range}: form completion. Each gap follows a field label ending in a colon (e.g. 'Address:', 'Date of arrival:'). Write ${label} for each answer. Typical fields: a name spelled aloud, a number, a date, a time, an address, an item.`;
    case "notes":
      return `${range}: note completion under a heading, with short note-style lines. Write ${label} for each answer.`;
    case "sentences":
      return `${range}: sentence completion. Each gap sits inside a full sentence ("before" + gap + "after") that paraphrases the script. Write ${label} for each answer.`;
    case "mcq":
      return `${range}: multiple choice with three options (A, B, C). One is correct; the other two are mentioned or implied as distractors.`;
    case "multi":
      return `${range}: choose TWO answers from five options (A-E). All five are mentioned or implied; exactly two are correct.`;
    default:
      return `${range}: matching. ${block.count} items are each matched to one of ${block.options} options in a box (A-${LETTERS[block.options - 1]}); ${block.options - block.count} options are not used.`;
  }
}

function layoutText(index, layout) {
  let n = FIRST_QUESTION[index];
  return layout.sections
    .map((blocks, si) => {
      const lines = blocks.map((block, bi) => {
        const text = `  - "q${bi + 1}": ${blockText(block, n)}`;
        n += block.count;
        return text;
      });
      const where = layout.sections.length > 1 ? `Section ${si + 1} ("section${si + 1}"; the recording pauses before the next section):` : `One continuous recording ("section1"):`;
      return `${where}\n${lines.join("\n")}`;
    })
    .join("\n");
}

const describe = (p) => `${p.name} (${p.gender})`;
const spelled = (word) => word.toUpperCase().split("").join(". ") + ".";

function peopleText(index, plan) {
  const [a, b] = plan.people;
  switch (index) {
    case 0:
      return `Speakers: ${describe(a)}, who gives their details, and ${describe(b)}, who works for the organisation. Use these first names as the speaker names. ${a.name}'s surname is ${plan.surname}; if the form asks for it, ${a.name} spells it aloud exactly as "${spelled(plan.surname)}" and also says the full name. Any other person mentioned needs a different name.`;
    case 1:
      return `Speaker: ${describe(a)}. Use this first name as the speaker name.`;
    case 2:
      return `Speakers: two students, ${describe(a)} and ${describe(b)}. Use these first names as the speaker names.`;
    default:
      return `Speaker: one lecturer (${plan.lecturerGender}); use 'Lecturer' as the speaker name.`;
  }
}

function partPrompt(index, topic, plan) {
  const n = index + 1;
  const situation = [
    `a conversation between two people in an everyday social context. Situation: ${topic}`,
    `a monologue in an everyday social context: ${topic}`,
    `a discussion between two university students about ${topic}`,
    `a university lecture by one speaker on ${topic}. It is informative and well organised, with facts that are accurate or clearly general`,
  ][index];
  return `Write Part ${n} of an original IELTS Listening test (layout ${plan.layout.id}).

Part ${n} (questions ${FIRST_QUESTION[index]}-${FIRST_QUESTION[index] + 9}) is ${situation}.

${layoutText(index, plan.layout)}

${peopleText(index, plan)}

${ACCENTS[plan.accent] ?? ACCENTS.british}

${SCRIPT_RULES}`;
}

const TOPICS = [LISTENING_PART1, LISTENING_PART2, LISTENING_PART3, LISTENING_PART4];

/* ---------- Validation and assembly ---------- */

function speakersMap(speakers, fallbackGender = "female") {
  const map = new Map(speakers.map((s) => [s.name.trim().toLowerCase(), s.gender]));
  return (name) => map.get(String(name).trim().toLowerCase()) ?? fallbackGender;
}

function scriptLines(raw, partNo, startIndex, genderOf) {
  return raw
    .filter((l) => l.text?.trim())
    .map((l, i) => ({ id: `p${partNo}-${String(startIndex + i + 1).padStart(2, "0")}`, speaker: l.speaker.trim(), gender: genderOf(l.speaker), text: squash(l.text) }));
}

/** Resolve a 1-based line reference, falling back to the line that actually contains the answer. */
function refFor(lines, line, answers) {
  const stated = lines[line - 1];
  if (!answers) {
    if (stated) return { id: stated.id };
    throw new GenerationProblem(`line ${line} out of range`);
  }
  if (stated && containsAnswer(stated.text, answers)) return { id: stated.id };
  const found = lines.find((l) => containsAnswer(l.text, answers));
  if (found) return { id: found.id };
  // A number said in words, or a spelled name: keep the stated line if there is one.
  if (stated && answers.some(isNumeric)) return { id: stated.id, spokenDifferently: true };
  throw new GenerationProblem(`answer "${answers[0]}" is not in the script`);
}

function gapQuestions(items, lines, firstNumber, wordLimit) {
  return items.map((item, i) => {
    const answers = cleanAnswers(item.answers, wordLimit);
    if (!answers.length) throw new GenerationProblem(`no valid answer for gap ${firstNumber + i}`);
    const ref = refFor(lines, item.line, answers);
    return {
      number: firstNumber + i,
      answer: answers,
      ref: ref.id,
      ...(ref.spokenDifferently && { spokenDifferently: true }),
      explanation: item.explanation,
    };
  });
}

function gapLine(item, n) {
  return [item.before?.trim(), `{${n}}`, item.after?.trim()].filter(Boolean).join(" ").replace(/\s+([.,;:!?])/g, "$1");
}

const optionList = (texts, count) => {
  if (!Array.isArray(texts) || texts.length < count) throw new GenerationProblem(`expected ${count} options`);
  return stripOptionLetters(texts.slice(0, count)).map((text, i) => ({ key: LETTERS[i], text }));
};

function exact(list, n, what) {
  if (!Array.isArray(list) || list.length < n) throw new GenerationProblem(`expected ${n} ${what}, got ${list?.length ?? 0}`);
  return list.slice(0, n);
}

function mcqQuestions(items, lines, first) {
  return items.map((q, i) => ({
    number: first + i,
    prompt: squash(q.question),
    options: optionList(q.options, 3),
    answer: [q.correct],
    ref: refFor(lines, q.line).id,
    explanation: q.explanation,
  }));
}

function matchQuestions(items, lines, first) {
  return items.map((q, i) => ({ number: first + i, prompt: squash(q.item), answer: [q.correct], ref: refFor(lines, q.line).id, explanation: q.explanation }));
}

function narration(partNo, id, text) {
  return { id: `p${partNo}-n${id}`, speaker: NARRATOR, gender: "female", text };
}

/** Script lines for one part with the standard narrator instructions and pauses. */
function partScript(partNo, intro, segments) {
  const lines = [];
  segments.forEach((seg, i) => {
    const range = `${seg.from} to ${seg.to}`;
    if (i === 0) lines.push(narration(partNo, 1, `Part ${partNo}. ${intro} First, you have some time to look at questions ${range}.`), { pause: partNo === 4 ? 25 : 15 });
    else lines.push(narration(partNo, i * 2 + 1, `Before you hear the rest of the ${seg.kind}, you have some time to look at questions ${range}.`), { pause: 12 });
    lines.push(narration(partNo, i * 2 + 2, `Now listen carefully and answer questions ${range}.`), { pause: 1.5 }, ...seg.lines, { pause: 2 });
  });
  lines.push(narration(partNo, segments.length * 2 + 1, `That is the end of Part ${partNo}. You now have some time to check your answers.`), { pause: partNo === 4 ? 10 : 15 });
  return lines;
}

const ensureSentence = (s) => {
  const t = squash(s);
  return /[.!?]$/.test(t) ? t : `${t}.`;
};

const questionsTitle = (first, count) => (count === 1 ? `Question ${first}` : `Questions ${first}–${first + count - 1}`);

const COMPLETION_TEXT = { form: "Complete the form below.", notes: "Complete the notes below.", sentences: "Complete the sentences below." };

/** One question group of the test, from one block of the AI's answer. */
function buildGroup(block, data, lines, first, id) {
  if (!data) throw new GenerationProblem(`questions ${first}-${first + block.count - 1} are missing`);
  const title = questionsTitle(first, block.count);
  if (isCompletion(block)) {
    const { limit, label } = LIMITS[block.limit];
    const gaps = exact(data.gaps, block.count, "gaps");
    const shown = [];
    let section = null;
    gaps.forEach((g, i) => {
      const heading = block.type === "notes" ? squash(g.section ?? "") : "";
      if (heading && heading !== section) {
        shown.push(`## ${heading}`);
        section = heading;
      }
      shown.push(gapLine(g, first + i));
    });
    return {
      id,
      kind: "completion",
      inputType: "text",
      layout: block.type,
      title,
      instructions: COMPLETION_TEXT[block.type],
      wordLimit: limit,
      wordLimitLabel: label,
      ...(squash(data.heading ?? "") && { heading: squash(data.heading) }),
      lines: shown,
      questions: gapQuestions(gaps, lines, first, limit),
    };
  }
  if (block.type === "mcq") {
    return { id, kind: "mcq", inputType: "choice", title, instructions: "Choose the correct letter, A, B or C.", questions: mcqQuestions(exact(data.questions, block.count, "questions"), lines, first) };
  }
  if (block.type === "multi") {
    const answer = [...new Set(data.correct ?? [])];
    if (answer.length !== 2) throw new GenerationProblem(`questions ${first}-${first + 1} need two different letters`);
    return {
      id,
      kind: "multi-select",
      inputType: "choice",
      title,
      instructions: "Choose TWO letters, A–E.",
      prompt: squash(data.prompt),
      select: 2,
      numbers: [first, first + 1],
      options: optionList(data.options, 5),
      answer: answer.sort(),
      ref: refFor(lines, data.line).id,
      explanation: data.explanation,
      questions: [],
    };
  }
  const last = LETTERS[block.options - 1];
  return {
    id,
    kind: "matching",
    inputType: "choice",
    title,
    instructions: `${squash(data.instruction)} Choose ${COUNT_WORDS[block.count]} answers from the box and write the correct letter, A–${last}, next to ${title.replace("Questions", "questions")}.`,
    optionsTitle: squash(data.optionsTitle),
    options: optionList(data.options, block.options),
    questions: matchQuestions(exact(data.items, block.count, "matching items"), lines, first),
  };
}

/** Turn the AI's answer for one part into script lines (with narration) and question groups. */
export function assemblePart(index, layout, raw) {
  const partNo = index + 1;
  const genderOf = speakersMap(raw.speakers ?? [], partNo === 4 ? "male" : "female");
  let n = FIRST_QUESTION[index];
  let lineCount = 0;
  const segments = [];
  const groups = [];
  layout.sections.forEach((blocks, si) => {
    const data = raw[`section${si + 1}`];
    if (!data) throw new GenerationProblem(`section ${si + 1} of Part ${partNo} is missing`);
    const lines = scriptLines(data.script ?? [], partNo, lineCount, genderOf);
    if (!lines.length) throw new GenerationProblem(`section ${si + 1} of Part ${partNo} has no script`);
    lineCount += lines.length;
    const from = n;
    blocks.forEach((block, bi) => {
      groups.push(buildGroup(block, data[`q${bi + 1}`], lines, n, `g${partNo}-${groups.length + 1}`));
      n += block.count;
    });
    segments.push({ from, to: n - 1, lines, kind: SECTION_KIND[index] });
  });
  return { raw, layout: layout.id, lines: partScript(partNo, ensureSentence(raw.narratorIntro), segments), groups };
}

/**
 * Write one part. If `review` rejects it (by throwing a GenerationProblem),
 * the part is written again, with the reviewer's objections added to the
 * prompt, up to `tries` times in all.
 */
async function generatePart(provider, index, { seed, accent, review, tries = 2 } = {}) {
  const topics = TOPICS[index];
  // With a seed, topics are taken in turn, so consecutive tests never share one.
  const topic = Number.isInteger(seed) ? topics[seed % topics.length] : pick(topics);
  const plan = partPlan(index, { seed, accent });
  const schema = partSchema(index, plan.layout);
  const prompt = partPrompt(index, topic, plan);
  let objections = "";
  return withRetries(tries, async () => {
    const raw = await provider.generateStructured({
      system: AUTHOR_RULES,
      prompt: prompt + objections,
      schema,
      maxTokens: 24000,
      ...GENERATION_OPTIONS,
    });
    const assembled = assemblePart(index, plan.layout, raw);
    if (review) {
      try {
        await review(index + 1, assembled);
      } catch (err) {
        if (err instanceof GenerationProblem) {
          objections = `\n\nA reviewer rejected an earlier draft of this part for these reasons. Write a new version that avoids them:\n${err.message}`;
        }
        throw err;
      }
    }
    return assembled;
  });
}

/**
 * Generate a complete four-part Listening test. Options (used by the daily job):
 *   seed:   integer that picks the topics, layouts and names in turn instead of at random
 *   accent: "british" (default) or "american": every speaker, setting and spelling
 *   review: async (partNumber, part) => void; throws GenerationProblem to reject a part
 *   tries:  attempts per part
 *   oneAtATime: write the parts one after another instead of all at once, which
 *           keeps a free model under its per-minute limit
 *   done:   an array that keeps finished parts, so another attempt after a
 *           failure only writes the parts still missing
 */
export async function generateListeningTest(provider, options = {}) {
  const done = options.done ?? [];
  const write = async (i) => (done[i] ??= await generatePart(provider, i, options));
  let parts;
  if (options.oneAtATime) {
    parts = [];
    for (const i of [0, 1, 2, 3]) parts.push(await write(i));
  } else {
    parts = await Promise.all([0, 1, 2, 3].map(write));
  }
  const id = newGeneratedId("listening");
  const script = { id, parts: parts.map((p, i) => ({ id: `part${i + 1}`, lines: p.lines })) };
  const sections = parts.map((p, i) => {
    const partId = `part${i + 1}`;
    const { duration } = buildTimeline({ lines: p.lines });
    return {
      id: partId,
      title: `Part ${i + 1}`,
      context: ensureSentence(p.raw.context),
      audio: { tts: true, duration, lines: {} },
      groups: p.groups,
    };
  });
  const minutes = Math.round(sections.reduce((t, s) => t + s.audio.duration, 0) / 60);
  return {
    id,
    module: "listening",
    generated: true,
    title: generatedTitle("Listening"),
    summary: parts.map((p) => p.raw.title).join(" · "),
    questionCount: 40,
    durationMinutes: minutes + 2,
    durationLabel: `About ${minutes} minutes of audio, plus 2 minutes to review`,
    difficulty: "AI-generated (not calibrated)",
    accent: options.accent ?? "british",
    layouts: parts.map((p) => p.layout),
    conversionTable: "listening",
    reviewSeconds: 120,
    script,
    sections,
  };
}
