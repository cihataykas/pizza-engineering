# /// script
# requires-python = "==3.10.*"
# dependencies = [
#   "kokoro==0.9.4",
#   "soundfile>=0.12",
#   "torch==2.14.1",
#   "transformers==5.20.2",
#   "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl",
# ]
# ///
"""Reads the lines from stdin and writes one English voice track per episode.

Run it with `npm run voice`. The model (Kokoro-82M, Apache 2.0) runs on this
computer. Kokoro is fragile about versions, so they are fixed above: with Python
3.12 it does not start. Each spoken line is kept in a cache, so only changed lines are made again.
"""

import hashlib
import json
import sys
import warnings

import numpy as np
import soundfile as sf

from tracks import root, trim, write_tracks

VOICE = "af_heart"
RATE = 24_000

# How to say words that the model gets wrong. The part in brackets is IPA.
SAY = {
    "CI/CD": "[CI/CD](/sˌi ˈI sˌi dˈi/)",
    "iOS": "[iOS](/ˌI ˌO ˈɛs/)",
    "Funghi": "[Funghi](/fˈuŋɡi/)",
    "nginx": "[nginx](/ˈɛnʤən ˈɛks/)",
    "DNS": "[DNS](/dˌi ˌɛn ˈɛs/)",
    "CDN": "[CDN](/sˌi dˌi ˈɛn/)",
    "TTL": "[TTL](/tˌi tˌi ˈɛl/)",
    "Efe": "[Efe](/ˈɛfeɪ/)",
    "A/B": "A B",
    "LLM": "[LLM](/ˌɛl ˌɛl ˈɛm/)",
    "MCP": "[MCP](/ˌɛm sˌi pˈi/)",
    "RAG": "[RAG](/ɹˈæɡ/)",
    "Evals": "[Evals](/ˈivˌælz/)",
    "evals": "[evals](/ˈivˌælz/)",
    "401": "four oh one",
    "403": "four oh three",
    "429": "four twenty-nine",
}

cache = root / "node_modules/.cache/voice"
cache.mkdir(parents=True, exist_ok=True)
_pipeline = None


def pipeline():
    """Loads the model only when there is something new to say."""
    global _pipeline
    if _pipeline is None:
        warnings.filterwarnings("ignore")
        from kokoro import KPipeline

        _pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    return _pipeline


def speak(text: str) -> np.ndarray:
    for word, spoken in SAY.items():
        text = text.replace(word, spoken)
    file = cache / f"{hashlib.sha256(f'{VOICE}|{text}'.encode()).hexdigest()[:20]}.wav"
    if not file.exists():
        parts = [result.audio.numpy() for result in pipeline()(text, voice=VOICE)]
        sf.write(file, trim(np.concatenate(parts), RATE), RATE)
    return sf.read(file, dtype="float32")[0]


lines = json.load(sys.stdin)
for line in lines:
    line["audio"] = speak(line["text"])
write_tracks(lines, RATE, root / "public/voice", root / "src/player/voice.json")
