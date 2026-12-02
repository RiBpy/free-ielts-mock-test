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
  pickMany,
  squash,
  stripOptionLetters,
  withRetries,
} from "./shared";
import { LISTENING_PART1, LISTENING_PART2, LISTENING_PART3, LISTENING_PART4, NAMES } from "./topics";
import { NARRATOR, buildTimeline } from "@/lib/listening/speech-timeline";

const ONE_WORD_NUMBER = { words: 1, number: true };
const ONE_WORD = { words: 1, number: false };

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

const Part1Schema = z.object({
  ...Head,
  speakers: z.array(Speaker).describe("Exactly two speakers."),
  formHeading: z.string(),
  formScript: z.array(Line).describe("14-22 lines of conversation in which the answers to the six form gaps are given, in order."),
  form: z.array(Gap).describe("Exactly six form gaps. 'before' is a field label ending in a colon, e.g. 'Surname:' or 'Date of arrival:'."),
  notesHeading: z.string(),
  notesScript: z.array(Line).describe("8-14 further lines of the same conversation, giving the four note answers in order."),
  notes: z.array(Gap).describe("Exactly four note gaps."),
});

const Part2Schema = z.object({
  ...Head,
  speakers: z.array(Speaker).describe("Exactly one speaker."),
  mcqScript: z.array(Line).describe("4-6 long lines of monologue covering the four multiple-choice questions, in order."),
  mcq: z.array(Mcq3).describe("Exactly four questions."),
  matchingInstruction: z.string().describe("e.g. 'What does the speaker say about each of the following places?'"),
  matchingOptionsTitle: z.string(),
  matchingOptions: z.array(z.string()).describe("Exactly seven short statements, in the order A-G. Six are used once each; one is a distractor."),
  matchingScript: z.array(Line).describe("6-9 lines of monologue covering the six items, in order."),
  matching: z.array(Match(LETTERS.slice(0, 7))).describe("Exactly six items."),
});

const Part3Schema = z.object({
  ...Head,
  speakers: z.array(Speaker).describe("Exactly two students (one female, one male)."),
  firstScript: z.array(Line).describe("12-18 lines of discussion covering first the two-answer question, then the four matching items, in order."),
  multiPrompt: z.string().describe("A question with TWO correct answers, e.g. 'Which TWO problems do the students agree to mention?'"),
  multiOptions: z.array(z.string()).describe("Exactly five options, A-E."),
  multiCorrect: z.array(z.enum(["A", "B", "C", "D", "E"])).describe("Exactly two different letters."),
  multiLine: LineRef,
  multiExplanation: z.string(),
  matchingInstruction: z.string(),
  matchingOptionsTitle: z.string(),
  matchingOptions: z.array(z.string()).describe("Exactly five options, A-E; four are used, one is a distractor."),
  matching: z.array(Match(LETTERS.slice(0, 5))).describe("Exactly four items."),
  mcqScript: z.array(Line).describe("8-12 further lines of the same discussion covering the four multiple-choice questions, in order."),
  mcq: z.array(Mcq3).describe("Exactly four questions."),
});

const Part4Schema = z.object({
  ...Head,
  speakers: z.array(Speaker).describe("Exactly one lecturer."),
  notesHeading: z.string(),
  script: z.array(Line).describe("8-10 long lines (one paragraph each, 70-110 words) of an academic lecture."),
  notes: z
    .array(Gap.extend({ section: z.string().describe("Heading of the notes section this gap belongs to, e.g. 'Causes'. Use 3-5 different headings.") }))
    .describe("Exactly ten note gaps, in the order the answers are heard. Each answer is ONE WORD ONLY."),
});

/* ---------- Prompts ---------- */

const SCRIPT_RULES = `Script rules:
- Write a realistic IELTS Listening script: natural spoken English with hesitations kept to a minimum, at an IELTS band 5-8 level of difficulty.
- The questions follow the order of the script. Every answer is clearly stated once in the line you reference.
- Include IELTS-style distractors: a speaker mentions a wrong option first and then corrects it, or several options are mentioned and only one is confirmed.
- Text answers must be words the speaker actually says, copied exactly into "answers". Spell names and unusual words aloud letter by letter in the form "T. H. O. R. L. E. Y." and also say the full word in the same or the previous line.
- Write numbers in the script as they are spoken (e.g. 'twenty-five pounds', 'half past nine'), and give both the digit and word forms in "answers" (e.g. "25", "twenty-five").
- Do not use stage directions, sound effects or speaker labels inside the text.`;

function partPrompt(n, spec) {
  return `Write Part ${n} of an original IELTS Listening test.

${spec}

${SCRIPT_RULES}

Use these names if you need people's names: ${pickMany(NAMES, 4).join(", ")}.`;
}

const PARTS = [
  {
    schema: Part1Schema,
    topics: LISTENING_PART1,
    spec: (topic) => `Part 1 (questions 1-10) is a conversation between two people in an everyday social context. Situation: ${topic}.
- Questions 1-6: form completion. Write ONE WORD AND/OR A NUMBER for each answer. Typical fields: a name that is spelled out, a number, a date, a time, a place, an item.
- Questions 7-10: note completion, ONE WORD AND/OR A NUMBER for each answer.`,
  },
  {
    schema: Part2Schema,
    topics: LISTENING_PART2,
    spec: (topic) => `Part 2 (questions 11-20) is a monologue in an everyday social context: ${topic}.
- Questions 11-14: multiple choice with three options (A, B, C). Each question has one correct answer and the other two options are mentioned or implied in the script as distractors.
- Questions 15-20: matching. Six items (places, activities, people or facilities) are each matched to one of seven statements A-G.`,
  },
  {
    schema: Part3Schema,
    topics: LISTENING_PART3,
    spec: (topic) => `Part 3 (questions 21-30) is a discussion between two university students about ${topic}.
- Questions 21-22: choose TWO answers from five options (A-E). The students mention several options and agree on two.
- Questions 23-26: matching. Four items are each matched to one of five options A-E (e.g. what the students decide about each source, stage or idea).
- Questions 27-30: multiple choice with three options (A, B, C), where the students express and change opinions.`,
  },
  {
    schema: Part4Schema,
    topics: LISTENING_PART4,
    spec: (topic) => `Part 4 (questions 31-40) is a university lecture by one speaker on ${topic}.
- Questions 31-40: note completion in sections with headings. Write ONE WORD ONLY for each answer (no numbers). Every answer must be a single word the lecturer says.
- The lecture should be informative and well organised, with facts that are accurate or clearly general.`,
  },
];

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
  if (texts.length < count) throw new GenerationProblem(`expected ${count} options`);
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

function assemblePart1(raw) {
  const genderOf = speakersMap(raw.speakers);
  const a = scriptLines(raw.formScript, 1, 0, genderOf);
  const b = scriptLines(raw.notesScript, 1, a.length, genderOf);
  const form = exact(raw.form, 6, "form gaps");
  const notes = exact(raw.notes, 4, "note gaps");
  return {
    raw,
    lines: partScript(1, ensureSentence(raw.narratorIntro), [
      { from: 1, to: 6, lines: a, kind: "conversation" },
      { from: 7, to: 10, lines: b, kind: "conversation" },
    ]),
    groups: [
      { id: "g1-g1", kind: "completion", inputType: "text", layout: "form", title: "Questions 1–6", instructions: "Complete the form below.", wordLimit: ONE_WORD_NUMBER, wordLimitLabel: "ONE WORD AND/OR A NUMBER", heading: squash(raw.formHeading), lines: form.map((g, i) => gapLine(g, 1 + i)), questions: gapQuestions(form, a, 1, ONE_WORD_NUMBER) },
      { id: "g1-g2", kind: "completion", inputType: "text", layout: "notes", title: "Questions 7–10", instructions: "Complete the notes below.", wordLimit: ONE_WORD_NUMBER, wordLimitLabel: "ONE WORD AND/OR A NUMBER", heading: squash(raw.notesHeading), lines: notes.map((g, i) => gapLine(g, 7 + i)), questions: gapQuestions(notes, b, 7, ONE_WORD_NUMBER) },
    ],
  };
}

function assemblePart2(raw) {
  const genderOf = speakersMap(raw.speakers);
  const a = scriptLines(raw.mcqScript, 2, 0, genderOf);
  const b = scriptLines(raw.matchingScript, 2, a.length, genderOf);
  return {
    raw,
    lines: partScript(2, ensureSentence(raw.narratorIntro), [
      { from: 11, to: 14, lines: a, kind: "talk" },
      { from: 15, to: 20, lines: b, kind: "talk" },
    ]),
    groups: [
      { id: "g1-g3", kind: "mcq", inputType: "choice", title: "Questions 11–14", instructions: "Choose the correct letter, A, B or C.", questions: mcqQuestions(exact(raw.mcq, 4, "questions"), a, 11) },
      {
        id: "g1-g4",
        kind: "matching",
        inputType: "choice",
        title: "Questions 15–20",
        instructions: `${squash(raw.matchingInstruction)} Choose SIX answers from the box and write the correct letter, A–G, next to questions 15–20.`,
        optionsTitle: squash(raw.matchingOptionsTitle),
        options: optionList(raw.matchingOptions, 7),
        questions: matchQuestions(exact(raw.matching, 6, "matching items"), b, 15),
      },
    ],
  };
}

function assemblePart3(raw) {
  const genderOf = speakersMap(raw.speakers);
  const a = scriptLines(raw.firstScript, 3, 0, genderOf);
  const b = scriptLines(raw.mcqScript, 3, a.length, genderOf);
  const multi = [...new Set(raw.multiCorrect)];
  if (multi.length !== 2) throw new GenerationProblem("the two-answer question needs two different letters");
  return {
    raw,
    lines: partScript(3, ensureSentence(raw.narratorIntro), [
      { from: 21, to: 26, lines: a, kind: "discussion" },
      { from: 27, to: 30, lines: b, kind: "discussion" },
    ]),
    groups: [
      { id: "g1-g5", kind: "multi-select", inputType: "choice", title: "Questions 21–22", instructions: "Choose TWO letters, A–E.", prompt: squash(raw.multiPrompt), select: 2, numbers: [21, 22], options: optionList(raw.multiOptions, 5), answer: multi.sort(), ref: refFor(a, raw.multiLine).id, explanation: raw.multiExplanation, questions: [] },
      {
        id: "g1-g6",
        kind: "matching",
        inputType: "choice",
        title: "Questions 23–26",
        instructions: `${squash(raw.matchingInstruction)} Choose FOUR answers from the box and write the correct letter, A–E, next to questions 23–26.`,
        optionsTitle: squash(raw.matchingOptionsTitle),
        options: optionList(raw.matchingOptions, 5),
        questions: matchQuestions(exact(raw.matching, 4, "matching items"), a, 23),
      },
      { id: "g1-g7", kind: "mcq", inputType: "choice", title: "Questions 27–30", instructions: "Choose the correct letter, A, B or C.", questions: mcqQuestions(exact(raw.mcq, 4, "questions"), b, 27) },
    ],
  };
}

function assemblePart4(raw) {
  const genderOf = speakersMap(raw.speakers, "male");
  const a = scriptLines(raw.script, 4, 0, genderOf);
  const notes = exact(raw.notes, 10, "note gaps");
  const lines = [];
  let section = null;
  notes.forEach((g, i) => {
    const heading = squash(g.section ?? "");
    if (heading && heading !== section) {
      lines.push(`## ${heading}`);
      section = heading;
    }
    lines.push(gapLine(g, 31 + i));
  });
  return {
    raw,
    lines: partScript(4, ensureSentence(raw.narratorIntro), [{ from: 31, to: 40, lines: a, kind: "lecture" }]),
    groups: [
      { id: "g1-g8", kind: "completion", inputType: "text", layout: "notes", title: "Questions 31–40", instructions: "Complete the notes below.", wordLimit: ONE_WORD, wordLimitLabel: "ONE WORD ONLY", heading: squash(raw.notesHeading), lines, questions: gapQuestions(notes, a, 31, ONE_WORD) },
    ],
  };
}

const ASSEMBLERS = [assemblePart1, assemblePart2, assemblePart3, assemblePart4];

/**
 * Write one part. If `review` rejects it (by throwing a GenerationProblem),
 * the part is written again, with the reviewer's objections added to the
 * prompt, up to `tries` times in all.
 */
async function generatePart(provider, index, { seed, review, tries = 2 } = {}) {
  const part = PARTS[index];
  // With a seed, topics are taken in turn, so consecutive tests never share one.
  const topic = Number.isInteger(seed) ? part.topics[seed % part.topics.length] : pick(part.topics);
  let objections = "";
  return withRetries(tries, async () => {
    const raw = await provider.generateStructured({
      system: AUTHOR_RULES,
      prompt: partPrompt(index + 1, part.spec(topic)) + objections,
      schema: part.schema,
      maxTokens: 24000,
      ...GENERATION_OPTIONS,
    });
    const assembled = ASSEMBLERS[index](raw);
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
 *   seed:   integer that picks the topics in turn instead of at random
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
    conversionTable: "listening",
    reviewSeconds: 120,
    script,
    sections,
  };
}
