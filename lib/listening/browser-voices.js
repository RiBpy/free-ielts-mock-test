import { estimateSeconds } from "./speech-timeline";

/**
 * Choosing browser speech-synthesis voices for AI-generated tests. Browsers do
 * not report a voice's gender, so it is guessed from common voice names; when
 * there are too few voices, speakers share one with a different pitch.
 */

const FEMALE = /female|zira|hazel|susan|libby|sonia|maisie|jenny|aria|ava|samantha|karen|moira|tessa|serena|kate|fiona|victoria|allison|joanna|emma|amy|natasha|clara|mia|olivia|ana\b|michelle|google us english|google uk english female/i;
const MALE = /\bmale\b|david|george|ryan|guy|mark|daniel|thomas|oliver|arthur|alex\b|fred|james|brian|eric|liam|william|tony|christopher|roger|steffan|google uk english male/i;

export const speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

function genderOf(voice) {
  if (FEMALE.test(voice.name)) return "female";
  if (MALE.test(voice.name)) return "male";
  return null;
}

function score(voice) {
  let s = 0;
  if (/^en[-_]GB/i.test(voice.lang)) s += 3;
  else if (/^en[-_](US|AU|IE|NZ|CA)/i.test(voice.lang)) s += 2;
  if (/natural|online|neural|premium|enhanced/i.test(voice.name)) s += 4;
  return s;
}

export function englishVoices() {
  if (!speechSupported()) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => /^en([-_]|$)/i.test(v.lang))
    .sort((a, b) => score(b) - score(a));
}

/** Resolves once the browser has loaded its voice list (or after a short wait). */
export function voicesReady(timeoutMs = 1500) {
  if (!speechSupported()) return Promise.resolve([]);
  if (window.speechSynthesis.getVoices().length) return Promise.resolve(englishVoices());
  return new Promise((resolve) => {
    const done = () => {
      window.speechSynthesis.removeEventListener("voiceschanged", done);
      resolve(englishVoices());
    };
    window.speechSynthesis.addEventListener("voiceschanged", done);
    setTimeout(done, timeoutMs);
  });
}

/**
 * Give each speaker a voice: { [speaker]: { voice, pitch } }.
 * speakers: [{ name, gender }], in order of appearance (the narrator first).
 */
export function assignVoices(speakers) {
  const voices = englishVoices();
  const used = new Map();
  const result = {};
  for (const { name, gender } of speakers) {
    const matching = voices.filter((v) => genderOf(v) === gender);
    const pool = matching.length ? matching : voices;
    const voice = pool.find((v) => !used.has(v)) ?? pool[0] ?? null;
    const shared = voice ? used.get(voice) ?? 0 : 0;
    if (voice) used.set(voice, shared + 1);
    // Without a matching voice, pitch suggests the speaker's gender; a shared voice is shifted so speakers stay distinct.
    const base = matching.length ? 1 : gender === "male" ? 0.8 : 1.15;
    result[name] = { voice, pitch: Math.min(2, Math.max(0.5, base + (shared % 2 ? -0.15 : shared ? 0.15 : 0))) };
  }
  return result;
}

/** Speak one piece of text. Resolves when it finishes, fails, or is cancelled. */
export function speakText(text, { gender = "female", rate = 0.95, volume = 1, onBlocked } = {}) {
  if (!speechSupported()) return Promise.resolve();
  return voicesReady().then(
    () =>
      new Promise((resolve) => {
        const { voice, pitch } = assignVoices([{ name: "_", gender }])._;
        const u = new SpeechSynthesisUtterance(text);
        if (voice) u.voice = voice;
        u.lang = voice?.lang ?? "en-GB";
        u.pitch = pitch;
        u.rate = rate;
        u.volume = volume;
        // Browsers occasionally drop an utterance without an end or error event; never wait forever.
        const watchdog = setTimeout(resolve, (estimateSeconds(text) * 3 + 4) * 1000);
        const done = () => {
          clearTimeout(watchdog);
          resolve();
        };
        u.onend = done;
        u.onerror = (e) => {
          if (e.error === "not-allowed") onBlocked?.();
          done();
        };
        stopSpeaking();
        window.speechSynthesis.speak(u);
      }),
  );
}

export function stopSpeaking() {
  if (speechSupported() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
}
