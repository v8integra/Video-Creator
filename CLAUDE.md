# Video-Creator

Read `video-creator-plan-v1-draft.md` before building, and `docs/PIPELINE-NOTES.md` before changing or running any part of the pipeline. The notes hold every rule and gotcha learned on the old pipelines; they are not optional background.

## How to work
- Build one slice of the plan at a time, in order. Stop after each slice and summarize what changed and how to test it.
- Don't add anything from the plan's "Not in this version". Ask instead of guessing.
- **Migration rule:** copy existing code and notes as they are, and change them only after they work here. Prove a migrated part works by comparing its output with the old pipeline's output.
- The old folders (`AI-Video-Series\ai-eng-series`, `The-Night-Classroom\learn-to-code`, `%USERPROFILE%\voice-bench`) are the working pipelines until slice 14. Read from them; never change them.
- Changes during the build: propose the plan edit first, wait for OK, then build only that change, and add a line under "Changes during the build".
- The user commits. Don't commit or push.

## Rules
- The only narration voice is the user's own clone through voice-bench. Never add ElevenLabs. Kokoro is for unpublished timing drafts only.
- Spoken spellings go in `voice/lexicon.txt`, never in briefs, so captions keep the written form.
- Every on-screen code example is run, not trusted. Every brief has a sources table.
- Reference thumbnails are for analysis only: never composited, traced or exported with ours.
- Schedule workbooks are read-only. Upload stays manual.
- Never commit the voice reference (`voice/refs/`), API keys, or downloaded reference thumbnails.
- Once the app exists (slice 6 onward): work through the app's MCP tools for state, jobs and YouTube data. Never write `state.json` by hand. Never mark a step approved: only the user approves.
- Long jobs go through `run_job`, not the shell. One GPU job at a time (8 GB card).
