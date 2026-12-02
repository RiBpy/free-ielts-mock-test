/**
 * Daily Listening tests: writes, checks, records and publishes ONE new test,
 * for the first slot of today that does not have one yet (2 slots a day; see
 * lib/tests/daily.js). Run it twice a day for two tests; extra runs fill any
 * slot a failed run left empty, and do nothing once the day is complete.
 *
 *   1. Gemini writes the four parts (topics taken in turn, so they don't repeat).
 *   2. Automatic checks: every answer is in the script, word limits, order.
 *   3. A second model (Groq) reviews each part like an exam item reviewer;
 *      a rejected part is rewritten with the reviewer's objections.
 *   4. Kokoro records it (British and North American voices); the MP3s go to
 *      Vercel Blob.
 *   5. Final structural checks. Only if everything passed is the test added to
 *      lib/tests/data/daily-listening.json, replacing the previous test in its
 *      slot, whose audio is then deleted.
 *
 * Usage (needs the TTS packages; see scripts/lib/tts.mjs):
 *   npm run daily-tests                      the next missing slot for today
 *   npm run daily-tests -- --slot 2 --force  write today's slot 2 again
 *   npm run daily-tests -- --date 2026-12-01
 *   npm run daily-tests -- --dry-run         write and review only: no audio, nothing published
 *
 * Environment: AI_PROVIDER and its key (the writer), GROQ_API_KEY (the
 * reviewer; or REVIEW_PROVIDER / REVIEW_MODEL), BLOB_READ_WRITE_TOKEN (audio).
 * With Gemini, the writer uses DAILY_GEMINI_MODELS unless AI_MODEL is set, so
 * the model visitors' Writing marking uses keeps its own free quota.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/paths.mjs";

const DAILY_GEMINI_MODELS = "gemini-3.5-flash,gemini-3.8-flash";
if ((process.env.AI_PROVIDER || "").toLowerCase() === "gemini" && !process.env.AI_MODEL) process.env.AI_MODEL = DAILY_GEMINI_MODELS;
// Nobody is waiting on this job, and a free model writing a long part can be slow.
process.env.AI_TIMEOUT_MS = process.env.DAILY_AI_TIMEOUT_MS || String(6 * 60_000);

const { getEvaluationProvider, getReviewProvider } = await import("@/lib/ai/provider");
const { generateListeningTest } = await import("@/lib/ai/generate/listening");
const { createReviewer } = await import("@/lib/ai/generate/review");
const { DAILY_SLOTS, addDailyTest, asDailyTest, audioUrls, dailyTestId, dayNumber, missingSlot } = await import("@/lib/tests/daily");
const { listeningProblems } = await import("@/lib/tests/validate");

const FILE = path.join(ROOT, "lib", "tests", "data", "daily-listening.json");
const TRIES_PER_PART = 3;
const ATTEMPTS = 2;
const RETRY_WAIT_MS = 60_000;
const BUSY_TRIES = 6;
const BUSY_WAIT_MS = 120_000;
// A used-up daily quota (quota_exhausted) is not worth retrying: it only resets tomorrow.
const TRANSIENT = new Set(["timeout", "unavailable", "rate_limited", "malformed", "truncated", "provider_error"]);

/** Today's date in Bangladesh, where the site's students are. */
const dhakaDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

function options(argv) {
  const out = { date: null, slot: null, force: false, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--force") out.force = true;
    else if (argv[i] === "--dry-run") out.dryRun = true;
    else if (argv[i] === "--date") out.date = argv[++i];
    else if (argv[i] === "--slot") out.slot = Number(argv[++i]);
    else throw new Error(`Unknown option ${argv[i]}`);
  }
  if (out.date && !/^\d{4}-\d{2}-\d{2}$/.test(out.date)) throw new Error("--date must be YYYY-MM-DD");
  if (out.slot !== null && !(Number.isInteger(out.slot) && out.slot >= 1 && out.slot <= DAILY_SLOTS)) throw new Error(`--slot must be 1-${DAILY_SLOTS}`);
  return out;
}

const opts = options(process.argv.slice(2));
// Loaded before any AI call, so a missing TTS package or Blob token fails before quota is spent.
const audio = opts.dryRun ? null : await import("./lib/listening-audio.mjs");
const store = opts.dryRun ? null : await import("./lib/audio-store.mjs");
await store?.checkAudioStore();
const date = opts.date || dhakaDate();
const started = Date.now();
const elapsed = () => `${Math.round((Date.now() - started) / 1000)}s`;

const saved = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : [];
const slot = opts.slot ?? missingSlot(saved, date);
if (slot === null) {
  console.log(`Both daily tests for ${date} are already published.`);
  process.exit(0);
}
const id = dailyTestId(date, slot);
if (!opts.force && !opts.dryRun && saved.some((t) => t.id === id)) {
  console.log(`${id} is already published. Use --force to write it again.`);
  process.exit(0);
}

const baseWriter = getEvaluationProvider();
if (!baseWriter) throw new Error("No AI provider is configured. Set AI_PROVIDER and its API key (see README).");
const writer = patient(baseWriter);
const reviewerProvider = getReviewProvider();
if (!reviewerProvider) throw new Error("No reviewer is configured. Set GROQ_API_KEY (or REVIEW_PROVIDER): tests are only published after an independent review.");
console.log(`Daily Listening test ${slot} for ${date}`);
console.log(`  writer: ${writer.name} (${process.env.AI_MODEL || writer.model}), reviewer: ${reviewerProvider.name} (${reviewerProvider.model})`);

/**
 * Free models are often briefly overloaded (503) or rate-limited per minute.
 * Nobody is waiting on this job, so each request waits and tries again on its
 * own, and parts already written are kept.
 */
function patient(provider, tries = BUSY_TRIES) {
  return {
    name: provider.name,
    model: provider.model,
    async generateStructured(args) {
      for (let attempt = 1; ; attempt++) {
        try {
          return await provider.generateStructured(args);
        } catch (err) {
          if (!["unavailable", "timeout", "rate_limited"].includes(err?.code) || attempt === tries) throw err;
          console.log(`  ${err.code}: waiting ${BUSY_WAIT_MS / 1000}s before trying again (${attempt} of ${tries - 1}, ${elapsed()})`);
          await new Promise((r) => setTimeout(r, BUSY_WAIT_MS));
        }
      }
    },
  };
}

async function write() {
  const review = createReviewer(reviewerProvider);
  const seed = dayNumber(date) * DAILY_SLOTS + (slot - 1);
  // Parts already written and reviewed survive a failed attempt.
  const done = [];
  for (let attempt = 1; ; attempt++) {
    try {
      return await generateListeningTest(writer, { seed, review, tries: TRIES_PER_PART, oneAtATime: true, done });
    } catch (err) {
      const code = err?.code ?? "unexpected";
      if (!TRANSIENT.has(code) || attempt === ATTEMPTS) {
        console.error(`Failed after ${elapsed()} (${code}): ${err.message}`);
        console.error(`  parts finished: ${done.filter(Boolean).length} of 4`);
        if (err.cause) console.error(`  cause: ${err.cause.message ?? err.cause}`);
        process.exit(1);
      }
      console.log(`  ${code}: ${err.message} Trying again in ${RETRY_WAIT_MS / 1000}s (attempt ${attempt + 1} of ${ATTEMPTS}, ${elapsed()}; ${done.filter(Boolean).length} of 4 parts kept)…`);
      await new Promise((r) => setTimeout(r, RETRY_WAIT_MS));
    }
  }
}

const generated = await write();
console.log(`  written and reviewed: ${generated.summary} (${elapsed()})`);
if (opts.dryRun) {
  console.log("Dry run: not recorded or published.");
  process.exit(0);
}

const script = audio.assignVoices(generated.script);
const recordings = await audio.recordListening(script);
const uploaded = [];
let test;
try {
  for (const r of recordings) {
    const url = await store.saveAudio(`listening/${id}/${r.id}.mp3`, r.mp3);
    uploaded.push(url);
    r.url = url;
  }
  console.log(`  audio saved (${elapsed()})`);
  test = asDailyTest(generated, { date, slot, script, recordings });
  const problems = listeningProblems(test);
  if (problems.length) throw new Error(`The test failed its final checks, so it was not published:\n${problems.join("\n")}`);
} catch (err) {
  for (const url of uploaded) await store.deleteAudio(url);
  throw err;
}

const { tests, removed } = addDailyTest(saved, test);
writeFileSync(FILE, `${JSON.stringify(tests, null, 1)}\n`);
console.log(`Published ${test.title}: ${test.summary}`);
for (const old of removed) {
  for (const url of audioUrls(old)) await store.deleteAudio(url);
  console.log(`  replaced ${old.id} and deleted its audio`);
}
console.log(`Done in ${elapsed()}.`);
