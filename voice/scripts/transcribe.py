"""Write <voice>.txt next to <voice>.wav using Whisper (runs in the qwen env, which has openai-whisper).
Check the result by hand: Qwen3-TTS clones best when the transcript matches the audio exactly."""
import sys
from pathlib import Path

import librosa
import whisper

model = whisper.load_model("small")
for wav in map(Path, sys.argv[1:]):
    audio, _ = librosa.load(str(wav), sr=16000, mono=True)  # avoids needing ffmpeg on PATH
    text = model.transcribe(audio, language="en")["text"].strip()
    wav.with_suffix(".txt").write_text(text, encoding="utf-8")
    print(f"{wav.name}: {text}")
