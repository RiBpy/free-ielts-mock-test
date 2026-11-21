/**
 * News Today: writes and records the day's Bangladesh news bulletin.
 *
 *   1. Reads the day's headlines and summaries from the newspapers' RSS feeds.
 *   2. Has the configured AI provider (AI_PROVIDER, as for the rest of the site)
 *      write a spoken bulletin from them, with links back to every source.
 *   3. Reads it aloud with Kokoro and saves the MP3 (see lib/news-audio-store.mjs).
 *   4. Writes content/news/<date>.json and deletes the previous bulletin and its
 *      audio, so only one day is ever stored.
 *
 * Usage (the TTS packages are needed for audio; see scripts/lib/tts.mjs):
 *   npm run news                    today's bulletin with audio
 *   npm run news -- --no-audio      text only, much faster (for checking the writing)
 *   npm run news -- --date 2026-11-19
 *
 * Environment: AI_PROVIDER and its key; BLOB_READ_WRITE_TOKEN for blob storage;
 * NEWS_VOICE (default af_heart) and NEWS_SPEED (default 0.95) to change the reading;
 * NEWS_AI_TIMEOUT_MS (default 10 minutes) for how long to wait for the AI.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { deleteAudio, saveAudio } from "./lib/news-audio-store.mjs";

const { fetchNewsItems } = await import("@/lib/news/feeds");
const { writeBulletin } = await import("@/lib/news/bulletin");
const { getEvaluationProvider } = await import("@/lib/ai/provider");
const { dhakaDate, isNewsDate, longDate } = await import("@/lib/news/dates");
const { NEWS_DIR, KEEP_DAYS, bulletinDates, datesToPrune, getBulletin } = await import("@/lib/news/content");

const VOICE = process.env.NEWS_VOICE || "af_heart";
const SPEED = Number(process.env.NEWS_SPEED) || 0.95;
const GAP_AFTER_INTRO = 0.9;
const GAP_BETWEEN_STORIES = 1.1;
const MIN_ITEMS = 15;
// The site's AI time limit (AI_TIMEOUT_MS, 4 minutes) suits a visitor waiting for
// marking. This job runs in the background, and a free model writing a whole
// bulletin can take longer, so it gets its own, longer limit.
process.env.AI_TIMEOUT_MS = process.env.NEWS_AI_TIMEOUT_MS || String(10 * 60_000);
const AI_ATTEMPTS = 3;
const AI_RETRY_WAIT_MS = 30_000;
const TRANSIENT_AI_ERRORS = new Set(["timeout", "unavailable", "rate_limited"]);

function options(argv) {
  const out = { audio: true, date: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--no-audio") out.audio = false;
    else if (argv[i] === "--date") out.date = argv[++i];
    else throw new Error(`Unknown option ${argv[i]}`);
  }
  if (out.date && !isNewsDate(out.date)) throw new Error("--date must be YYYY-MM-DD");
  return out;
}

const opts = options(process.argv.slice(2));
const date = opts.date || dhakaDate();
const started = Date.now();
const elapsed = () => `${Math.round((Date.now() - started) / 1000)}s`;

const provider = getEvaluationProvider();
if (!provider) throw new Error("No AI provider is configured. Set AI_PROVIDER and its API key in .env.local (see README).");

console.log(`News Today for ${longDate(date)}`);
const { items, report } = await fetchNewsItems();
for (const r of report) {
  console.log(r.ok ? `  ${r.feed}: ${r.recent} recent of ${r.total}${r.via ? `, via ${r.via}` : ""}` : `  ${r.feed}: FAILED (${r.error})`);
}
console.log(`  ${items.length} items after removing repeats`);
if (items.length < MIN_ITEMS) throw new Error(`Only ${items.length} news items were found; not enough for a bulletin.`);

/** Write the bulletin, trying again if the AI service times out, is busy or is rate-limited. */
async function writeWithRetries() {
  for (let attempt = 1; ; attempt++) {
    try {
      return await writeBulletin(provider, items, { date });
    } catch (err) {
      if (!TRANSIENT_AI_ERRORS.has(err?.code) || attempt === AI_ATTEMPTS) throw err;
      console.log(`  ${err.message} Trying again in ${AI_RETRY_WAIT_MS / 1000}s (attempt ${attempt + 1} of ${AI_ATTEMPTS}, ${elapsed()})…`);
      await new Promise((resolve) => setTimeout(resolve, AI_RETRY_WAIT_MS));
    }
  }
}

console.log(`Writing the bulletin with ${provider.name} (${provider.model}), up to ${Number(process.env.AI_TIMEOUT_MS) / 60_000} min per try…`);
const bulletin = await writeWithRetries();
console.log(`  ${bulletin.stories.length} stories, ${bulletin.words} words, ${bulletin.vocabulary.length} vocabulary items (${elapsed()})`);

let audio = null;
if (opts.audio) {
  // Loaded only when needed: the TTS packages are large and installed separately.
  const { SR, concat, encodeMp3, silence, speak } = await import("./lib/tts.mjs");
  console.log(`Recording with Kokoro voice ${VOICE}…`);
  const chunks = [];
  let cursor = 0;
  const push = (samples) => {
    chunks.push(samples);
    cursor += samples.length / SR;
  };
  push(silence(0.4));
  push(await speak(bulletin.intro, VOICE, { speed: SPEED }));
  push(silence(GAP_AFTER_INTRO));
  for (const [i, story] of bulletin.stories.entries()) {
    if (i > 0) push(silence(GAP_BETWEEN_STORIES));
    story.start = Math.round(cursor * 10) / 10;
    push(await speak(story.text, VOICE, { speed: SPEED }));
    console.log(`  ${story.id} @ ${story.start.toFixed(0)}s  ${story.headline} (${elapsed()})`);
  }
  push(silence(GAP_BETWEEN_STORIES));
  push(await speak(bulletin.outro, VOICE, { speed: SPEED }));
  push(silence(1));
  const samples = concat(chunks);
  const mp3 = encodeMp3(samples, 48);
  audio = { ...(await saveAudio(date, mp3)), duration: Math.round((samples.length / SR) * 10) / 10, bytes: mp3.length };
  console.log(`  ${(mp3.length / 1e6).toFixed(1)} MB, ${Math.round(audio.duration / 60)} min, saved to ${audio.store}: ${audio.url}`);
}

// Replacing today's bulletin: remove its old audio once the new one is saved.
const previous = getBulletin(date);
if (previous?.audio && previous.audio.url !== audio?.url) await deleteAudio(previous.audio);

const record = {
  version: 1,
  date,
  generatedAt: new Date().toISOString(),
  model: `${provider.name}/${provider.model}`,
  voice: audio ? VOICE : null,
  audio,
  intro: bulletin.intro,
  outro: bulletin.outro,
  stories: bulletin.stories,
  vocabulary: bulletin.vocabulary,
  feeds: report.map((r) => ({ name: r.name, ok: r.ok, items: r.ok ? r.recent : 0 })),
};
mkdirSync(NEWS_DIR, { recursive: true });
const file = path.join(NEWS_DIR, `${date}.json`);
writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
console.log(`Wrote ${path.relative(process.cwd(), file)}`);

for (const old of datesToPrune(bulletinDates(), KEEP_DAYS)) {
  const oldFile = path.join(NEWS_DIR, `${old}.json`);
  const saved = existsSync(oldFile) ? JSON.parse(readFileSync(oldFile, "utf8")) : null;
  await deleteAudio(saved?.audio);
  rmSync(oldFile, { force: true });
  console.log(`Removed the bulletin for ${old}`);
}
console.log(`Done in ${elapsed()}.`);
