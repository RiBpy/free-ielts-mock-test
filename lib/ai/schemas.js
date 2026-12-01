import { z } from "zod";

/** Whole-band criterion score with its justification. */
const Criterion = z.object({
  band: z.number().int().min(0).max(9).describe("Whole band 0-9 for this criterion."),
  justification: z.string().describe("2-4 sentences tying the band to specific features of the response and the band descriptors."),
});

const Excerpt = z.string().describe("Copied character-for-character from the candidate's response. Max 30 words.");

export const WritingTaskSchema = z.object({
  assessable: z.boolean().describe("False only if the response cannot be assessed (e.g. not English, entirely off-topic, or copied prompt text)."),
  limitations: z.array(z.string()).describe("Anything that limited the assessment. Empty if none."),
  criteria: z.object({
    taskFulfilment: Criterion.describe("Task Achievement (Task 1) or Task Response (Task 2)."),
    coherenceCohesion: Criterion,
    lexicalResource: Criterion,
    grammar: Criterion,
  }),
  taskFulfilment: z.object({
    allPartsAnswered: z.enum(["yes", "partly", "no"]),
    partsCommentary: z.string().describe("Which parts of the question/bullet points were covered, and how fully."),
    positionOrPurpose: z.string().describe("Task 2: whether a clear position is stated and maintained. Task 1 Academic: whether there is a clear overview. Task 1 GT: whether the purpose and tone are clear and appropriate."),
    development: z.string().describe("Whether ideas or key features are sufficiently developed and supported."),
    missingOrIrrelevant: z.array(z.string()).describe("Important missing content, inaccurate data, or irrelevant content."),
  }),
  coherence: z.object({
    paragraphing: z.string(),
    progression: z.string(),
    linking: z.string().describe("Range and appropriateness of linking devices and referencing."),
    problems: z.array(z.object({ excerpt: Excerpt, comment: z.string() })).describe("Specific instances of faulty cohesion, unclear reference, repetition or disconnected ideas."),
  }),
  vocabulary: z.object({
    summary: z.string(),
    issues: z
      .array(
        z.object({
          excerpt: Excerpt,
          type: z.enum(["word choice", "collocation", "repetition", "spelling", "word formation", "register", "imprecision"]),
          comment: z.string(),
          suggestion: z.string().describe("A better alternative, or an empty string if none is needed."),
        }),
      )
      .describe("Real lexical problems found in the response. Empty if none."),
  }),
  grammar: z.object({
    summary: z.string(),
    rangeAndVariety: z.string().describe("Range of sentence structures actually used."),
    clarityImpact: z.string().describe("Whether and how errors affect clarity or accuracy."),
  }),
  corrections: z
    .array(
      z.object({
        original: Excerpt,
        problem: z.string(),
        corrected: z.string(),
        explanation: z.string(),
        category: z.enum(["grammar", "vocabulary", "spelling", "punctuation", "cohesion", "task"]),
      }),
    )
    .describe("The most important real errors, quoted exactly. Do not include anything that is not an error."),
  strengths: z.array(z.object({ point: z.string(), excerpt: Excerpt })).describe("Genuine strengths with evidence. Empty if none are supported by evidence."),
  improvementPlan: z
    .array(z.object({ action: z.string(), reason: z.string() }))
    .describe("3 to 5 highest-impact actions, most important first."),
  revision: z.object({
    text: z.string().describe("An improved version that keeps the candidate's main ideas."),
    notes: z.string().describe("What was changed and why, briefly."),
  }),
});
