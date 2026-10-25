import "server-only";
import { WritingTaskSchema } from "./schemas";
import { buildWritingPrompt } from "./prompts/writing";
import { countWords } from "./text";
import { keepVerified } from "./verify";
import { taskBand, writingOverall, mean } from "@/lib/scoring/ielts-bands";

export const MIN_ASSESSABLE_WORDS = 20;
export const MAX_RESPONSE_CHARS = 12000;

const CRITERIA_ORDER = ["taskFulfilment", "coherenceCohesion", "lexicalResource", "grammar"];

/** Evaluate one Writing task. Short-circuits empty or very short responses without calling the AI. */
export async function evaluateWritingTask({ provider, variant, taskNumber, task, response }) {
  const wordCount = countWords(response);
  const base = { taskNumber, wordCount, minWords: task.minWords };

  if (wordCount === 0) {
    return {
      ...base,
      status: "no-response",
      message: "Nothing was written for this task. In IELTS, a task with no response receives band 0.",
      criteriaBands: [0, 0, 0, 0],
      band: 0,
    };
  }
  if (wordCount < MIN_ASSESSABLE_WORDS) {
    return {
      ...base,
      status: "insufficient",
      message: `This response has only ${wordCount} words. That is too little language to estimate criterion bands reliably, so no band is given. In the real test a response this short would be heavily penalised.`,
      criteriaBands: null,
      band: null,
    };
  }

  const { system, prompt } = buildWritingPrompt({ variant, taskNumber, task, response, wordCount });
  const raw = await provider.generateStructured({ system, prompt, schema: WritingTaskSchema, maxTokens: 32000 });

  if (!raw.assessable) {
    return { ...base, status: "not-assessable", message: raw.limitations.join(" ") || "The response could not be assessed.", criteriaBands: null, band: null, report: raw };
  }

  // Remove any quoted evidence that does not appear in the candidate's text.
  const corrections = keepVerified(raw.corrections, response, "original");
  const vocab = keepVerified(raw.vocabulary.issues, response, "excerpt");
  const cohesion = keepVerified(raw.coherence.problems, response, "excerpt");
  const strengths = keepVerified(raw.strengths, response, "excerpt");
  const removedQuotes = corrections.removed + vocab.removed + cohesion.removed + strengths.removed;

  const report = {
    ...raw,
    corrections: corrections.kept,
    vocabulary: { ...raw.vocabulary, issues: vocab.kept },
    coherence: { ...raw.coherence, problems: cohesion.kept },
    strengths: strengths.kept,
  };
  const criteriaBands = CRITERIA_ORDER.map((k) => raw.criteria[k].band);

  return {
    ...base,
    status: "assessed",
    criteriaBands,
    band: taskBand(criteriaBands),
    removedQuotes,
    report,
  };
}

/** Combine two task results into the overall Writing estimate. */
export function combineWritingResults(task1, task2) {
  const both = [task1, task2];
  if (both.some((t) => !t.criteriaBands)) {
    return {
      band: null,
      note: "An overall Writing band was not calculated because at least one task could not be assessed.",
    };
  }
  return {
    band: writingOverall(task1.criteriaBands, task2.criteriaBands),
    note: `Calculated as (Task 1 + 2 × Task 2) ÷ 3 using the unrounded task averages (${mean(task1.criteriaBands).toFixed(2)} and ${mean(task2.criteriaBands).toFixed(2)}), then rounded to the nearest half band.`,
  };
}
