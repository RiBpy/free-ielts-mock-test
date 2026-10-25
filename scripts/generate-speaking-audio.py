"""
Generate examiner audio for a Speaking test with Kokoro TTS.

Usage:
  node --import ./tests/register.mjs scripts/export-speaking-lines.mjs speaking-1 > scripts/.audio-build/speaking-1.json
  python scripts/generate-speaking-audio.py scripts/.audio-build/speaking-1.json

Writes public/audio/<test-id>/<line-id>.mp3
"""
import json
import os
import subprocess
import sys

import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.environ.get("TTS_MODELS_DIR", os.path.join(ROOT, "scripts", "tts-models"))
VOICE = "bm_george"


def main(path):
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    kokoro = Kokoro(os.path.join(MODELS, "kokoro-v1.0.int8.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    out_dir = os.path.join(ROOT, "public", "audio", data["id"])
    build_dir = os.path.join(ROOT, "scripts", ".audio-build")
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(build_dir, exist_ok=True)
    for line in data["lines"]:
        samples, sr = kokoro.create(line["text"], voice=VOICE, speed=0.95, lang="en-gb")
        wav = os.path.join(build_dir, f"{line['id']}.wav")
        sf.write(wav, samples, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-b:a", "64k", os.path.join(out_dir, f"{line['id']}.mp3")], check=True)
        print(line["id"], flush=True)


if __name__ == "__main__":
    main(sys.argv[1])
