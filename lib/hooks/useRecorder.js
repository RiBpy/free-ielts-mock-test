"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const PREFERRED_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];

export function recordingSupported() {
  return typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== "undefined";
}

function pickMimeType() {
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) return "";
  return PREFERRED_TYPES.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

function describeError(err) {
  switch (err?.name) {
    case "NotAllowedError":
    case "SecurityError":
      return { code: "denied", message: "Microphone access was blocked. Allow microphone access for this site in your browser settings, then try again." };
    case "NotFoundError":
    case "OverconstrainedError":
      return { code: "no-device", message: "No microphone was found. Connect a microphone and try again." };
    case "NotReadableError":
      return { code: "busy", message: "Your microphone is being used by another application, or the system blocked it." };
    default:
      return { code: "failed", message: "The microphone could not be started." };
  }
}

/**
 * MediaRecorder wrapper. One microphone stream is opened on request and
 * reused; each start()/stop() pair produces one recording.
 * Recordings stay in memory in this tab and are never uploaded here.
 */
export function useRecorder() {
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const startedAtRef = useRef(0);
  const limitTimer = useRef(null);
  const resolveRef = useRef(null);
  const analyserRef = useRef(null);
  const [permission, setPermission] = useState("unknown"); // unknown | requesting | granted | error
  const [error, setError] = useState(null);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);

  // Assume support until mounted, so server and client render the same markup.
  const [supported, setSupported] = useState(true);
  useEffect(() => setSupported(recordingSupported()), []);

  const requestPermission = useCallback(async () => {
    if (!recordingSupported()) {
      setPermission("error");
      setError({ code: "unsupported", message: "This browser cannot record audio. Use a recent version of Chrome, Edge, Firefox or Safari." });
      return false;
    }
    if (streamRef.current) return true;
    setPermission("requesting");
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      streamRef.current = stream;
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        analyserRef.current = { ctx, analyser, data: new Uint8Array(analyser.fftSize) };
      } catch {
        // Level meter is optional.
      }
      setPermission("granted");
      return true;
    } catch (err) {
      setPermission("error");
      setError(describeError(err));
      return false;
    }
  }, []);

  // Elapsed time and input level while recording.
  useEffect(() => {
    if (!recording) return;
    let raf;
    const tick = () => {
      setElapsed((Date.now() - startedAtRef.current) / 1000);
      const a = analyserRef.current;
      if (a) {
        a.analyser.getByteTimeDomainData(a.data);
        let peak = 0;
        for (const v of a.data) peak = Math.max(peak, Math.abs(v - 128));
        setLevel(peak / 128);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [recording]);

  const stop = useCallback(() => {
    clearTimeout(limitTimer.current);
    const r = recorderRef.current;
    if (r && r.state !== "inactive") r.stop();
  }, []);

  /** Start recording. Resolves with { blob, url, mimeType, duration } when stopped. */
  const start = useCallback(
    async (maxSeconds) => {
      const ok = await requestPermission();
      if (!ok) return null;
      if (recorderRef.current?.state === "recording") return null;
      const mimeType = pickMimeType();
      let recorder;
      try {
        recorder = new MediaRecorder(streamRef.current, mimeType ? { mimeType } : undefined);
      } catch {
        setError({ code: "failed", message: "Recording could not be started in this browser." });
        return null;
      }
      analyserRef.current?.ctx.resume?.();
      chunksRef.current = [];
      recorderRef.current = recorder;
      recorder.ondataavailable = (e) => e.data?.size && chunksRef.current.push(e.data);
      const done = new Promise((resolve) => (resolveRef.current = resolve));
      recorder.onstop = () => {
        setRecording(false);
        setLevel(0);
        const duration = (Date.now() - startedAtRef.current) / 1000;
        const type = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        resolveRef.current?.(blob.size > 0 ? { blob, url: URL.createObjectURL(blob), mimeType: type, duration } : { error: "empty", duration });
      };
      recorder.onerror = () => {
        setError({ code: "failed", message: "Recording failed. Please try again." });
      };
      // If the microphone is unplugged mid-answer, stop cleanly.
      streamRef.current.getAudioTracks().forEach((t) => (t.onended = () => stop()));
      startedAtRef.current = Date.now();
      setElapsed(0);
      setError(null);
      recorder.start(1000);
      setRecording(true);
      if (maxSeconds) limitTimer.current = setTimeout(stop, maxSeconds * 1000);
      return done;
    },
    [requestPermission, stop],
  );

  const release = useCallback(() => {
    stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current?.ctx.close?.();
    analyserRef.current = null;
    setPermission("unknown");
  }, [stop]);

  useEffect(() => () => release(), [release]);

  return { supported, permission, error, recording, elapsed, level, requestPermission, start, stop, release };
}
