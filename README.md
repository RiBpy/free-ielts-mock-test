# Bandscope: free IELTS-style mock tests

A Next.js (App Router, JavaScript) site where anyone can take full IELTS-format Listening, Writing and Speaking mock tests without an account, and get strict, evidence-based feedback.

- **Listening** is marked deterministically against an answer key on the server, with explanations, the script with every answer marked, audio timestamps and an estimated band from a configurable conversion table.
- **Two new Listening tests every day**, written by AI, checked automatically, reviewed by a second AI model and recorded with Kokoro. They are published only if every check passes (see [Daily Listening tests](#daily-listening-tests)). The list shows today's and yesterday's tests; the three ready-made tests fill in only when there are fewer than four daily ones.
- **Writing** is assessed by an AI model against the four public criteria, with criterion bands, quoted corrections, an improvement plan and an illustrative revision. "New AI test" writes brand-new Writing tasks on demand. The eight ready-made tests cover every kind of Academic Task 1: bar, line and pie charts, tables, mixed charts, a process diagram and maps.
- **Speaking** is a recorded three-part interview with a spoken examiner (six ready-made tests). Answers are transcribed with word timings, pauses and speaking rate are measured, and an AI model assesses Fluency and Coherence, Lexical Resource and Grammar. Pronunciation cannot be judged from a transcript, so it is not scored and no overall Speaking band is given.
- **Light and dark themes**, following the system setting by default, with a toggle in every header.

The site is independent and not affiliated with IELTS. All bands are estimates.

## Quick start

```bash
npm install
# optional: create .env.local with AI_PROVIDER and its key to enable Writing evaluation
#           and TRANSCRIPTION_PROVIDER to enable Speaking evaluation as well
npm run dev                  # http://localhost:3000
npm test                     # scoring rules and test-content integrity checks
npm run build && npm start   # production
```

Node 20+ is required. Without any keys, every test can be taken and Listening is fully marked; Writing and Speaking tell the user that evaluation is unavailable and save their work without scores. No fake evaluation is ever shown.

## Configuration

All configuration is server-side environment variables. Keys are only read in `lib/ai/config.js` and `lib/ai/provider.js`, which import `server-only` so they cannot be bundled into client code. `/api/status` reports whether AI is available without exposing any secrets.

| Feature | Variables |
| --- | --- |
| Writing and Speaking assessment, and Writing test generation | `AI_PROVIDER` (`anthropic` by default, or `gemini`, `groq`, `openrouter`, `ollama`, `openai-compatible`), that provider's key, optional `AI_MODEL`. See [Running it for free](#running-it-for-free). |
| Speech-to-text for Speaking | `TRANSCRIPTION_PROVIDER` (`groq`, free tier, or `openai`; off by default), using that provider's own key (`GROQ_API_KEY`, `OPENAI_API_KEY`) or `TRANSCRIPTION_API_KEY`. Optional `TRANSCRIPTION_MODEL` and `TRANSCRIPTION_BASE_URL`; the service must return word timestamps. Speaking is scored only when both this and the assessment provider are set. |
| Generated-test tokens | `GENERATED_TEST_SECRET` (recommended in production; any long random string, the same on every instance) |
| Abuse limits | `RATE_LIMIT_WRITING_PER_HOUR` (default 6), `RATE_LIMIT_SPEAKING_PER_HOUR` (default 4), `RATE_LIMIT_TRANSCRIPTIONS_PER_HOUR` (default 90; a test has about 15 answers), `RATE_LIMIT_GENERATE_PER_HOUR` (default 8). In-memory, per instance, best effort. |
| Daily Listening tests (GitHub Actions only) | `GEMINI_API_KEY` (and optional `GEMINI_API_KEY_2`, `MISTRAL_API_KEY`), `GROQ_API_KEY`, `BLOB_READ_WRITE_TOKEN`; see [Daily Listening tests](#daily-listening-tests). |

Each key variable must appear **once** in `.env.local`. If a variable is listed twice, the last line wins, so a second empty `GEMINI_API_KEY=` line switches the key off.

## Project structure

```
app/
  (site)/                 home, mock test list, reports, scoring, about, privacy
  test/[module]/[testId]  exam interfaces (no site chrome)
  test/writing/ai         writes a new Writing test with AI, then runs it
  api/mark                answer-key marking for Listening
  api/evaluate/writing    AI Writing assessment
  api/speaking/transcribe speech-to-text for one recorded answer
  api/evaluate/speaking   AI Speaking assessment from the transcripts
  api/generate            AI Writing test generation (returns the test + a sealed token)
  api/status              whether AI is configured
components/
  ui/                     design system: Button, Card, Badge, Alert, Dialog, Tabs, ProgressBar
  layout/                 site header and footer, theme toggle
  test/                   exam header, question navigation, question renderers, figures, generated-test loader
  listening/ writing/ speaking/   module runners
  report/                 report views
lib/
  tests/data/             test content (original material), listening scripts and timings, daily-listening.json
  tests/daily.js          rules for the daily tests (slots, ids, keeping the newest four)
  tests/validate.js       structural checks every Listening test must pass
  tests/public.js         strips answers before tests are sent to the browser
  tests/sealed.js         encrypts generated tests into tokens; tests/resolve.js finds a test for an API call
  scoring/                band tables and rounding, answer-key marking, pauses and speaking rate
  ai/                     provider interface, prompts, schemas, rubric summaries, evaluator, evidence checks
  ai/generate/            AI test writers (Listening, Writing), topic seeds, the Listening reviewer
  storage/local.js        localStorage helpers (progress, reports, generated tests, clear-all)
scripts/                  the daily tests job (daily-tests.mjs) and Kokoro audio recording
.github/workflows/        daily tests job
tests/                    node:test suites
```

## How evaluation is kept honest

- Answer keys, explanations and scripts are stripped from the test before it reaches the browser (`lib/tests/public.js`), and marking happens on the server after submission. For AI-generated Writing tests the full test travels only inside an encrypted, tamper-proof token.
- AI output is constrained to a Zod schema (structured outputs) and validated again before use.
- Every quoted excerpt in an AI report is checked against the candidate's text; quotes that do not appear are removed and the report says how many were removed (`lib/ai/verify.js`).
- The AI only produces criterion bands. Task and Writing bands are calculated by fixed rules in `lib/scoring/ielts-bands.js`.
- Writing with no response is band 0; fewer than 20 words is not assessed. Speaking needs at least four answers and 60 words.
- Pronunciation is scored only from audio evidence. No assessor ships with this version (see `lib/ai/pronunciation.js`), so it is reported as not assessed.
- Prompts explicitly prohibit inflated scores, generic praise, invented evidence, rewarding vocabulary for its own sake, penalising varieties of English, and calling the result official. Candidate text is wrapped and treated as data.

## Daily Listening tests

Two new Listening tests are published every day, one per run of `scripts/daily-tests.mjs`, which `.github/workflows/daily-tests.yml` runs at 14:15 and 16:15 Bangladesh time (just after Google's free quota resets), with a catch-up run at 19:15 that fills any slot an earlier run missed. Each run:

1. **Writes** the four parts with Gemini. Topics are taken in turn from long lists (`lib/ai/generate/topics.js`), so tests do not repeat topics for weeks.
2. **Checks** every part automatically: every answer is stated in the script line it refers to, questions follow the script order, answers respect the word limit, option letters are valid.
3. **Reviews** every part with a second, independent model (Groq's `gpt-oss-120b`, free tier), briefed like an exam board's item reviewer: one defensible answer per question, working distractors, nothing answerable without listening, natural and accurate script (`lib/ai/generate/review.js`). A rejected part is rewritten with the reviewer's objections, up to three times.
4. **Records** the test with Kokoro: the narrator and most speakers have British voices, with one North American student in Part 3, as in the ready-made tests. The MP3s go to Vercel Blob.
5. **Checks** the finished test once more (`lib/tests/validate.js`: numbering 1–40, answers, script references, audio timings) and only then **publishes** it to `lib/tests/data/daily-listening.json`, keeping only the four newest tests (today's and yesterday's) and deleting the audio of the one it pushes out. So there are never more than four daily tests (about 32 MB of audio) at a time.

If anything fails, nothing is published and the previous test stays. The commit redeploys the site.

**Free AI budget per day:** writing takes about 4–8 Gemini requests per test, on `gemini-3.5-flash` (falling back to `gemini-3.8-flash`), so the model the site uses for Writing evaluation keeps its own quota. The review takes 4–8 Groq requests per test; reviews run one at a time to stay inside Groq's free tokens-per-minute limit.

**Setup** (GitHub → Settings → Secrets and variables → Actions → Secrets):

- `GEMINI_API_KEY` (Google AI Studio) writes the tests.
- `GEMINI_API_KEY_2` (optional) is a second key, used when the first is out of quota, rate-limited, busy or rejected. Create it in a **different Google Cloud project** (AI Studio → Get API key → Create API key → new project): the free quota is per project, so a second key in the same project adds nothing. It also works in `.env.local` and on Vercel, for Writing marking.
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

## Running it for free

**A Claude subscription (Free, Pro or Max) does not power this site.** A deployed website calls an AI *API* with a key that belongs to whoever runs the site, and API usage is billed separately from a chat subscription. To run it at no cost, use a provider with a free tier:

| Option | Set in `.env.local` | Notes |
| --- | --- | --- |
| **Recommended: Gemini** | `AI_PROVIDER=gemini`, `GEMINI_API_KEY=…` (from Google AI Studio) | Gemini's free tier gives a strong model with long output, so the full Writing reports fit. The default model is `gemini-3.8-flash`; if it is retired (404), busy (503) or out of quota (429), `gemini-3.5-flash` and then `gemini-flash-latest` are tried. Setting `AI_MODEL` pins one model and turns the fallback off; `AI_MODEL=model-a,model-b` pins a list instead. **The free tier allows about 20 requests per model per day** (shared by every visitor, resetting at midnight Pacific time). A model whose daily quota is used up is skipped until it resets, and visitors are told when that will be. `gemini-flash-latest` is an alias of `gemini-3.8-flash` and shares its quota. Turning on billing for the key's Google Cloud project removes these limits; a Google AI Pro (Gemini app) subscription does not. |
| Groq | `AI_PROVIDER=groq`, `GROQ_API_KEY=…` | Default model `openai/gpt-oss-120b`. Free tokens-per-minute limits are tight, so several users at once will hit "try again later". |
| OpenRouter free models | `AI_PROVIDER=openrouter`, `OPENROUTER_API_KEY=…`, `AI_MODEL=<a model ending in :free>` | Which models are free changes often; check openrouter.ai/models. Daily request caps are low. |
| Ollama (your own computer) | `AI_PROVIDER=ollama`, optional `AI_MODEL` (default `qwen2.5:14b`) | Free and private with no limits, but only works where the Next.js server can reach Ollama (not on Vercel or similar hosts). |
| Any OpenAI-compatible API | `AI_PROVIDER=openai-compatible`, `AI_BASE_URL`, `AI_MODEL`, optional `AI_API_KEY` | For self-hosted servers or other providers. |

Things to know before choosing:

- **Free tiers change.** Limits, free models and terms are set by each provider and are often reduced without notice. When a limit is hit, users see a clear message; nothing breaks, and the daily tests already published stay available.
- **Quality differs.** Smaller or free models follow the rubric less strictly and tend to be more generous. Every report still goes through the same safeguards: schema validation (with one automatic repair attempt), removal of quotes that do not appear in the candidate's text, and bands calculated by the site rather than the model. Each report names the model that assessed it.
- **Privacy.** Some free tiers (Gemini's included) allow the provider to use submitted content to improve their products. Essays and Speaking transcripts would be sent under those terms, so the privacy page says so.
- `AI_JSON_MODE` (`schema`, `object` or `none`) and `AI_MAX_OUTPUT_TOKENS` can be set if a model rejects the defaults.

## Adding an AI provider

Any OpenAI-compatible endpoint works through `AI_PROVIDER=openai-compatible`. For a different API, implement `{ name, model, generateStructured({ system, prompt, schema, maxTokens }) }` returning schema-validated data and register it in `lib/ai/provider.js`.

## Test content

All scripts, questions and prompts are original. Charts, tables and maps are invented. `npm test` checks that:

- every Listening test, ready-made or daily, passes `lib/tests/validate.js`: questions 1–40 exactly once, answers within the stated word limits, every reference pointing to a real script line with an audio timestamp, and the line containing the answer (questions marked `spokenDifferently`, such as spelled names or numbers said in words, are exempt);
- every Speaking test has its three parts and a recording for every line the examiner says;
- every Writing test has both versions of both tasks, and its figure is sound (pie charts add up to 100%, and a map's text description names every labelled feature);
- the AI test writers and the reviewer, run against canned model output, behave as described above, and sealed tokens reject tampering.

### Recording ready-made tests

Audio is produced with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (Apache 2.0 weights) in Node, through `kokoro-js` and `lamejs`; no Python or ffmpeg is needed. These packages are large, so they are not in `package.json` and are not installed on deploys. The model (about 90 MB) downloads into `scripts/tts-models/` on first use.

```bash
npm install --no-save kokoro-js@1.2.1 @breezystack/lamejs@1.2.7
node --import ./tests/register.mjs scripts/generate-audio.mjs listening-2
node --import ./tests/register.mjs scripts/generate-audio.mjs speaking-4
```

For Listening, this writes `public/audio/<test-id>/part1-4.mp3` and regenerates `lib/tests/data/<test-id>.timings.json`, which links questions to audio timestamps. For Speaking, it writes one MP3 per examiner line. It takes roughly as long as the audio itself on a laptop CPU.

To add a ready-made test, write its data file in `lib/tests/data/` (Listening also needs a `.script.json`), register it in `lib/tests/test-data.js`, record the audio (Listening and Speaking), then run `npm test`.

## Known limitations

- Listening audio is synthetic, so voices are less natural than in the real exam, and ready-made tests are about 16–18 minutes long, shorter than the real 30 minutes.
- Daily tests are checked automatically and by a second AI model, but not by a person, and they are not calibrated; occasional weak questions are possible. Map and plan labelling appear only in the ready-made tests.
- Raw-to-band tables are indicative, not calibrated for these tests.
- Speaking has no Pronunciation score and therefore no overall band.
- AI bands are not validated against certified examiners. Free models are likely to be less accurate than the default.
- Rate limiting is in-memory and per instance.
