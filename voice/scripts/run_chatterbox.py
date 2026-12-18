"""Chatterbox (Resemble AI, MIT). Zero-shot clone from the reference wav; no transcript needed."""
import torch
import torchaudio as ta
from bench_common import Timer, parse_args, read_lines

args = parse_args("chatterbox")
timer = Timer(args)

from chatterbox.tts import ChatterboxTTS  # noqa: E402

model = ChatterboxTTS.from_pretrained(device="cuda")
timer.loaded()


def gen(text, path):
    torch.manual_seed(args.seed)
    # exaggeration: emotional intensity (0.5 = neutral). cfg_weight: lower = slower, more deliberate pacing.
    wav = model.generate(text, audio_prompt_path=str(args.voice), exaggeration=0.5, cfg_weight=0.5)
    ta.save(str(path), wav.cpu(), model.sr)


for i, line in enumerate(read_lines(args.lines), 1):
    timer.run(i, line, gen)
timer.finish()
