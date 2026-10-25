# Bandscope: free IELTS-style mock tests

A Next.js (App Router, JavaScript) site where anyone can take full IELTS-format mock tests in Listening, Reading, Writing and Speaking without an account, and get strict, evidence-based feedback.

- **Listening and Reading** are marked deterministically against an answer key on the server, with explanations, evidence (passage quotes, transcript lines and audio timestamps) and an estimated band from a configurable conversion table.
- **Writing** is assessed by an AI model against the four public criteria, with criterion bands, quoted corrections, an improvement plan and an illustrative revision.
- **Speaking** is recorded in the browser, transcribed with word timestamps, measured (speech rate, pauses) and assessed on Fluency and Coherence, Lexical Resource and Grammar. **Pronunciation is not scored from a transcript**: it needs an audio-based assessor (see below).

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
| Writing and Speaking assessment | `AI_PROVIDER` (`anthropic` by default, or `gemini`, `groq`, `openrouter`, `ollama`, `openai-compatible`), that provider's key, optional `AI_MODEL`. See [Running it for free](#running-it-for-free). |
| Speaking transcription | `TRANSCRIPTION_PROVIDER=groq` or `openai`, that provider's key, optional `TRANSCRIPTION_BASE_URL`, `TRANSCRIPTION_MODEL` (must return word timestamps) |
| Pronunciation | `PRONUNCIATION_PROVIDER` (no provider ships yet) |
| Abuse limits | `RATE_LIMIT_*_PER_HOUR` (in-memory, per instance, best effort) |

AI evaluation through a paid API costs money per request. The per-IP limits are deliberately conservative and are not a substitute for a shared rate limiter (for example Redis) if the site is public.

## Project structure

```
app/
  (site)/                 home, mock test list, reports, scoring, about, privacy
  test/[module]/[testId]  exam interfaces (no site chrome)
  api/mark                answer-key marking for Listening/Reading
  api/evaluate/writing    AI Writing assessment
  api/evaluate/speaking   AI Speaking assessment
  api/speaking/transcribe speech-to-text for one recording
  api/status              which AI features are configured
components/
  ui/                     design system: Button, Card, Badge, Alert, Dialog, Tabs, ProgressBar
  test/                   exam header, question navigation, question renderers, figures
  listening/ reading/ writing/ speaking/   module runners
  report/                 report views
lib/
  tests/data/             test content (original material) + listening script and timings
  tests/public.js         strips answers before tests are sent to the browser
  scoring/                band tables and rounding, answer-key marking, speech metrics
  ai/                     provider interface, prompts, schemas, rubric summaries, evaluators, evidence checks
  storage/local.js        localStorage helpers (progress, reports, clear-all)
scripts/                  audio generation (Kokoro TTS)
tests/                    node:test suites
```

## How evaluation is kept honest

- Answer keys, explanations and transcripts are stripped from the test before it reaches the browser (`lib/tests/public.js`), and marking happens on the server after submission.
- AI output is constrained to a Zod schema (structured outputs) and validated again before use.
- Every quoted excerpt in an AI report is checked against the candidate's text; quotes that do not appear are removed and the report says how many were removed (`lib/ai/verify.js`).
- The AI only produces criterion bands. Task, Writing and Speaking bands are calculated by fixed rules in `lib/scoring/ielts-bands.js`.
- Writing with no response is band 0; fewer than 20 words is not assessed. Speaking with too little speech is not assessed.
- Pronunciation is never scored from text. Without audio evidence the criterion is reported as not assessed and no overall Speaking band is calculated.
- Prompts explicitly prohibit inflated scores, generic praise, invented evidence, rewarding vocabulary for its own sake, penalising varieties of English or accents, and calling the result official. Candidate text is wrapped and treated as data.
- Current Claude models do not accept sampling parameters such as temperature, so consistency comes from a fixed effort level, the rubric and the schema.

## Running it for free

**A Claude subscription (Free, Pro or Max) does not power this site.** A deployed website calls an AI *API* with a key that belongs to whoever runs the site, and API usage is billed separately from a chat subscription. So the site keeps working, or not, independently of any subscription. To run it at no cost, use a provider with a free tier:

| Option | Set in `.env.local` | Notes |
| --- | --- | --- |
| **Recommended: Gemini + Groq** | `AI_PROVIDER=gemini`, `GEMINI_API_KEY=…` (from Google AI Studio)<br>`TRANSCRIPTION_PROVIDER=groq`, `GROQ_API_KEY=…` (from console.groq.com) | Gemini's free tier gives a strong model with long output, so the full A–H reports fit. Groq's free Whisper gives the word timestamps Speaking needs. |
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
- every Listening reference points to a real script line with an audio timestamp.

### Regenerating audio

Audio is produced with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (Apache 2.0 weights). Download `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` into `scripts/tts-models/`, install `pip install kokoro-onnx soundfile`, make sure `ffmpeg` is on your PATH, then:

```bash
python scripts/generate-listening-audio.py lib/tests/data/listening-1.script.json
node --import ./tests/register.mjs scripts/export-speaking-lines.mjs speaking-1 > scripts/.audio-build/speaking-1.json
python scripts/generate-speaking-audio.py scripts/.audio-build/speaking-1.json
```

The listening script regenerates `lib/tests/data/listening-1.timings.json`, which links questions to audio timestamps.

## Known limitations

- One complete test per module (two Writing sets). Listening audio is synthetic and about 17 minutes long, shorter than the real 30 minutes.
- Raw-to-band tables are indicative, not calibrated for these tests.
- AI bands are not validated against certified examiners. Free models are likely to be less accurate than the default.
- Speaking recordings live only in the open tab; reloading during the Speaking test loses them (the page warns before unload).
- Rate limiting is in-memory and per instance.
