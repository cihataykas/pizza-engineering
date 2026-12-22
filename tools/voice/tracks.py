"""Puts the spoken lines of every episode at their moments, and writes one sound file per episode."""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np

LEAD = 0.25  # silence before each line, so that the picture arrives first
TAIL = 0.35  # the least silence after it

root = Path(__file__).parents[2]


def trim(audio: np.ndarray, rate: int) -> np.ndarray:
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    pad = int(0.04 * rate)
    return audio[max(0, loud[0] - pad) : loud[-1] + 2 * pad]


def write_tracks(lines: list[dict], rate: int, folder: Path, manifest_file: Path) -> None:
    """Every line needs its `audio`. The manifest keeps what was said, so that a test sees when a line has changed."""
    episodes: dict[str, list[dict]] = {}
    for line in lines:
        episodes.setdefault(line["path"], []).append(line)

    too_long = [
        f"  {line['path']}  {line['id']}: {line['seconds']}s, needs {np.ceil(need * 2) / 2:g}s"
        for line in lines
        if (need := LEAD + len(line["audio"]) / rate + TAIL) > line["seconds"]
    ]
    if too_long:
        sys.exit("These lines need more time in their script.ts, or fewer words:\n" + "\n".join(too_long))

    manifest = {}
    for path, spoken in episodes.items():
        track = np.zeros(int(sum(line["seconds"] for line in spoken) * rate), dtype="float32")
        start = 0.0
        manifest[path] = []
        for line in spoken:
            at = int((start + LEAD) * rate)
            track[at : at + len(line["audio"])] = line["audio"]
            manifest[path].append({"id": line["id"], "start": start, "text": line["text"]})
            start += line["seconds"]
        track *= 0.89 / np.abs(track).max()

        file = folder / f"{path}.mp3"
        file.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-ar", "24000", "-b:a", "48k", "-map_metadata", "-1", file],
            input=track.tobytes(),
            check=True,
        )
        print(f"{path}  {start:g}s")

    manifest_file.write_text(json.dumps(manifest, indent=1, ensure_ascii=False) + "\n")
