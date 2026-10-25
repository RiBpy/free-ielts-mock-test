import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTimeline, splitForSpeech } from "@/lib/listening/speech-timeline";
import { SpeechPlayer } from "@/lib/listening/speech-player";

// A stand-in for the browser's speechSynthesis: each utterance "finishes" after a few milliseconds.
function fakeSpeech({ block = false } = {}) {
  const spoken = [];
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => [{ name: "Microsoft Libby Online (Natural)", lang: "en-GB" }, { name: "Google UK English Male", lang: "en-GB" }],
    addEventListener() {},
    removeEventListener() {},
    cancel() {
      synth.speaking = false;
    },
    speak(u) {
      spoken.push(u);
      synth.speaking = true;
      setTimeout(() => {
        synth.speaking = false;
        if (block) u.onerror?.({ error: "not-allowed" });
        else u.onend?.();
      }, 5);
    },
  };
  globalThis.window = { speechSynthesis: synth, SpeechSynthesisUtterance: class {}, matchMedia: () => ({ matches: false }) };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  return spoken;
}

const PART = {
  lines: [
    { speaker: "Narrator", gender: "female", text: "Part 1. Listen carefully." },
    { pause: 0.3 },
    { speaker: "Agent", gender: "female", text: "Hello, how can I help?" },
    { speaker: "Caller", gender: "male", text: "I'd like to book a table." },
  ],
};

function handlers() {
  const events = [];
  const ref = { current: {} };
  for (const name of ["onTimeUpdate", "onEnded", "onPlay", "onPause", "onBlocked"]) ref.current[name] = () => events.push(name);
  return { ref, events };
}

test("long text is split into chunks short enough for every browser", () => {
  const long = `${"word, ".repeat(60)}end. Second sentence here.`;
  const chunks = splitForSpeech(long);
  assert.ok(chunks.length > 2);
  assert.ok(chunks.every((c) => c.length <= 200));
  assert.equal(chunks.join(" ").replace(/\s+/g, " "), long.replace(/\s+/g, " "));
  const { items, duration } = buildTimeline(PART);
  assert.deepEqual(items.map((i) => i.kind), ["speech", "pause", "speech", "pause", "speech"]);
  assert.ok(duration > 3);
});

test("the speech player plays a part to the end, with voices by gender", async () => {
  const spoken = fakeSpeech();
  const { ref, events } = handlers();
  const p = new SpeechPlayer(ref);
  p.load(PART);
  await p.play();
  await new Promise((resolve) => {
    ref.current.onEnded = resolve;
  });
  assert.ok(p.ended);
  assert.equal(p.currentTime, p.duration);
  assert.deepEqual(spoken.map((u) => u.text), PART.lines.filter((l) => l.text).map((l) => l.text));
  assert.equal(spoken[2].voice.name, "Google UK English Male");
  assert.ok(events.includes("onPlay") && events.includes("onPause"));
  p.destroy();
});

test("seeking snaps to the start of a sentence, and pausing stops speech", async () => {
  fakeSpeech();
  const { ref } = handlers();
  const p = new SpeechPlayer(ref);
  p.load(PART);
  const third = buildTimeline(PART).items[2];
  p.currentTime = third.start + 0.5;
  assert.equal(p.currentTime, third.start);
  await p.play();
  p.pause();
  assert.equal(p.playing, false);
  p.destroy();
});

test("a blocked speech request asks for a click instead of failing silently", async () => {
  fakeSpeech({ block: true });
  const { ref, events } = handlers();
  const p = new SpeechPlayer(ref);
  p.load(PART);
  await p.play();
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(events.includes("onBlocked"));
  assert.equal(p.playing, false);
  assert.equal(p.currentTime, 0);
  p.destroy();
});
