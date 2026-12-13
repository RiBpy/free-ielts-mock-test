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
 * Environment: the writers' keys, GROQ_API_KEY (the reviewer; or
 * REVIEW_PROVIDER / REVIEW_MODEL), BLOB_READ_WRITE_TOKEN (audio).
 *
 * Writers: DAILY_WRITERS (default "gemini,mistral,groq") are tried in turn;
 * when one runs out of free quota or stays busy, the next takes over and the
 * parts already written are kept. Writers without a key are skipped. Models:
 *   gemini   DAILY_GEMINI_MODEL (or AI_MODEL), default DAILY_GEMINI_MODELS, so the
 *            model visitors' Writing marking uses keeps its own free quota;
 *            GEMINI_API_KEY_2 is used when GEMINI_API_KEY is out of quota
 *   mistral  DAILY_MISTRAL_MODEL, default mistral-large-latest (MISTRAL_API_KEY)
 *   groq     DAILY_GROQ_MODEL, default DAILY_GROQ_MODELS: not the reviewer's model,
 *            so the review stays independent (GROQ_API_KEY)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/paths.mjs";

const DAILY_GEMINI_MODELS = "gemini-3.5-flash,gemini-3.8-flash";
// Preferred models, best first. Each run asks the provider which of them it
// still offers (free models are retired often) and uses those.
const DAILY_MISTRAL_MODELS = "mistral-large-latest,mistral-medium-latest,mistral-small-latest";
const DAILY_GROQ_MODELS = "openai/gpt-oss-20b,qwen/qwen3-32b,meta-llama/llama-4-maverick-17b-128e-instruct,meta-llama/llama-4-scout-17b-16e-instruct";
// Nobody is waiting on this job, and a free model writing a long part can be slow.
process.env.AI_TIMEOUT_MS = process.env.DAILY_AI_TIMEOUT_MS || String(6 * 60_000);

const { getReviewProvider } = await import("@/lib/ai/provider");
const { createOpenAICompatibleProvider, listModels } = await import("@/lib/ai/providers/openai-compatible");
const { createWriterChain } = await import("@/lib/ai/generate/writer-chain");
const { generateListeningTest } = await import("@/lib/ai/generate/listening");
const { createReviewer } = await import("@/lib/ai/generate/review");
const { DAILY_SLOTS, accentForSlot, addDailyTest, asDailyTest, audioUrls, dailyTestId, dayNumber, missingSlot } = await import("@/lib/tests/daily");
const { listeningProblems } = await import("@/lib/tests/validate");

const FILE = path.join(ROOT, "lib", "tests", "data", "daily-listening.json");
const TRIES_PER_PART = 3;
const ATTEMPTS = 2;
const RETRY_WAIT_MS = 60_000;
const BUSY_TRIES = 6;
// With another writer to switch to, give up on a busy one sooner.
const BUSY_TRIES_IN_CHAIN = 3;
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
const ACCENT = accentForSlot(slot);
if (!opts.force && !opts.dryRun && saved.some((t) => t.id === id)) {
  console.log(`${id} is already published. Use --force to write it again.`);
  process.exit(0);
}

const reviewerProvider = getReviewProvider();
if (!reviewerProvider) throw new Error("No reviewer is configured. Set GROQ_API_KEY (or REVIEW_PROVIDER): tests are only published after an independent review.");

const timeoutMs = Number(process.env.AI_TIMEOUT_MS);
const WRITER_SETUP = {
  gemini: { model: process.env.DAILY_GEMINI_MODEL || process.env.AI_MODEL || DAILY_GEMINI_MODELS },
  mistral: { model: process.env.DAILY_MISTRAL_MODEL || DAILY_MISTRAL_MODELS },
  // Groq's free plan limits tokens per minute and counts the reply's maximum
  // length, so a smaller cap lets a part fit.
  groq: { model: process.env.DAILY_GROQ_MODEL || DAILY_GROQ_MODELS, maxOutputTokens: 8000 },
};
const writerNames = (process.env.DAILY_WRITERS || "gemini,mistral,groq").split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
/**
 * Check a writer's key and keep only the models it can use, so a wrong key or
 * a retired model shows up here, clearly, instead of failing mid-run.
 * Gemini is not checked: its model names are known and its list needs no quota anyway.
 */
async function setUpWriter(name) {
  if (!WRITER_SETUP[name]) throw new Error(`DAILY_WRITERS: unknown writer "${name}" (use gemini, mistral or groq).`);
  const setup = { ...WRITER_SETUP[name] };
  if (!createOpenAICompatibleProvider({ provider: name, timeoutMs, ...setup })) return null; // no key
  if (name !== "gemini") {
    const found = await listModels(name);
    if (!found.ok) {
      const why = found.status === 401 || found.status === 403 ? "the key was rejected; check the secret (and, for Mistral, that a plan is activated)" : found.message;
      console.log(`  skipping ${name}: ${found.status ? `HTTP ${found.status}, ` : ""}${why}`);
      return null;
    }
    const wanted = setup.model.split(",").map((m) => m.trim()).filter(Boolean);
    const usable = wanted.filter((m) => found.models.includes(m) && !(name === reviewerProvider.name && m === reviewerProvider.model));
    if (!usable.length) {
      console.log(`  skipping ${name}: none of ${wanted.join(", ")} is offered now. Available: ${found.models.slice(0, 15).join(", ")}`);
      return null;
    }
    setup.model = usable.join(",");
  }
  return createOpenAICompatibleProvider({ provider: name, timeoutMs, ...setup });
}
const writers = (await Promise.all(writerNames.map(setUpWriter)))
  .filter(Boolean)
  // The reviewer must not check its own work.
  .filter((p) => !(p.name === reviewerProvider.name && p.model === reviewerProvider.model));
if (!writers.length) throw new Error(`No writer has a key. Set at least one of: ${writerNames.map((n) => `${n.toUpperCase()}_API_KEY`).join(", ")}.`);
const writer = createWriterChain(
  writers.map((p, i) => patient(p, i < writers.length - 1 ? BUSY_TRIES_IN_CHAIN : BUSY_TRIES)),
  { log: console.log },
);
console.log(`Daily Listening test ${slot} for ${date}`);
console.log(`  writers: ${writer.describe()}`);
console.log(`  reviewer: ${reviewerProvider.name} (${reviewerProvider.model})`);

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
          console.log(`  ${provider.name} ${err.code}: waiting ${BUSY_WAIT_MS / 1000}s before trying again (${attempt} of ${tries - 1}, ${elapsed()})`);
          await new Promise((r) => setTimeout(r, BUSY_WAIT_MS));
        }
      }
    },
  };
}

async function write() {
  const review = createReviewer(reviewerProvider);
  const seed = dayNumber(date) * DAILY_SLOTS + (slot - 1);
  console.log(`  accent: ${ACCENT}`);
  // Parts already written and reviewed survive a failed attempt.
  const done = [];
  for (let attempt = 1; ; attempt++) {
    try {
      return await generateListeningTest(writer, { seed, accent: ACCENT, review, tries: TRIES_PER_PART, oneAtATime: true, done });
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

const script = audio.assignVoices(generated.script, { accent: ACCENT });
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
