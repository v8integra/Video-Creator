"""Qwen3-TTS 1.7B Base (Apache 2.0). Zero-shot clone.

With a transcript (voice.txt next to voice.wav) it uses ICL mode, which clones prosody and timbre best.
Without one it falls back to speaker-embedding-only mode (timbre only).
"""
import soundfile as sf
import torch
from bench_common import Timer, parse_args, read_lines

args = parse_args("qwen3-tts")
timer = Timer(args)

from qwen_tts import Qwen3TTSModel  # noqa: E402

model = Qwen3TTSModel.from_pretrained(
    "Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")
prompt = model.create_voice_clone_prompt(
    ref_audio=str(args.voice), ref_text=args.ref_text, x_vector_only_mode=args.ref_text is None)
if args.ref_text is None:
    print("[qwen3-tts] no transcript found next to the reference wav: using timbre-only mode (lower quality)")
timer.loaded()


def gen(text, path):
    torch.manual_seed(args.seed)
    wavs, sr = model.generate_voice_clone(text=text, language="English", voice_clone_prompt=prompt)
    sf.write(str(path), wavs[0], sr)


for i, line in enumerate(read_lines(args.lines), 1):
    timer.run(i, line, gen)
timer.finish()
