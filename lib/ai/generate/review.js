import "server-only";
import { z } from "zod";
import { GenerationProblem } from "./shared";

/**
 * Independent review of a generated Listening part, by a second model, before
 * a daily test is published. The automatic checks in ./listening already make
 * sure every answer is in the script; the reviewer judges what code cannot:
 * whether each question has exactly one defensible answer, whether the
 * distractors work, and whether the part sounds like a real exam recording.
 */

const ReviewSchema = z.object({
  problems: z
    .array(
      z.object({
        question: z.number().int().describe("Question number, or 0 for a problem with the whole part."),
        severity: z.enum(["must-fix", "minor"]),
        issue: z.string().describe("What is wrong, specifically, in one or two sentences."),
      }),
    )
    .describe("Every problem found. Empty if there are none."),
  verdict: z.enum(["publish", "rewrite"]).describe("'rewrite' if there is any must-fix problem."),
});

const REVIEW_RULES = `You are a senior reviewer of IELTS Listening practice tests, checking a new part before it is published to candidates. Work like an exam board's item reviewer: be strict, specific and fair.

Mark a problem "must-fix" when any of these is true:
- A question has no answer in the script, or more than one defensible answer (including a multiple-choice question where two options are both supported).
- The accepted answers are wrong, misspelt, miss an obvious accepted form, or break the word limit.
- A question can be answered without listening (general knowledge or the question text gives it away).
- The questions are not in the same order as the answers in the script.
- The part has no real distractors: every answer is stated plainly with nothing to listen past.
- The script is unnatural, incoherent, contradicts itself or the notes/form, or a lecture states something false as fact.
- Anything unsuitable for an international exam (politics, religion, violence, romance, brand names used as answers).

Use "minor" for style points that do not affect fairness. Do not invent problems: if the part is sound, return no problems and verdict "publish".`;

function describeGroup(g) {
  const out = [`${g.title}. ${g.instructions}${g.wordLimitLabel ? ` Word limit: ${g.wordLimitLabel}.` : ""}`];
  if (g.heading) out.push(`Heading: ${g.heading}`);
  if (g.lines) out.push(...g.lines.map((l) => `  ${l}`));
  if (g.prompt) out.push(`Question: ${g.prompt}`);
  if (g.optionsTitle) out.push(`Options box: ${g.optionsTitle}`);
  if (g.options) out.push(...g.options.map((o) => `  ${o.key}. ${o.text}`));
  if (g.kind === "multi-select") out.push(`Answer key (questions ${g.numbers.join(" and ")}): ${g.answer.join(", ")} — stated in line ${g.ref}`);
  for (const q of g.questions) {
    const opts = q.options ? ` [${q.options.map((o) => `${o.key}. ${o.text}`).join(" | ")}]` : "";
    out.push(`Q${q.number}${q.prompt ? `: ${q.prompt}` : ""}${opts} → answer: ${q.answer.join(" / ")} (line ${q.ref})`);
  }
  return out.join("\n");
}

/** The part as the reviewer sees it: numbered script lines, then every question with its answer key. */
export function describePart(partNo, part) {
  const script = part.lines
    .filter((l) => l.id && !l.id.includes("-n"))
    .map((l) => `[${l.id}] ${l.speaker}: ${l.text}`)
    .join("\n");
  return `PART ${partNo}\n\nSCRIPT\n${script}\n\nQUESTIONS AND ANSWER KEY\n${part.groups.map(describeGroup).join("\n\n")}`;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * A review function for generateListeningTest. Reviews run one at a time:
 * free tiers allow few tokens per minute. A rate limit is waited out; any
 * other failure of the reviewer stops the job, so nothing unreviewed is published.
 */
export function createReviewer(provider, { log = console.log, rateLimitWaitMs = 65_000, attempts = 4 } = {}) {
  let queue = Promise.resolve();

  async function review(partNo, part) {
    for (let attempt = 1; ; attempt++) {
      try {
        return await provider.generateStructured({
          system: REVIEW_RULES,
          prompt: describePart(partNo, part),
          schema: ReviewSchema,
          maxTokens: 8000,
          temperature: 0,
          effort: "medium",
        });
      } catch (err) {
        const transient = err?.code === "rate_limited" || err?.code === "unavailable" || err?.code === "timeout" || err?.code === "malformed";
        if (!transient || attempt === attempts) throw err;
        log(`  review of part ${partNo}: ${err.code}, waiting ${Math.round(rateLimitWaitMs / 1000)}s`);
        await wait(rateLimitWaitMs);
      }
    }
  }

  return (partNo, part) => {
    const result = queue.then(() => review(partNo, part));
    queue = result.catch(() => {});
    return result.then((r) => {
      const mustFix = r.problems.filter((p) => p.severity === "must-fix");
      if (r.verdict === "rewrite" || mustFix.length) {
        const reasons = (mustFix.length ? mustFix : r.problems).map((p) => `- ${p.question ? `Q${p.question}: ` : ""}${p.issue}`).join("\n");
        log(`  part ${partNo} rejected by the reviewer:\n${reasons.replace(/^/gm, "    ")}`);
        throw new GenerationProblem(reasons || "- The reviewer asked for a rewrite.");
      }
      log(`  part ${partNo} passed review${r.problems.length ? ` (${r.problems.length} minor note${r.problems.length === 1 ? "" : "s"})` : ""}`);
    });
  };
}
