// Record mode: narrate a video in your own voice instead of the AI voice.
//
//   npm run record -- sheet video-10                 reading sheet: recordings/video-10/reading-sheet.html
//   npm run record -- import video-10 [files…]       split your recording(s) into one clip per sentence
//   npm run record -- fix video-10 3.2 take.m4a      replace one sentence (scene 3, sentence 2) with a new take
//   npm run record -- status video-10                which sentences have a recorded clip
//   npm run record -- setup-whisper [--model=small.en]   one-time: speech recognition for exact matching
//
// With Whisper set up, the importer listens to what you said and matches each take to its
// sentence by its words, so it only asks you to check takes that don't match the script.
// Without it, matching falls back to pauses and sentence lengths.
//
// Then run `npm run voice -- video-10` as usual: it uses your recorded clips and only
// falls back to the AI voice for sentences that have no take (it lists them).
//
// How to record: read the sheet top to bottom. Pause about a second between sentences.
// If you stumble, stop, wait two seconds, and start that sentence over. The importer keeps the
// last take of each sentence. Any audio format works (wav, m4a, mp3…). Several files are
// fine: they're read in name order. A file whose name contains s03 (for example
// s03.m4a) is treated as scene 3 only, which keeps any mix-up inside that scene.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { sentences, sentenceKey } from '../sentences.mjs';
import { readWav, writeWav } from '../wav.mjs';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const scriptDir = path.join(chSrc, 'script');
const recDir = path.join(root, 'recordings');
const config = JSON.parse(fs.readFileSync(path.join(root, 'voice.config.v8developing.json'), 'utf8'));

const RATE = 24000; // same as the AI voice, so clips mix cleanly
const FRAME = 0.02; // seconds per loudness frame
const MIN_PAUSE = 0.7; // a silence at least this long separates two takes or sentences
const MIN_SPEECH = 0.2; // shorter blips (clicks, breaths) are dropped
const PAD = 0.08; // silence kept around each clip
const EXTRA_TAKE_COST = 0.35; // alignment cost per discarded segment (stumbles, retakes)
const RESTART_PAUSE = 1.25; // a stumble is followed by a longer wait ("wait two seconds") than a normal sentence break
const SHORT_RESTART_COST = 0.5; // extra cost for discarding a segment that wasn't followed by that longer wait
const MERGE_COST = 0.3; // alignment cost for joining two segments (a pause inside one sentence)
const MAX_INNER_PAUSE = 1.2; // pauses longer than this are restarts, never joined
const AUDIO_EXT = /\.(wav|m4a|mp3|aac|flac|ogg|opus|webm|mp4|mov)$/i;
const TEXT_MATCH_OK = 0.6; // below this share of matching words, a take gets a CHECK
const RECALL_OK = 0.8; // a take missing more than a fifth of its sentence's words gets a CHECK
const MAX_INNER_PAUSE_HEARD = 3; // with words to go on, longer pauses can be joined too; the words decide

const WHISPER_DIR = path.join(root, 'whisper');
const WHISPER_VERSION = '1.5.5'; // the Windows build Remotion's installer supports out of the box
const WHISPER_MODEL_FILE = path.join(WHISPER_DIR, 'model.txt');

const loadScript = (id) => JSON.parse(fs.readFileSync(path.join(scriptDir, `${id}.json`), 'utf8'));
const dirs = (id) => {
  const base = path.join(recDir, id);
  return { base, raw: path.join(base, 'raw'), clips: path.join(base, 'clips'), review: path.join(base, 'review') };
};

/** Every sentence of a script, numbered scene.sentence the way the reading sheet shows it. */
function sentenceList(id) {
  const out = [];
  for (const scene of loadScript(id).scenes) {
    sentences(scene.narration).forEach((text, i) => out.push({ scene: scene.n, label: `${scene.n}.${i + 1}`, text, key: sentenceKey(text) }));
  }
  return out;
}

// ---------- reading sheet ----------

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Marks the words the AI voice needed help with, with a "say it like" hint underneath. */
function annotate(text) {
  const keys = Object.keys(config.pronounce).filter((k) => !/^\d+$/.test(k)).sort((a, b) => b.length - a.length);
  const hints = [];
  let html = esc(text);
  for (const k of keys) {
    const re = new RegExp(`(?<![\\w.])${esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w])`, 'g');
    if (re.test(html)) {
      html = html.replace(re, `<b>${esc(k)}</b>`);
      hints.push(`${esc(k)} → “${esc(config.pronounce[k])}”`);
    }
  }
  return { html, hints };
}

function sheet(id) {
  const s = loadScript(id);
  const list = sentenceList(id);
  const words = list.reduce((a, x) => a + x.text.split(/\s+/).length, 0);
  let body = '';
  let scene = -1;
  for (const x of list) {
    if (x.scene !== scene) {
      scene = x.scene;
      body += `<h2>Scene ${scene}</h2>`;
    }
    const { html, hints } = annotate(x.text);
    body += `<div class="row"><span class="n">${x.label}</span><div><p>${html}</p>${hints.length ? `<small>${hints.join(' · ')}</small>` : ''}</div></div>`;
  }
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Reading sheet · ${esc(id)}</title>
<style>
:root{--bg:#fdfcf8;--fg:#1d1d1f;--muted:#6b6b70;--line:#e6e3da;--accent:#b45309}
@media (prefers-color-scheme:dark){:root{--bg:#14161c;--fg:#eceef3;--muted:#9aa0ad;--line:#2a2e38;--accent:#f5b54a}}
body{background:var(--bg);color:var(--fg);font:26px/1.6 system-ui,sans-serif;max-width:900px;margin:0 auto;padding:24px 16px 120px}
h1{font-size:34px;margin:0 0 4px}h2{font-size:22px;color:var(--accent);margin:40px 0 8px;text-transform:uppercase;letter-spacing:.06em}
.meta,.tips{color:var(--muted);font-size:19px}.tips{border:1px solid var(--line);border-radius:12px;padding:12px 18px;margin:16px 0}
.row{display:grid;grid-template-columns:72px 1fr;gap:12px;padding:14px 0;border-top:1px solid var(--line)}
.n{color:var(--muted);font-variant-numeric:tabular-nums;font-size:20px;padding-top:6px}p{margin:0}b{color:var(--accent)}small{display:block;color:var(--muted);font-size:17px;margin-top:4px}
@media print{body{font-size:18px}.row{break-inside:avoid}}
</style></head><body>
<h1>${esc(s.title)}</h1>
<div class="meta">${esc(id)} · ${list.length} sentences · ${words} words · about ${Math.round(words / 140)} minutes of reading</div>
<div class="tips">Read top to bottom. <b>Pause about one second</b> after each sentence.<br>
Stumbled? Stop, <b>wait two seconds</b>, and start that sentence over. The last take wins.<br>
Highlighted words have a “say it like” hint. Read naturally; you don't have to match the AI voice.<br>
Recording one file per scene (name it s03.m4a and so on) keeps any mix-up inside that scene.</div>
${body}
</body></html>`;
  const { base, raw } = dirs(id);
  fs.mkdirSync(raw, { recursive: true });
  const out = path.join(base, 'reading-sheet.html');
  fs.writeFileSync(out, page);
  console.log(`${out}\nPut your recordings in ${raw} (or pass file paths to import).`);
}

// ---------- audio ----------

function ffmpegPath() {
  try {
    const req = createRequire(import.meta.url);
    const dir = path.dirname(req.resolve(`@remotion/compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}/package.json`));
    const exe = path.join(dir, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
    if (fs.existsSync(exe)) return exe;
  } catch {
    // fall through to PATH
  }
  return 'ffmpeg';
}

/**
 * Decodes any audio file to mono samples at RATE, then applies a gentle low-cut for
 * rumble and desk thumps. (Remotion's bundled ffmpeg has no filters, so the low-cut is done here.)
 */
function decode(file) {
  const tmp = path.join(os.tmpdir(), `record-${process.pid}-${Date.now()}.wav`);
  const r = spawnSync(ffmpegPath(), ['-v', 'error', '-y', '-i', file, '-vn', '-ac', '1', '-ar', String(RATE), '-c:a', 'pcm_s16le', tmp]);
  if (r.status !== 0) throw new Error(`Couldn't read ${file}: ${r.stderr?.toString().trim() || r.error}`);
  const { samples } = readWav(tmp);
  fs.rmSync(tmp, { force: true });
  const a = Math.exp((-2 * Math.PI * 70) / RATE); // one-pole high-pass at 70 Hz
  let prevIn = 0;
  let prevOut = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    prevOut = a * (prevOut + x - prevIn);
    prevIn = x;
    samples[i] = prevOut;
  }
  return samples;
}

const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));

/** Finds speech segments: loud stretches separated by pauses of at least MIN_PAUSE. */
function segments(samples, source) {
  const n = Math.round(FRAME * RATE);
  const levels = [];
  for (let i = 0; i + n <= samples.length; i += n) {
    let sum = 0;
    for (let j = i; j < i + n; j++) sum += samples[j] * samples[j];
    levels.push(db(Math.sqrt(sum / n)));
  }
  const sorted = [...levels].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.1)] ?? -90;
  const threshold = Math.max(floor + 14, -55);
  const runs = [];
  let start = -1;
  levels.forEach((l, i) => {
    if (l > threshold && start < 0) start = i;
    if (l <= threshold && start >= 0) {
      runs.push([start, i]);
      start = -1;
    }
  });
  if (start >= 0) runs.push([start, levels.length]);
  const merged = [];
  for (const r of runs) {
    const last = merged[merged.length - 1];
    if (last && (r[0] - last[1]) * FRAME < MIN_PAUSE) last[1] = r[1];
    else merged.push([...r]);
  }
  return merged
    .filter(([a, b]) => (b - a) * FRAME >= MIN_SPEECH)
    .map(([a, b]) => ({ source, samples, start: a * FRAME, end: b * FRAME, get seconds() { return this.end - this.start; } }));
}

/** Cuts a clip, keeps a little air around it and levels it to a common loudness. */
function cut(seg, endSeg = seg) {
  const a = Math.max(0, Math.round((seg.start - PAD) * RATE));
  const b = Math.min(seg.samples.length, Math.round((endSeg.end + PAD) * RATE));
  const clip = seg.samples.slice(a, b);
  let sum = 0;
  for (const s of clip) sum += s * s;
  let gain = 0.1 / Math.max(Math.sqrt(sum / clip.length), 1e-6); // about -20 dBFS RMS
  let peak = 0;
  for (const s of clip) peak = Math.max(peak, Math.abs(s));
  gain = Math.min(gain, 0.89 / Math.max(peak, 1e-6));
  return clip.map((s) => s * gain);
}

// ---------- speech recognition (optional) ----------

const whisperModel = () => (fs.existsSync(WHISPER_MODEL_FILE) ? fs.readFileSync(WHISPER_MODEL_FILE, 'utf8').trim() : null);

async function setupWhisper(model) {
  const { installWhisperCpp, downloadWhisperModel } = await import('@remotion/install-whisper-cpp');
  console.log(`Installing whisper.cpp ${WHISPER_VERSION} into ${WHISPER_DIR}…`);
  const prevCwd = process.cwd();
  process.chdir(os.tmpdir()); // the installer drops its download zip in the current folder
  try {
    await installWhisperCpp({ version: WHISPER_VERSION, to: WHISPER_DIR, printOutput: true });
    fs.rmSync(path.join(os.tmpdir(), 'whisper-bin-x64.zip'), { force: true });
  } finally {
    process.chdir(prevCwd);
  }
  console.log(`Downloading the ${model} speech model…`);
  await downloadWhisperModel({ model, folder: WHISPER_DIR, printOutput: true });
  fs.writeFileSync(WHISPER_MODEL_FILE, model + '\n');
  console.log(`Whisper is ready (${model}). Imports now match takes by their words.`);
}

/** Linear resample to 16 kHz (what Whisper wants), with a little silence each side. */
function to16k(clip, padSeconds) {
  const pad = Math.round(padSeconds * 16000);
  const n = Math.floor((clip.length * 16000) / RATE);
  const out = new Float32Array(n + 2 * pad);
  for (let i = 0; i < n; i++) {
    const x = (i * RATE) / 16000;
    const k = Math.floor(x);
    const f = x - k;
    out[pad + i] = (clip[k] ?? 0) * (1 - f) + (clip[k + 1] ?? clip[k] ?? 0) * f;
  }
  return out;
}

const ASR_JOBS = Math.max(1, Math.min(4, Math.floor(os.cpus().length / 4))); // Whisper uses ~4 threads each

/**
 * Transcribes every segment on its own and stores the text as seg.heard. One recording at a
 * time would be faster, but Whisper's word times drift near long pauses and words land in the
 * wrong take; per-segment transcription can't mix takes up. Returns false without Whisper.
 */
async function hearSegments(segs, label) {
  const model = whisperModel();
  if (!model) return false;
  // Called directly rather than through Remotion's transcribe(), which writes every result to
  // the same tmp.json and so can't run several at once.
  const exe = path.join(WHISPER_DIR, process.platform === 'win32' ? 'main.exe' : 'main'); // whisper.cpp 1.5.x layout
  const modelPath = path.join(WHISPER_DIR, `ggml-${model}.bin`);
  const run = (args) =>
    new Promise((resolve, reject) => {
      const p = spawn(exe, args, { stdio: ['ignore', 'ignore', 'pipe'] });
      let err = '';
      p.stderr.on('data', (d) => (err += d));
      p.on('error', reject);
      p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`whisper exited with ${code}: ${err.slice(-400)}`))));
    });
  let next = 0;
  let done = 0;
  const worker = async () => {
    while (next < segs.length) {
      const s = segs[next++];
      const a = Math.max(0, Math.round((s.start - PAD) * RATE));
      const b = Math.min(s.samples.length, Math.round((s.end + PAD) * RATE));
      const base = path.join(os.tmpdir(), `record-asr-${process.pid}-${a}-${Math.random().toString(36).slice(2)}`);
      writeWav(`${base}.wav`, to16k(s.samples.subarray(a, b), 0.3), 16000);
      try {
        await run(['-m', modelPath, '-f', `${base}.wav`, '-l', 'en', '-t', '4', '-nt', '-np', '-otxt', '-of', base]);
        const text = fs.existsSync(`${base}.txt`) ? fs.readFileSync(`${base}.txt`, 'utf8') : '';
        s.heard = text.replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
      } finally {
        fs.rmSync(`${base}.wav`, { force: true });
        fs.rmSync(`${base}.txt`, { force: true });
      }
      done++;
      process.stdout.write(`\r  listening to ${label}: ${done}/${segs.length}`);
    }
  };
  await Promise.all(Array.from({ length: ASR_JOBS }, worker));
  process.stdout.write('\n');
  return true;
}

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ' ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
/** 0–9999 as words, so Whisper's "$10" matches the script's "ten dollars". */
function numberWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '');
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${numberWords(n % 100)}` : ''}`;
  return `${numberWords(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${numberWords(n % 1000)}` : ''}`;
}

const normWords = (s) =>
  s
    .toLowerCase()
    .replace(/\$(\d+)(?:\.(\d\d))?/g, (_, d, c) => `${d} dollars${c ? ` ${c}` : ''}`)
    .replace(/(\d+)%/g, '$1 percent')
    .replace(/\d+/g, (d) => (d.length <= 4 ? numberWords(Number(d)) : d))
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

/** Number of words the two lists share, in order (longest common subsequence). */
function commonWords(aWords, bWords) {
  if (!aWords.length || !bWords.length) return 0;
  const prev = new Uint16Array(bWords.length + 1);
  const cur = new Uint16Array(bWords.length + 1);
  for (let i = 1; i <= aWords.length; i++) {
    for (let j = 1; j <= bWords.length; j++) cur[j] = aWords[i - 1] === bWords[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev.set(cur);
  }
  return prev[bWords.length];
}

/** Share of words in common (2·LCS / total): 1 = same words, 0 = nothing alike. */
const textMatch = (sentWords, heardWords) => (sentWords.length + heardWords.length ? (2 * commonWords(sentWords, heardWords)) / (sentWords.length + heardWords.length) : 0);

/** Share of the sentence's words that were heard. Low = a take that stopped early (a stumble). */
const textRecall = (sentWords, heardWords) => (sentWords.length ? commonWords(sentWords, heardWords) / sentWords.length : 0);

// ---------- matching takes to sentences ----------

/**
 * Splits the segments into one consecutive group per sentence. Each group's last
 * segment is the keeper (earlier ones are stumbles and retakes), or its last two
 * joined when the reader paused mid-sentence. Cost compares each keeper with its
 * sentence: by the words heard (when Whisper is set up) and by length at the reader's own pace.
 */
function align(sents, segs, rate) {
  const N = sents.length;
  const M = segs.length;
  const expected = sents.map((s) => s.text.length * rate);
  const hasText = segs.every((s) => typeof s.heard === 'string');
  const sentWords = sents.map((s) => normWords(s.text));
  const segWords = hasText ? segs.map((s) => normWords(s.heard)) : null;
  const lengthFit = (secs, i) => Math.abs(Math.log(secs / expected[i]));
  // With words: a mismatch costs up to 3, length only nudges. Without: length is all there is.
  const keeperCost = (a, b, i) => {
    const secs = segs[b].end - segs[a].start;
    if (!hasText) return lengthFit(secs, i);
    const heard = a === b ? segWords[b] : [...segWords[a], ...segWords[b]];
    // Recall gets its own weight so a stumble (the sentence's first few words) loses to the full take.
    return 3 * (1 - textMatch(sentWords[i], heard)) + 1.5 * (1 - textRecall(sentWords[i], heard)) + 0.2 * lengthFit(secs, i);
  };
  // dropped[x] = cost of discarding segments 0..x-1. A discarded segment (a stumble)
  // should be followed by the longer restart wait; one that isn't costs more to discard.
  const dropped = new Float64Array(M + 1);
  segs.forEach((s, x) => {
    const next = segs[x + 1];
    const gapAfter = next && next.source === s.source ? next.start - s.end : Number.POSITIVE_INFINITY;
    dropped[x + 1] = dropped[x] + EXTRA_TAKE_COST + (gapAfter < RESTART_PAUSE ? SHORT_RESTART_COST : 0);
  });
  const INF = Number.POSITIVE_INFINITY;
  const dp = Array.from({ length: N + 1 }, () => new Float64Array(M + 1).fill(INF));
  const back = Array.from({ length: N + 1 }, () => new Int32Array(M + 1).fill(-1));
  const pick = Array.from({ length: N + 1 }, () => new Uint8Array(M + 1));
  dp[0][0] = 0;
  for (let i = 1; i <= N; i++) {
    for (let j = i; j <= M - (N - i); j++) {
      const one = keeperCost(j - 1, j - 1, i - 1);
      const two = j >= 2 && segs[j - 1].start - segs[j - 2].end <= (hasText ? MAX_INNER_PAUSE_HEARD : MAX_INNER_PAUSE) && segs[j - 1].source === segs[j - 2].source ? keeperCost(j - 2, j - 1, i - 1) + MERGE_COST : INF;
      for (let k = i - 1; k < j; k++) {
        if (dp[i - 1][k] === INF) continue;
        const extra = j - k - 1;
        const c1 = dp[i - 1][k] + one + dropped[j - 1] - dropped[k];
        const c2 = extra >= 1 ? dp[i - 1][k] + two + dropped[j - 2] - dropped[k] : INF;
        if (c1 < dp[i][j]) {
          dp[i][j] = c1;
          back[i][j] = k;
          pick[i][j] = 1;
        }
        if (c2 < dp[i][j]) {
          dp[i][j] = c2;
          back[i][j] = k;
          pick[i][j] = 2;
        }
      }
    }
  }
  if (dp[N][M] === INF) return null;
  const result = [];
  let j = M;
  for (let i = N; i >= 1; i--) {
    const k = back[i][j];
    const last = segs[j - 1];
    const first = pick[i][j] === 2 ? segs[j - 2] : last;
    const heard = hasText ? (first === last ? last.heard : `${first.heard} ${last.heard}`) : null;
    const match = hasText ? textMatch(sentWords[i - 1], normWords(heard)) : null;
    const recall = hasText ? textRecall(sentWords[i - 1], normWords(heard)) : null;
    result.unshift({ first, last, dropped: j - k - pick[i][j], ratio: (last.end - first.start) / expected[i - 1], heard, match, recall });
    j = k;
  }
  return result;
}

/** Aligns twice: the first pass learns the reader's pace, the second uses it. */
function alignAtOwnPace(sents, segs) {
  const chars = sents.reduce((a, s) => a + s.text.length, 0);
  const speech = segs.reduce((a, s) => a + s.seconds, 0);
  let rate = (speech * Math.min(1, sents.length / segs.length)) / chars;
  let result = align(sents, segs, rate);
  if (!result) return null;
  const kept = result.reduce((a, r) => a + (r.last.end - r.first.start), 0);
  rate = kept / chars;
  result = align(sents, segs, rate) ?? result;
  return result;
}

const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

async function importTakes(id, files) {
  const { base, raw, clips, review } = dirs(id);
  if (!files.length) {
    if (!fs.existsSync(raw)) throw new Error(`No recordings: put them in ${raw} or pass file paths.`);
    files = fs.readdirSync(raw).filter((f) => AUDIO_EXT.test(f)).sort().map((f) => path.join(raw, f));
  }
  if (!files.length) throw new Error(`No audio files found in ${raw}.`);
  const all = sentenceList(id);

  // Group the work: files named s03… cover scene 3 only; the rest cover whatever scenes no file claims.
  const byScene = new Map();
  const general = [];
  for (const f of files) {
    const m = path.basename(f).match(/(?:^|[^a-z])s(\d{1,2})(?!\d)/i);
    if (m) byScene.set(Number(m[1]), [...(byScene.get(Number(m[1])) ?? []), f]);
    else general.push(f);
  }
  const jobs = [...byScene].map(([scene, fs_]) => ({ name: `scene ${scene}`, files: fs_, sents: all.filter((s) => s.scene === scene) }));
  const rest = all.filter((s) => !byScene.has(s.scene));
  if (general.length && rest.length) jobs.push({ name: byScene.size ? 'remaining scenes' : 'whole video', files: general, sents: rest });

  fs.mkdirSync(clips, { recursive: true });
  fs.rmSync(review, { recursive: true, force: true });
  fs.mkdirSync(review, { recursive: true });
  const report = [];
  const toCheck = [];
  let saved = 0;
  if (!whisperModel()) console.log('Tip: `npm run record -- setup-whisper` (one time) makes matching word-based and the listen list much shorter.\n');
  for (const job of jobs) {
    const segs = [];
    for (const f of job.files) segs.push(...segments(decode(f), path.basename(f)));
    await hearSegments(segs, job.name);
    console.log(`${job.name}: ${job.sents.length} sentences, ${segs.length} spoken segments in ${job.files.map((f) => path.basename(f)).join(', ')}`);
    const result = segs.length >= job.sents.length ? alignAtOwnPace(job.sents, segs) : null;
    if (!result) {
      const msg = `  ${job.name}: found only ${segs.length} segments for ${job.sents.length} sentences. Some sentences ran together; pause a full second between them, or re-record this scene (s${String(job.sents[0]?.scene ?? 0).padStart(2, '0')}.m4a) or single lines with "fix".`;
      console.log(msg);
      report.push(msg);
      continue;
    }
    // With Whisper, a take is checked only when its words don't match the script. Without it the
    // importer can't hear words, so mistakes cluster where it had to guess: around dropped takes,
    // joined pauses and odd lengths. Either way, those get a listen file.
    const guess = result.map((r) => r.dropped > 0 || r.first !== r.last);
    result.forEach((r, i) => {
      const s = job.sents[i];
      const clip = cut(r.first, r.last);
      writeWav(path.join(clips, `${s.key}.wav`), clip, RATE);
      saved++;
      const odd = r.match !== null ? r.match < TEXT_MATCH_OK || r.recall < RECALL_OK : r.ratio > 1.7 || r.ratio < 0.55;
      const listen = odd || (r.match === null && (guess[i] || guess[i - 1] || guess[i + 1]));
      if (listen) {
        fs.mkdirSync(path.join(review, 'check'), { recursive: true });
        writeWav(path.join(review, 'check', `${s.label}.wav`), clip, RATE);
        toCheck.push(s.label);
      }
      const why = r.match === null ? 'length is off for this sentence' : r.recall < RECALL_OK ? 'part of the sentence seems missing' : `words don't match the script (${Math.round(r.match * 100)}%)`;
      const note = odd ? `  <-- CHECK: ${why}` : listen ? '  <-- LISTEN: near a retake or pause' : '';
      const heard = r.heard !== null ? `\n       heard: ${r.heard} (${Math.round(r.match * 100)}%)` : '';
      report.push(`${s.label.padEnd(6)} ${r.first.source} ${fmt(r.first.start)}–${fmt(r.last.end)}${r.dropped ? `  (${r.dropped} earlier take${r.dropped > 1 ? 's' : ''} dropped)` : ''}${note}\n       ${s.text}${heard}`);
    });
  }

  // One file per scene with your takes joined, so you can listen through before rendering.
  for (const scene of [...new Set(all.map((s) => s.scene))]) {
    const parts = all.filter((s) => s.scene === scene).map((s) => path.join(clips, `${s.key}.wav`)).filter((f) => fs.existsSync(f)).map((f) => readWav(f).samples);
    if (!parts.length) continue;
    const gap = new Float32Array(Math.round(0.28 * RATE));
    const joined = new Float32Array(parts.reduce((a, p) => a + p.length + gap.length, 0));
    let off = 0;
    for (const p of parts) {
      joined.set(p, off);
      off += p.length + gap.length;
    }
    writeWav(path.join(review, `s${String(scene).padStart(2, '0')}.wav`), joined, RATE);
  }
  fs.writeFileSync(path.join(base, 'import-report.txt'), report.join('\n') + '\n');
  const failed = report.filter((l) => l.includes('found only')).length;
  console.log(`\nSaved ${saved} of ${all.length} sentence clips.`);
  if (toCheck.length) console.log(`Listen to these ${toCheck.length} (each should be the whole sentence): ${path.join(review, 'check')}\n  ${toCheck.join(', ')}`);
  console.log(`Whole scenes: ${review}\\sNN.wav · Details: ${path.join(base, 'import-report.txt')}`);
  if (toCheck.length || failed) console.log(`Wrong one? Re-record just that line: npm run record -- fix ${id} <scene.sentence> <file>`);
  console.log(`Then: npm run voice -- ${id}`);
}

async function fix(id, label, file) {
  const s = sentenceList(id).find((x) => x.label === label);
  if (!s) throw new Error(`${id} has no sentence ${label}. Numbers are on the reading sheet.`);
  const segs = segments(decode(file), path.basename(file));
  if (!segs.length) throw new Error(`No speech found in ${file}.`);
  // In a single-line file, the last take wins; join takes that are close together (a pause mid-sentence).
  const last = segs[segs.length - 1];
  let first = last;
  for (let i = segs.length - 2; i >= 0 && first.start - segs[i].end < MAX_INNER_PAUSE; i--) first = segs[i];
  const { clips } = dirs(id);
  fs.mkdirSync(clips, { recursive: true });
  writeWav(path.join(clips, `${s.key}.wav`), cut(first, last), RATE);
  console.log(`${label} replaced: ${s.text}`);
  const take = segs.slice(segs.indexOf(first));
  if (await hearSegments(take, label)) {
    const heard = take.map((x) => x.heard).join(' ');
    const match = textMatch(normWords(s.text), normWords(heard));
    console.log(`  heard: ${heard} (${Math.round(match * 100)}%)${match < TEXT_MATCH_OK ? '  <-- doesn\'t sound like this sentence; check the take' : ''}`);
  }
}

function status(id) {
  const { clips } = dirs(id);
  const list = sentenceList(id);
  const missing = list.filter((s) => !fs.existsSync(path.join(clips, `${s.key}.wav`)));
  console.log(`${id}: ${list.length - missing.length} of ${list.length} sentences recorded.`);
  for (const s of missing) console.log(`  missing ${s.label}: ${s.text}`);
}

const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const [cmd, id, ...rest] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const modelFlag = flags.find((f) => f.startsWith('--model='))?.split('=')[1];
try {
  if (cmd === 'sheet' && id) sheet(id);
  else if (cmd === 'import' && id) await importTakes(id, rest.map((f) => path.resolve(f)));
  else if (cmd === 'fix' && id && rest.length === 2) await fix(id, rest[0], path.resolve(rest[1]));
  else if (cmd === 'status' && id) status(id);
  else if (cmd === 'setup-whisper') await setupWhisper(modelFlag ?? 'base.en');
  else console.log('Usage: npm run record -- sheet <id> | import <id> [files…] | fix <id> <scene.sentence> <file> | status <id> | setup-whisper [--model=small.en]');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
