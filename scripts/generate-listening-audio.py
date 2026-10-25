"""
Generate Listening audio from a script JSON using the Kokoro TTS model
(Apache-2.0 weights, https://github.com/thewh1teagle/kokoro-onnx).

Usage:
  pip install kokoro-onnx soundfile
  # download kokoro-v1.0.int8.onnx and voices-v1.0.bin into scripts/tts-models/
  python scripts/generate-listening-audio.py lib/tests/data/listening-1.script.json

Outputs:
  public/audio/<test-id>/<part-id>.mp3      (requires ffmpeg on PATH)
  lib/tests/data/<test-id>.timings.json     (start time of every line, in seconds)
"""
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.environ.get("TTS_MODELS_DIR", os.path.join(ROOT, "scripts", "tts-models"))
GAP_SAME_SPEAKER = 0.35
GAP_NEW_SPEAKER = 0.6
SPEED = 0.95  # slightly slower than default, closer to exam delivery


def lang_for(voice):
    return "en-gb" if voice.startswith("b") else "en-us"


def main(script_path):
    with open(script_path, encoding="utf-8") as f:
        script = json.load(f)
    test_id = script["id"]
    kokoro = Kokoro(os.path.join(MODELS, "kokoro-v1.0.int8.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    out_dir = os.path.join(ROOT, "public", "audio", test_id)
    build_dir = os.path.join(ROOT, "scripts", ".audio-build")
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(build_dir, exist_ok=True)

    timings = {"id": test_id, "parts": {}}
    for part in script["parts"]:
        sr = 24000
        chunks = []
        cursor = 0.0
        last_speaker = None
        lines = {}
        for line in part["lines"]:
            if "pause" in line:
                n = int(line["pause"] * sr)
                chunks.append(np.zeros(n, dtype=np.float32))
                cursor += n / sr
                last_speaker = None
                continue
            if last_speaker is not None:
                gap = GAP_SAME_SPEAKER if line["speaker"] == last_speaker else GAP_NEW_SPEAKER
                n = int(gap * sr)
                chunks.append(np.zeros(n, dtype=np.float32))
                cursor += n / sr
            samples, sr = kokoro.create(line["text"], voice=line["voice"], speed=SPEED, lang=lang_for(line["voice"]))
            lines[line["id"]] = round(cursor, 2)
            chunks.append(samples.astype(np.float32))
            cursor += len(samples) / sr
            last_speaker = line["speaker"]
            print(f"{part['id']} {line['id']} @ {lines[line['id']]:.1f}s", flush=True)
        audio = np.concatenate(chunks)
        wav_path = os.path.join(build_dir, f"{test_id}-{part['id']}.wav")
        sf.write(wav_path, audio, sr)
        mp3_path = os.path.join(out_dir, f"{part['id']}.mp3")
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-ac", "1", "-ar", "24000", "-b:a", "64k", mp3_path],
            check=True,
        )
        timings["parts"][part["id"]] = {
            "src": f"/audio/{test_id}/{part['id']}.mp3",
            "duration": round(len(audio) / sr, 2),
            "lines": lines,
        }

    timings_path = os.path.join(ROOT, "lib", "tests", "data", f"{test_id}.timings.json")
    with open(timings_path, "w", encoding="utf-8") as f:
        json.dump(timings, f, indent=2)
    print("wrote", timings_path)


if __name__ == "__main__":
    main(sys.argv[1])
