import "server-only";
import { z } from "zod";
import { AUTHOR_RULES, GENERATION_OPTIONS, GenerationProblem, generatedTitle, newGeneratedId, niceMax, pick, pickMany, squash, withRetries } from "./shared";
import { WRITING_TOPICS } from "./topics";

const ESSAY_TYPES = ["opinion", "discussion", "advantages-disadvantages", "problem-solution", "two-part"];
const CHART_KINDS = ["bar", "line", "table"];

const Essay = z.object({
  type: z.enum(ESSAY_TYPES),
  statement: z.string().describe("The background statement, 1-2 sentences, e.g. 'In many countries, more people are choosing to work from home.'"),
  question: z.string().describe("The task question(s) matching the type, e.g. 'To what extent do you agree or disagree?' or 'Discuss both these views and give your own opinion.'"),
});

const WritingSchema = z.object({
  academicTask1: z.object({
    chartKind: z.enum(CHART_KINDS),
    description: z.string().describe("One sentence starting 'The chart below shows' / 'The graph below shows' / 'The table below shows'."),
    title: z.string().describe("Title of the chart or table."),
    unit: z.string().describe("Unit shown after each value, e.g. '%', ' million', ' tonnes'. Use '' if none."),
    seriesLabel: z.string().describe("What the rows or series are, e.g. 'Country' or 'Type of transport'."),
    categories: z.array(z.string()).describe("3-6 category labels, usually years or groups (x-axis, or table columns)."),
    series: z.array(z.object({ name: z.string(), values: z.array(z.number()).describe("One value per category.") })).describe("3-4 series (lines, bar colours or table rows)."),
  }),
  academicTask2: Essay,
  generalTask1: z.object({
    register: z.enum(["formal", "semi-formal", "informal"]),
    situation: z.string().describe("1-2 sentences describing the situation, e.g. 'You recently stayed in a hotel and left a valuable item in your room.'"),
    recipient: z.string().describe("Who to write to, e.g. 'the hotel manager' or 'a friend'."),
    bullets: z.array(z.string()).describe("Exactly three things the letter must do, each starting with a verb."),
  }),
  generalTask2: Essay,
});

const QUESTIONS = {
  opinion: "To what extent do you agree or disagree?",
  discussion: "Discuss both these views and give your own opinion.",
  "advantages-disadvantages": "Do the advantages of this outweigh the disadvantages?",
};

function essayTask(e) {
  const question = squash(e.question) || QUESTIONS[e.type];
  return {
    type: e.type,
    recommendedMinutes: 40,
    minWords: 250,
    instructions: "You should spend about 40 minutes on this task.",
    prompt: `${squash(e.statement)}\n\n${question}\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.`,
  };
}

function figureFor(t) {
  const categories = t.categories.map(squash).filter(Boolean).slice(0, 6);
  const series = t.series.slice(0, 4).map((s) => ({ name: squash(s.name), values: s.values.slice(0, categories.length).map((v) => Math.round(v * 10) / 10) }));
  if (categories.length < 2 || series.length < 2 || series.some((s) => s.values.length !== categories.length || s.values.some((v) => !Number.isFinite(v) || v < 0))) {
    throw new GenerationProblem("chart data is incomplete");
  }
  const unit = t.unit ?? "";
  const base = { title: squash(t.title), seriesLabel: squash(t.seriesLabel), note: "Illustrative data created for this practice test." };
  if (t.chartKind === "table") {
    return {
      ...base,
      kind: "table",
      columns: [base.seriesLabel || "Category", ...categories.map((c) => (unit.trim() ? `${c} (${unit.trim()})` : c))],
      rows: series.map((s) => [s.name, ...s.values.map(String)]),
    };
  }
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)));
  return { ...base, kind: t.chartKind === "line" ? "line" : "grouped-bar", unit, max, step: niceStep(max), categories, series };
}

/** A tick interval of 1, 2, 2.5 or 5 (times a power of ten) that divides the axis into 3-8 steps. */
function niceStep(max) {
  for (const d of [5, 4, 6, 8, 3]) {
    const s = max / d;
    const mantissa = Math.round((s / 10 ** Math.floor(Math.log10(s))) * 1000) / 1000;
    if ([1, 2, 2.5, 5].includes(mantissa)) return s;
  }
  return max / 5;
}

const SALUTATION = { formal: "Dear Sir or Madam,", "semi-formal": "Dear ……………,", informal: "Dear ……………," };

/** Generate a Writing test with Academic and General Training versions of both tasks. */
export async function generateWritingTest(provider) {
  const [topicA, topicB] = pickMany(WRITING_TOPICS, 2);
  const kind = pick(CHART_KINDS);
  const [typeA, typeB] = pickMany(ESSAY_TYPES, 2);
  return withRetries(2, async () => {
    const raw = await provider.generateStructured({
      system: AUTHOR_RULES,
      prompt: `Write the four tasks of an original IELTS Writing test.

- Academic Task 1: a ${kind === "table" ? "table" : kind === "line" ? "line graph" : "bar chart"} with invented but realistic data that has clear trends, a clear highest and lowest, and at least one interesting comparison. It must not describe a real named country.
- Academic Task 2: a "${typeA}" essay question on the theme of ${topicA}.
- General Training Task 1: a letter task with a realistic everyday situation and three bullet points.
- General Training Task 2: a "${typeB}" essay question on the theme of ${topicB}.

Essay questions must be balanced, open to more than one view, and answerable from general knowledge. Do not write model answers.`,
      schema: WritingSchema,
      maxTokens: 12000,
      ...GENERATION_OPTIONS,
    });
    return assemble(raw, { kind, topicA, topicB });
  });
}

function assemble(raw, { kind, topicA, topicB }) {
  const a1 = raw.academicTask1;
  const g1 = raw.generalTask1;
  if (g1.bullets.length < 3) throw new GenerationProblem("the letter needs three bullet points");
  return {
    id: newGeneratedId("writing"),
    module: "writing",
    generated: true,
    title: generatedTitle("Writing"),
    summary: `Academic: ${squash(a1.title).toLowerCase()} and an essay on ${topicA}. General Training: a ${g1.register} letter and an essay on ${topicB}.`,
    durationMinutes: 60,
    durationLabel: "60 minutes",
    difficulty: "AI-generated",
    variants: {
      academic: {
        label: "Academic",
        task1: {
          type: kind === "table" ? "academic-table" : "academic-chart",
          recommendedMinutes: 20,
          minWords: 150,
          instructions: "You should spend about 20 minutes on this task.",
          prompt: `${squash(a1.description)}\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.`,
          figure: figureFor({ ...a1, chartKind: kind }),
        },
        task2: essayTask(raw.academicTask2),
      },
      general: {
        label: "General Training",
        task1: {
          type: "letter",
          register: g1.register,
          recommendedMinutes: 20,
          minWords: 150,
          instructions: "You should spend about 20 minutes on this task.",
          prompt: `${squash(g1.situation)}\n\nWrite a letter to ${squash(g1.recipient)}. In your letter\n${g1.bullets
            .slice(0, 3)
            .map((b) => squash(b).replace(/\.$/, ""))
            .map((b) => `• ${b.charAt(0).toLowerCase()}${b.slice(1)}`)
            .join("\n")}\n\nYou do NOT need to write any addresses.\n\nBegin your letter as follows:\n${SALUTATION[g1.register]}`,
        },
        task2: essayTask(raw.generalTask2),
      },
    },
  };
}
