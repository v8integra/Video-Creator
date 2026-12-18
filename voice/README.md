# Voice Bench: local voice-cloning narration

> **In Video-Creator:** this folder holds the code, lexicon and voice reference. The Python environment is not here: it stays at a short path (PyTorch fails from long paths), set by `envsDir` in [settings.json](settings.json) (default `%USERPROFILE%\voice-bench\envs`) or the `VOICE_BENCH_ENVS` variable. `refs\` is gitignored except its README. Run `setup.ps1` only to build a new environment, then point `envsDir` at it.

Turn a text script into finished voiceover in your own cloned voice, fully offline on your own GPU.
Built for YouTube narration: you get a loudness-normalized WAV and a matching subtitle file.

- **Engine:** [Qwen3-TTS 1.7B Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base) (Apache 2.0), voice cloning from a short reference recording.
- **Quality check:** every chunk is transcribed by [Whisper](https://github.com/openai/whisper) and compared with the script; bad takes are retried automatically (up to 3 times).
- **Text prep:** numbers, money, percentages, years, decades, times, units and common abbreviations are spelled out (`$2.5bn` → "two point five billion dollars", `1990s` → "nineteen nineties").
- **Output:** 48 kHz WAV at −14 LUFS (YouTube loudness) with a limiter keeping peaks at or below −1 dBFS, plus an `.srt` in your original wording.

> **Consent:** only clone voices you own or have explicit permission to use. Don't use this to impersonate anyone.

## Requirements

- **Windows 10/11** (the entry scripts are PowerShell).
- **NVIDIA GPU with about 8 GB of VRAM or more** (tested on an RTX 3070 Ti, 8 GB) and a recent NVIDIA driver
  (CUDA 12.8 builds need driver 570 or newer; use `-Cuda cu126` with older drivers). The 0.6B model
  (`-Model 0.6B`) needs less memory. There is no CPU mode.
- **Python 3.12.** The easiest route is [uv](https://docs.astral.sh/uv/), which setup uses to download Python
  for you. Without uv, install Python 3.12 from python.org (with the `py` launcher).
- **About 15 GB of disk:** ~5 GB for the Python environment, plus model weights downloaded on the first run
  into the Hugging Face cache (`%USERPROFILE%\.cache\huggingface`) and Whisper's cache (`%USERPROFILE%\.cache\whisper`).
- **ffmpeg is not required.** Audio is passed to Whisper in memory and voice references are read as WAV.
- **SoX is not required.** You may see a "SoX could not be found" message from a dependency; it is harmless and hidden by `narrate.ps1`.

## ⚠️ Install at a short path

PyTorch's DLLs fail to load from long Windows paths, with errors like `OSError: [WinError 206]` or
"DLL load failed". Put this folder somewhere short, such as **`C:\voice-bench`**. Deep folders like
`C:\Users\<you>\Desktop\Projects\...` are often too long. `setup.ps1` warns if the path is over 40 characters.

## Install

```powershell
git clone <this repo> C:\voice-bench      # or copy the folder there
cd C:\voice-bench
.\setup.ps1
```

`setup.ps1` creates `envs\qwen`, installs the CUDA build of PyTorch, then everything in `requirements.txt`,
and finally prints whether your GPU was detected. If PowerShell refuses to run scripts, run this once first:
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

The first real run downloads the Qwen3-TTS model and Whisper `small.en` (a few GB), so it takes longer.

## Add your voice

Put two files in `refs\` with the same name:

| File | What |
|---|---|
| `refs\alex.wav` | 10–30 seconds of you speaking: one speaker, clean, no music or background noise |
| `refs\alex.txt` | The exact words spoken in the recording, as plain text |

The transcript matters: with it, the clone copies your delivery as well as your timbre; without it, only timbre.
See [refs/README.md](refs/README.md) for recording tips. You can also pass a path to any `.wav` as `-Voice`.

## Narrate a script

```powershell
.\narrate.ps1 -Script scripts_in\sample.txt -Voice alex -Preview   # check how it will be read (no GPU work)
.\narrate.ps1 -Script scripts_in\sample.txt -Voice alex            # make the audio
```

Output goes to `projects\<script name>\`:

| File | What |
|---|---|
| `<name>.wav` | Final narration: 48 kHz, 16-bit, −14 LUFS, peaks ≤ −1 dBFS |
| `<name>.srt` | Subtitles timed to the audio, in the original script wording |
| `review.txt` | Chunks that still failed the checks after 3 takes. Listen to these. |
| `paragraphs\pNN.wav` | One file per paragraph (with `-Stems`) |
| `chunks\`, `manifest.json` | Raw takes, reused on the next run |

Speed: roughly 1–2 minutes of generation per minute of audio on an 8 GB card, plus retries.
Close games and other GPU-heavy apps while it runs.

### Script format

Plain text file (UTF-8). See [scripts_in/sample.txt](scripts_in/sample.txt).

- **Blank line** = new paragraph (a longer pause between paragraphs).
- **`[pause 1.5]`** on its own line = 1.5 seconds of silence at that spot.
- Lines starting with **`//`** are comments and are not read.
- Long paragraphs are split into chunks of about 280 characters at sentence boundaries.
- Numbers and abbreviations are spelled out automatically. Check the result with `-Preview`.
- A name or acronym mispronounced? Add it to [lexicon.txt](lexicon.txt): `GIF = jif`
  (case-insensitive, whole words; phrases work too).

### Main options

| Option | What it does |
|---|---|
| `-Preview` | Show how the script is chunked and how each chunk will be spoken. Generates no audio. |
| `-Stems` | Also write one WAV per paragraph to `paragraphs\`. |
| `-Redo 7` / `-Redo 3,7,12-14` | Make new takes for those chunks. Chunk numbers are shown by `-Preview`, the run log and `review.txt`. |
| `-Name episode01` | Project folder name (default: the script's file name). |
| `-Model 0.6B` | Smaller, faster model with slightly lower quality (default `1.7B`). |

**Re-running is incremental:** edit the script and run again, and only chunks whose text changed are regenerated.

Anything else is passed straight to `scripts\narrate.py`, for example:
`--max-wer 0.05` (stricter accuracy check, default 0.08) · `--tries 5` · `--sentence-gap 0.35` ·
`--paragraph-gap 0.8` · `--lufs -16` (podcasts) · `--sr 44100` · `--max-chars 280` · `--temperature 0.9` · `--seed 1234`.
Full list: `envs\qwen\Scripts\python.exe scripts\narrate.py -h`.

### What the automatic checks do

Each take is transcribed by Whisper and compared with the script. It is retried if more than 8% of the words
are wrong, or if its pace is far off the pace of your reference recording (a sign of stalls, long silences or
skipped words). The best take is kept; takes that never pass are listed in `review.txt`.

## Files

| Path | What |
|---|---|
| `setup.ps1` | One-time install into `envs\qwen` |
| `narrate.ps1` | Entry point (runs `scripts\narrate.py` with the right Python and hides library noise) |
| `scripts\narrate.py` | Chunking, generation, Whisper check, loudness, WAV and SRT output |
| `scripts\textprep.py` | Script parsing and number/abbreviation normalization. `python scripts\textprep.py script.txt` previews it alone. |
| `lexicon.txt` | Your pronunciation fixes |
| `refs\` | Your voice references (not included) |
| `scripts_in\` | Your scripts |
| `projects\` | Output (created on first run) |

## Licenses

This project's own code is offered without a separate license file yet; add one before publishing.
Its main dependencies:

| Component | License |
|---|---|
| Qwen3-TTS model weights and `qwen-tts` package | Apache 2.0 |
| OpenAI Whisper (`openai-whisper` code and model weights) | MIT |
| PyTorch, torchaudio | BSD-3-Clause |
| transformers, accelerate | Apache 2.0 |
| NumPy, SciPy, soundfile | BSD-3-Clause |
| librosa | ISC |
| pyloudnorm, onnxruntime | MIT |
| num2words | LGPL-2.1 |
| soxr (python-soxr) | LGPL-2.1-or-later |

Licenses were read from the installed package metadata; check each project for the current terms before
redistributing them. Audio you generate is yours to use, subject to having consent for the voice you cloned.
