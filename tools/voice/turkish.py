# /// script
# requires-python = "==3.12.*"
# dependencies = [
#   "mlx-audio==0.6.13",
#   "mlx-whisper==0.4.3",
#   "numpy",
#   "soundfile>=0.12",
# ]
# ///
"""Reads the lines from stdin and writes one Turkish voice track per episode.

Run it with `npm run voice -- tr`. It needs a Mac with an Apple chip. The model (VoxCPM2, Apache 2.0) runs on this
computer and speaks with the voice in reference.wav, which is the English narrator. It does not say a line well
every time, so a second model (Whisper) listens to each one, and a bad one is said again. All lines take some
hours. Each one is kept in a cache, so it can be stopped, and only changed lines are made again.
"""

import difflib
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

from tracks import LEAD, TAIL, root, trim, write_tracks
from turkish_text import spoken

RATE = 48_000
VOICE = "mlx-community/VoxCPM2-bf16"
EAR = "mlx-community/whisper-large-v3-turbo"
SEEDS = [7, 21, 42, 99]
FASTEST = 1.2  # a line that is too long is played a little faster, but never more than this
GOOD = 0.93  # how alike the line and what was heard must be

cache = root / "node_modules/.cache/voice-tr"
cache.mkdir(parents=True, exist_ok=True)
_model = None


def plain(text: str) -> str:
    text = spoken(text).replace("İ", "i").replace("I", "ı").lower()
    return re.sub(r"\W", "", text.translate(str.maketrans("âîû", "aiu")))


def listen(file: Path, text: str) -> tuple[float, str]:
    """How alike the line and what is heard are, from 0 to 1."""
    import mlx_whisper

    heard = mlx_whisper.transcribe(str(file), path_or_hf_repo=EAR, language="tr")["text"].strip()
    alike = [difflib.SequenceMatcher(None, plain(said), plain(heard), autojunk=False).ratio() for said in (text, spoken(text))]
    return max(alike) if heard else 0.0, heard


def say(text: str, seed: int) -> np.ndarray:
    global _model
    import mlx.core as mx
    from mlx_audio.tts import load_model

    if _model is None:
        _model = load_model(VOICE)
    mx.random.seed(seed)
    parts = _model.generate(text=spoken(text), ref_audio=str(Path(__file__).with_name("reference.wav")), inference_timesteps=10)
    audio = np.concatenate([np.array(part.audio, dtype="float32").reshape(-1) for part in parts])
    mx.clear_cache()
    return trim(audio, _model.sample_rate)


def speak(line: dict) -> np.ndarray:
    text, room = line["text"], line["seconds"] - LEAD - TAIL
    file = cache / f"{hashlib.sha256(f'voxcpm2|{spoken(text)}'.encode()).hexdigest()[:20]}.wav"
    if not file.exists():
        best = None
        attempt = cache / "attempt.wav"
        for seed in SEEDS:
            audio = say(text, seed)
            sf.write(attempt, audio, RATE)
            alike, heard = listen(attempt, text)
            speed = len(audio) / RATE / room
            value = alike - max(0, speed - FASTEST)
            if best is None or value > best[0]:
                best = (value, audio, alike, heard)
            if alike >= GOOD and speed <= FASTEST:
                break
        sf.write(file, best[1], RATE)
        file.with_suffix(".json").write_text(json.dumps({"text": text, "heard": best[3], "score": round(best[2], 3)}, ensure_ascii=False))
    audio = sf.read(file, dtype="float32")[0]
    speed = len(audio) / RATE / room
    return faster(audio, speed * 1.005) if 1 < speed <= FASTEST else audio


def faster(audio: np.ndarray, speed: float) -> np.ndarray:
    """Faster, but not higher."""
    raw = ["-f", "f32le", "-ar", str(RATE), "-ac", "1"]
    command = ["ffmpeg", "-v", "error", *raw, "-i", "-", "-filter:a", f"atempo={speed:.4f}", *raw, "-"]
    return np.frombuffer(subprocess.run(command, input=audio.tobytes(), stdout=subprocess.PIPE, check=True).stdout, dtype="float32")


lines = json.load(sys.stdin)
for number, line in enumerate(lines, 1):
    line["audio"] = speak(line)
    if number % 50 == 0:
        print(f"{number} of {len(lines)} lines", flush=True)
write_tracks(lines, RATE, root / "public/voice/tr", root / "src/player/voice.tr.json")
