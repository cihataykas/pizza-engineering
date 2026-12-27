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
import re
import subprocess
import sys
import warnings
from pathlib import Path

import numpy as np
import soundfile as sf

VOICE = "af_heart"
RATE = 24_000
LEAD = 0.25  # silence before each line, so that the picture arrives first
TAIL = 0.35  # the least silence after it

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
    "useEffect": "[useEffect](/jˌuz əfˈɛkt/)",
    "Memoization": "[Memoization](/mˌɛmOəzˈAʃən/)",
    "memoization": "[memoization](/mˌɛmOəzˈAʃən/)",
    "async/await": "[async await](/ˈAsˌɪŋk əwˈAt/)",
    "async": "[async](/ˈAsˌɪŋk/)",
    "structs": "[structs](/stɹˈʌkts/)",
    "struct": "[struct](/stɹˈʌkt/)",
    "Struct": "[Struct](/stɹˈʌkt/)",
    "Enums": "[Enums](/ˈinˌʌmz/)",
    "enum": "[enum](/ˈinˌʌm/)",
    "Node.js": "[Node.js](/nˈOd ʤˌA ˈɛs/)",
    "npm": "[npm](/ˌɛn pˌi ˈɛm/)",
    "Backpressure": "[Backpressure](/bˈækpɹˌɛʃəɹ/)",
    "backpressure": "[backpressure](/bˈækpɹˌɛʃəɹ/)",
    "SQLite": "[SQLite](/ˌɛs kjˌu ˌɛl ˈIt/)",
    "ViewModel": "[ViewModel](/vjˈu mˌɑdᵊl/)",
    "Coroutines": "[Coroutines](/kˈOɹuˌtinz/)",
    "coroutine": "[coroutine](/kˈOɹuˌtin/)",
    "ASP.NET": "[ASP.NET](/ˌA ˌɛs pˈi dˌɑt nˈɛt/)",
    ".NET": "[.NET](/dˌɑt nˈɛt/)",
    "C#": "[C#](/sˌi ʃˈɑɹp/)",
    "JIT": "[JIT](/ʤˈɪt/)",
    "LINQ": "[LINQ](/lˈɪŋk/)",
    "ToList": "[ToList](/tˌu lˈɪst/)",
    "UIKit": "[UIKit](/jˌu ˈI kˌɪt/)",
    "Quicksort": "[Quicksort](/kwˈɪksˌɔɹt/)",
    "quicksort": "[quicksort](/kwˈɪksˌɔɹt/)",
    "Edsger": "[Edsger](/ˈɛtsɡəɹ/)",
    "minute, A 4": "minute, [A](/ˈA/) 4",
    "reach A in": "reach [A](/ˈA/) in",
    "a trie:": "a [trie](/tɹˈI/):",
    "Trie": "[Trie](/tɹˈI/)",
    "Magherita": "[Magherita](/mˌɑɡəɹˈiTə/)",
    "Affogato": "[Affogato](/ˌɑfəɡˈɑTO/)",
    "Eva": "[Eva](/ˈivə/)",
    "capital A": "capital [A](/ˈA/)",
    ", a is the step": ", [a](/ˈA/) is the step",
    "01000001": "zero one zero zero zero zero zero one",
    "01101": "zero one one zero one",
    "2 × 2 × 3": "2 times 2 times 3",
    "2¹⁰": "two to the power of ten",
    "2⁴": "two to the power of four",
    "log₂ 16": "log base two of 16",
    "y = f(x)": "y equals f of x",
    "y = ax + b": "y equals [a](/ˈA/) x plus b",
    "−1": "minus 1",
    "sin and cos": "[sin](/sˈIn/) and [cos](/kˈOz/)",
    "Boole.": "[Boole](/bˈul/).",
    "Bézier": "[Bézier](/bˈɛziˌA/)",
    "Renault": "[Renault](/ɹənˈO/)",
    "fr33": "[fr33](/fɹˈi/)",
    "pizza123": "pizza one two three",
    "SyntaxError": "syntax error",
    "ReferenceError": "reference error",
    "TypeError": "type error",
    "RangeError": "range error",
    "OvenTooHotError": "oven too hot error",
    "Promise.all": "promise dot all",
    "allSettled": "all settled",
    "Napoil": "[Napoil](/nəpˈYl/)",
    "Vite": "[Vite](/vˈit/)",
    "Webpack": "[Webpack](/wˈɛbpˌæk/)",
    "nonce": "[nonce](/nˈɑns/)",
    "HttpOnly": "HTTP only",
    "SameSite": "same site",
    "pizza.example": "pizza dot example",
    "BGP": "[BGP](/bˌi ʤˌi pˈi/)",
    "NAT": "[NAT](/nˈæt/)",
    "QUIC": "[QUIC](/kwˈɪk/)",
    "TLS 1.3": "[TLS](/tˌi ˌɛl ˈɛs/) one point three",
    "IPv6": "[IPv6](/ˌI pˌi vˌi sˈɪks/)",
    "HTTP/2": "HTTP two",
    "HTTP/3": "HTTP three",
    "GET asks": "[GET](/ɡˈɛt/) asks",
    "POST sends": "[POST](/pˈOst/) sends",
    "DELETE takes": "[DELETE](/dəlˈit/) takes",
    "GET, 200, 404": "[GET](/ɡˈɛt/), two hundred, four oh four",
    "404": "four oh four",
    "401": "four oh one",
    "403": "four oh three",
    "429": "four twenty-nine",
}

# The longest word first. "struct" is not the start of "structured".
words = re.compile("(?:" + "|".join(map(re.escape, sorted(SAY, key=len, reverse=True))) + ")(?![a-z]{2})")

root = Path(__file__).parents[2]
cache = root / "node_modules/.cache/voice"
tracks = root / "public/voice"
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


def trim(audio: np.ndarray) -> np.ndarray:
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    pad = int(0.04 * RATE)
    return audio[max(0, loud[0] - pad) : loud[-1] + 2 * pad]


def speak(text: str) -> np.ndarray:
    text = words.sub(lambda match: SAY[match[0]], text)
    file = cache / f"{hashlib.sha256(f'{VOICE}|{text}'.encode()).hexdigest()[:20]}.wav"
    if not file.exists():
        parts = [result.audio.numpy() for result in pipeline()(text, voice=VOICE)]
        sf.write(file, trim(np.concatenate(parts)), RATE)
    return sf.read(file, dtype="float32")[0]


episodes: dict[str, list[dict]] = {}
for line in json.load(sys.stdin):
    line["audio"] = speak(line["text"])
    episodes.setdefault(line["path"], []).append(line)

too_long = [
    f"  {path}  {line['id']}: {line['seconds']}s, needs {np.ceil((need) * 2) / 2:g}s"
    for path, lines in episodes.items()
    for line in lines
    if (need := LEAD + len(line["audio"]) / RATE + TAIL) > line["seconds"]
]
if too_long:
    sys.exit("These lines need more time in their script.ts:\n" + "\n".join(too_long))

manifest = {}
for path, lines in episodes.items():
    track = np.zeros(int(sum(line["seconds"] for line in lines) * RATE), dtype="float32")
    start = 0.0
    manifest[path] = []
    for line in lines:
        at = int((start + LEAD) * RATE)
        track[at : at + len(line["audio"])] = line["audio"]
        manifest[path].append({"id": line["id"], "start": start, "text": line["text"]})
        start += line["seconds"]
    track *= 0.89 / np.abs(track).max()
    file = tracks / f"{path}.mp3"
    file.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "48k", "-map_metadata", "-1", file],
        input=track.tobytes(),
        check=True,
    )
    print(f"{path}  {start:g}s")

(root / "src/player/voice.json").write_text(json.dumps(manifest, indent=1, ensure_ascii=False) + "\n")
