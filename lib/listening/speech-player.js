import { buildTimeline, NARRATOR } from "./speech-timeline";
import { assignVoices, speechSupported, voicesReady } from "./browser-voices";

const TICK_MS = 200;
const RATE = 0.95;

/**
 * Plays one Listening part with the browser's speech synthesis. It mimics the
 * parts of HTMLAudioElement that ListeningRunner uses (play, pause,
 * currentTime, volume, ended), so the exam logic is the same for recorded and
 * synthesised audio. Time is estimated per sentence: seeking or resuming
 * restarts the current sentence from its beginning.
 *
 * handlers is a ref: { current: { onTimeUpdate, onEnded, onPlay, onPause, onBlocked } }
 */
export class SpeechPlayer {
  constructor(handlers) {
    this.handlers = handlers;
    this.items = [];
    this.duration = 0;
    this.time = 0;
    this.index = 0;
    this.playing = false;
    this.ended = false;
    this.volume = 1;
    this.voices = null;
    this.speakers = [];
    this.timer = null;
    this.run = 0; // bumps whenever playback is interrupted, so stale callbacks are ignored
  }

  emit(name, ...args) {
    this.handlers.current?.[name]?.(...args);
  }

  load(part) {
    this.stopSpeech();
    const { items, duration } = buildTimeline(part);
    this.items = items;
    this.duration = duration;
    this.voices = null;
    const seen = new Map([[NARRATOR, "female"]]);
    for (const l of part.lines) if (l.speaker && !seen.has(l.speaker)) seen.set(l.speaker, l.gender ?? "female");
    this.speakers = [...seen].map(([name, gender]) => ({ name, gender }));
    this.ended = false;
    this.seekTo(0);
  }

  get currentTime() {
    return this.time;
  }

  set currentTime(t) {
    this.seekTo(t);
  }

  play() {
    if (!speechSupported()) return Promise.reject(Object.assign(new Error("Speech synthesis is not supported"), { name: "NotSupportedError" }));
    if (this.playing || this.ended) return Promise.resolve();
    this.playing = true;
    this.emit("onPlay");
    return voicesReady().then(() => {
      if (!this.playing) return;
      this.voices ??= assignVoices(this.speakers);
      this.startItem(this.time - (this.items[this.index]?.start ?? 0));
      clearInterval(this.timer);
      this.timer = setInterval(() => this.tick(), TICK_MS);
    });
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this.timer);
    this.stopSpeech();
    this.seekTo(this.time);
    this.emit("onPause");
  }

  /** Stop everything; the player can still be loaded and played again. */
  destroy() {
    this.playing = false;
    clearInterval(this.timer);
    this.stopSpeech();
  }

  stopSpeech() {
    this.run += 1;
    if (speechSupported() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
  }

  seekTo(t) {
    const target = Math.max(0, Math.min(t, this.duration));
    let i = this.items.findIndex((it) => it.start + it.duration > target);
    if (i < 0) i = this.items.length;
    this.index = i;
    const item = this.items[i];
    // A sentence can only be restarted from its beginning.
    this.time = item && item.kind === "speech" ? item.start : target;
    if (this.playing) {
      this.stopSpeech();
      this.startItem(this.time - (item?.start ?? 0));
    }
    this.emit("onTimeUpdate");
  }

  startItem(offset = 0) {
    const item = this.items[this.index];
    if (!item) return this.finish();
    this.itemStartedAt = performance.now() - offset * 1000;
    this.spoken = item.kind === "pause";
    if (item.kind === "speech") this.speak(item);
  }

  speak(item) {
    const run = this.run;
    const u = new SpeechSynthesisUtterance(item.text);
    const v = this.voices?.[item.speaker];
    if (v?.voice) u.voice = v.voice;
    u.lang = v?.voice?.lang ?? "en-GB";
    u.pitch = v?.pitch ?? 1;
    u.rate = RATE;
    u.volume = this.volume;
    u.onend = () => {
      if (run === this.run) this.spoken = true;
    };
    u.onerror = (e) => {
      if (run !== this.run) return;
      if (e.error === "not-allowed") {
        this.playing = false;
        clearInterval(this.timer);
        this.seekTo(item.start);
        this.emit("onBlocked");
        this.emit("onPause");
      } else if (e.error !== "interrupted" && e.error !== "canceled") {
        this.spoken = true; // skip a sentence the browser cannot say
      }
    };
    window.speechSynthesis.speak(u);
  }

  tick() {
    if (!this.playing) return;
    const item = this.items[this.index];
    if (!item) return this.finish();
    const elapsed = (performance.now() - this.itemStartedAt) / 1000;
    const end = item.start + item.duration;
    // Browsers occasionally drop an utterance without an end or error event; never wait forever.
    const stalled = item.kind === "speech" && elapsed > item.duration * 3 + 4;
    if (item.kind === "pause" ? elapsed >= item.duration : this.spoken || stalled) {
      this.index += 1;
      this.time = end;
      this.startItem();
    } else {
      // Hold just before the end of a sentence that is taking longer than estimated.
      this.time = Math.min(item.start + elapsed, end - 0.05);
    }
    this.emit("onTimeUpdate");
  }

  finish() {
    this.playing = false;
    this.ended = true;
    clearInterval(this.timer);
    this.time = this.duration;
    this.emit("onTimeUpdate");
    this.emit("onPause");
    this.emit("onEnded");
  }
}
