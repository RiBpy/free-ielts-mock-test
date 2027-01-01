# Bandscope: free IELTS-style Listening tests and sample answers

A Next.js (App Router, JavaScript) site where anyone can take full IELTS-format Listening mock tests, and read sample answers for Writing and Speaking, without an account.

- **Listening** is the only test. It is marked deterministically against an answer key on the server, with explanations, the script with every answer marked, audio timestamps and an estimated band from a configurable conversion table.
- **Two new Listening tests every day**, written by AI, checked automatically, reviewed by a second AI model and recorded with Kokoro. They are published only if every check passes (see [Daily Listening tests](#daily-listening-tests)). The list shows today's and yesterday's tests; the three ready-made tests fill in only when there are fewer than four daily ones.
- **Writing** (`/writing`) has 32 questions with sample answers: 8 Academic Task 1 reports (bar, line and pie charts, tables, mixed charts, a process diagram and maps), 8 letters and 16 essays. Each page has the ideas behind the answer and useful phrases.
- **Speaking** (`/speaking`) has six topics, 96 questions in all, with sample answers for Parts 1, 2 and 3, including cue card notes.
- The samples are only for reading: nothing is typed, recorded, sent or scored.
- **Light and dark themes**, following the system setting by default, with a toggle in every header.

The site is independent and not affiliated with IELTS. All bands are estimates.

## Quick start

```bash
npm install
npm run dev                  # http://localhost:3000
npm test                     # scoring rules and test-content integrity checks
npm run build && npm start   # production
```

Node 20+ is required. The site itself needs no keys or environment variables. Only the daily tests job uses AI; see [Daily Listening tests](#daily-listening-tests).

## Project structure

```
app/
  (site)/                 home, Listening test list, reports, scoring, about, privacy
  (site)/writing          Writing sample answers
  (site)/speaking         Speaking sample answers
  test/[module]/[testId]  the Listening exam interface (no site chrome)
  api/mark                answer-key marking for Listening
components/
  ui/                     design system: Button, Card, Badge, Alert, Dialog, Tabs, ProgressBar
  layout/                 site header and footer, theme toggle
  test/                   exam header, question navigation, question renderers, figures
  listening/              the Listening test
  samples/                parts shared by the sample answer pages
  report/                 report views (Writing, Speaking and Reading reports saved from earlier tests still open)
lib/
  samples/                Writing and Speaking questions with sample answers (data/), and helpers
  tests/data/             Listening tests (original material), scripts and timings, daily-listening.json
  tests/daily.js          rules for the daily tests (slots, ids, keeping the newest four)
  tests/validate.js       structural checks every Listening test must pass
  tests/public.js         strips answers before tests are sent to the browser
  scoring/                band tables and rounding, answer-key marking
  ai/                     AI providers, used only by the daily tests job
  ai/generate/            the Listening test writer, topic seeds and the reviewer
  storage/local.js        localStorage helpers (progress, reports, clear-all)
scripts/                  the daily tests job (daily-tests.mjs) and Kokoro audio recording
.github/workflows/        daily tests job
tests/                    node:test suites
```

Answer keys, explanations and scripts are stripped from a test before it reaches the browser (`lib/tests/public.js`), and marking happens on the server after submission.

## Daily Listening tests

Two new Listening tests are published every day, one per run of `scripts/daily-tests.mjs`, which `.github/workflows/daily-tests.yml` runs at 14:15 and 16:15 Bangladesh time (just after Google's free quota resets), with a catch-up run at 19:15 that fills any slot an earlier run missed. Each run:

1. **Writes** the four parts with Gemini. Topics are taken in turn from long lists (`lib/ai/generate/topics.js`), so tests do not repeat topics for weeks.
2. **Checks** every part automatically: every answer is stated in the script line it refers to, questions follow the script order, answers respect the word limit, option letters are valid.
3. **Reviews** every part with a second, independent model (Groq's `gpt-oss-120b`, free tier), briefed like an exam board's item reviewer: one defensible answer per question, working distractors, nothing answerable without listening, natural and accurate script (`lib/ai/generate/review.js`). A rejected part is rewritten with the reviewer's objections, up to three times.
4. **Records** the test with Kokoro: the narrator and most speakers have British voices, with one North American student in Part 3, as in the ready-made tests. The MP3s go to Vercel Blob.
5. **Checks** the finished test once more (`lib/tests/validate.js`: numbering 1–40, answers, script references, audio timings) and only then **publishes** it to `lib/tests/data/daily-listening.json`, keeping only the four newest tests (today's and yesterday's) and deleting the audio of the one it pushes out. So there are never more than four daily tests (about 32 MB of audio) at a time.

If anything fails, nothing is published and the previous test stays. The commit redeploys the site.

**Free AI budget per day:** writing takes about 4–8 Gemini requests per test, on `gemini-3.5-flash` (falling back to `gemini-3.8-flash`). The review takes 4–8 Groq requests per test; reviews run one at a time to stay inside Groq's free tokens-per-minute limit.

**Setup** (GitHub → Settings → Secrets and variables → Actions → Secrets):

- `GEMINI_API_KEY` (Google AI Studio) writes the tests.
- `GEMINI_API_KEY_2` (optional) is a second key, used when the first is out of quota, rate-limited, busy or rejected. Create it in a **different Google Cloud project** (AI Studio → Get API key → Create API key → new project): the free quota is per project, so a second key in the same project adds nothing.
- `GROQ_API_KEY` (console.groq.com) reviews them.
- `MISTRAL_API_KEY` (optional, console.mistral.ai, free "Experiment" plan) writes when Gemini is out of quota or busy.

**When a free quota runs out**, the next writer takes over and the parts already written are kept: Gemini (`GEMINI_API_KEY`, then `GEMINI_API_KEY_2`), then Mistral, then a Groq model that is not the reviewer's (`gpt-oss-20b` or another still offered, so the review stays independent). Each run first asks Mistral and Groq which models they offer, so retired models and wrong keys are reported at the start of the log. Writers without a key are skipped. Change the order with the `DAILY_WRITERS` variable (e.g. `mistral,gemini,groq`).
- `BLOB_READ_WRITE_TOKEN` (Vercel → Storage → a Blob store with **public** access) stores the audio.

Then run the workflow once from the Actions tab ("Run workflow"); each run adds the next missing test for today.

To try it on your computer:

```bash
npm install --no-save kokoro-js@1.2.1 @breezystack/lamejs@1.2.7
npm run daily-tests -- --dry-run   # write and review only: no audio, nothing published
npm run daily-tests                # the full job; audio goes to public/daily-audio/ without a Blob token
```

## Adding an AI provider

The reviewer can be changed with `REVIEW_PROVIDER` and `REVIEW_MODEL` (`anthropic`, `gemini`, `groq`, `openrouter`, `ollama` or `openai-compatible` with `REVIEW_BASE_URL`). For a different API, implement `{ name, model, generateStructured({ system, prompt, schema, maxTokens }) }` returning schema-validated data and register it in `lib/ai/provider.js`.

## Test content

All scripts, questions and sample answers are original. Charts, tables and maps are invented. `npm test` checks that:

- every Listening test, ready-made or daily, passes `lib/tests/validate.js`: questions 1–40 exactly once, answers within the stated word limits, every reference pointing to a real script line with an audio timestamp, and the line containing the answer (questions marked `spokenDifferently`, such as spelled names or numbers said in words, are exempt);
- every Writing sample has its ideas, phrases and an answer of a realistic length, every number in a Task 1 report comes from its figure, and each figure is sound (pie charts add up to 100%, and a map's text description names every labelled feature);
- every Speaking question has an answer of a natural length, and each Part 2 talk fits one to two minutes;
- every useful phrase really appears in its answer, where the page marks it;
- the AI test writer and the reviewer, run against canned model output, behave as described above.

To add a sample answer, add an entry to the right file in `lib/samples/data/`; its page, list entry and word count are made from it.

### Recording ready-made tests

Audio is produced with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (Apache 2.0 weights) in Node, through `kokoro-js` and `lamejs`; no Python or ffmpeg is needed. These packages are large, so they are not in `package.json` and are not installed on deploys. The model (about 90 MB) downloads into `scripts/tts-models/` on first use.

```bash
npm install --no-save kokoro-js@1.2.1 @breezystack/lamejs@1.2.7
node scripts/generate-audio.mjs listening-2
```

This writes `public/audio/<test-id>/part1-4.mp3` and regenerates `lib/tests/data/<test-id>.timings.json`, which links questions to audio timestamps. It takes roughly as long as the audio itself on a laptop CPU.

To add a ready-made test, write its data file and `.script.json` in `lib/tests/data/`, register it in `lib/tests/test-data.js`, record the audio, then run `npm test`.

## Known limitations

- Listening audio is synthetic, so voices are less natural than in the real exam, and ready-made tests are about 16–18 minutes long, shorter than the real 30 minutes.
- Daily tests are checked automatically and by a second AI model, but not by a person, and they are not calibrated; occasional weak questions are possible. Map and plan labelling appear only in the ready-made tests.
- Raw-to-band tables are indicative, not calibrated for these tests.
- The Writing and Speaking samples were not written or checked by an examiner, so they carry no band score.
