r"""Transcribe each engine's output with Whisper and report word error rate against the script.
Run with the qwen env (has whisper + librosa):  python score_wer.py <outputs>\<voice>"""
import json
import re
import sys
from pathlib import Path

import librosa
import whisper


def norm(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()


def wer(ref, hyp):
    d = list(range(len(hyp) + 1))
    for i, rw in enumerate(ref, 1):
        prev, d[0] = d[:], i
        for j, hw in enumerate(hyp, 1):
            d[j] = min(prev[j] + 1, d[j - 1] + 1, prev[j - 1] + (rw != hw))
    return d[-1] / max(len(ref), 1)


voice_dir = Path(sys.argv[1])
model = whisper.load_model("small")
for t in sorted(voice_dir.glob("*/timings.json")):
    info = json.loads(t.read_text(encoding="utf-8"))
    scores = []
    for it in info["items"]:
        audio, _ = librosa.load(str(t.parent / it["file"]), sr=16000)
        heard = model.transcribe(audio, language="en")["text"].strip()
        w = wer(norm(it["text"]), norm(heard))
        it["heard"], it["wer"] = heard, round(w, 3)
        scores.append(w)
        if w > 0.1:
            print(f"  {info['engine']} line {it['line']} WER {w:.2f}: {heard}")
    t.write_text(json.dumps(info, indent=2), encoding="utf-8")
    print(f"{info['engine']}: mean WER {sum(scores) / len(scores):.3f}")
