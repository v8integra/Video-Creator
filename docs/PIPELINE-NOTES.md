# Pipeline Notes

Every rule, setting and gotcha learned on the old pipelines, gathered so nothing depends on memory or on reading the old folders. Gathered 2026-12-18 from:
- Claude's project notes for the AI Video Series, The Night Classroom, Learn to Code, DemoReel and the Kokoro pronunciation checks
- `AI-Video-Series\completed\series-lessons-learned.md` (the series checklist)
- `The-Night-Classroom\learn-to-code-2027-plan-v1-draft.md`
- the READMEs and script header comments of `ai-eng-series`, `learn-to-code` and voice-bench, and both `voice.config.json` files

**Keep this file current.** When a review or render turns something up, add it here, in the right section, with the date.

Where a note came from the old pipelines and will change once things move in (slices 2–4), it says so.

---

## 1. Channels

### V8developing (AI Engineering)
- Spoken name: "V eight developing".
- Content: AI Engineering explainers (Mon/Thu long videos, Shorts Tue/Wed/Fri/Sat, a Sunday teaser), weekly "From Zero" specials on Fridays (backlog and ranking in `AI-Video-Series\deep-dive-backlog.md`), and build-along episodes.
- Schedule workbooks: `YouTube Video List — AI Engineering Series.xlsx` (sheet "AI Engineering") and `… Apps and Games Series.xlsx`, in `AI-Video-Series\`. Dates are Excel serials (base 1899-12-30). **Read-only for the app.** If they're ever edited by script, use Excel COM through PowerShell; openpyxl drops their data-validation dropdowns.
- Finished videos go to `Desktop\YouTubeVideos\AI-Video-Series\` (video-0N/, plus "VideoN - Shorts/short-0N/") and build-alongs to `Desktop\YouTubeVideos\AppsAndGames - Series\<id>\`.
- Performance so far (to inform topics): the MCP video did well (~480 views, mostly at launch); "AI jobs" and "Testing your AI" got few views. Search-term topics (like "MCP") beat concept topics (like "Bugs vs Hallucinations"). The channel gets re-evaluated at the end of December 2026.

### The Night Classroom
- Math, science and coding for **adults**. Long series, basics to in depth, one series at a time, taught like a college course.
- Tone: never talks down, never says "you should have learned this in school", explains the why. "It's not too late, and you're not behind."
- Series 1: **Learn to Code for 2027**, 78 lessons. Launches Mon 2027-01-04, long lessons Mon/Wed/Fri (10–15 min), Lesson 78 on Fri 2027-07-02. One Short per lesson (Tue/Thu/Sat), a second only when it earns it. Stay at least one week (three lessons) ahead.
- Next series: math foundations (July 2027) unless that changes.
- Branding: neutral channel brand, each series gets its own accent. Learn to Code: teal, amber, blue and coral on slate. A later math series gets its own accent on the same slate base.
- Upload settings: audience "No, it's not made for kids"; each Short's related-video link points to its lesson; one playlist per stage plus one for the whole course.
- Lesson wording: "next lesson", "last lesson", "before the next lesson", never "next Sunday" or "this week". "Year" means a stage of the course, not a calendar year.
- Course code: new code replaces old code in the existing GitHub repo; the user uploads it.
- Finished videos go to `Desktop\YouTubeVideos\The Night Classroom\`.
- The two channels link to each other in descriptions and on the channel pages.

---

## 2. Briefs and scripts

- **The brief is the one source of narration.** `extract-script` reads it and writes `src/script/<id>.json` (scenes with narration and visual notes). Briefs are now written in Claude Code (scripts written in Claude.ai felt off).
- Brief names the extractors look for (old pipelines): "Video N Brief …", "Shorts Brief …", "Build-Along #N Brief …", "Agents Special Brief …", "Learn to Code · Lesson N Brief …". A "Video N Brief" can carry an `## Upload kit` section (Title, Description opener, Tags, Sources).
- Briefs can arrive with Windows line endings; parse after normalizing to `\n`.
- **Length planning with the voice-bench clone: about 193 words per minute** (Lesson 1: 2,014 words in 626 s). A 12–13 min lesson needs about 2,300–2,500 words. `load.ts` estimates 3.2 words per second. (Older Kokoro numbers: ~165 wpm at speed 0.9; long videos words ≈ (minutes − 0.17) × 165; Shorts words ≈ (seconds − 2.5) × 2.7. Don't use those for the clone.)
- **Count words with the project's own extractor,** which drops headings and cues the way the voice does. Ad-hoc counts overstated scripts by ~140 words. Don't trust a header's "1,800–2,000 words".
- When a script runs short, add depth instead of padding: a longer AI tie-in (ask, verify with a real tool, follow up), a "why it matters later" callback, small habits (shortcuts, DevTools tricks). The user prefers expanding scripts to shrinking targets.
- **Sentence splitting:** split only at `.`, `!` or `?` followed by whitespace (or the end), so `CLAUDE.md` and quoted sentences stay whole. Changing the splitter changes cache keys: check an existing video's timings stay identical afterwards. Avoid "Q.A."-style dots in scripts.
- **Teasers:** each weekly teaser is an extra Short cut from the upcoming long video, posted the day before it. Its narration ends "in my next video".
- **Shorts don't say "link below"** or "my free series" (Shorts can't show clickable description links). End with "Full episode linked on this Short" and attach the long video as the related video.
- **Narrator voice is now the user's own clone,** so first-person stories (the bio, the avionics story) are true in that voice. (The old checklist rule "the narrator is the AI voice, no personal experience claims" applied to the Kokoro era and no longer holds.)
- Lesson 1 bio (user-supplied, never alter): 12 years in the Marine Corps, 4 years teaching Lean Six Sigma (the last 2.5 as senior instructor), a B.S. in CS, a master's in ICT, and full-stack enterprise engineer.
- Build-alongs don't exist for a topic yet → say "coming next" or "coming soon". A baked-in "Coming soon" end card can't be changed after upload, so link the next video with a YouTube Studio end-screen element placed over the card.

## 3. Accuracy

- **Every factual claim has a source.** Each brief gets a sources table: claim, link, date checked. The upload kit lists sources in the description. Tool and version claims are rechecked on render day.
- **Code is run, not trusted.** Planned: `npm run verify -- <id>` runs every on-screen code block with Node in a scratch folder and compares the output with the screen. (Not built yet in the old pipeline; it belongs in Video-Creator.) Math series later: SymPy computes every worked example and answer.
- **Real output only.** Capture terminal, error and validator output from real runs on the exact file state shown (scratch folder, sample user, fixed author dates for stable hashes), and keep it in `<id>-real.ts`. Validator output too (for example the W3C Nu checker's JSON API), so line numbers match.
- **AI answers are real.** Run AI tie-in prompts with `claude -p` (with `--allowedTools` for any command it should run) *before* writing the scenes. Trim the answer for the screen, never reword it. In `-p` mode Claude says when a command "needed approval": trim those lines, since the on-screen session would show a permission prompt. If the real answer differs from the plan, change the narration, not the answer. Never stage a mistake that didn't happen; write a backup line for lessons that depend on Claude getting something wrong.
- **Run the checklist on every script before voicing.** Watch absolute words ("only", "always", "never", "exactly", "two") especially in Shorts, where scripts get squeezed hardest. Say what exists, then what people actually use and why (JavaScript has three variable keywords; modern code uses two).
- Quote error messages exactly (Git: "no changes added to commit" for a changed tracked file vs "nothing added to commit but untracked files present" for a new file).
- Cover Mac differences wherever the screens show Windows (`code` in PATH, Reveal in Finder, Command shortcuts, shell defaults, window chrome: a Mac window has no in-window menu bar).
- Say plainly which tools cost money (Claude Code needs a paid plan or an API account).
- "Skip ahead" advice must not skip a prerequisite. Phase and episode counts in narration must match the plan's curriculum table.
- Cold opens only show what the episode actually does. A promise like "we'll see that in a minute" must be kept.
- Numbers in a script must match the project's own data; run the math with the real values before writing the scene.
- When a demo says "a different bug", check it looks different on screen.
- Check claims about what a page looks like by rendering the real code and measuring.
- Where a value changes over time (tool versions), show a pattern like `v26.x.x`, not a made-up number.
- Data charts: chart only sourced points; any shape between them is dashed and labelled "simplified".
- Known facts to keep straight: Anthropic API version 2026-10-21 removed `temperature`, `top_p` and `top_k` (sending them returns 400), and even at 0 output was never fully deterministic. Never tell viewers "most APIs have temperature" as current advice.
- layoffs.fyi needs a real browser (a plain fetch only gets a page shell). The NY Fed CS-major unemployment interactive can't be read reliably.

## 4. Voice (voice-bench)

### Setup and locations
- Engine: Qwen3-TTS 1.7B Base (Apache 2.0), cloning from a short reference recording, with every chunk checked by Whisper `small.en` against the script. Bad takes are retried (up to 3). Output: 48 kHz WAV at -14 LUFS, peaks ≤ -1 dBFS, plus an `.srt`.
- **Video-Creator's copy is `voice/` (slice 2, 2026-12-18).** Code, lexicon, benchmark scripts and `refs/` were copied from the live install (byte-identical); README, `setup.ps1`, `requirements.txt` and `refs/README.md` came from the repo copy, which had the newer README. `narrate.ps1` and `compare.ps1` read the environment folder from `voice/settings.json` (`envsDir`, default `%USERPROFILE%\voice-bench\envs`) or the `VOICE_BENCH_ENVS` variable. Test: `ntc-lesson-01-short-01` generated fresh from `voice/` (0 chunks reused) was **byte-identical** to the original take, so generation is deterministic for the same text, voice and settings: a redo needs a new seed to sound different.
- Until slice 14, the old install still works and is where the old Night Classroom project's `npm run voice-bench` writes; keep both lexicons in step when adding entries. Video-Creator's `npm run voice-bench` uses `voice\`.
- **The old live install is `%USERPROFILE%\voice-bench`. The `Desktop\Projects\Voice-Bench` folder is the repo copy and is behind:** its `lexicon.txt` is missing the entries added since 2026-12-05, its `scripts\` lacks the benchmark helpers (bench_common, build_report, run_qwen, run_chatterbox, score_wer, transcribe), and its `narrate.ps1` has one extra line (a clear error when `envs\qwen` is missing). **Slice 2 copies from the live install,** and keeps that helpful error line.
- **Install at a short path.** PyTorch DLLs fail to load from long Windows paths (`WinError 206`, "DLL load failed"). The Python environment (`envs\qwen`, ~5 GB) stays at a short path, set in settings. Model weights are cached in `%USERPROFILE%\.cache\huggingface` and `\.cache\whisper`.
- Needs an NVIDIA GPU with about 8 GB (the RTX 3070 Ti works); there's no CPU mode. Close GPU-heavy apps while it runs. Speed is roughly 1–2 minutes of generation per minute of audio, plus retries.
- Voice reference: `refs\myvoice.wav` plus `refs\myvoice.txt` (the exact words spoken). With the transcript, the clone copies delivery as well as timbre. Keep it 10–30 s, one speaker, clean, no music or reverb. **Never commit it.**
- ffmpeg and SoX aren't needed; a "SoX could not be found" message is harmless.

### Script format and options
- Plain UTF-8 text. A blank line is a paragraph break (longer pause). `[pause 1.5]` on its own line is 1.5 s of silence and forces a chunk break. Lines starting with `//` are comments. Paragraphs are chunked at about 280 characters on sentence boundaries.
- Numbers, money, percentages, years, decades, times, units and common abbreviations are spelled out automatically. Check with `-Preview` (no GPU work).
- Options: `-Preview`, `-Stems` (one WAV per paragraph), `-Redo 7` / `-Redo 3,7,12-14`, `-Name`, `-Model 0.6B`. Pass-through: `--max-wer 0.05` (default 0.08), `--tries 5`, `--sentence-gap 0.35`, `--paragraph-gap 0.8`, `--lufs`, `--sr`, `--max-chars`, `--temperature`, `--seed`.
- Re-running is incremental: only chunks whose text changed are regenerated.
- Outputs per project: `<name>.wav`, `<name>.srt`, `review.txt` (chunks that failed all checks; listen to these), `chunks\`, `manifest.json`.

### How the pipeline uses it (one flow for both channels since slice 4)
- `npm run voice-bench -- <ids> [--preview | --import | --redo=N]` (in `studio/`): writes `<prefix><id>.txt` into `voice\scripts_in` (one paragraph per scene, word for word, so import-voice finds every scene boundary, plus `[pause N]` lines from the channel's `voiceBench.pauses`), runs `narrate.ps1` with the channel's voice reference, checks for abrupt endings, copies the WAV to `public/audio/source/<id>.wav`, backs up `timings.json`, and runs `import-voice`.
- Project prefixes in voice-bench (channel profile `voice.projectPrefix`): `ntc-` for The Night Classroom, `v8-` for new V8developing videos. Past V8 specials were voiced by hand from a narration `.txt` (for example `Agents Special Narration.txt`, project `agents-special`) and imported with `PARA_GAP=0.6`.
- **Slice 4 test:** the shared command wrote `ntc-lesson-03.txt` and `ntc-lesson-03-short-01.txt` byte-identical to the old pipeline's, pauses included.
- The Agents special's published sentence timings (`timings.json` → `special-agents`) were adjusted by hand after import (sentences run end to end with no gaps); the scene clips are pure import-voice output. Re-running import-voice on it gives the original script's output, not the published timings, and changes its `.srt`. Keep the published timings for that video.
- `import-voice` turns one WAV into per-scene WAVs plus `src/script/timings.json`: Whisper (whisper.cpp `base.en` in `whisper/`) gives word times, aligned to the script; sentence edges snap to real pauses; scenes are cut mid-pause. It stops rather than guess if a scene boundary has no pause. It prints matched words and a CHECK list. It never changes the source file.
- **`PARA_GAP=0.6`** for voice-bench audio: voice-bench puts exact digital silence between paragraphs, so exact-zero gaps of at least that length force the scene cuts. It errors if the gap count isn't scenes − 1.
- `join-audio` joins narration made in parts (24 kHz mono WAV, silence between parts). It was written for ElevenLabs' character cap; keep it only if a voice-bench run ever needs splitting.

### Problems and fixes
- **Run-together sentences:** a period alone didn't make the clone pause ("has a name. It's called tutorial hell." had 0 s gap). Fix: `voice.config.json` → `voiceBench.pauses: [{ id, after, seconds }]`, which writes a `[pause N]` line after that sentence (chunk break plus real silence; captions unaffected). Typical values 0.3–0.44 s; 3 s for a deliberate beat.
- **Clipped endings:** the clone sometimes stops mid-sound at a chunk end ("night class" cut off at ~5:15). Fix: redo that chunk with a new seed (`--redo=N`). voice-bench.mjs flags any take whose last sound is louder than -35 dB ("CHECK abrupt endings"); retake every flagged chunk.
- When the user reports a problem at a timestamp ("at 4:30 the audio cuts out"), map the time to the chunk, redo only that chunk, and re-import.
- A failed or partial run should be renamed, not overwritten (the install has `ntc-lesson-03.broken-run2-1127`, `ntc-lesson-03-short-01.run1`).
- Long-video lead-in: a quiet beat (music only) before the first word of a long video, so it doesn't start abruptly; Shorts start on the hook. Learn to Code: `LEAD_IN_SECONDS = 0.75` in `src/templates/Lesson.tsx`. ai-eng-series: `src/lead-in.json` (23 frames at 30 fps), with a `finished` list of videos rendered before the lead-in existed (video-01–05 and the early build cuts), which must keep 0 so re-renders match. Captions, music, upload-kit, stills, load.ts and SceneTimeline all read it. Keep it single-sourced.

### Lexicon (pronunciation)
- **Spoken spellings go in voice-bench's `lexicon.txt`, never in the brief,** so captions keep the written form. Format `Written form = how to say it`; case-insensitive, whole words; phrases work. Audition new terms before voicing a full lesson.
- Current entries include: CLAUDE.md, md, MCP, JSON = jason, irm, iex, README(.md) = read me, journal.md, github.com, binary numbers (1101, 1011, 01000001), CPU/GPU/SSD/GPUs, M4, 1,920 / 1,080, cache = cash, console.log, hello.js, .js, Node.js = Node J S, nodejs.org, code.visualstudio.com, node -v, V8 = V eight, VS Code, npm, LTS, zsh = Z shell, .msi, .pkg, PATH, keyboard shortcuts (Ctrl+Shift+J etc.), ReferenceError, SyntaxError, folder names with dashes, `2 + 3` / `"5" + 3`, SDK, API = A P I, ID. Some entries are one-off fixes for a single bad read ("consol", "V8 lives", "went wrong, and where").
- Learn to Code's `voice.config.json` still has a Kokoro `pronounce` map (C# = C sharp, RAM = ram, PATH, JIT, C++, Node.js); that's for Kokoro drafts only.

## 5. Kokoro (timing drafts only)

- kokoro-js 1.2.1 (q8, CPU). Never publish Kokoro audio. Use `npm run voice` only for a timing draft before the real voice exists.
- Old settings: voice af_bella at speed 0.9 (V8), af_heart (DemoReel). Speed doesn't stretch the gaps.
- A lone capital "A" reads as the article "uh" anywhere in a spelled-out acronym ("A P I" → "uh-pie"); write the letter A as "eh" ("Q eh"). `phonemize()` isn't a reliable check: probe Kokoro's own phonemes (copy `node_modules/kokoro-js/dist/kokoro.js` to `_probe.mjs`, append `export {m as __phon};`, call `await __phon(text, 'a')`, delete the copy). Only override words that are actually wrong.
- Known Kokoro fixes: "CompTIA" → "Comp T I eh", "readme" → "read me", "to-do" → "two-do", "QA" → "Q eh", Vite → "Veet", Vitest → "Veet test"; years 2020–2026 and 2035 → "twenty twenty-…". Kokoro spells some all-caps words letter by letter (DOM) and reads others as words (GET, POST): time each all-caps word three ways before voicing.
- Don't import `scripts/voice.mjs` from another script: it runs its CLI on import.
- kokoro-js is English only.

## 6. Captions

- Captions come from the script text and the voice's own sentence timings, not speech-to-text, so every word is spelled as written. Within a sentence, time is shared out by character count.
- Caption chunks: at most two lines of about 42 characters. Avoid a lonely one- or two-word last caption (pull a word back from the previous one).
- Shorts have word captions burned in (`src/script/words/<id>.json`), so they need no `.srt`.

## 7. Remotion (studio)

- **Video-Creator layout (slice 3, 2026-12-18):** one project in `studio/`. Each channel's old `src/` is copied as-is to `src/channels/v8developing/` and `src/channels/night-classroom/`; `src/Root.tsx` wraps each channel's own Root in a channel Folder ("V8developing", "NightClassroom"), because both use inner folders called "Shorts" and "Thumbnails". Composition ids are global and must stay unique across channels. `public/` is the merge of both old `public/` folders (no file names clashed). One `whisper/` (from ai-eng-series). Voice configs: `voice.config.v8developing.json`, `voice.config.night-classroom.json`.
- **One script set (slice 4, 2026-12-18).** Run everything from `studio/`; the channel comes from the id (`channels/<channel>.json` → `idPattern`: `lesson-…` is The Night Classroom; `video-`, `short-`, `build-`, `special-` are V8developing):

  | Command | What |
  |---|---|
  | `npm run script -- --channel=ntc` / `-- <ids>` | Briefs → `script/<id>.json` (each channel has its own brief parser in `scripts/<channel>/extract-script.mjs`) |
  | `npm run voice-bench -- <ids> [--preview\|--import\|--redo=4,9]` | Narration text → voice-bench (Video-Creator's `voice/`) → abrupt-ending check → import |
  | `npm run import-voice -- <id> <wav>` | One narration file → scene clips + timings (uses the channel's `voice.paraGap`) |
  | `npm run voice -- <ids>` | Kokoro timing draft only; refuses if a voice-bench take exists (`--force` to override) |
  | `npm run captions / music / finalize -- <ids>` | As before, for any channel |
  | `npm run stills -- <CompositionId> <outDir> …` | Stills; channel from the composition id |
  | `npm run upload-kit -- <ids>` | Kits (each channel has its own builder in `scripts/<channel>/upload-kit.mjs`) |
  | `npm run compare-videos -- <new.mp4> <ref.mp4>` | Migration check: duration, SSIM, loudness |
  | `npm run v8:<tool>` | Build-along tools (record, script:build, gather-build, capture-build, footage-map, cut-scenes, auto-cut, mask-chat), kept as they were |

- How it fits together: `scripts/lib/channels.mjs` loads the profiles and each channel's `scripts/<channel>/conventions.mjs`, which holds the id rules that used to be copied into every script: `isShort`, `leadFrames`/`leadSeconds`, `holdSeconds`, `audioSub` (V8 clip folders are `v01`, `s12`, `sagents-1`; Night Classroom folders are the id), `compositionFor` and `idForComposition`. V8 compositions follow the pattern rule (video-01 → Video01, build-01-short-02 → Build01Short02) except a short list of irregular ids in its conventions file. All 86 old V8 ids map exactly as the old hand-kept list did.
- **Registering a new video now** takes only `Root.tsx` and `load.ts` in the channel's src. Finalize, stills and the upload kit no longer need an entry. The V8 kit's narration line defaults to the profile's voice-bench wording; the old stock-voice and hosted-clone id lists are history only (so a regenerated old kit stays truthful) and must never grow.
- The Night Classroom finalize's peak fix (dynamic pass, else turn down to -1.5 dBTP) is now used for both channels; the V8 copy didn't have it. It only acts when the true peak is above -1 dBTP.
- The V8 Kokoro script (with its ElevenLabs engine, audition and record hooks) was dropped; the shared Kokoro draft script comes from the Night Classroom version.
- **Slice 3 test (2026-12-18), passed:** re-rendered from `studio/` with the per-channel finalize scripts of that slice (about 9 min and 10 min), then compared with `node scripts/compare-videos.mjs <new> <reference>`. Lesson 3: duration identical (797.781 s), SSIM min 0.9999 over 158 sampled frames, loudness -14.02 vs -14.02 LUFS, `.srt` identical. Agents special: duration identical (928.917 s), SSIM min 0.9995 over 184 frames, -14.03 vs -14.03 LUFS, `.srt` identical. Renders aren't byte-identical (file sizes differ by a few hundred bytes), so always compare by duration, SSIM and loudness, not by hash.
- Migration fixes needed in slice 3: five build-along videos imported `clips.json` from `public/` by a relative path (`../../public/build/…`), now two folders deeper (`../../../../public/build/…`). Watch for any import that leaves `src/`.
- Remotion's bundled ffmpeg also lacks the `fps` filter; `compare-videos.mjs` uses DemoReel's ffmpeg-static for SSIM.
- Remotion 4.0.543 in both projects; their `remotion.config.ts`, tsconfig, eslint config and dependencies were identical (ai-eng-series also has `@remotion/install-whisper-cpp`). Studio for ai-eng-series ran on port 3010 (launch.json "ai-eng-series").
- Finished Night Classroom videos were actually filed in `Desktop\YouTubeVideos\LearnToCode - Series\<id>\` (not a "The Night Classroom" folder).
- **Registering a new video:** in the old pipelines every new id had to be added in five places (`Root.tsx`, `src/script/load.ts`, finalize's COMPOSITIONS, the stills map, the upload-kit's voice list), and `load.ts` was easy to miss. Since slice 4 only the channel's `Root.tsx` and `script/load.ts` need it; the scripts follow the channel's conventions.
- Lessons are data: `src/lessons/lesson-NN.ts` holds scene blocks cued by spoken phrases (`beat(scene, phrase)` estimates timing by word position); the template is `src/templates/Lesson.tsx`, block types in `blocks.ts`; custom scenes in `lesson-NN-custom.tsx`; real captured output in `lesson-NN-real.ts`. Root registers a wrapper component per lesson, not defaultProps (functions aren't JSON-serializable).
- Learn to Code's Root starts empty, so `remotion compositions` errors until a lesson is registered.
- **Gotchas:**
  - `AbsoluteFill` always forces width and height to 100%, so with a `top` offset it runs off the bottom. Set `bottom: 0, height: 'auto'` too.
  - An `AbsoluteFill` inside a padded parent ignores the padding (Backdrop insets its content box for this reason).
  - `Appear` unmounts until its frame, so centered flex rows shift as items appear. Use an opacity-only fade when siblings must hold their place.
  - Turn off programming ligatures in the code font (`font-variant-ligatures: none`): JetBrains Mono drew `===` as one symbol, contradicting "three equals signs".
  - A `srcdoc` iframe needs an absolute `<base href>`; a scaled iframe needs `will-change: transform` or its text gets colored fringes.
- Reusable components already built (ai-eng-series): Stats (SourceTag, StatCard, LineChart, BarChart), PlanPeek, Roadmap, LoopRing, BuildRecap and BuildChapters (build-alongs), ShortFrame (Shorts: hook, visual from y=640, word captions, end card; props visualTop and hookSize), Outro (takes `image` for videos already out). Learn to Code: Appear, Backdrop, Captions, Icons, Kitchen, Series, Lesson template.
- Code shown on screen can be generated from real files (`code.gen.ts`, copied from the demo project), never retyped.
- Visual rule: all series use Remotion mock-ups, not screen recordings: editors, terminals, browsers, DevTools, installers and Claude Code sessions are drawn as original mock-ups, no screenshots or logos. Mock-ups use fake data only ("Sam", `sam@example.com`, `C:\Users\sam\...`, `.example` domains, fake tokens). Write a mock data spec in the brief so every scene stays consistent.
- Build steps shown on screen are derived from the finished file by removing whole sections in code, never retyped; interim code differs from the final only by the stated difference.
- Visual check: `stills.mjs <Composition> <outDir> [fractions] [scenes] [--scale=0.5]` renders stills per scene. For contact sheets, Remotion's bundled ffmpeg has no `xstack`, `tile` or `hstack` and there's no PIL: use DemoReel's `ffmpeg-static` or PowerShell `System.Drawing`.

## 8. Music and loudness

- Music is a synthesized ambient pad (slow sustained chords, no melody, no samples, so royalty-free by construction), chosen by the user. Level 0.14 under the voice, 0.4 in the outro. A real track can replace `public/audio/music/<id>.wav` (any length; it fades out).
- **Every video and every Short needs its music file** before finalize (finalize fails with a 404 without `public/audio/music/<id>.wav`). Run `npm run music -- <id>` for specials' Shorts too.
- The seconds held after the last scene must match between music.mjs and Root.tsx (long videos) / SHORT_END (Shorts).
- `finalize`: renders `out/<id>/<id>-raw.mp4`, then two-pass `loudnorm` to -14 LUFS / -1.5 dBTP (video untouched), writes `out/<id>/<id>.mp4` and copies the `.srt`, then deletes the raw file.
- **Read the loudness lines in every finalize log,** not just "done". Once the peak fallback turned a whole mix down 3 dB (to -17 LUFS) because the dynamic pass missed by 0.02 dB; finalize now trims whichever version peaks lower.
- Remotion's bundled ffmpeg has `loudnorm` but not `volumedetect`, and needs `-vn` when measuring.

## 9. Thumbnails

- Thumbnails are Remotion compositions (src/thumbs), on brand. Long videos: 1280×720 PNG (16:9), rendered to `out/<id>/thumb-*.png`; recent specials have A/B/C variants (`thumb-agents-a/b/c.png`).
- **Every Short gets a custom vertical thumbnail, 1080×1920 (9:16)**; 16:9 gets chopped in the Shorts feed. Same style as the long thumbnails: headline on top, visual below (Frame/Headline/Visual helpers; `zoom` scales the visual). Output `out/<short-id>/<short-id>-thumb.png`, listed in the upload kit. YouTube's auto-picked frames were poor.
- YouTube Test & Compare (A/B) has not given a winner yet: "not enough views". Until it does, the vision model's score is the second opinion.
- Thumbnail naming in upload-kit once printed `thumb-0N.png` where the file was `video-09-thumb.png`: make the kit read the real file names.

## 10. Upload kits

- One `out/<id>/<id>-youtube.txt` per video: title, description (opener, chapters, sources, links), hashtags, tags, playlist, thumbnails, upload settings and the AI-disclosure answers. Shorts get a short kit.
- **Limits, checked every time:** title ≤ 100 characters; description ≤ 5,000; tags ≤ 500 characters total (a tag with a space costs 2 extra for its quotes); 3–15 hashtags (more than 15 and YouTube ignores them all; the first three show above the title).
- **Chapters from the real voice timings,** never estimates: the first at 0:00, at least three, each at least 10 s.
- YouTube rejects `<` and `>` in descriptions, so every `<link>` placeholder must be replaced before publishing. When sources are empty, use a "Mentioned in this video" list with placeholders the user fills.
- Learn to Code kits paste in the brief's practice checklist and take chapter times from the real part starts.
- **AI-use disclosure:** Studio asks four questions (a real person saying or doing something they didn't; altered real footage; a realistic scene that didn't happen; AI music as the main focus). For these videos the answer is No to all four. YouTube lists "cloning one's own voice to create voice overs or dubs" as not needing disclosure. Kit wording: "Narration: my own voice, cloned with AI (voice-bench with Qwen3-TTS, run locally)." The old upload-kit kept a hand-maintained `SELF_CLONE` id list for this; in Video-Creator it comes from the channel profile, and every video uses the clone.
- Before pasting any copied request into an AI tool on screen, delete cookie and auth lines.
- **Upload stays manual.**

## 11. Build-along episodes (V8developing; copied in, no app steps yet)

- One public GitHub repo per build, with the plan file at the root and a blank `plan-template.md` (master template: Snake's, including the final engineering-document slice). Each build's CLAUDE.md has "Changes during the build" and "Each slice" rules; `/checkpoint` logs Problems and fixes, Lesson, Size and a hand-coding estimate. **Run the build session in the build's own folder,** or `/checkpoint` doesn't load. Commit setup files before recording.
- Recorded format (v2): hook, title naming the app, ~45 s demo, plan overview, one chapter per slice ("SLICE N OF M" header), outro with time saved (shown as an estimate next to real time). Target 12–13 min.
- Scripts: `gather-build` (pass the session JSONL explicitly; it otherwise picks the largest), `footage-map`, `cut-scenes`, `auto-cut`, `mask-chat` + `ocr.ps1`, `capture-build`, `extract-build`. Align recordings by the OBS file-name timestamp against JSONL timestamps.
- **Privacy:** chat footage shows `C:\Users\<name>\…` paths, "Session moved to …" messages and terminal prompts. Run `mask-chat` before `cut-scenes` on every recorded build; record in a neutral folder where possible.
- **`git worktree remove` follows a node_modules junction and deletes the real packages:** remove the junction with `fs.rmdirSync` first.
- Don't kill the user's dev servers (they lock rolldown's `.node` file); repair with `npm install`, not `npm ci`.
- GitHub Pages: use the Actions deploy workflow (`.github/workflows/deploy.yml`, Pages source = GitHub Actions). "Deploy from branch" serves source files and gives a blank page.

## 11b. DemoReel app demos (not in this version; for later)

- `Desktop\Projects\DemoReel`: scripted (not live-AI) driving of Electron apps with playwright-core `_electron` and the CDP screencast, Kokoro voice, ffmpeg-static. Scripted driving looks smooth; live AI control looks jittery on video.
- True 1080p: `--force-device-scale-factor=1.5` with a 1280×720 window; call `setBounds` at 0,0 before `setContentSize`, or Windows clamps the window to the screen.
- Native `<select>` popups don't appear in the screencast; use the `select` step (selectOption).
- Probe the real DOM before scripting; guessed selectors failed twice.
- Multi-part runs: frames are sorted and out-of-range ones dropped (pre-start frames stamped late once froze chapters).

## 12. Files, repos and Windows

- On Windows, Python's text mode writes CRLF. Edit project files with `newline=''` (or in binary) and scan for `\r` with Python before handing files over (`grep $'\r'` in Git Bash missed them).
- Keep video files and project code in separate folders. Write the project code before the video: the code on screen is the code in the repo, so a script that disagrees with its folder gets fixed, not the code.
- Course repos: one `Video-N/` folder per video with the complete project at that point, a `homework/` subfolder, and `Full-Project/` matching the newest video.
- npm 11 needs `allowScripts` approval for packages with install scripts (ffmpeg-static, onnxruntime-node, sharp, protobufjs, esbuild).
- The `whisper/` folder (whisper.cpp + `base.en`) was set up in ai-eng-series by `npm run record -- setup-whisper` and copied into learn-to-code. Learn to Code's `.gitignore` doesn't ignore it; Video-Creator's does.
- The user moves finished deliverables by hand from `out/` to `Desktop\YouTubeVideos\…`, and finished briefs to a `completed\` folder. Scripts that read briefs must look in both places.
- The user commits and uploads code themselves.

## 13. Workflow and approvals (how the user works)

- Per video: brief (user reviews) → voice (user listens and notes timestamps) → visuals and render (user reviews) → Shorts → thumbnails → kits. Nothing moves on without the user's OK.
- The user hand-tests and listens at the end of each stage and reports exact timestamps. Fix only what's reported, keep the rest.
- Accuracy is checked before voicing, because the user only hears problems after a full render.

## 14. The app (slice 5 on)
- `app/` is Electron 45 + React 19 + Vite 8, TypeScript. The UI (`src/renderer`) is built by Vite; the main process and preload (`src/main`, `src/preload`) by `tsc` to CommonJS in `dist-electron/`. `src/shared/types.ts` is the one state model both halves use.
- The window is sandboxed (context isolation on, no Node in the UI). The UI reaches files only through `window.api` in the preload, which calls the main process over IPC.
- **Video state:** `videos/<id>/state.json`, one per video, schema 1: id, channel, title, start source (trends / series / lesson / prompt + the Start text), the 8 steps (status waiting, working, needs-review, approved or redo; versions with outputs; current version), jobs, package path. The main process is the only writer, and writes to a `.tmp` file then renames it, so a crash never leaves half a file.
- The main process watches `videos/` and tells the UI when any `state.json` changes, so edits from Claude's tools (slice 6) or by hand show at once.
- **New video ids:** the app suggests the next free id (`lesson-NN` after the highest in the Night Classroom studio scripts; `video-NN` for V8developing). It refuses ids that break the channel's `idPattern`, aren't lowercase-and-dashes, or are already used by a studio script or another video.
- Electron's binary download is an install script; npm 11 blocks those unless allowed, so `app/package.json` lists `electron@<version>` under `allowScripts`. After upgrading Electron, update that entry (or run `node node_modules/electron/install.js`).
- **Slice 5 test (2026-12-18), passed**, driven with Playwright against the real window: suggestions lesson-04 / video-17; lesson-03 refused as used and video-99 refused for the Night Classroom; a test video created with 8 waiting steps; a hand edit to its `state.json` showed in the open window within a second; after closing and reopening, Home and the workspace showed the same state. The test video was deleted afterward.

### Claude inside the app (slice 6)
- The app starts one `claude` in a pseudo-terminal (node-pty, prebuilt Windows binaries, no rebuild needed for Electron) in the Video-Creator folder and shows it with xterm.js in the workspace's right panel (drag the divider to resize). The process lives in the main process, so it keeps running while you're on Home; the panel replays recent output when it opens. Restart/Start is on the panel's bar.
- **MCP server:** the app listens on `127.0.0.1` on a random port, at `/mcp` (streamable HTTP, stateless), and refuses any request without its per-launch token. It puts `VIDEO_CREATOR_MCP_URL` and `VIDEO_CREATOR_TOKEN` in the terminal's environment, and `.mcp.json` reads them. A `claude` started outside the app finds no server (the fallback address goes nowhere), which is right: the tools only exist while the app runs.
- Tools: `list_videos`, `get_state`, `get_settings`, `start_video`, `post_options`, `set_step_status` (working or waiting only), `add_output`, `request_review`. There is no approve or reject tool. Rules the tools enforce: a step can't move until every earlier step is approved; approved steps are final; `add_output` paths must exist inside the Video-Creator folder; `request_review` needs output in the current version, and after a reject needs a new version first.
- **Approve / Reject:** only the UI buttons (IPC, never MCP). The app types one line into Claude's prompt, then Enter a moment later (so Claude Code doesn't take it as a paste): `[Video-Creator] lesson-04 · Step 2 (Packaging draft) was rejected. Note: "…". Redo only what the note is about…`. Newlines in notes become ` / `. If Claude is mid-turn, Claude Code queues the message.
  - Topic reject clears the options (current version → none); the old option files stay in `videos/<id>/topic/` as history. Approving the topic with several options needs a pick, records it, and uses its title as the video title if none was set.
  - A later reject keeps the version and stores the note on the step; the next `add_output` opens a new version that records the note it answers.
- **New video** (UI) creates the state and sends Claude the start message: id, channel, start source and the Start text.
- **Permissions:** `.claude/settings.json` enables the `video-creator` server and allows `mcp__video-creator__*`. Claude Code ignores a project's permission rules until the folder is trusted, so the first run in the app asks you to trust the folder; after that the app's tools run without prompts. Other tools keep Claude Code's normal prompts unless you set `claudeArgs` in `%APPDATA%\video-creator\settings.json` (for example `["--permission-mode", "acceptEdits"]`).
- Tests can replace claude with another program: `VIDEO_CREATOR_CLAUDE='["cmd.exe","/k"]'`.
- **Slice 6 test (2026-12-18):** with `cmd.exe` standing in for claude, an MCP client and the real window: wrong token → 401; no approve/reject tool; `set_step_status` approved and redo refused; step 2 refused before step 1 approved; a path outside the folder refused; topic reject reached the terminal with the note, cleared the options, and the next options version recorded the note; approve needed a pick, reached the terminal, set the title; post_options after approval refused; step 2 reject kept version 1, request_review refused until a new version, then v2 recorded the note; New video sent its start message. Then real Claude (`claude -p` in the folder, app running) created a video and posted options through `.mcp.json`, and its `set_step_status(approved)` was refused. Not tested: the interactive `claude` in the app panel, because the first run needs you to trust the folder.

### Job queue (slice 7)
- Claude starts pipeline commands with `run_job`, never in its own shell. Kinds: `voice` (mode `full` = generate + import, `preview` = narration text only, `import` = an existing take; `redo` = chunk numbers), `captions`, `music`, `render` (new `npm run render-draft`: half-size draft to `studio/out/<id>/<id>-draft.mp4`), `finalize`, `upload-kit`. `ids` adds the video's Shorts. Also `job_status`, `job_log`, `cancel_job`. Jobs follow the step rules (earlier steps approved, approved steps final, ids must fit the channel).
- **GPU jobs** (voice full, render, finalize) run one at a time, oldest first. Before one starts, the app asks Ollama's HTTP API (`/api/ps`, then `keep_alive: 0`) to unload every model and waits until none is loaded; the job log's first line says what it did. Jobs that use Ollama themselves (thumbnail evaluation, slice 11) are marked to skip that. CPU jobs start at once. The app only talks to Ollama's API; it never runs the `ollama` command, because that starts the Ollama app, which then downloads updates.
- **Each job runs detached** through `app/job-runner/run-job.cjs`, which writes `videos/<id>/jobs/<job>.log`, a pid file, and at the end an exit file with the real exit code (the folder is gitignored; the job's summary is in `state.json` → `jobs`). Closing the app doesn't stop jobs. On reopen:
  - a job still running is followed again ("still running from before the app restarted");
  - one that ended while the app was closed shows its real result ("finished while the app was closed");
  - one whose runner is gone with no exit file shows **stopped**;
  - queued jobs queue again, in order.
- When a job ends, Claude gets a `[Video-Creator] Job <id> (…) done in 4m 12s` (or failed, with the error line) message. Messages sent in the first 10 s after Claude starts wait for its prompt, and messages go one at a time.
- The Jobs panel shows this video's jobs and any active job elsewhere, the GPU queue order, a progress bar (from counts like `Rendered 372/1671` in the output), the last line (the error line for failed jobs), the log, and Cancel (stops the runner's whole process tree with `taskkill /T`).
- Tests use `VIDEO_CREATOR_TEST_JOBS=1`, which adds a `test-sleep` job kind.
- **Slice 7 test (2026-12-18), passed:**
  - GPU rule with real Ollama: qwen3.5:9b loaded; a GPU job that uses Ollama (standing in for thumbnail evaluation) ran and the model stayed loaded; a second GPU job queued behind it ("waiting behind 1 GPU job") while a CPU job ran at the same time; the second started only after the first ended, Ollama had nothing loaded when it started, and its log says "Unloaded qwen3.5:9b from Ollama."
  - Real jobs: captions for lesson-03 (srt identical to the baseline); a draft render of lesson-03-short-01 with live progress; a failing job reported failed with its error to Claude.
  - Restart rule, closing the app by its window: a running GPU job was followed again and ended done with exit 0; the GPU job queued behind it queued again and ran after it; a job that ended while the app was closed showed its real result; a job whose runner was killed while the app was closed showed stopped; Claude was told about each. Cancel stopped a running job's whole process tree.
  - Test note: Playwright's `app.close()` waits for every process holding its output pipes, detached jobs included, so restart tests must close the window and wait for the Electron process instead.

### Review panels (slice 8)
- Outputs show by kind: **markdown** (the app's own small renderer: headings, lists, tables, code, quotes; all HTML in a brief is escaped, links are shown but never followed), **audio** cards, **video** player, **image**, **text**.
- Media is served to the UI as `vc://media/<path>` by the main process, with byte ranges so seeking works, and only from inside the Video-Creator folder. The window can't navigate away or open new windows.
- **Audio card:** play/pause, time, a seek bar split into voice-bench chunks (flagged chunks red, the current chunk highlighted, your notes as yellow pins), the current chunk's text, the list of flagged chunks (click to jump), and "Note at m:ss".
  - Chunk times come from voice-bench's `manifest.json`: since slice 8, `voice/scripts/narrate.py` writes each chunk's `start`, `end` and `pause_after` in seconds (only the manifest changed; audio output is unchanged). Takes made before that have no chunk map.
  - Flags: voice-bench's own (word errors, pace) plus the abrupt-ending check, which `npm run voice-bench` now also saves to `voice/projects/<name>/checks.json`.
  - `add_output` with kind `audio` looks up `voice/projects/<prefix><file name>/` and stores the chunk map on the output, so old versions keep theirs.
- **Video:** the player plus "Note at m:ss".
- **Notes by time** collect under the output and go with Reject (the text box can then stay empty). A note on a voice-bench take names its chunk, and Claude's message says exactly what to run, for example: `at 0:18 in lesson-95.wav (chunk 2, 0:13.4-0:24.9, "…"): the audio cuts out here … Regenerate only the chunk(s) named: run_job voice with ids ["lesson-95"] and redo "2"`.
- **Versions:** tabs per version (current, rejected). An older version shows exactly what you reviewed, with your reject notes and pins. When you reject a version (or a job starts reworking one that's up for review, or Claude starts a new version), its files are copied to `videos/<id>/versions/s<step>-v<N>/` and the version points at the copies, so a redo that rewrites `public/audio/source/<id>.wav` can't change it. Large media there is gitignored like the rest of `videos/`.
- **A redo is per chunk, but the full take changes slightly everywhere:** voice-bench normalizes the whole file's loudness after assembly, so the new take's other samples differ by a tiny gain, and later chunks shift if the redone chunk's length changes. The chunk files that weren't redone are byte-identical, which is what "the rest byte-identical" checks.
- **Slice 8 test (2026-12-18), passed**, with a temporary `lesson-95` (Lesson 3's Short script) and real voice-bench generation through the job queue:
  - A brief with a table, code, a list, a quote, plus pasted `<script>` and `<img onerror>` rendered correctly; the HTML showed as text.
  - The take (4 chunks, 54.5 s) got its chunk map; the player's duration matched the manifest; clicking the seek bar jumped to chunk 2 and playback ran from there.
  - A note at 0:21 → Reject → Claude's message named chunk 2 and `redo "2"`; v1 was frozen to `videos/lesson-95/versions/s4-v1/` (identical to the reviewed take).
  - Running that redo: voice-bench "4 chunks (3 reused, 1 to generate)"; only `c002.wav` changed, the other 3 chunk files byte-identical.
  - v2 records the note it answers; viewing v1 plays the frozen file with the note pin. A 13-minute MP4 seeks to 500 s. A media URL outside the folder is refused.
  - The same text, voice and seed gave the same first take in two runs (deterministic, as in slice 2).
  - Everything the test made was removed afterwards and the Night Classroom `timings.json` restored.

### Trend research (slice 9)
- **API key:** Settings → YouTube Data API. Stored encrypted with Electron safeStorage (Windows DPAPI, this Windows user only) in the app's userData `secrets.json`; never in the repo, settings, logs, job files, Claude's environment or any tool result. On first start the app imports `YOUTUBE_API_KEY` from the folder's `.env` (git-ignored) and Settings then suggests deleting that line, since Claude Code in the app can read files here.
- **Quota guard:** the ledger (userData `quota.json`) counts units per quota day (the Pacific date; YouTube resets at midnight Pacific). Search 100 units; videos, channels, playlistItems 1 per call (50 ids per call). A run is refused up front if its estimate (100 per uncached search + 100 for lookups) would pass the daily limit (Settings, default 3,000); every single call is also checked before it's sent. Units are counted when a call is sent (YouTube charges failed calls too).
- **Cache:** every response in `research/cache/youtube/` (git-ignored) for 24 hours. A run's window starts at midnight UTC, so the same seed on the same day sends identical searches and hits the cache.
- **A run** (`research/trends/<date>-<seed>[-N]/`: `run.json`, `table.json`, `raw/` git-ignored) is one job in the GPU queue (it runs inside the app, since it needs the key; in-app jobs log to `research/jobs/` and don't survive a restart):
  1. search the seed by relevance and by views, plus up to 2 close variants (100 units each), inside the 7- or 30-day window;
  2. video details; live/upcoming dropped;
  3. the local model (qwen3.5:9b via Ollama's HTTP API, `think: false`, JSON schema) marks each result on-seed or not, 40 at a time; anything it skips counts as off-seed;
  4. channel medians: the last 15 uploads of up to 60 on-seed channels;
  5. our math (`app/src/main/trendmath.ts`), then the model clusters on-seed videos and drafts ~10 options citing video ids. **Our check** keeps an option only with 2+ on-seed videos from 2+ channels; it adds the numbers to "why" and writes "competition" from the cluster. If fewer than 6 pass, the model gets one retry with the reasons.
- **Claude instead:** Settings → Trend analysis → Claude. Steps 3 and 5 are skipped; Claude gets a message, reads `table.json` and calls `save_trend_analysis` (same checks).
- **Step 1:** a new video started from "Trend research" makes the app start a 7-day run itself; its options land on step 1 with their evidence (expand "Evidence" under an option). Claude is told not to post options, and to suggest variants or 30 days if it comes back thin.
- **MCP tools:** `youtube_quota`, `youtube_search`, `youtube_videos`, `youtube_channels` (quota-counted), `run_trends`, `list_trend_runs`, `trend_run`, `save_trend_analysis`, `local_model` (refused while a GPU job runs or waits).
- **Screens:** Trends (seed, variants, 7/30 days, runs list, options with evidence, clusters, the results table with off-seed rows hidden by default), Settings (key, quota, limit, local/Claude switches). Home shows today's quota. Evidence links open only `youtube.com/watch` URLs, in your browser.
- Channel profiles got `defaultSeed`: V8developing "AI Engineering", Night Classroom "free classes".
- **Slice 9 test (2026-12-18), passed:**
  - Math: a 3-day-old video with 30k views on a 2k-median channel → 416.7 views/h, ratio 15, flagged. One-video, one-channel, off-seed and made-up evidence are dropped.
  - "AI Engineering", 7 days: 81 videos, 42 on-seed, 39 channel medians, 254 units; 10 options (roadmaps, forward-deployed engineers, RAG interview prep, AI vs software engineering…).
  - "free classes", 7 days: 88 videos, 56 on-seed, 251 units; 6 options (free AI certifications, Excel, Python courses, creative arts, school exams, UPSC prep), 4 dropped as one-channel. The filter dropped game trailers, police-vacancy news and unrelated exam livestreams. The two lists share no titles and no evidence videos.
  - Seed rule: no AI-agent topics in "free classes" except free AI *courses*, which are on the seed. (The 7-day "free classes" results are heavily Indian exam coaching; that's what YouTube has for this seed.)
  - Repeat of "free classes" the same day: both searches cached, **0 search units** (13 lookup units, because the on-seed channel set differed by one).
  - Limit set just above the day's use: a new-seed run and a single search were refused before sending; the ledger didn't move. Note: a fully cached run is refused too when under 100 units remain, since the estimate reserves 100 for lookups.
  - New V8developing video from the seed "AI Engineering": the run started by itself and posted 9 options with evidence to step 1.
  - The key appeared in no file under `research/` or `videos/`, nor in settings, quota, the terminal, the Settings page or get_settings.
  - The test video and 2 repeat runs were removed; the first "AI Engineering" and "free classes" runs are kept for slice 13. About 530 units used today.

### Thumbnail research (slice 10)
- **Our thumbnails** render with `npm run thumbs -- <CompositionId>... [--out=dir]` (studio), frame 0 at full size, one `<CompositionId>.png` each. In the app: `run_job` kind `thumbs` with `compositions`, writing to `studio/out/<video>/thumbs/`. CPU job.
- **Reference pull** (`fetch_reference_thumbnails`, or Thumbnail lab → Pull references): one in-app job. Results in `research/thumbs/<date>-<topic>[-N]/research.json`; images cached in `research/references/<videoId>.jpg` (git-ignored, kept 7 days, never redistributed).
  - Candidates: one YouTube search for the topic (about 135 units with video details and channel medians for the 25 most-viewed channels), or an existing trend run's on-seed table (0 units).
  - Picks 8–12 long videos (Shorts and `#shorts` left out): half the top by views, half the top by outlier ratio, at most 2 per channel. Each reference records why it was picked.
  - Images come straight from `i.ytimg.com` (maxres, else sd, else hq; YouTube's grey placeholder is skipped). No API units.
  - The vision model reads each image (text on it, word count, face and expression, colours, layout, focal point). The app counts faces, words and colours itself, then the model writes a pattern summary and 3–5 ways to stand out from these thumbnails. With Settings → Thumbnail analysis → Claude, Claude does the looking and calls `save_thumb_pattern`.
- **References are references**, enforced where the app can: `set_feed_thumbnails` refuses any image from `research/references/` as ours, every thumbnail tool's description says so, and nothing in the studio reads that folder.
- **Mock feed:** our thumbnails go in among the references (3rd, 7th, 11th place), with our title and channel name. Desktop is laid out at YouTube's real size (3 cards across a 1280-wide window) and scaled to fit, so proportions stay true; the panel says the scale. Mobile is the 375 px phone column. "Outline ours" shows which cards are ours.
- **Step 7:** register a research as `add_output` kind `feed` (only `research/thumbs/<id>/research.json` is accepted); the step shows the pattern, the feed and the references. Rejecting freezes a copy of the research file, like any output.
- Tools: `fetch_reference_thumbnails`, `thumb_research`, `list_thumb_research`, `set_feed_thumbnails`, `save_thumb_pattern`; `run_job` kind `thumbs`.
- **Slice 10 test (2026-12-18), passed**, on the Agents special's topic with a temporary `video-90` (steps 1–6 approved on stubs):
  - `run_job thumbs` rendered `ThumbAgentsA/B/C` (1280×720) in 7 s.
  - Search "AI agents explained build from scratch": 10 references from 10 channels, 133 units. 5 were picked by views, 5 by outlier ratio (one by both); for example Jeff Su "AI Agents, Clearly Explained" (6.0M views) and Tech With Tim "Build an AI Agent From Scratch in Python".
  - Pattern: 9 of 10 show a face, a median of 4 words, black and white bases with yellow or orange accents. Suggested gaps include a monochrome palette with one unexpected accent, no face, and code or diagram focus. Ours (no face, purple, short text) already differ on most of these.
  - Step 7's feed: 13 cards (10 references and 3 ours), no broken images; the mobile feed is 375 px wide.
  - A reference image as ours was refused; a feed output that isn't a research file was refused.
  - From the "AI Engineering" trend run: 8 references for 0 units.
  - Fix made after the test: the desktop feed was laid out to the narrow panel (cards far smaller than YouTube's), now real-size and scaled. The word statistic now reads "N of M use 1–6 words, K are busy diagrams over 12" instead of a range, since one diagram thumbnail had 108 words.
  - The test video, its renders and both research runs were removed; the image cache stays (git-ignored).

### Thumbnail scores (slice 11)
- **Rubric** (fixed, in `app/src/shared/types.ts` RUBRIC), 1–10 each, total out of 60: readable (at phone size), contrast, focus, curiosity, matches title, stands out in feed.
- **`evaluate_thumbnails`** (step 7, needs steps 1–6 approved) runs one job per round in `videos/<id>/thumbs/eval-<N>/`. Each round keeps a copy of every image as scored, plus its phone-size copy: 168×94 for 16:9, 135×240 for 9:16. The format comes from the image size, so long-video and Short thumbnails go in the same round.
- **How a score is made:**
  1. The app measures RMS luminance contrast and brightness from the pixels (Electron nativeImage, no new dependency).
  2. The model sees the full image and the phone-size copy. It first writes down the text it reads, the subject and the promise, then scores. "Readable" is judged on the phone-size copy.
  3. Five samples per image (seeds 1–5, temperature 0.1); each criterion is the median.
  4. Rules on top: measured contrast under 0.10 caps contrast at 4, under 0.06 at 2. With no readable words and no subject, the judgement criteria are 1–2. A thumbnail research given as `research_id` is used only for "stands out": looking different from the usual look scores higher, and a missing face or missing common colours lowers nothing.
- **Claude's view:** after a round, Claude gets the scores and calls `review_thumbnails` (notes and keep/revise/drop per variant, plus a summary). With Settings → Thumbnail analysis → Claude, Claude scores instead, under the same cap and total. Then step 7 gets `add_output` kind `thumbeval` (only this video's eval files are accepted) and `request_review`.
- **Revision loop:** Reject step 7 with a note, Claude changes the composition, `run_job thumbs`, then `evaluate_thumbnails` again. The new round shows each label's change against the last.
- **Step 7 cards:** the image and its phone-size copy, the total (with the change), six bars (hover shows the samples), measured contrast, any rule applied, and the model's and Claude's notes. The card says when the video has fewer than 3 long-video variants (Test & compare needs 3).
- `VIDEO_CREATOR_EVAL_SEEDS="6,7,8,9,10"` (tests only) scores with other seeds.
- **Slice 11 test (2026-12-18), passed**, with a temporary `video-90`: ThumbAgentsA/B/C, ThumbSAgents1 (9:16) and a deliberately bad image (15 px grey text on grey, measured contrast 0.005).
  - First version: the same seeds gave identical scores twice, and BAD scored 11 against 24–42. Changing the seeds exposed real instability, though (C's "matches title" moved 2 → 8, BAD moved 4). Every variant also scored 1–2 on "stands out", because the model was marking ours down for lacking the common face and yellow.
  - After the fixes above, seeds 1–5 against seeds 6–10 on the same images: no criterion changed by more than 1. Totals: A 40/39, B 46/46, C 36/36, short-01 41/42, BAD 7/7. C (neon, no face) now gets 8 on "stands out".
  - The model's notes still tend to suggest adding a face; take that as the common advice, not a rule. Claude's view sits beside it.
  - GPU rule with a real evaluation: a GPU job queued during scoring waited ("waiting behind 1 GPU job"), started after the evaluation ended, and its log begins "Unloaded qwen3.5:9b from Ollama".
  - Refused: evaluating a reference image; Claude's scores on a locally scored round; a thumbeval output that isn't an eval file.
  - The step 7 reject message reached Claude, and the next version records the note it answers.
  - The test video, renders and research were removed.

### Package and A/B log (slice 12)
- **`build_package`** (step 8, needs steps 1–7 approved) builds `out/<id>/` (git-ignored) as a CPU job:
  - `<id>.mp4`, `<id>.srt`, `<id>-youtube.txt`, `<id>-thumb-a/b/c.png`, `CHECKLIST.txt`
  - `shorts/<short-id>/` with its mp4, `-thumb.png`, `-youtube.txt` and `.srt` if there is one
- **Defaults:** `studio/out/<id>/<id>.mp4`, `.srt` and `-youtube.txt`. The thumbnails are the long-video variants of the last scores round on step 7, minus any Claude marked "drop"; each Short's thumbnail is the round's variant labelled with its id. Shorts are the `studio/out/<id>-short-*` folders. V8developing Shorts have their own ids (short-NN), so Claude passes them in `shorts`.
- **The packaged kit** drops the studio's `out/<id>/` prefix (files sit beside the kit) and rewrites the "Thumbnail:" line to name the packaged files, including the Test & compare ones. It adds the line if the kit has none.
- **Rebuilding** replaces `out/<id>`. The packager only deletes a folder holding its own `.video-creator-package` marker; a folder it didn't make is refused. Each build writes a record, `videos/<id>/package/package-v<N>.json`, which is registered on step 8 as output kind `package`. Claude gets the failing and warning items as a message.
- **The checklist is measured from the packaged files:**
  - Video: 1920×1080 (Shorts 1080×1920 and 3 minutes at most), an audio track, loudness within 1 LU of -14 LUFS (2 LU is a warning), true peak below -1 dBTP. Measured with ffprobe and ffmpeg's loudnorm analysis through the studio's Remotion, run by Electron as Node.
  - Captions: cues parse, none end before they start, none run past the video, overlaps flagged.
  - Kit: title (100 characters, no `<` `>`), description (5,000), placeholders like `<link to …>` flagged, 2 title alternatives, chapters (0:00 first, 3 or more, 10 s apart, in order, before the end), source links, tags (500 characters), the AI-use answers, the channel's narration line, no mention of ElevenLabs, files named in the kit that aren't in the package.
  - Thumbnails: 3 for Test & compare, 16:9 (Shorts 9:16), under YouTube's 2 MB limit, at least 1280 wide (1080 for Shorts).
- **Copy to YouTubeVideos** is a button in step 8, shown only after the user approves step 8 and only on the latest package. It copies `out/<id>` to the channel's `outputFolder`\<id> (V8: `AI-Video-Series`, Night Classroom: `LearnToCode - Series`), without the marker file. If the folder already exists it asks; "Replace" renames the old one to "<id> (replaced <time>)" and never deletes it. The video records `copiedTo` and `copiedAt`. `VIDEO_CREATOR_COPY_ROOT` (tests only) copies under another folder.
- **A/B log** (top bar → A/B log; `research/ab-log.json`, committed): pick a packaged video, click the winning thumbnail or "No result", then add the date, the watch-time share and a note. One entry per video; saving again replaces it. Each variant keeps its score from step 7, and the screen counts how often the highest-scored thumbnail won, to see over time whether the scores predict anything. Claude reads it with `ab_log`; `package_status` returns the latest record.
- **Slice 12 test (2026-12-18), passed**, with a temporary `video-91`: the Agents special's mp4, srt and kit, A/B/C thumbnails scored on step 7, and lesson 3's Short as a Short.
  - Refused: building before step 7 was approved, missing files (named), `run_job` package, a non-record `package` output, and copying before step 8 was approved.
  - A deliberately broken kit failed on title length with `< >`, chapters, missing AI answers and ElevenLabs; it warned on title options, sources and the narration line.
  - The real build took 23 s: 23 pass, 2 warnings (the Agents kit's `<link to …>` placeholders), 0 failing. Loudness -14.03 LUFS, 337 cues, 37 valid chapters, 3 thumbnails.
  - The folder had everything in the plan's "Final package". The kit's thumbnail line names a/b/c and the Short's kit got its thumbnail line.
  - Copy, copy again ("exists"), then Replace (old folder renamed) all worked. A/B entry: winner B (the highest-scored, 49/60). A bad winner and a bad date were refused.
  - The test video, staged files, package, copies and A/B log were removed.
