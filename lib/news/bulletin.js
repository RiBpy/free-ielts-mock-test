import "server-only";
import { z } from "zod";
import { SITE } from "@/lib/site";
import { GenerationProblem, findQuote, sentenceContaining, squash, withRetries } from "@/lib/ai/generate/shared";
import { spokenDate } from "./dates";

/**
 * Writes the day's spoken bulletin from feed items. The AI chooses and
 * combines stories and words them for listening; everything it says must come
 * from the items, and every story must name the items it used, so each one
 * links back to the newspapers' own reports.
 */

export const SECTIONS = ["Politics", "National", "Economy", "World", "Sport"];
// The Kokoro voice reads about 120 words a minute (measured: 1,141 words took 9.5 minutes).
export const WORDS_PER_MINUTE = 120;
export const MAX_MINUTES = 20;
export const TARGET_WORDS = 2000; // about 17 minutes
// Hard cap on the stories' words, so the whole bulletin (with greeting and sign-off) stays within MAX_MINUTES.
export const MAX_WORDS = MAX_MINUTES * WORDS_PER_MINUTE - 60;
const MIN_STORIES = 6;
const MIN_WORDS = 600;
const MAX_VOCABULARY = 8;

export const BulletinSchema = z.object({
  stories: z
    .array(
      z.object({
        section: z.enum(SECTIONS),
        headline: z.string().describe("A short written headline, at most 12 words, no full stop, no spoken transition."),
        text: z.string().describe("The story as the newsreader says it: 50-130 words of plain spoken prose."),
        sources: z.array(z.number().int()).describe("The ids of every item this story is based on."),
      }),
    )
    .describe("22-30 stories, the biggest first."),
  vocabulary: z
    .array(
      z.object({
        word: z.string().describe("A useful word or short phrase exactly as it appears in one of the stories."),
        meaning: z.string().describe("A short, simple meaning in plain English."),
        example: z.string().describe("The sentence from the stories that contains the word, copied exactly."),
      }),
    )
    .describe("6-8 words or phrases useful to upper-intermediate learners of English."),
});

const SYSTEM = `You are the editor and newsreader of a calm evening radio bulletin about Bangladesh. You write in clear, natural British English for adult listeners, many of whom are improving their English. You write only from the news items you are given, and accuracy matters more than anything else.`;

function itemLine(item, id) {
  const summary = item.summary ? ` | ${item.summary}` : "";
  return `[${id}] ${item.source} — ${item.title}${summary}`;
}

export function bulletinPrompt(items, date) {
  return `Today is ${spokenDate(date)} (Bangladesh time). Below are ${items.length} news items published in the last day by four Bangladeshi English-language newspapers. Each has an id, the newspaper, the headline and, when available, a short summary.

Write the stories for a spoken bulletin of about ${TARGET_WORDS} words in total, and never more than ${MAX_WORDS} words. Reaching the target matters less than accuracy: if the items do not support that many words, write fewer.

Choosing stories
- Choose the 22 to 30 most important stories for someone living in Bangladesh: national events, politics and government, the economy, society, education, health, weather and the environment, sport, and international news that involves Bangladesh.
- Several items often describe the same event. Combine them into one story and list every item you used in "sources".
- Each story is about one event or one closely connected set of events. Never tack an unrelated item onto a story with "Separately", "Meanwhile" or "In other news": give it its own story or leave it out.
- Leave out opinion pieces, quizzes, horoscopes, adverts, celebrity gossip and items too vague to report.
- Put the two or three biggest stories first, then group the rest by section.

Accuracy
- Use only facts stated in the items. Never add names, numbers, dates, places, quotes, causes or background that the items do not give, even if you believe they are true.
- A headline with no summary supports only what the headline says: keep that story short rather than filling it out.
- Attribute claims and figures to their source where it helps ("according to the Dhaka Tribune"). If items disagree, say so.
- Stay neutral: no opinions or speculation. Report violence, accidents and deaths plainly, without graphic detail.

Writing for the ear
- Each story is 50 to 130 words of plain spoken prose in short sentences. No lists, headings, brackets, URLs or symbols in the text.
- Write numbers and units as a newsreader says them: "420 crore taka" not "Tk 420cr", "per cent" not "%", "the Prime Minister" not "PM", "the 18th of November" not "18/11".
- When the section changes, open the story with a short spoken transition such as "Turning to the economy," or "In sport,".
- Do not write a greeting or a sign-off; they are added separately.

Vocabulary
- Pick ${MAX_VOCABULARY - 2} to ${MAX_VOCABULARY} useful words or short phrases that appear in your stories, suited to upper-intermediate learners of English (for example "reunite", "crackdown", "inflation"). Give a short, simple meaning, and copy the sentence from your stories where each one appears.

News items
${items.map((item, i) => itemLine(item, i + 1)).join("\n")}`;
}

const words = (s) => s.split(/\s+/).filter(Boolean).length;

/** Text safe to read aloud and show: normalised punctuation, no URLs or stray markup. */
const spokenText = (s) =>
  squash(s)
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[<>*_#[\]{}|]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** A written headline: no full stop, and no spoken lead-in such as "In sport," or "Turning to the economy,". */
export function cleanHeadline(s) {
  const h = spokenText(s)
    .replace(/^(?:turning (?:now )?to [^,]{1,40}|(?:and )?finally|meanwhile|in other news|(?:in|on) [^,]{1,30}(?:news)?),\s*/i, "")
    .replace(/\.$/, "");
  return h.charAt(0).toUpperCase() + h.slice(1);
}

/**
 * Check the AI's output against the items and turn it into a bulletin.
 * Stories that name no valid item are dropped; vocabulary that does not
 * appear in the stories is dropped. If the stories run over MAX_WORDS, the
 * last (least important) ones are left out so the bulletin stays within
 * MAX_MINUTES.
 */
export function assembleBulletin(raw, items, { maxWords = MAX_WORDS } = {}) {
  const stories = [];
  let total = 0;
  for (const story of raw.stories ?? []) {
    const text = spokenText(story.text);
    const headline = cleanHeadline(story.headline);
    const ids = [...new Set((story.sources ?? []).filter((id) => Number.isInteger(id) && id >= 1 && id <= items.length))];
    if (!text || !headline || ids.length === 0) continue;
    if (total + words(text) > maxWords) break;
    total += words(text);
    stories.push({
      id: `s${stories.length + 1}`,
      section: SECTIONS.includes(story.section) ? story.section : "National",
      headline,
      text,
      sources: ids.map((id) => ({ name: items[id - 1].source, title: items[id - 1].title, url: items[id - 1].link })),
    });
  }
  if (stories.length < MIN_STORIES) throw new GenerationProblem(`only ${stories.length} usable stories`);
  if (total < MIN_WORDS) throw new GenerationProblem(`bulletin is only ${total} words`);

  const allText = stories.map((s) => s.text).join(" ");
  const seen = new Set();
  const vocabulary = [];
  for (const v of raw.vocabulary ?? []) {
    const word = spokenText(v.word).replace(/^["']|["'.,]$/g, "");
    const meaning = spokenText(v.meaning);
    const key = word.toLowerCase();
    if (!word || !meaning || seen.has(key) || !allText.toLowerCase().includes(key)) continue;
    // Prefer the AI's quoted sentence if it really is in the stories; otherwise find one.
    const given = spokenText(v.example);
    const example = (given.toLowerCase().includes(key) && findQuote(allText, given)) || sentenceContaining(allText, word);
    if (!example) continue;
    seen.add(key);
    vocabulary.push({ word, meaning, example });
    if (vocabulary.length === MAX_VOCABULARY) break;
  }
  return { stories, vocabulary, words: total };
}

export function bulletinIntro(date) {
  return `Good evening. This is News Today from ${SITE.name}, with the news from Bangladesh for ${spokenDate(date)}.`;
}

export const BULLETIN_OUTRO = "That is the end of today's news. Thank you for listening, and good night.";

/** Ask the AI for the day's bulletin. Retries once if the output fails the checks. */
export async function writeBulletin(provider, items, { date }) {
  return withRetries(2, async () => {
    const raw = await provider.generateStructured({
      system: SYSTEM,
      prompt: bulletinPrompt(items, date),
      schema: BulletinSchema,
      maxTokens: 16000,
      temperature: 0.3,
      effort: "low",
    });
    return { intro: bulletinIntro(date), outro: BULLETIN_OUTRO, ...assembleBulletin(raw, items) };
  });
}
