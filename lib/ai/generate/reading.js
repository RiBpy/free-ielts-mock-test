import "server-only";
import { z } from "zod";
import {
  AUTHOR_RULES,
  GENERATION_OPTIONS,
  GenerationProblem,
  LETTERS,
  ROMAN,
  cleanAnswers,
  findQuote,
  generatedTitle,
  newGeneratedId,
  pickMany,
  sentenceContaining,
  shuffle,
  squash,
  stripOptionLetters,
  withRetries,
} from "./shared";
import { READING_TOPICS } from "./topics";
import { TFNG, YNNG } from "@/lib/tests/data/reading-1";

const ONE_WORD = { words: 1, number: false };
const TWO_WORDS = { words: 2, number: false };

/* ---------- Schemas ---------- */

const Evidence = z.string().describe("The sentence or phrase from the passage that proves the answer, copied character-for-character (max 30 words).");
const Explanation = z.string().describe("One or two sentences explaining the answer.");

const Judgement = (values) =>
  z.object({
    statement: z.string(),
    answer: z.enum(values),
    evidence: Evidence.describe("For NOT GIVEN, the passage text closest to the statement, copied exactly."),
    explanation: Explanation,
  });

const Gap = z.object({
  before: z.string().describe("Text before the gap. May be empty."),
  after: z.string().describe("Text after the gap. May be empty."),
  answer: z.string().describe("Word(s) copied exactly from the passage."),
  evidence: Evidence.describe("The passage text containing the answer, copied exactly."),
  explanation: Explanation,
});

const Mcq4 = z.object({
  question: z.string(),
  options: z.array(z.string()).describe("Exactly four options, A-D."),
  correct: z.enum(["A", "B", "C", "D"]),
  evidence: Evidence,
  explanation: Explanation,
});

const Paragraphs = z.array(z.string()).describe("The passage, one string per paragraph.");

const Passage1Schema = z.object({
  title: z.string(),
  paragraphs: Paragraphs.describe("Six or seven paragraphs of 110-140 words each (750-900 words in total): a factual, descriptive text."),
  tfng: z.array(Judgement(["TRUE", "FALSE", "NOT GIVEN"])).describe("Exactly seven statements, in passage order, with at least two of each answer."),
  notesHeading: z.string(),
  notes: z.array(Gap.extend({ section: z.string().describe("Heading for this part of the notes.") })).describe("Exactly six note gaps, in passage order. Each answer is ONE WORD ONLY from the passage."),
});

const Passage2Schema = z.object({
  title: z.string(),
  paragraphs: z
    .array(z.object({ text: z.string(), heading: z.string().describe("A short heading (3-8 words) summarising the main idea of this paragraph, without copying its words.") }))
    .describe("Exactly six paragraphs of 130-160 words each (800-950 words in total): an explanatory text with a clear main idea in each paragraph."),
  extraHeadings: z.array(z.string()).describe("Exactly three plausible distractor headings that do not fit any paragraph."),
  mcq: z.array(Mcq4).describe("Exactly four multiple-choice questions, in passage order."),
  sentences: z.array(Gap).describe("Exactly four sentence-completion gaps, in passage order. Each answer is NO MORE THAN TWO WORDS from the passage."),
});

const Passage3Schema = z.object({
  title: z.string(),
  paragraphs: Paragraphs.describe("Six or seven paragraphs of 130-160 words each (850-1000 words in total): an argumentative text in which the writer gives and defends clear opinions, using phrases like 'I believe' or 'in my view'."),
  ynng: z.array(Judgement(["YES", "NO", "NOT GIVEN"])).describe("Exactly five statements about the writer's views, in passage order, with at least one of each answer."),
  mcq: z.array(Mcq4).describe("Exactly four multiple-choice questions about the writer's purpose and opinions, in passage order."),
  summaryHeading: z.string(),
  summary: z
    .array(
      z.object({
        before: z.string(),
        answer: z.string().describe("One word for the gap. It may paraphrase the passage."),
        after: z.string(),
        evidence: Evidence,
        explanation: Explanation,
      }),
    )
    .describe("Exactly five consecutive sentences of a summary of the writer's argument, each with one gap."),
  distractors: z.array(z.string()).describe("Exactly four extra single words for the word list that fit grammatically but are wrong."),
});

/* ---------- Prompts ---------- */

const PASSAGE_RULES = `Passage rules:
- Write an original Academic Reading passage of the kind used in IELTS, at an IELTS band 6-8 level: precise vocabulary, varied sentence structure, no bullet points or subheadings.
- Facts must be accurate or clearly general. Do not invent precise statistics, dates or quotations and attribute them to real organisations or people.
- Questions must be answerable only from the passage, test understanding rather than word-matching, and use paraphrase in the statements and options.
- Every "evidence" value is copied character-for-character from the passage.`;

const PASSAGE_SPECS = [
  {
    schema: Passage1Schema,
    spec: (topic) => `Passage 1 (questions 1-13), the easiest of three passages. Topic: ${topic}.
- Questions 1-7: TRUE / FALSE / NOT GIVEN statements about information in the passage.
- Questions 8-13: note completion with ONE WORD ONLY from the passage.`,
  },
  {
    schema: Passage2Schema,
    spec: (topic) => `Passage 2 (questions 14-26), of medium difficulty. Topic: ${topic}.
- The passage has six paragraphs, A-F. Give each paragraph a heading for a "matching headings" task.
- Questions 19-22: multiple choice with four options.
- Questions 23-26: sentence completion with NO MORE THAN TWO WORDS from the passage.`,
  },
  {
    schema: Passage3Schema,
    spec: (topic) => `Passage 3 (questions 27-40), the hardest passage: an opinion essay. Topic: ${topic}.
- Questions 27-31: YES / NO / NOT GIVEN statements about the writer's claims.
- Questions 32-35: multiple choice with four options.
- Questions 36-40: complete a summary using words from a box.`,
  },
];

/* ---------- Validation and assembly ---------- */

function passageText(paragraphs) {
  return paragraphs.map((p) => p.text).join("\n");
}

/** Return the exact evidence quote, repairing small differences, or null for choice questions. */
function evidenceFor(text, quote, { required = false, answers } = {}) {
  const found = findQuote(text, quote);
  if (found && (!answers || answers.some((a) => found.toLowerCase().includes(a.toLowerCase())))) return found;
  if (answers) {
    for (const a of answers) {
      const sentence = sentenceContaining(text, a);
      if (sentence) return sentence;
    }
    throw new GenerationProblem(`answer "${answers[0]}" does not appear in the passage`);
  }
  if (required) throw new GenerationProblem(`evidence not found: ${quote}`);
  return null;
}

function exact(list, n, what) {
  if (!Array.isArray(list) || list.length < n) throw new GenerationProblem(`expected ${n} ${what}, got ${list?.length ?? 0}`);
  return list.slice(0, n);
}

const gapLine = (item, n) => [item.before?.trim(), `{${n}}`, item.after?.trim()].filter(Boolean).join(" ").replace(/\s+([.,;:!?])/g, "$1");

function judgementGroup(id, kind, items, text, first) {
  const options = kind === "tfng" ? TFNG : YNNG;
  return {
    id,
    kind,
    inputType: "choice",
    title: `Questions ${first}–${first + items.length - 1}`,
    instructions: kind === "tfng" ? "Do the following statements agree with the information given in the passage?" : "Do the following statements agree with the claims of the writer in the passage?",
    options,
    questions: items.map((q, i) => ({
      number: first + i,
      prompt: squash(q.statement),
      answer: [q.answer],
      ...withEvidence(evidenceFor(text, q.evidence)),
      explanation: q.explanation,
    })),
  };
}

const withEvidence = (evidence) => (evidence ? { evidence } : {});

function mcqGroup(id, items, text, first) {
  return {
    id,
    kind: "mcq",
    inputType: "choice",
    title: `Questions ${first}–${first + items.length - 1}`,
    instructions: "Choose the correct letter, A, B, C or D.",
    questions: items.map((q, i) => {
      if (q.options.length < 4) throw new GenerationProblem("multiple choice needs four options");
      return {
        number: first + i,
        prompt: squash(q.question),
        options: stripOptionLetters(q.options.slice(0, 4)).map((text, k) => ({ key: LETTERS[k], text })),
        answer: [q.correct],
        ...withEvidence(evidenceFor(text, q.evidence)),
        explanation: q.explanation,
      };
    }),
  };
}

function gapQuestions(items, text, first, wordLimit) {
  return items.map((q, i) => {
    const answers = cleanAnswers([q.answer], wordLimit);
    if (!answers.length) throw new GenerationProblem(`answer for ${first + i} breaks the word limit`);
    return { number: first + i, answer: answers, evidence: evidenceFor(text, q.evidence, { answers }), explanation: q.explanation };
  });
}

function assemble1(raw) {
  const paragraphs = raw.paragraphs.map((p) => ({ text: squash(p) })).filter((p) => p.text);
  const text = passageText(paragraphs);
  const notes = exact(raw.notes, 6, "note gaps");
  const lines = [];
  let section = null;
  notes.forEach((g, i) => {
    const heading = squash(g.section ?? "");
    if (heading && heading !== section) {
      lines.push(`## ${heading}`);
      section = heading;
    }
    lines.push(gapLine(g, 8 + i));
  });
  return {
    passage: { title: squash(raw.title), paragraphs },
    groups: [
      judgementGroup("gr1-g1", "tfng", exact(raw.tfng, 7, "statements"), text, 1),
      {
        id: "gr1-g2",
        kind: "completion",
        inputType: "text",
        layout: "notes",
        title: "Questions 8–13",
        instructions: "Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.",
        wordLimit: ONE_WORD,
        wordLimitLabel: "ONE WORD ONLY",
        heading: squash(raw.notesHeading),
        lines,
        questions: gapQuestions(notes, text, 8, ONE_WORD),
      },
    ],
  };
}

function assemble2(raw) {
  const paras = exact(raw.paragraphs, 6, "paragraphs");
  const paragraphs = paras.map((p, i) => ({ letter: LETTERS[i], text: squash(p.text) }));
  const text = passageText(paragraphs);
  // Paragraph A is the worked example; B-F are questions 14-18.
  const headings = shuffle([
    ...paras.map((p, i) => ({ text: squash(p.heading).replace(/^(paragraph\s+)?[A-F][).:]\s+/i, ""), paragraph: i })),
    ...exact(raw.extraHeadings, 3, "distractor headings").map((h) => ({ text: squash(h), paragraph: null })),
  ]).map(
    (h, i) => ({ ...h, key: ROMAN[i] }),
  );
  const keyFor = (paragraph) => headings.find((h) => h.paragraph === paragraph).key;
  return {
    passage: { title: squash(raw.title), lettered: true, paragraphs },
    groups: [
      {
        id: "gr2-g1",
        kind: "headings",
        inputType: "choice",
        title: "Questions 14–18",
        instructions: "The passage has six paragraphs, A–F. Choose the correct heading for paragraphs B–F from the list of headings below.",
        optionsTitle: "List of Headings",
        example: { label: "Paragraph A", answer: keyFor(0) },
        options: headings.map(({ key, text: t }) => ({ key, text: t })),
        questions: [1, 2, 3, 4, 5].map((p, i) => ({
          number: 14 + i,
          prompt: `Paragraph ${LETTERS[p]}`,
          answer: [keyFor(p)],
          evidence: paragraphs[p].text.split(/(?<=[.!?])\s+/)[0],
          explanation: `The main idea of paragraph ${LETTERS[p]} is best summarised as "${headings.find((h) => h.paragraph === p).text}".`,
        })),
      },
      mcqGroup("gr2-g2", exact(raw.mcq, 4, "questions"), text, 19),
      {
        id: "gr2-g3",
        kind: "completion",
        inputType: "text",
        layout: "sentences",
        title: "Questions 23–26",
        instructions: "Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.",
        wordLimit: TWO_WORDS,
        wordLimitLabel: "NO MORE THAN TWO WORDS",
        lines: exact(raw.sentences, 4, "sentences").map((g, i) => gapLine(g, 23 + i)),
        questions: gapQuestions(raw.sentences.slice(0, 4), text, 23, TWO_WORDS),
      },
    ],
  };
}

function assemble3(raw) {
  const paragraphs = raw.paragraphs.map((p) => ({ text: squash(p) })).filter((p) => p.text);
  const text = passageText(paragraphs);
  const summary = exact(raw.summary, 5, "summary gaps");
  const words = [...new Set([...summary.map((s) => squash(s.answer).toLowerCase()), ...exact(raw.distractors, 4, "distractors").map((d) => squash(d).toLowerCase())])];
  if (words.length < 9) throw new GenerationProblem("summary words must all be different");
  const options = shuffle(words).map((w, i) => ({ key: LETTERS[i], text: w }));
  const keyOf = (w) => options.find((o) => o.text === squash(w).toLowerCase()).key;
  return {
    passage: { title: squash(raw.title), paragraphs },
    groups: [
      judgementGroup("gr3-g1", "ynng", exact(raw.ynng, 5, "statements"), text, 27),
      mcqGroup("gr3-g2", exact(raw.mcq, 4, "questions"), text, 32),
      {
        id: "gr3-g3",
        kind: "summary-box",
        inputType: "choice",
        title: "Questions 36–40",
        instructions: "Complete the summary using the list of words, A–I, below.",
        heading: squash(raw.summaryHeading),
        optionsTitle: "Word list",
        options,
        lines: [summary.map((s, i) => gapLine(s, 36 + i)).join(" ")],
        questions: summary.map((s, i) => ({ number: 36 + i, answer: [keyOf(s.answer)], ...withEvidence(evidenceFor(text, s.evidence)), explanation: s.explanation })),
      },
    ],
  };
}

const ASSEMBLERS = [assemble1, assemble2, assemble3];

/** Generate a complete three-passage Academic Reading test. */
export async function generateReadingTest(provider) {
  const topics = pickMany(READING_TOPICS, 3);
  const passages = await Promise.all(
    PASSAGE_SPECS.map((p, i) =>
      withRetries(2, async () => {
        const raw = await provider.generateStructured({
          system: AUTHOR_RULES,
          prompt: `Write one passage of an original IELTS Academic Reading test, with its questions.\n\n${p.spec(topics[i])}\n\n${PASSAGE_RULES}`,
          schema: p.schema,
          maxTokens: 24000,
          ...GENERATION_OPTIONS,
        });
        return ASSEMBLERS[i](raw);
      }),
    ),
  );
  const contexts = ["You should spend about 20 minutes on Questions 1–13.", "You should spend about 20 minutes on Questions 14–26.", "You should spend about 20 minutes on Questions 27–40."];
  return {
    id: newGeneratedId("reading"),
    module: "reading",
    generated: true,
    variant: "academic",
    title: generatedTitle("Reading"),
    summary: passages.map((p) => p.passage.title).join(" · "),
    questionCount: 40,
    durationMinutes: 60,
    durationLabel: "60 minutes",
    difficulty: "AI-generated (not calibrated)",
    conversionTable: "reading-academic",
    sections: passages.map((p, i) => ({ id: `passage${i + 1}`, title: `Passage ${i + 1}`, context: contexts[i], passage: p.passage, groups: p.groups })),
  };
}
