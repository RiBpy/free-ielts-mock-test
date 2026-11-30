# Bandscope: free IELTS-style mock tests

A Next.js (App Router, JavaScript) site where anyone can take full IELTS-format mock tests in Listening, Reading, Writing and Speaking without an account, and get strict, evidence-based feedback.

- **Listening and Reading** are marked deterministically against an answer key on the server, with explanations, evidence (passage quotes, transcript lines and audio timestamps) and an estimated band from a configurable conversion table.
- **Writing** is assessed by an AI model against the four public criteria, with criterion bands, quoted corrections, an improvement plan and an illustrative revision.
- **Speaking** is recorded in the browser, transcribed with word timestamps, measured (speech rate, pauses) and assessed on Fluency and Coherence, Lexical Resource and Grammar. **Pronunciation is not scored from a transcript**: it needs an audio-based assessor (see below).
- **Tests are not the same every time**: there are several ready-made tests per module (3 Listening, 3 Reading, 4 Writing, 3 Speaking), "Random new test" picks one not yet taken in this browser, and **"New AI test" writes a brand-new test** in any module on demand (see [Ready-made and AI-generated tests](#ready-made-and-ai-generated-tests)).
- **Light and dark themes**, following the system setting by default, with a toggle in every header.

The site is independent and not affiliated with IELTS. All bands are estimates.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: add keys to enable Writing/Speaking evaluation
npm run dev                  # http://localhost:3000
npm test                     # scoring rules and test-content integrity checks
npm run build && npm start   # production
```

Node 20+ is required. Without any keys, every test can be taken and Listening/Reading are fully marked; Writing and Speaking tell the user that evaluation is unavailable and save their work without scores. No fake evaluation is ever shown.

## Configuration

All configuration is server-side environment variables (see `.env.example`). Keys are only read in `lib/ai/config.js`, which imports `server-only` so it cannot be bundled into client code. `/api/status` reports which features are available without exposing any secrets.

| Feature | Variables |
| --- | --- |
| Writing and Speaking assessment, and AI test generation | `AI_PROVIDER` (`anthropic` by default, or `gemini`, `groq`, `openrouter`, `ollama`, `openai-compatible`), that provider's key, optional `AI_MODEL`. See [Running it for free](#running-it-for-free). |
| Speaking transcription | `TRANSCRIPTION_PROVIDER=groq` or `openai`, that provider's key, optional `TRANSCRIPTION_BASE_URL`, `TRANSCRIPTION_MODEL` (must return word timestamps) |
| Pronunciation | `PRONUNCIATION_PROVIDER` (no provider ships yet) |
| Generated-test tokens | `GENERATED_TEST_SECRET` (recommended in production; any long random string, the same on every instance) |
| Abuse limits | `RATE_LIMIT_*_PER_HOUR`, including `RATE_LIMIT_GENERATE_PER_HOUR` (default 8). In-memory, per instance, best effort. |

Each key variable must appear **once** in `.env.local`. If a variable is listed twice, the last line wins, so a second empty `GEMINI_API_KEY=` line switches the key off.

AI evaluation through a paid API costs money per request. The per-IP limits are deliberately conservative and are not a substitute for a shared rate limiter (for example Redis) if the site is public.

## Project structure

```
app/
  (site)/                 home, mock test list, reports, scoring, about, privacy
  test/[module]/[testId]  exam interfaces (no site chrome)
  test/[module]/ai        writes a new test with AI, then runs it
  api/mark                answer-key marking for Listening/Reading
  api/evaluate/writing    AI Writing assessment
  api/evaluate/speaking   AI Speaking assessment
  api/speaking/transcribe speech-to-text for one recording
  api/generate            AI test generation (returns the test without answers + a sealed token)
  api/status              which AI features are configured
components/
  ui/                     design system: Button, Card, Badge, Alert, Dialog, Tabs, ProgressBar
  layout/                 site header and footer, theme toggle
  test/                   exam header, question navigation, question renderers, figures, generated-test loader
  listening/ reading/ writing/ speaking/   module runners
  report/                 report views
lib/
  tests/data/             test content (original material) + listening scripts and timings
  tests/public.js         strips answers before tests are sent to the browser
  tests/sealed.js         encrypts generated tests into tokens; tests/resolve.js finds a test for an API call
  listening/              browser speech playback for generated Listening tests
  scoring/                band tables and rounding, answer-key marking, speech metrics
  ai/                     provider interface, prompts, schemas, rubric summaries, evaluators, evidence checks
  ai/generate/            AI test writers for each module, with topic seeds and validation
  storage/local.js        localStorage helpers (progress, reports, generated tests, clear-all)
  theme.js                theme preference and the no-flash script
  news/                   News Today: feed reader, bulletin writer and checks, dates, saved bulletin
components/news/          News Today player (kept in the site layout so it plays across pages) and page
content/news/             the latest News Today bulletin (JSON, committed by the daily job)
scripts/                  audio generation (Kokoro TTS), the News Today job (news-today.mjs) and the daily tests job (daily-tests.mjs)
.github/workflows/        daily News Today and daily Listening test jobs
tests/                    node:test suites
```

## How evaluation is kept honest

- Answer keys, explanations and transcripts are stripped from the test before it reaches the browser (`lib/tests/public.js`), and marking happens on the server after submission. For AI-generated tests the full test travels only inside an encrypted, tamper-proof token.
- AI output is constrained to a Zod schema (structured outputs) and validated again before use.
- Every quoted excerpt in an AI report is checked against the candidate's text; quotes that do not appear are removed and the report says how many were removed (`lib/ai/verify.js`).
- The AI only produces criterion bands. Task, Writing and Speaking bands are calculated by fixed rules in `lib/scoring/ielts-bands.js`.
- Writing with no response is band 0; fewer than 20 words is not assessed. Speaking with too little speech is not assessed.
- Pronunciation is never scored from text. Without audio evidence the criterion is reported as not assessed and no overall Speaking band is calculated.
- Prompts explicitly prohibit inflated scores, generic praise, invented evidence, rewarding vocabulary for its own sake, penalising varieties of English or accents, and calling the result official. Candidate text is wrapped and treated as data.
- Current Claude models do not accept sampling parameters such as temperature, so consistency comes from a fixed effort level, the rubric and the schema.

## Ready-made and AI-generated tests

**Ready-made tests** live in `lib/tests/data/` and are registered in `lib/tests/test-data.js`. On the mock-test page, "Random new test" picks one that has no report in this browser yet, and each card shows "In progress" or "Completed".

**AI-generated tests** ("New AI test", at `/test/<module>/ai`) are written on demand by the configured AI provider:

- Listening is written part by part (four requests in parallel), Reading passage by passage (three), Writing and Speaking in one request each. Random topic seeds and a high temperature keep tests different from one another.
- Every part is checked before it is used: question numbers 1–40, answers within the word limit, every text answer present in the script line or passage it refers to (wrong references are repaired, unfixable parts are regenerated once), evidence quotes matched to the passage, valid option letters and chart data.
- Tests are not stored on the server. The browser receives the test without answers plus a token holding the complete test, encrypted and authenticated with AES-256-GCM (`lib/tests/sealed.js`). The token is sent back with the answers, so marking and evaluation work exactly as for ready-made tests and a modified token is rejected. Tokens expire after 30 days. The key comes from `GENERATED_TEST_SECRET`, or else is derived from the AI provider key.
- Generated Listening tests have no audio files: the browser reads the script aloud with its built-in voices (`lib/listening/speech-player.js`), choosing different voices for different speakers. Exam timing uses estimated durations. Because the browser needs the words to speak them, the script (not the answers) is part of what is sent to the browser. Generated Speaking tests use browser voices for the examiner.
- Generation typically takes 1–3 minutes on a free Gemini key. It uses low reasoning effort (`reasoning_effort: low`, or `effort: low` for Claude), because writing a test needs far less deliberation than strict assessment.

## Running it for free

**A Claude subscription (Free, Pro or Max) does not power this site.** A deployed website calls an AI *API* with a key that belongs to whoever runs the site, and API usage is billed separately from a chat subscription. So the site keeps working, or not, independently of any subscription. To run it at no cost, use a provider with a free tier:

| Option | Set in `.env.local` | Notes |
| --- | --- | --- |
| **Recommended: Gemini + Groq** | `AI_PROVIDER=gemini`, `GEMINI_API_KEY=…` (from Google AI Studio)<br>`TRANSCRIPTION_PROVIDER=groq`, `GROQ_API_KEY=…` (from console.groq.com) | Gemini's free tier gives a strong model with long output, so the full A–H reports fit. The default model is `gemini-3.8-flash` (Google no longer offers `gemini-2.5-flash` to new keys); if it is retired (404), busy (503) or out of quota (429), `gemini-3.5-flash` and then `gemini-flash-latest` are tried. Setting `AI_MODEL` pins one model and turns the fallback off; `AI_MODEL=model-a,model-b` pins a list instead. **The free tier allows about 20 requests per model per day** (shared by every visitor, resetting at midnight Pacific time), and one new Listening test takes 4–10 requests. A model whose daily quota is used up is skipped until it resets, and visitors are told when that will be. `gemini-flash-latest` is an alias of `gemini-3.8-flash` and shares its quota. Turning on billing for the key's Google Cloud project removes these limits; a Google AI Pro (Gemini app) subscription does not. Groq's free Whisper gives the word timestamps Speaking needs. |
| Groq only | `AI_PROVIDER=groq`, `TRANSCRIPTION_PROVIDER=groq`, `GROQ_API_KEY=…` | One free key for everything (default model `openai/gpt-oss-120b`). Free tokens-per-minute limits are tight, so several users at once will hit "try again later". |
| OpenRouter free models | `AI_PROVIDER=openrouter`, `OPENROUTER_API_KEY=…`, `AI_MODEL=<a model ending in :free>` | Which models are free changes often; check openrouter.ai/models. Daily request caps are low. No transcription, so pair it with Groq. |
| Ollama (your own computer) | `AI_PROVIDER=ollama`, optional `AI_MODEL` (default `qwen2.5:14b`) | Free and private with no limits, but only works where the Next.js server can reach Ollama (not on Vercel or similar hosts). Needs a strong machine; small models give noticeably worse feedback. |
| Any OpenAI-compatible API | `AI_PROVIDER=openai-compatible`, `AI_BASE_URL`, `AI_MODEL`, optional `AI_API_KEY` | For self-hosted servers or other providers. |

Things to know before choosing:

- **Free tiers change.** Limits, free models and terms are set by each provider and are often reduced without notice. When a limit is hit, users see a clear "usage limit reached, try again later" message; nothing breaks.
- **Quality differs.** Smaller or free models follow the rubric less strictly, tend to be more generous, and make more mistakes in long structured reports. Every report still goes through the same safeguards: schema validation (with one automatic repair attempt), removal of quotes that do not appear in the candidate's text, and bands calculated by the site rather than the model. Each report names the model that assessed it.
- **Privacy.** Some free tiers (Gemini's included) allow the provider to use submitted content to improve their products. Essays and speaking transcripts would be sent under those terms, so say so in your privacy notice, or use Ollama.
- `AI_JSON_MODE` (`schema`, `object` or `none`) and `AI_MAX_OUTPUT_TOKENS` can be set if a model rejects the defaults.

## Adding an AI provider

Any OpenAI-compatible endpoint works through `AI_PROVIDER=openai-compatible`. For a different API, 
implement `{ name, model, generateStructured({ system, prompt, schema, maxTokens }) }` returning schema-validated data and register it in `lib/ai/provider.js`.

## Adding pronunciation assessment

`lib/ai/pronunciation.js` defines the integration boundary. Register an assessor that takes one recording (and the word timings) and returns a summary, optional scores and timestamped observations. It runs inside `/api/speaking/transcribe`; when every answer has pronunciation evidence, the Speaking evaluator is allowed to score Pronunciation and an overall band is calculated.

## Test content

All passages, scripts, questions and prompts are original. Chart and table data is invented. `npm test` checks that:

- every Listening/Reading test has questions 1–40 exactly once, with answers within the stated word limits;
- every Reading evidence quote appears verbatim in its passage and contains the answer;
- every Listening reference points to a real script line with an audio timestamp, and the line contains the answer (questions marked `spokenDifferently`, such as spelled names or numbers said in words, are exempt);
- the AI test writers, run against canned model output, produce tests that pass the same checks, and sealed tokens reject tampering.

### Regenerating audio

Audio is produced with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (Apache 2.0 weights) in Node, through `kokoro-js` and `lamejs`; no Python or ffmpeg is needed. These packages are large (they include the ONNX runtime), so they are not in `package.json` and are not installed on deploys. Install them once, locally, when you need to make audio. The model (about 90 MB) downloads into `scripts/tts-models/` on first use.

```bash
npm install --no-save kokoro-js@1.2.1 @breezystack/lamejs@1.2.7
node scripts/generate-audio.mjs listening listening-2
node --import ./tests/register.mjs scripts/generate-audio.mjs speaking speaking-2
```

The Listening command writes `public/audio/<test-id>/part1-4.mp3` and regenerates `lib/tests/data/<test-id>.timings.json`, which links questions to audio timestamps. Generating a full Listening test takes roughly as long as the audio itself on a laptop CPU. The original Python scripts (`generate-listening-audio.py`, `generate-speaking-audio.py`) still work if you prefer them.

To add a ready-made test: write its data file (and, for Listening, a `.script.json`), register it in `lib/tests/test-data.js`, generate the audio, then run `npm test`.

## Daily Listening tests

Every day a new AI-written Listening test is added to the list, so there is always something fresh without anyone waiting for **New AI test**. The newest 3 are kept, next to the ready-made tests; older ones are removed.

How it is made (`scripts/daily-tests.mjs`, run by `.github/workflows/daily-tests.yml` every day at 14:30 Bangladesh time, just after Google's free quota resets):

1. The same generator as **New AI test** writes all four parts, and every answer is checked against the script.
2. The test is saved to `lib/tests/data/daily-listening.json` (newest first, at most 3; see `lib/tests/daily.js`) and committed, which redeploys the site. Like the ready-made tests, it lives on the server and its answers are stripped before it reaches the browser. It is read aloud by the browser's voices, so there is no audio to store.
3. With Gemini, the job uses `gemini-3.5-flash` (falling back to `gemini-3.8-flash`), so it does not use up the quota of the model visitors use. Set the repository variable `DAILY_TESTS_AI_MODEL` to change this.

To set it up, add the `GEMINI_API_KEY` secret (already there if News Today runs) and run the workflow once from the Actions tab. To try it locally: `npm run daily-tests` (add `-- --force` to write today's test again).

## News Today

`/news` plays an evening bulletin of the day's news from Bangladesh, in English, with a transcript, links to every source and a few useful words for IELTS. It is a real MP3, so it keeps playing with the phone screen locked, and the lock screen and headphone controls work (play, pause, skip, next and previous story). It keeps playing while the listener moves around the site, and stops when a test starts.

How it is made (`scripts/news-today.mjs`, run by `.github/workflows/news-today.yml` every day at 21:00 Bangladesh time):

1. The RSS feeds of four papers are read (`lib/news/feeds.js`): The Daily Star, The Business Standard (top news), Dhaka Tribune and Prothom Alo English. Only headlines, short summaries and links are used. Dhaka Tribune refuses GitHub's servers, so the job falls back to its headlines through Google News.
2. The configured AI provider (`AI_PROVIDER`, as for the rest of the site, so the free Gemini tier works) writes 22–30 stories for listening (`lib/news/bulletin.js`), about 2,000 words (≈17 minutes) and never more than 20 minutes: if it writes too much, the last, least important stories are left out. It must use only facts in the items and cite the items it used; stories without a valid source and vocabulary that is not in the text are dropped.
3. Kokoro reads it aloud and the MP3 goes to Vercel Blob with an unguessable URL.
4. `content/news/<date>.json` is committed, which redeploys the site. **Only the latest bulletin is kept**: each run deletes the previous one and its audio, so storage stays at about one MP3 (~4 MB).

To set it up on GitHub and Vercel:

1. In Vercel, create a Blob store (Storage → Blob) with **Public** access (the page plays the MP3 straight from its URL; a private store would need a streaming route) and copy its `BLOB_READ_WRITE_TOKEN`.
2. In the GitHub repository (Settings → Secrets and variables → Actions), add the secrets `GEMINI_API_KEY` (or the key for your provider) and `BLOB_READ_WRITE_TOKEN`. Optionally add the variables `AI_PROVIDER` (default `gemini`) and `NEWS_VOICE` (default `af_heart`).
3. Run the workflow once from the Actions tab (Run workflow) to make the first bulletin.

To try it on your computer (the audio is saved to `public/news-audio/`, which is not committed):

```bash
npm install --no-save kokoro-js@1.2.1 @breezystack/lamejs@1.2.7   # on Linux: ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm install ...
npm run news                 # takes about as long as the audio on a laptop CPU
npm run news -- --no-audio   # text only, to check the writing quickly
```

## Known limitations

- Ready-made Listening audio is synthetic and about 16–18 minutes long per test, shorter than the real 30 minutes. AI-generated Listening uses the browser's voices, whose quality varies by device (Chrome and Edge on desktop are usually best).
- AI-generated tests are validated automatically but not reviewed by a person, and occasional mistakes (an ambiguous question, a debatable answer) are possible.
- Raw-to-band tables are indicative, not calibrated for these tests.
- AI bands are not validated against certified examiners. Free models are likely to be less accurate than the default.
- Speaking recordings live only in the open tab; reloading during the Speaking test loses them (the page warns before unload).
- Rate limiting is in-memory and per instance.
