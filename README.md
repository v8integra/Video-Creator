# Video-Creator

A desktop app that takes a YouTube video from idea to a finished upload package, for two channels: **V8developing** (AI Engineering) and **The Night Classroom** (math, science and coding for adults).

It brings into one place:
- the two Remotion pipelines (`AI-Video-Series\ai-eng-series` and `The-Night-Classroom\learn-to-code`),
- the voice-bench voice clone (Qwen3-TTS, run locally),
- YouTube trend research from a seed term (YouTube Data API v3),
- thumbnail research and evaluation (reference thumbnails plus a local vision model).

Claude Code runs inside the app and drives the pipeline. Every step stops for approval.

**Status:** being built in slices. See [video-creator-plan-v1-draft.md](video-creator-plan-v1-draft.md). Until slice 14 is done, the old pipelines are still the working ones.

## The pipeline (per video)

1. **Topic:** trend research, the next item in a series, the next lesson, or a free prompt
2. **Packaging draft:** working titles, thumbnail idea, hook
3. **Brief and script:** research, sources table, verified code, the Shorts' scripts
4. **Voice:** voice-bench with my cloned voice, reviewed with in-app audio players
5. **Visuals and render:** Remotion scenes, stills, draft render
6. **Shorts**
7. **Thumbnails:** references, 3 variants, evaluation
8. **Finalize and package:** captions, music, -14 LUFS, upload kit, package folder

## Running

```powershell
cd app; npm install; npm start
```

`npm start` builds and opens the app. Claude Code runs in the workspace's right panel; the first time, it asks you to trust the Video-Creator folder. `npm run dev` opens it with the UI on hot reload (restart it after changing `app/src/main` or `app/src/preload`). `npm run typecheck` checks both halves.

The pipeline scripts also run on their own from `studio/` (`npm run finalize -- lesson-03` and so on); see [PIPELINE-NOTES.md](docs/PIPELINE-NOTES.md).

## Folder layout

| Folder | What |
|---|---|
| `app/` | The Electron app: UI, MCP server for Claude, job queue |
| `studio/` | The one Remotion project, with a folder per channel |
| `voice/` | voice-bench code, lexicon and settings (`refs/` holds my voice reference and is never committed) |
| `channels/` | Channel profiles |
| `videos/<id>/` | Per-video state, briefs, versions and notes |
| `research/` | Trend runs, the reference thumbnail cache, the A/B log |
| `out/<id>/` | Finished upload packages (not committed) |
| `docs/` | [PIPELINE-NOTES.md](docs/PIPELINE-NOTES.md) (every rule and gotcha learned so far) and, later, ENGINEERING.md |

## Rules

- The only narration voice is my own clone through voice-bench.
- Reference thumbnails from other channels are for analysis only, never copied.
- Schedule workbooks are read-only for the app.
- Uploading to YouTube stays manual.
