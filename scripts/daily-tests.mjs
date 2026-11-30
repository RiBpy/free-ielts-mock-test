/**
 * Daily tests: writes one new AI Listening test for today and keeps only the
 * newest few (DAILY_KEEP in lib/tests/daily.js), in lib/tests/data/daily-listening.json.
 * The GitHub workflow commits that file, and the site redeploys with the new test.
 *
 * Usage:
 *   npm run daily-tests                      today's test (does nothing if it already exists)
 *   npm run daily-tests -- --force           write today's test again
 *   npm run daily-tests -- --date 2026-12-01
 *
 * Environment: AI_PROVIDER and its key, as for the rest of the site. Free
 * Gemini quotas are per model and per day, so with Gemini this job uses
 * DAILY_GEMINI_MODELS unless AI_MODEL is set, leaving the site's default
 * model's quota for visitors.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/paths.mjs";

const DAILY_GEMINI_MODELS = "gemini-3.5-flash,gemini-3.8-flash";
if ((process.env.AI_PROVIDER || "").toLowerCase() === "gemini" && !process.env.AI_MODEL) process.env.AI_MODEL = DAILY_GEMINI_MODELS;
// Nobody is waiting on this job, and a free model writing a long part can be slow.
process.env.AI_TIMEOUT_MS = process.env.DAILY_AI_TIMEOUT_MS || String(6 * 60_000);

const { getEvaluationProvider } = await import("@/lib/ai/provider");
const { GENERATORS } = await import("@/lib/ai/generate");
const { dhakaDate, isNewsDate } = await import("@/lib/news/dates");
const { addDailyTest, asDailyTest, dailyTestId } = await import("@/lib/tests/daily");

const FILE = path.join(ROOT, "lib", "tests", "data", "daily-listening.json");
const ATTEMPTS = 2;
const RETRY_WAIT_MS = 60_000;
// A used-up daily quota (quota_exhausted) is not worth retrying: it only resets tomorrow.
const TRANSIENT = new Set(["timeout", "unavailable", "rate_limited", "malformed", "truncated", "provider_error"]);

function options(argv) {
  const out = { force: false, date: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--force") out.force = true;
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

const saved = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : [];
const id = dailyTestId("listening", date);
if (!opts.force && saved.some((t) => t.id === id)) {
  console.log(`${id} already exists. Use --force to write it again.`);
  process.exit(0);
}

const provider = getEvaluationProvider();
if (!provider) throw new Error("No AI provider is configured. Set AI_PROVIDER and its API key (see README).");
console.log(`Writing the Listening test for ${date} with ${provider.name} (${process.env.AI_MODEL || provider.model})…`);

async function generate() {
  for (let attempt = 1; ; attempt++) {
    try {
      return await GENERATORS.listening(provider);
    } catch (err) {
      const code = err?.code ?? "unexpected";
      if (!TRANSIENT.has(code) || attempt === ATTEMPTS) throw err;
      console.log(`  ${code}: ${err.message} Trying again in ${RETRY_WAIT_MS / 1000}s (attempt ${attempt + 1} of ${ATTEMPTS}, ${elapsed()})…`);
      await new Promise((r) => setTimeout(r, RETRY_WAIT_MS));
    }
  }
}

const test = asDailyTest(await generate(), date);
const { tests, removed } = addDailyTest(saved, test);
writeFileSync(FILE, `${JSON.stringify(tests, null, 1)}\n`);
console.log(`  ${test.title}: ${test.summary} (${elapsed()})`);
for (const old of removed) console.log(`  Removed ${old}`);
console.log(`Wrote ${path.relative(ROOT, FILE)} with ${tests.length} daily test${tests.length === 1 ? "" : "s"}.`);
