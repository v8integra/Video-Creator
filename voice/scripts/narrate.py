r"""Script -> finished narration with your cloned voice (Qwen3-TTS).

  python narrate.py --script my_script.txt --voice myvoice

Output goes to  projects\<name>\ :
  <name>.wav        final narration (loudness-normalized, 48 kHz, 16-bit)
  <name>.srt        subtitles timed to the audio
  review.txt        chunks that failed the accuracy check after all retries (listen to these)
  paragraphs\       one WAV per paragraph (with --stems)
  chunks\           raw takes, reused on the next run

Re-running is incremental: only chunks whose text changed (or that you list with --redo) are regenerated.
"""
import argparse
import hashlib
import json
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf

from textprep import build_chunks, load_lexicon, words_for_scoring

ROOT = Path(__file__).resolve().parent.parent


# ---------------------------------------------------------------- helpers

def wer(ref, hyp):
    d = list(range(len(hyp) + 1))
    for i, rw in enumerate(ref, 1):
        prev, d[0] = d[:], i
        for j, hw in enumerate(hyp, 1):
            d[j] = min(prev[j] + 1, d[j - 1] + 1, prev[j - 1] + (rw != hw))
    return d[-1] / max(len(ref), 1)


def sha(*parts):
    h = hashlib.sha1()
    for p in parts:
        h.update(p if isinstance(p, bytes) else str(p).encode("utf-8"))
    return h.hexdigest()[:16]


def parse_redo(s):
    out = set()
    for part in filter(None, (s or "").replace(" ", "").split(",")):
        if "-" in part:
            a, b = part.split("-")
            out.update(range(int(a), int(b) + 1))
        else:
            out.add(int(part))
    return out


def trim_silence(wav, sr, top_db=40, pad=0.04):
    import librosa
    _, (a, b) = librosa.effects.trim(wav, top_db=top_db)
    p = int(pad * sr)
    return wav[max(0, a - p): min(len(wav), b + p)]


def limit(x, sr, ceiling_db=-1.0, attack=0.005, release=0.06):
    """Look-ahead peak limiter: keeps every sample under the ceiling with smooth gain changes."""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    ceiling = 10 ** (ceiling_db / 20)
    g = np.minimum(1.0, ceiling / np.maximum(np.abs(x), 1e-9))
    w = max(1, int(attack * sr))
    g = minimum_filter1d(g, size=2 * w + 1)         # reach full reduction before the peak arrives
    g = uniform_filter1d(g, size=w)                 # smooth attack without overshooting the peak
    r = max(1, int(release * sr))
    g = np.minimum(g, uniform_filter1d(minimum_filter1d(g, size=r), size=r))  # slower, smoother release
    return (x * g).astype(np.float32)


def fmt_ts(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def subtitle_cues(text, start, end, max_len=84):
    """Split a chunk's text into cues of <= max_len chars, timed proportionally to length."""
    words, cues, cur = text.split(), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > max_len:
            cues.append(cur); cur = w
        else:
            cur = f"{cur} {w}".strip()
        if cur.endswith((".", "!", "?")) and len(cur) > max_len * 0.25:
            cues.append(cur); cur = ""
    if cur:
        cues.append(cur)
    total = sum(len(c) for c in cues) or 1
    out, t = [], start
    for c in cues:
        dur = (end - start) * len(c) / total
        out.append((t, t + dur, wrap2(c)))
        t += dur
    return out


def wrap2(line, width=42):
    if len(line) <= width:
        return line
    mid = len(line) // 2
    cut = min((i for i, ch in enumerate(line) if ch == " "), key=lambda i: abs(i - mid), default=None)
    return line if cut is None else line[:cut] + "\n" + line[cut + 1:]


# ---------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--script", required=True, help="Text file with the narration script")
    ap.add_argument("--voice", required=True, help="Voice name in refs\\ (refs\\<name>.wav + .txt) or a path to a .wav")
    ap.add_argument("--name", help="Project name (default: script file name)")
    ap.add_argument("--lexicon", default=str(ROOT / "lexicon.txt"), help="Pronunciation fixes file")
    ap.add_argument("--redo", default="", help="Force new takes for these chunk numbers, e.g. 3,7,12-14")
    ap.add_argument("--model", default="1.7B", choices=["1.7B", "0.6B"])
    ap.add_argument("--tries", type=int, default=3, help="Max takes per chunk before flagging it")
    ap.add_argument("--max-wer", type=float, default=0.08, help="Accuracy threshold (0.08 = 8%% words wrong)")
    ap.add_argument("--sr", type=int, default=48000, help="Output sample rate (48000 for video)")
    ap.add_argument("--lufs", type=float, default=-14.0, help="Target loudness (-14 = YouTube)")
    ap.add_argument("--sentence-gap", type=float, default=0.35, help="Seconds of silence between chunks")
    ap.add_argument("--paragraph-gap", type=float, default=0.8, help="Seconds of silence between paragraphs")
    ap.add_argument("--max-chars", type=int, default=280, help="Max characters per chunk")
    ap.add_argument("--temperature", type=float, default=0.9)
    ap.add_argument("--seed", type=int, default=1234)
    ap.add_argument("--stems", action="store_true", help="Also write one WAV per paragraph")
    ap.add_argument("--preview", action="store_true", help="Only show how the script will be chunked and read")
    args = ap.parse_args()

    script_path = Path(args.script).resolve()
    voice_wav = Path(args.voice) if args.voice.lower().endswith(".wav") else ROOT / "refs" / f"{args.voice}.wav"
    voice_wav = voice_wav.resolve()
    if not voice_wav.exists():
        sys.exit(f"Voice not found: {voice_wav}")
    voice_txt = voice_wav.with_suffix(".txt")
    ref_text = voice_txt.read_text(encoding="utf-8").strip() if voice_txt.exists() else None

    lexicon = load_lexicon(args.lexicon)
    chunks = build_chunks(script_path.read_text(encoding="utf-8"), lexicon, args.max_chars,
                          args.sentence_gap, args.paragraph_gap)
    if not chunks:
        sys.exit("The script has no text.")

    if args.preview:
        for c in chunks:
            print(f"[{c.idx:03d}] paragraph {c.para}, then {c.pause_after}s silence")
            print(f"   script: {c.text}")
            if c.spoken != c.text:
                print(f"   spoken: {c.spoken}")
        print(f"\n{len(chunks)} chunks, {max(c.para for c in chunks)} paragraphs.")
        return

    name = args.name or script_path.stem
    proj = ROOT / "projects" / name
    (proj / "chunks").mkdir(parents=True, exist_ok=True)
    manifest_path = proj / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}
    prev = {e["key"]: e for e in manifest.get("chunks", []) if "key" in e}

    voice_id = sha(voice_wav.read_bytes(), ref_text or "", args.model)
    redo = parse_redo(args.redo)
    plan = []
    for c in chunks:
        key = sha(voice_id, c.spoken, args.temperature)
        old = prev.get(key)
        c.extra["key"] = key
        if old and (proj / "chunks" / old["file"]).exists() and c.idx not in redo:
            c.extra.update({k: old[k] for k in ("file", "wer", "heard", "flagged", "takes", "duration", "pace", "pace_ok")
                            if k in old})
        else:
            c.extra["takes_before"] = old["takes"] if old else 0
            plan.append(c)

    print(f"{len(chunks)} chunks ({len(chunks) - len(plan)} reused, {len(plan)} to generate)")

    if plan:
        generate(plan, args, voice_wav, ref_text, lexicon, proj)

    # ------------------------------------------------ assemble
    import pyloudnorm as pyln
    import soxr

    pieces, timeline, t = [], [], 0.0
    para_audio = {}
    for c in chunks:
        wav, sr = sf.read(proj / "chunks" / c.extra["file"], dtype="float32")
        if sr != args.sr:
            wav = soxr.resample(wav, sr, args.sr)
        gap = np.zeros(int(round(c.pause_after * args.sr)), dtype=np.float32)
        start = t
        t += len(wav) / args.sr
        timeline.append((c, start, t))
        pieces += [wav, gap]
        last_in_para = c is chunks[-1] or chunks[c.idx].para != c.para  # chunks[c.idx] is the next chunk
        para_audio.setdefault(c.para, []).extend([wav] if last_in_para else [wav, gap])
        t += len(gap) / args.sr
    full = np.concatenate(pieces)

    meter = pyln.Meter(args.sr)
    raw = full
    gain = 1.0
    for _ in range(3):  # limiting lowers loudness a little, so converge in a few passes
        loud = meter.integrated_loudness(limit(raw * gain, args.sr))
        gain *= 10 ** ((args.lufs - loud) / 20)
    full = limit(raw * gain, args.sr)
    final_lufs = meter.integrated_loudness(full)

    out_wav = proj / f"{name}.wav"
    sf.write(out_wav, full, args.sr, subtype="PCM_16")

    if args.stems:
        (proj / "paragraphs").mkdir(exist_ok=True)
        for p, parts in para_audio.items():
            sf.write(proj / "paragraphs" / f"p{p:02d}.wav", limit(np.concatenate(parts) * gain, args.sr),
                     args.sr, subtype="PCM_16")

    cues = [cue for c, s, e in timeline for cue in subtitle_cues(c.text, s, e)]
    srt = "\n".join(f"{i}\n{fmt_ts(s)} --> {fmt_ts(e)}\n{txt}\n" for i, (s, e, txt) in enumerate(cues, 1))
    (proj / f"{name}.srt").write_text(srt, encoding="utf-8")

    flagged = [c for c in chunks if c.extra.get("flagged")]
    review = [f"Chunks that still failed the accuracy or pace check after {args.tries} takes.",
              "Listen to them in chunks\\ (or in the final file at the time shown). If one is wrong, fix the",
              "wording or add a lexicon.txt entry, or run again with  -Redo <number>  for new takes.\n"]
    for c in flagged:
        start = next(s for cc, s, _ in timeline if cc is c)
        pace = "" if c.extra.get("pace_ok", True) else f", unusual pace {c.extra.get('pace')} words/s"
        review.append(f"#{c.idx} at {fmt_ts(start)[:-4]}  word errors {c.extra['wer']:.0%}{pace}\n"
                      f"  script: {c.text}\n  heard:  {c.extra['heard']}\n")
    (proj / "review.txt").write_text("\n".join(review) if flagged else "Nothing to review: every chunk passed.\n",
                                     encoding="utf-8")

    # start/end: where each chunk sits in the final file, in seconds (Video-Creator maps review notes
    # at a timestamp to the chunk that covers it). pause_after: the silence that follows it.
    times = {id(c): (s, e) for c, s, e in timeline}
    manifest = {"voice": voice_wav.name, "model": args.model, "chunks": [
        {"idx": c.idx, "para": c.para, "key": c.extra["key"], "text": c.text, "spoken": c.spoken,
         **{k: c.extra[k] for k in ("file", "wer", "heard", "flagged", "takes", "duration", "pace", "pace_ok")
            if k in c.extra},
         "start": round(times[id(c)][0], 3), "end": round(times[id(c)][1], 3), "pause_after": c.pause_after}
        for c in chunks]}
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    print(f"\nDone: {out_wav}")
    print(f"  length {fmt_ts(len(full) / args.sr)[:-4]}, loudness {final_lufs:.1f} LUFS, subtitles {name}.srt")
    print(f"  {len(flagged)} chunk(s) flagged for review" + (f": {', '.join(str(c.idx) for c in flagged)} (see review.txt)" if flagged else ""))


def generate(plan, args, voice_wav, ref_text, lexicon, proj):
    import librosa
    import torch
    import whisper
    from qwen_tts import Qwen3TTSModel

    t0 = time.perf_counter()
    model = Qwen3TTSModel.from_pretrained(f"Qwen/Qwen3-TTS-12Hz-{args.model}-Base", device_map="cuda:0",
                                          dtype=torch.bfloat16, attn_implementation="sdpa")
    prompt = model.create_voice_clone_prompt(ref_audio=str(voice_wav), ref_text=ref_text,
                                             x_vector_only_mode=ref_text is None)
    if ref_text is None:
        print("  ! no transcript next to the voice wav: cloning timbre only (add refs\\<voice>.txt for better results)")
    asr = whisper.load_model("small.en", device="cuda")
    print(f"  models loaded in {time.perf_counter() - t0:.0f}s")

    # Pace check is relative to how fast *you* talk in the reference. A take far outside that range is
    # usually a glitch: rambling/long silences (too slow) or skipped words (too fast).
    ref_wav, ref_sr = librosa.load(str(voice_wav), sr=None, mono=True)
    ref_dur = len(trim_silence(ref_wav, ref_sr)) / ref_sr
    base_wps = (len(ref_text.split()) / ref_dur) if ref_text and ref_dur > 2 else 2.7
    # Fast is only a problem when words go missing, and the Whisper check already catches that,
    # so the upper bound is loose. The lower bound catches stalls and long silences.
    pace_lo, pace_hi = base_wps * 0.5, base_wps * 2.5
    print(f"  your reference pace: {base_wps:.1f} words/s (takes outside {pace_lo:.1f}-{pace_hi:.1f} get retried)")

    def hear(wav, sr):
        a = librosa.resample(wav, orig_sr=sr, target_sr=16000) if sr != 16000 else wav
        return asr.transcribe(a.astype(np.float32), language="en", fp16=True, temperature=0.0,
                              condition_on_previous_text=False)["text"].strip()

    done_audio, done_time = 0.0, 0.0
    for n, c in enumerate(plan, 1):
        n_words = len(c.spoken.split())
        # ~12 codec frames per second of speech; allow ~3x a normal speaking pace before cutting off.
        max_tokens = int(max(8.0, n_words / pace_lo * 1.5) * 12) + 24
        best = None
        for attempt in range(args.tries):
            seed = args.seed + c.idx * 1000 + c.extra.get("takes_before", 0) + attempt
            torch.manual_seed(seed); torch.cuda.manual_seed_all(seed)
            t = time.perf_counter()
            wavs, sr = model.generate_voice_clone(text=c.spoken, language="English", voice_clone_prompt=prompt,
                                                  temperature=args.temperature, max_new_tokens=max_tokens)
            wav = trim_silence(np.asarray(wavs[0], dtype=np.float32), sr)
            dur = len(wav) / sr
            done_time += time.perf_counter() - t
            done_audio += dur
            heard = hear(wav, sr)
            # score against both the lexicon-respelled text and the plain text (Whisper hears real spellings)
            score = min(wer(words_for_scoring(c.spoken), words_for_scoring(heard)),
                        wer(words_for_scoring(c.text), words_for_scoring(heard)))
            wps = n_words / max(dur, 0.1)
            pace_ok = pace_lo <= wps <= pace_hi
            rank = score + (0 if pace_ok else 1.0)
            if best is None or rank < best["rank"]:
                best = {"rank": rank, "wav": wav, "sr": sr, "wer": score, "heard": heard, "dur": dur, "pace_ok": pace_ok}
            if score <= args.max_wer and pace_ok:
                break
            why = f"error {score:.0%}" + ("" if pace_ok else f", odd pace {wps:.1f} words/s")
            print(f"  [{c.idx:03d}] take {attempt + 1} rejected ({why}), retrying")
        fname = f"c{c.idx:03d}.wav"
        sf.write(proj / "chunks" / fname, best["wav"], best["sr"], subtype="PCM_16")
        flagged = not (best["wer"] <= args.max_wer and best["pace_ok"])
        c.extra.update({"file": fname, "wer": round(best["wer"], 3), "heard": best["heard"], "flagged": flagged,
                        "pace": round(n_words / max(best["dur"], 0.1), 2), "pace_ok": best["pace_ok"],
                        "takes": c.extra.get("takes_before", 0) + attempt + 1, "duration": round(best["dur"], 2)})
        rtf = done_time / max(done_audio, 0.1)
        left = sum(len(x.spoken.split()) for x in plan[n:]) / base_wps * rtf
        status = "FLAGGED" if flagged else "ok"
        print(f"  [{c.idx:03d}] {status:7s} {best['dur']:5.1f}s  error {best['wer']:.0%}  "
              f"({n}/{len(plan)}, ~{left / 60:.0f} min left)", flush=True)
    del model, asr
    torch.cuda.empty_cache()


if __name__ == "__main__":
    main()
