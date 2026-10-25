import "server-only";
import { z } from "zod";
import { AUTHOR_RULES, GENERATION_OPTIONS, GenerationProblem, generatedTitle, newGeneratedId, pick, pickMany, squash, withRetries } from "./shared";
import { SPEAKING_PART1, SPEAKING_PART2 } from "./topics";

const SpeakingSchema = z.object({
  part1: z
    .array(z.object({ topic: z.string(), questions: z.array(z.string()).describe("Exactly three short, personal questions on this topic.") }))
    .describe("Exactly two topics."),
  cueCard: z.object({
    task: z.string().describe("Starts with 'Describe ...' and ends with a full stop."),
    bullets: z.array(z.string()).describe("Exactly three prompts, lower case, e.g. 'where it is'."),
    closing: z.string().describe("Starts with 'and explain ...' and ends with a full stop."),
    shortTopic: z.string().describe("The topic as a short noun phrase for the examiner, e.g. 'a place you would like to visit again'."),
  }),
  roundOff: z.string().describe("One short yes/no-style question linked to the cue card."),
  part3: z
    .array(z.object({ question: z.string(), followUp: z.string().describe("A short follow-up question the examiner asks if the answer is very short, or '' for none.") }))
    .describe("Exactly five abstract discussion questions linked to the Part 2 topic, increasing in difficulty."),
});

const PART1_INTRO = "In this first part, I'd like to ask you some questions about yourself.";
const PART2_INTRO =
  "Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Before you talk, you'll have one minute to think about what you're going to say. You can make some notes if you wish.";

const sentence = (s) => {
  const t = squash(s);
  return /[.?!]$/.test(t) ? t : `${t}?`;
};

/** Generate a three-part Speaking test. The examiner is voiced by the browser. */
export async function generateSpeakingTest(provider) {
  const topics = pickMany(SPEAKING_PART1, 2);
  const cue = pick(SPEAKING_PART2);
  return withRetries(2, async () => {
    const raw = await provider.generateStructured({
      system: AUTHOR_RULES,
      prompt: `Write an original IELTS Speaking test.
- Part 1: two familiar topics, "${topics[0]}" and "${topics[1]}", with three short questions each. The first question of each topic introduces it, e.g. "Let's talk about ... ".
- Part 2: a cue card on "${cue}" (or a close variation), in the standard format: "Describe ...", "You should say:" with three bullet prompts, and a closing "and explain ...".
- Part 3: five discussion questions that move from the personal topic of Part 2 to general, abstract issues in society. Give follow-up questions for about three of them.
Questions must be natural for a real examiner to ask aloud, and must not assume anything about the candidate's country, culture, family or job.`,
      schema: SpeakingSchema,
      maxTokens: 12000,
      ...GENERATION_OPTIONS,
    });
    return assemble(raw);
  });
}

function assemble(raw) {
  if (raw.part1.length < 2 || raw.part1.some((t) => t.questions.length < 3) || raw.cueCard.bullets.length < 3 || raw.part3.length < 5) {
    throw new GenerationProblem("incomplete speaking test");
  }
  const id = newGeneratedId("speaking");
  const short = squash(raw.cueCard.shortTopic).replace(/[.?!]$/, "");
  return {
    id,
    module: "speaking",
    generated: true,
    tts: true,
    title: generatedTitle("Speaking"),
    summary: `Part 1: ${raw.part1.map((t) => squash(t.topic).toLowerCase()).join(" and ")}. Part 2: ${short}. Part 3: a related discussion.`,
    durationMinutes: 14,
    durationLabel: "11–14 minutes",
    difficulty: "AI-generated",
    parts: [
      {
        id: "part1",
        title: "Part 1",
        label: "Introduction and interview",
        intro: PART1_INTRO,
        maxAnswerSeconds: 45,
        questions: raw.part1.slice(0, 2).flatMap((t, ti) => t.questions.slice(0, 3).map((q, qi) => ({ id: `g-p1-q${ti * 3 + qi + 1}`, topic: squash(t.topic), text: sentence(q) }))),
      },
      {
        id: "part2",
        title: "Part 2",
        label: "Individual long turn",
        intro: PART2_INTRO,
        prepSeconds: 60,
        maxAnswerSeconds: 120,
        cueCard: {
          id: "g-p2-q1",
          text: squash(raw.cueCard.task),
          bullets: raw.cueCard.bullets.slice(0, 3).map((b) => squash(b).replace(/[.;]$/, "")),
          closing: squash(raw.cueCard.closing),
        },
        roundOff: { id: "g-p2-q2", text: sentence(raw.roundOff), maxAnswerSeconds: 20 },
      },
      {
        id: "part3",
        title: "Part 3",
        label: "Discussion",
        intro: `We've been talking about ${short}. Now I'd like to discuss with you some more general questions related to this.`,
        maxAnswerSeconds: 75,
        shortAnswerSeconds: 15,
        questions: raw.part3.slice(0, 5).map((q, i) => ({
          id: `g-p3-q${i + 1}`,
          text: sentence(q.question),
          ...(q.followUp?.trim() && { followUp: { id: `g-p3-q${i + 1}f`, text: sentence(q.followUp) } }),
        })),
      },
    ],
  };
}
