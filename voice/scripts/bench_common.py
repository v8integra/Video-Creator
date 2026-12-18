"""Shared helpers for the engine runners. Standard library only."""
import argparse
import json
import time
from pathlib import Path


def parse_args(engine: str):
    p = argparse.ArgumentParser(description=f"Generate test lines with {engine}")
    p.add_argument("--voice", required=True, help="Path to reference .wav (a .txt transcript with the same name is used if present)")
    p.add_argument("--lines", required=True, help="Text file, one passage per line")
    p.add_argument("--out", required=True, help="Output root folder")
    p.add_argument("--seed", type=int, default=1234)
    args = p.parse_args()
    args.voice = Path(args.voice).resolve()
    txt = args.voice.with_suffix(".txt")
    args.ref_text = txt.read_text(encoding="utf-8").strip() if txt.exists() else None
    args.out_dir = Path(args.out).resolve() / args.voice.stem / engine
    args.out_dir.mkdir(parents=True, exist_ok=True)
    args.engine = engine
    return args


def read_lines(path):
    lines = []
    for raw in Path(path).read_text(encoding="utf-8").splitlines():
        s = raw.strip()
        if s and not s.startswith("#"):
            lines.append(s)
    return lines


def audio_seconds(path):
    try:  # soundfile handles float WAVs (Chatterbox writes those); wave only reads PCM
        import soundfile
        return soundfile.info(str(path)).duration
    except Exception:
        pass
    import wave
    try:
        with wave.open(str(path), "rb") as w:
            return w.getnframes() / float(w.getframerate())
    except Exception:
        return None


class Timer:
    """Records load time and per-line generation time, writes timings.json."""

    def __init__(self, args):
        self.args = args
        self.t0 = time.perf_counter()
        self.load_s = None
        self.items = []

    def loaded(self):
        self.load_s = time.perf_counter() - self.t0
        print(f"[{self.args.engine}] model loaded in {self.load_s:.1f}s", flush=True)

    def run(self, idx, text, fn):
        path = self.args.out_dir / f"line_{idx:02d}.wav"
        t = time.perf_counter()
        fn(text, path)
        gen = time.perf_counter() - t
        dur = audio_seconds(path)
        rtf = (gen / dur) if dur else None
        self.items.append({"line": idx, "text": text, "file": path.name, "gen_s": round(gen, 2),
                           "audio_s": round(dur, 2) if dur else None, "rtf": round(rtf, 3) if rtf else None})
        print(f"[{self.args.engine}] line {idx}: {gen:.1f}s for {dur or 0:.1f}s audio", flush=True)

    def finish(self):
        import torch
        peak = torch.cuda.max_memory_allocated() / 2**30 if torch.cuda.is_available() else None
        info = {"engine": self.args.engine, "voice": self.args.voice.name, "load_s": round(self.load_s or 0, 1),
                "peak_vram_gb": round(peak, 2) if peak else None, "items": self.items}
        (self.args.out_dir / "timings.json").write_text(json.dumps(info, indent=2), encoding="utf-8")
        print(f"[{self.args.engine}] done. peak VRAM {info['peak_vram_gb']} GB -> {self.args.out_dir}", flush=True)
