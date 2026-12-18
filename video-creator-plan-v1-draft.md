# Video-Creator: Build Plan (v1 draft, 2026-12-17)

## Goal
One desktop app that takes a video from idea to a finished upload package. It brings together the two Remotion pipelines (V8developing's `ai-eng-series` and The Night Classroom's `learn-to-code`) and the voice-bench voice clone, and adds two new parts: YouTube trend research and thumbnail research and evaluation. Claude Code runs inside the app with full access to its data and tools. A local vision model gives a second opinion on thumbnails. Every step stops for my approval.

**One sentence:** For me as a solo creator, it runs topic → script → voice → video → Shorts → thumbnails → package with an approval gate at each step, so I can make consistent videos for two channels from one place.

## How to work (instructions for the AI)
1. Read this whole plan first.
2. Build one slice at a time, in order. Stop after each slice and summarize what changed and how to test it.
3. Don't add anything from "Not in this version".
4. Ask instead of guessing when something is unclear.
5. **Migration rule:** copy existing code and notes as they are, and change them only after they work in the new home. Prove a migrated part works by comparing its output with the old pipeline's output (see the slices).
6. The old folders (`AI-Video-Series\ai-eng-series`, `The-Night-Classroom\learn-to-code`, `%USERPROFILE%\voice-bench`) stay in use and untouched until slice 14 confirms the new pipeline. Retiring them is my call.
7. The user commits. Don't commit or push.

## Must have
- **One place for everything:** both Remotion projects, the voice engine, every pipeline script, and every note and gotcha learned so far, all inside `Video-Creator`.
- **Channel profiles:** V8developing and The Night Classroom, each with its own voice settings, style, output folder, schedule workbook, AI-disclosure wording and words-per-minute rate.
- **Step tracker:** a sidebar that shows every step of the current video, its status (waiting, working, needs review, approved, redo), and lets me open any step to see its output.
- **Approval gates:** every step ends with **Approve**, or **Reject with a note** (a text box). Only I can press these buttons. Claude can't approve its own work.
  - Topic step: Reject clears the options and starts the step over.
  - Every later step: Reject keeps the work, sends my note to Claude, and redoes only what the note is about. The step doesn't move backward. Older versions are kept.
- **Start options** for a new video: trend research from a seed term, the next item in a series plan or workbook, the next Night Classroom lesson, or a free prompt ("Let's start lesson 4 of the Learn to Code series").
- **Trend research by seed term:** I set a seed ("AI Engineering", "free classes"). The app pulls YouTube data for that seed only, analyzes it on our side, and proposes about 10 video ideas, each with the evidence behind it.
- **Audio review in the app:** one card per audio file (long video, each Short) with its title, a play button, a seek bar and the current time. Chunks voice-bench flagged are marked. A note box takes notes like "at 4:30 the audio cuts out", and only those spots are redone.
- **Video review in the app:** a player for the rendered draft, with notes by timestamp.
- **Shorts built alongside the long video,** with vertical 1080×1920 thumbnails, as now.
- **Thumbnail research:** pull the top videos' thumbnails for the topic as references only, never copied, and show them in a mock YouTube feed next to ours.
- **Thumbnail evaluation:** the local vision model scores each of our 3 variants with a fixed rubric, Claude reads that score and gives its own view, and I approve.
- **Final package:** one folder per video with the video, 3 thumbnails for A/B testing, the `.srt`, the upload `.txt` (title options, description, sources, tags, chapters, AI-disclosure answers) and a subfolder for each Short.
- **Claude Code inside the app,** with full access to the project, its data and the app's state.

## Not in this version
- Uploading to YouTube. The publish step stays manual.
- Recorded build-along episodes (OBS auto-cut, footage map, mask-chat). Their scripts are copied over so nothing is lost, but they get no UI steps yet.
- DemoReel app-demo recording as a step. Later: "record a demo of app X" as a visual source.
- The public, ad-supported thumbnail evaluation website.
- Automatically pulling A/B test results from YouTube Analytics. For now I enter the winner by hand (slice 13).
- Languages other than English.
- Running on any other machine. This is a personal tool for this PC.

## Tech stack and limits
- **App:** Electron + React + TypeScript + Vite (the same family as Job Explorer and DocStew).
- **Claude inside the app:** an embedded terminal (xterm.js + node-pty) runs `claude` in the `Video-Creator` folder, so it has full file access and the project's CLAUDE.md. The app also runs an **MCP server** that Claude Code connects to through the project's `.mcp.json`. See "How Claude and the app work together" below.
- **Video:** one Remotion project (4.0.543, the version both current projects use) in `studio/`.
- **Voice:** voice-bench (Qwen3-TTS 1.7B plus Whisper checks) with my cloned voice, for both channels. Kokoro stays for unpublished timing drafts only. No ElevenLabs.
- **Local AI:** Ollama with `qwen3.5:9b`. It has vision, tools and a 262k context (checked 2026-12-17). It is used for trend analysis and thumbnail evaluation. A setting switches either job to Claude.
- **YouTube data:** YouTube Data API v3. The free quota is 10,000 units a day; search costs 100 units, and video, channel and playlist lookups cost 1 unit each.
- **GPU limit:** the RTX 3070 Ti has 8 GB. voice-bench, the 6.6 GB vision model and Remotion rendering can't run at the same time. Every GPU job goes through one queue, and Ollama is unloaded (`keep_alive: 0`) before voice-bench starts.
- **Path limit:** voice-bench's Python environment must sit at a short path, because PyTorch DLLs fail to load from long ones. The voice engine's code, lexicon and settings live in the repo, but its environment is installed at a short path (default: the current `%USERPROFILE%\voice-bench\envs`), set in settings.
- **Secrets and personal data:** the YouTube API key is kept with Electron `safeStorage`, never in files in the repo. `voice/refs/myvoice.wav` and `.txt` are gitignored. Reference thumbnails are a local cache, gitignored and never redistributed.
- No new dependencies beyond this list without asking first.

## How Claude and the app work together
- **The app owns the state.** Each video has `videos/<id>/state.json`: its channel, its steps, each step's status, versions, notes and output files. The UI shows it live.
- **Claude works through MCP tools** the app provides:
  - `get_state`, `get_settings`, `list_videos`
  - `start_video` (channel, start source, id)
  - `post_options` (the topic list I pick from), `set_step_status`, `add_output` (registers a file so the UI shows it: audio, video, image, markdown)
  - `request_review` (moves a step to "needs review")
  - `run_job` (voice, captions, music, render, finalize, upload kit, trend pull, thumbnail evaluation), with progress shown in the UI, plus `job_status` and `job_log`
  - `youtube_search`, `youtube_videos`, `youtube_channels` (quota-counted wrappers), `fetch_reference_thumbnails`
  - `local_model` (send text and images to Ollama, get the reply back)
- **There's no approve tool.** When I click Approve or Reject, the app types a message into Claude's terminal, for example `[Video-Creator] Step 5 (Voice) for lesson-04 was rejected. Note: "at 4:30 the audio cuts out"`. Claude gets it as a normal message and carries on.
- **Prompts:** the Start box and the note boxes are sent to Claude the same way. I can also type into the terminal directly at any time.
- **Long jobs run in the app, not in Claude's shell,** so they show progress, survive Claude's turn ending, and go through the GPU queue.

## The pipeline (per video)
| # | Step | What happens | What I review |
|---|---|---|---|
| 1 | **Topic** | Pick a start source. Trends: a seed-term pull plus analysis gives ~10 options with evidence. Series or lesson: the next planned item. Prompt: Claude reads it. | The option list, or the one chosen topic. Reject clears it. |
| 2 | **Packaging draft** | 3 working titles, a thumbnail concept and the hook line, written before the script so the hook delivers what the thumbnail promises. | The titles, concept and hook. |
| 3 | **Brief and script** | Research, a sources table, code checked with `verify`, a word target from the channel's words per minute, plus the Shorts' scripts (teaser + 1–2). Spoken spellings go in the lexicon, not the brief. | The brief, rendered as markdown in the app. |
| 4 | **Voice** | voice-bench preview (how the text will be read), then generation for the long video and each Short, import into scene clips, then the CHECK list (flagged chunks, abrupt endings, run-together sentences). | Audio cards with play buttons. Notes by timestamp lead to chunk redos (`--redo=N`) or added pauses. |
| 5 | **Visuals and render** | Claude builds the scenes in Remotion; a contact sheet of stills, then a draft render. | Stills, then the draft video, with notes by timestamp. |
| 6 | **Shorts** | Shorts built and rendered (from their own clips or spliced from the long video). | Each Short in the player. |
| 7 | **Thumbnails** | Reference pull → pattern summary → 3 long-video variants + 1 vertical per Short, in Remotion → mock feed → vision model score → Claude's view → revise. | The feed preview, scores and both opinions. |
| 8 | **Finalize and package** | Captions, music, loudness at -14 LUFS, final render, upload kits, AI-disclosure answers, the package folder, a final checklist. | The checklist and package. Approve marks the video done and offers "Copy to YouTubeVideos". |

## Data model
- **Channel profile** (`channels/<id>.json`): name, spoken name, voice (engine, reference, settings), words per minute (clone ≈ 193), theme and brand notes, Remotion folder, output folder under `Desktop\YouTubeVideos\…`, schedule workbook path and sheet (read-only), AI-disclosure wording (own-voice clone: no disclosure needed), the default trend seed.
- **Video state** (`videos/<id>/state.json`): id, channel, title, start source, created, steps[] {n, name, status, versions[] {v, created, outputs[], note}, currentVersion}, jobs[], package path.
- **Trend run** (`research/trends/<date>-<seed>/`): seed, raw API responses, computed table (video, channel, age, views, views/hour, channel median, outlier ratio), topic clusters, options[] {title, why, evidence links, competition}, quota used.
- **Thumbnail run** (`videos/<id>/thumbs/`): references[] {video, channel, views, outlier ratio, local image}, pattern summary, variants[] {file, scores {readable, contrast, focus, curiosity, matches title, stands out in feed}, model notes, Claude notes}.
- **A/B log** (`research/ab-log.json`): video, variants, winner (or "no result"), date. Entered by hand.

## Tricky rules (with test cases)
- **The seed stays the seed.** A trend run looks only at results for the seed and its close variants. The local model filters out unrelated results before clustering.
  - Test: seed "free classes" must not return AI-agent topics just because AI videos are popular.
- **Trend math is ours.** views/hour = views ÷ hours since publish. Outlier ratio = a video's views ÷ the median views of that channel's last 15 uploads. Ideas need evidence from 2 or more videos, not one viral outlier.
  - Test: a 3-day-old video with 30k views on a channel whose median is 2k → ratio 15, flagged.
- **Quota guard.** Show quota used today. Refuse a run that would go past a limit I set (default 3,000 units a day). Cache responses for 24 hours.
  - Test: a repeat of the same seed on the same day uses 0 search units.
- **References are references.** Reference thumbnails are only for analysis and the mock feed. They are never composited into, traced into or exported with our thumbnails.
- **Only I approve.** No MCP tool can set a step to approved. Test: Claude calling `set_step_status(approved)` is refused.
- **A reject redoes only the noted part.** A voice note at 4:30 maps to the chunk that covers 4:30, and only that chunk is redone. The old take is kept as a version.
  - Test: reject voice with "4:30 cuts out" → one chunk redone, the rest byte-identical.
- **One GPU job at a time.** Test: start voice while a thumbnail evaluation runs → the voice job waits in the queue, and Ollama is unloaded before it starts.
- **State survives restarts.** Test: close the app mid-voice job → on reopen the step shows the job's real result, or that it stopped.

## Screens
1. **Home:** videos in progress and done, by channel. New video button. Today's YouTube quota.
2. **New video:** pick a channel; pick a start source (trend seed / next in series / next lesson / prompt); the Start box.
3. **Video workspace:** the main screen.
   - Left: the step tracker.
   - Center: the selected step's output (option list, markdown brief, audio cards, video player, thumbnail feed, package checklist) with Approve / Reject + note.
   - Right or bottom (resizable): the Claude terminal, and a Jobs panel with progress and logs.
4. **Trends:** seed box, time window (7 or 30 days), results table, clusters, options. Usable on its own as well as from step 1.
5. **Thumbnail lab:** references, our variants, the mock feed at desktop and mobile size, scores.
6. **Settings:** API key, model choices (local or Claude for trends and thumbnails), voice-bench environment path, output folders, quota limit, channel profiles.

## Folder layout
```
Video-Creator/
  app/            Electron app (main, preload, renderer, MCP server, job queue)
  studio/         The one Remotion project
    src/channels/v8developing/   from ai-eng-series (videos, shorts, thumbs, components)
    src/channels/night-classroom/ from learn-to-code (lessons, templates, shorts, thumbs)
    src/shared/   only components proven identical in both
    scripts/      pipeline scripts (one copy, channel-aware after slice 4)
    public/       audio, music, thumbs, build footage
  voice/          voice-bench code, lexicon, settings; refs/ gitignored
  channels/       channel profiles
  videos/<id>/    state, briefs, versions, notes
  research/       trend runs, reference cache, A/B log
  out/<id>/       final packages
  docs/           PIPELINE-NOTES.md, ENGINEERING.md
  CLAUDE.md
```

## Build slices
1. **Setup and notes transfer.** Folder layout, `.gitignore`, README, CLAUDE.md. Write `docs/PIPELINE-NOTES.md`, every gotcha and rule from my project memory and both READMEs, grouped by area (voice, captions, Remotion layout, thumbnails, upload kits, disclosure, music and loudness, privacy masking, workbook editing). Test: I read it and nothing I remember is missing.
2. **Voice engine moves in.** Copy voice-bench (narrate.ps1, scripts, lexicon, settings) into `voice/`. Copy refs into the gitignored `voice/refs/`. The environment stays at the short path, set in settings. Test: narrate `lesson-01-short-01` from the new location and check it with the Whisper comparison; the result passes with the same or fewer flagged chunks than the original.
3. **Remotion projects move in as they are.** Copy both projects into `studio/` under their channel folders, with one `package.json` (both use Remotion 4.0.543) and one Root that registers both sets of compositions. Test: re-render Lesson 3 and the Agents special from the new location and compare with the existing outputs: same duration, SSIM ≥ 0.99 on sampled frames, loudness within 0.1 LU.
4. **Channel profiles and channel-aware scripts.** Merge the two script sets (captions, music, finalize, upload-kit, import-voice, voice-bench, stills, extract-script) into one copy that reads the channel profile. Keep build-along scripts as-is. Test: run the whole pipeline on Lesson 3 and the Agents special again; the outputs match slice 3's.
5. **App shell.** Electron + React app with Home, New video and an empty Video workspace; `state.json` read/write; the step tracker from state. Test: create a test video; its steps appear; state survives restart.
6. **Claude inside the app.** Embedded terminal running `claude` in the project; MCP server with the state tools; Approve / Reject + note sent to the terminal as messages; the Start box. Test: Claude creates a video, posts dummy options, I reject with a note, Claude receives the note in its terminal.
7. **Job queue.** `run_job` for voice, captions, music, render, finalize and upload kit, with progress, logs, a single GPU slot and Ollama unload. Test: the GPU queue rule and restart rule from "Tricky rules".
8. **Review panels.** Markdown brief view; audio cards (play, seek, time, flagged chunks); video player; notes by timestamp; versions list. Test: a voice reject at a timestamp redoes only that chunk (rule test above).
9. **Trend research.** API key setting; quota-counted search, video and channel tools with caching; the trend math; the local model filters to the seed, clusters and drafts ~10 options with evidence; Claude fallback switch; Trends screen; step 1 integration. Test: the seed rules and quota rules above; runs for "AI Engineering" and "free classes" give clearly different, on-topic lists.
10. **Thumbnail research.** Reference pull for a topic (top results by views and outlier ratio), local cache, a pattern summary from the vision model, and the mock feed (desktop and mobile size) with our draft beside the references. Test: on a past video's topic the feed renders with 8–12 references and ours.
11. **Thumbnail evaluation.** A fixed scoring rubric through the vision model, Claude's review, revision loop, variants for the long video and Shorts; step 7 integration. Test: scoring the same image twice gives stable scores (within 1 point); a deliberately bad thumbnail (tiny text, low contrast) scores clearly worse.
12. **Package and A/B log.** Final package layout, checklist, "Copy to YouTubeVideos", A/B log entry screen. Test: a finished video's folder contains everything in "Final package".
13. **First real video: a small trend-picked V8developing video, end to end.** Run a trend pull, pick an option, and take it through all 8 steps in the app with my voice clone. Keep it short (about 3–5 minutes, one or two Shorts). Note every rough spot and fix it as `13b`, `13c` and so on. Test: I approve the package and it's ready to upload.
14. **Night Classroom check and retirement check.** Take the next due Night Classroom lesson through the app. Then list everything the old folders do that the new one can't; when the list is empty, I decide whether to retire them.
15. **Engineering document:** `docs/ENGINEERING.md`, linked from the README. Covers the architecture, every module and exported function (signatures matching the code), the core rules and their order, design decisions, a change history mapping each slice tag to its commit and files, a troubleshooting guide (symptom → file → slice), and how to rebuild the app. Read every source file first; check every name in the doc against the code.

## Definition of done
- Lesson 3 and the Agents special re-render from `Video-Creator` matching the old outputs (slice 3 test).
- The trend-picked V8developing video (slice 13) and one Night Classroom lesson (slice 14) made fully through the app, both approved by me.
- Trend runs stay on their seed and under quota.
- Thumbnail scores are stable and catch obviously bad thumbnails.
- No errors in the app console during a full run.
- Every note from my project memory is in `docs/PIPELINE-NOTES.md`.
- `docs/ENGINEERING.md` matches the shipped code and lists every slice tag.

## Decisions (2026-12-17)
- **Plan approved.** Slice 1 starts 2026-12-18.
- **The first real video is a small V8developing video picked from trend data** (slice 13). It is the first test of the finished app, and we adjust from what it shows.
- **The voice is only my clone through voice-bench,** for both channels. ElevenLabs is out completely: no import path, no settings, no mentions in new code or upload kits. Kokoro stays only as a timing draft that is never published. `import-voice` stays only because voice-bench's output goes through it to become scene clips.
- **The schedule workbooks are read-only.** The app reads them to suggest the next item. I edit them myself.
- **The YouTube Data API key:** I create it on 2026-12-18 in Google Cloud Console and enter it in Settings when slice 9 needs it.

## Suggested CLAUDE.md
- This is Video-Creator. Read `video-creator-plan-v1-draft.md` and `docs/PIPELINE-NOTES.md` before changing the pipeline.
- Work through the app's MCP tools for state, jobs and YouTube data. Never write `state.json` by hand. Never mark a step approved.
- Long jobs go through `run_job`, not the shell.
- Spoken spellings go in `voice/lexicon.txt`, never in briefs.
- The only narration voice is the user's clone through voice-bench. Never add ElevenLabs.
- Schedule workbooks are read-only.
- Every on-screen code example is run through `verify`. Every brief has a sources table.
- Reference thumbnails are for analysis only.
- The user commits. Don't commit or push.

## Changes during the build
<Added during the build, one line each: `- Nb · <title>: <what changed>, from my slice N note`. Empty at the start.>
