import { WRITING_CRITERIA, formatRubric } from "../rubrics";
import { EXAMINER_RULES, wrapCandidate } from "./shared";
import { ESSAY_TYPE_LABELS } from "@/lib/tests/data/writing-1";

const SERIES_KINDS = { "grouped-bar": "grouped bar chart", line: "line graph", pie: "pie chart, one pie per row" };

export function figureAsText(figure) {
  if (!figure) return "";
  if (SERIES_KINDS[figure.kind]) {
    const header = ["Category", ...figure.categories].join(" | ");
    const rows = figure.series.map((s) => [s.name, ...s.values.map((v) => `${v}${figure.unit}`)].join(" | "));
    return `Chart title: ${figure.title}\nData shown in the chart (${SERIES_KINDS[figure.kind]}):\n${header}\n${rows.join("\n")}`;
  }
  if (figure.kind === "table") {
    return `Table title: ${figure.title}\n${figure.columns.join(" | ")}\n${figure.rows.map((r) => r.join(" | ")).join("\n")}`;
  }
  if (figure.kind === "process") {
    const steps = figure.steps.map((s, i) => `${i + 1}. ${[s.label, s.detail, s.side && `side branch: ${s.side}`].filter(Boolean).join("; ")}`);
    return `Diagram title: ${figure.title}\nSteps shown in the diagram, in order:\n${steps.join("\n")}`;
  }
  if (figure.kind === "map") {
    return `Maps title: ${figure.title}\nWhat each map shows:\n${figure.maps.map((m) => m.description).join("\n")}`;
  }
  if (figure.kind === "mixed") return figure.figures.map(figureAsText).join("\n\n");
  return "";
}

// What to look for depends on the kind of visual: diagrams and maps have no figures or trends.
const ACADEMIC_TASK1_CHECKS = {
  "academic-process": `- Is there a clear overview of the process as a whole, such as how many stages there are and how it begins and ends? Without one, Task Achievement cannot exceed band 5.
- Are all the main stages reported, in the right order and clearly linked?
- Check every stage and detail the candidate reports against the diagram described below. Inaccurate or invented details must be identified.`,
  "academic-map": `- Is there a clear overview of the main changes and of what stayed the same? Without one, Task Achievement cannot exceed band 5.
- Are the key changes selected, compared and located clearly, rather than every feature listed mechanically?
- Check every feature, position and change the candidate reports against the maps described below. Inaccurate or invented details must be identified.`,
};
const CHART_CHECKS = `- Is there a clear overview of the main trends or differences? Without one, Task Achievement cannot exceed band 5.
- Are key features selected and compared, rather than every number listed mechanically?
- Check every figure the candidate reports against the data below. Inaccurate data must be identified.`;

export function buildWritingPrompt({ variant, taskNumber, task, response, wordCount }) {
  const isTask1 = taskNumber === 1;
  const academic = variant === "academic";
  const taskCriterion = isTask1 ? (academic ? WRITING_CRITERIA.task1Academic : WRITING_CRITERIA.task1General) : WRITING_CRITERIA.task2;
  const rubric = formatRubric([taskCriterion, WRITING_CRITERIA.coherenceCohesion, WRITING_CRITERIA.lexicalResource, WRITING_CRITERIA.grammar]);

  const taskLabel = isTask1
    ? academic
      ? "IELTS Academic Writing Task 1 (report on visual information)"
      : `IELTS General Training Writing Task 1 (${task.register} letter)`
    : `IELTS ${academic ? "Academic" : "General Training"} Writing Task 2 (essay: ${ESSAY_TYPE_LABELS[task.type] ?? task.type})`;

  const specific = isTask1
    ? academic
      ? `Task-specific checks:
${ACADEMIC_TASK1_CHECKS[task.type] ?? CHART_CHECKS}
- Personal opinions or speculation about causes are irrelevant in this task.`
      : `Task-specific checks:
- Are all three bullet points covered, and how fully?
- Is the purpose of the letter clear from the start?
- Is the tone consistently appropriate for a ${task.register} letter, including the opening and closing?`
    : `Task-specific checks:
- Does the response answer every part of the question? ${task.type === "two-part" ? "This is a two-part question; both questions must be answered." : ""}${task.type === "problem-solution" ? "Both problems and measures must be addressed." : ""}${task.type === "advantages-disadvantages" ? "The candidate must weigh advantages against disadvantages and say which outweighs." : ""}${task.type === "opinion" ? "The extent of agreement must be clear and maintained throughout." : ""}
- Is a clear position presented throughout, including in the conclusion where relevant?
- Are main ideas extended and supported, or only listed? Over-generalisation limits Task Response.`;

  const system = `You are a senior, certified-level IELTS Writing examiner. You assess responses strictly, objectively and consistently against the public IELTS Writing band descriptors, and you explain your judgements with evidence. You write for the candidate in clear, direct, professional English, without encouragement or filler.

${EXAMINER_RULES}

Scoring method:
- Give each of the four criteria a whole band from 0 to 9, applying the public IELTS Writing band descriptors for ${isTask1 ? "Task 1" : "Task 2"}. A band is awarded only when the response fits the descriptor at that level; when features of two bands are present, award the band whose descriptor fits best overall.
- Do not calculate an overall band. The application calculates it from your criterion bands.
- Responses under ${task.minWords} words are penalised in ${taskCriterion.name}, in line with the descriptors. The word count below is measured by the application.
- If the response is not in English, is entirely unrelated to the task, or consists only of copied prompt text, set "assessable" to false and explain why.

Condensed descriptor summary (for reference; apply the full public descriptors):
${rubric}

Report requirements:
- Justify every criterion band in 2-4 sentences, referring to concrete features of this response.
- "corrections": the most significant real errors (up to 15), each quoted exactly from the response, with the problem, a corrected version and a short explanation. Prioritise errors that affect meaning or reflect a systematic weakness.
- "improvementPlan": 3 to 5 actions with the greatest effect on the score, most important first.
- "revision": rewrite the response to show stronger IELTS writing while keeping the candidate's own main ideas and approximate length (at least ${task.minWords} words). It is an illustration, not a model answer: do not claim a band for it. If it would demonstrate band 8 or 9 features, its language and structure must genuinely meet that standard.`;

  const figureText = isTask1 && academic ? `\n\n${figureAsText(task.figure)}` : "";
  const prompt = `Assess this ${taskLabel}.

Task instructions given to the candidate:
${task.instructions}

Task prompt:
${task.prompt}${figureText}

${specific}

Measured word count of the response: ${wordCount} (minimum required: ${task.minWords}).

The candidate's complete response:
${wrapCandidate("candidate_response", response)}`;

  return { system, prompt };
}
