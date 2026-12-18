// Imports narration generated outside the pipeline (for example one long ElevenLabs MP3 per
// video) and produces exactly what `npm run voice` would: one WAV per scene under
// public/audio/<sub>/ and the scene + sentence timings in src/script/timings.json, so
// captions, music, SceneTimeline and finalize work unchanged.
//
//   node scripts/import-voice.mjs video-10 public/video10_eleven_labs.mp3
//   node scripts/import-voice.mjs short-23 public/short23_eleven_labs.mp3
//
// How it splits: Whisper (whisper/, set up by `npm run record -- setup-whisper`) gives word
// times, which are aligned to the script's words. Each sentence's start and end are snapped to
// the nearest real pause in the audio, and each scene is cut in the middle of the pause between
// its last sentence and the next scene's first. If a scene boundary has no pause, it stops
// rather than guess. The original file is only read, never changed.
import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sentences } from './sentences.mjs';
import { readWav, writeWav } from './wav.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/v8developing');
const briefsDir = path.resolve(root, '../../AI-Video-Series');
const RATE = 24000; // same rate voice.mjs writes
const FRAME = 0.01; // silence analysis window, seconds
const SIL_DB = -40;
const MIN_SIL = 0.15;
const SNAP = Number(process.env.SNAP ?? 0.6); // widen (SNAP=0.9) if Whisper drifts past a real pause at a scene boundary

const [id, input] = process.argv.slice(2);
if (!id || !input) {
  console.log('Usage: node scripts/import-voice.mjs <video-10|short-23 …> <audio file>');
  process.exit(1);
}
const script = JSON.parse(fs.readFileSync(path.join(chSrc, 'script', `${id}.json`), 'utf8'));
const src = path.resolve(root, input);

// ---------- decode ----------
const ffmpeg = (args, opts = {}) => execSync(`npx remotion ffmpeg -hide_banner -loglevel error ${args}`, { cwd: root, maxBuffer: 1 << 30, ...opts });
const tmp = path.join(os.tmpdir(), `import-voice-${process.pid}`);
ffmpeg(`-y -i "${src}" -ac 1 -ar ${RATE} -c:a pcm_s16le "${tmp}-24k.wav"`);
const { samples } = readWav(`${tmp}-24k.wav`);
fs.rmSync(`${tmp}-24k.wav`, { force: true });
const duration = samples.length / RATE;

// ---------- silences ----------
const hop = Math.round(FRAME * RATE);
const silences = [];
let runStart = null;
for (let f = 0; f * hop < samples.length; f++) {
  let sum = 0;
  const a = f * hop;
  const b = Math.min(samples.length, a + hop);
  for (let i = a; i < b; i++) sum += samples[i] * samples[i];
  const db = 10 * Math.log10(sum / (b - a) + 1e-12);
  const t = f * FRAME;
  if (db < SIL_DB) runStart ??= t;
  else if (runStart !== null) {
    if (t - runStart >= MIN_SIL) silences.push({ start: runStart, end: t });
    runStart = null;
  }
}
if (runStart !== null && duration - runStart >= MIN_SIL) silences.push({ start: runStart, end: duration });

// PARA_GAP=0.6: the audio came from voice-bench, which puts exact digital silence between
// paragraphs (0.8 s) and shorter silence inside them (0.35 s). Scene cuts then go in those
// runs of true zeros, in order, instead of where Whisper heard the switch (Whisper can drift
// a whole sentence across a scene boundary).
const PARA_GAP = Number(process.env.PARA_GAP ?? 0);
const forced = [];
if (PARA_GAP) {
  let z = null;
  for (let i = 0; i <= samples.length; i++) {
    if (i < samples.length && samples[i] === 0) z ??= i;
    else if (z !== null) {
      if ((i - z) / RATE >= PARA_GAP && z > 0 && i < samples.length) forced.push({ start: z / RATE, end: i / RATE });
      z = null;
    }
  }
}

// ---------- whisper word times ----------
ffmpeg(`-y -i "${src}" -ac 1 -ar 16000 -c:a pcm_s16le "${tmp}.wav"`);
const model = fs.readFileSync(path.join(root, 'whisper/model.txt'), 'utf8').trim();
const w = spawnSync(path.join(root, 'whisper', process.platform === 'win32' ? 'main.exe' : 'main'), ['-m', path.join(root, 'whisper', `ggml-${model}.bin`), '-f', `${tmp}.wav`, '-l', 'en', '-t', '8', '-ml', '1', '-sow', '-np', '-oj', '-of', tmp], { encoding: 'utf8' });
if (w.status !== 0) throw new Error(`whisper failed: ${w.stderr.slice(-400)}`);
const heard = JSON.parse(fs.readFileSync(`${tmp}.json`, 'utf8'))
  .transcription.map((s) => ({ raw: s.text.trim(), word: norm(s.text), from: s.offsets.from / 1000, to: s.offsets.to / 1000 }))
  .filter((x) => x.word);
for (const f of [`${tmp}.wav`, `${tmp}.json`]) fs.rmSync(f, { force: true });

function norm(t) {
  const nums = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' };
  const x = t.toLowerCase().replace(/[^a-z0-9]/g, '');
  return nums[x] ?? x;
}

// ---------- align script words to heard words (global alignment) ----------
const scenes = script.scenes.map((sc) => ({ n: sc.n, sentences: sentences(sc.narration).map((text) => ({ text })) }));
const words = [];
for (const [si, sc] of scenes.entries())
  for (const [ti, s] of sc.sentences.entries()) for (const raw of s.text.split(/\s+/)) for (const part of raw.split('-')) if (norm(part)) words.push({ si, ti, word: norm(part) });

if (PARA_GAP && forced.length !== scenes.length - 1) throw new Error(`PARA_GAP: found ${forced.length} paragraph gaps, expected ${scenes.length - 1}`);
const n = words.length;
const m = heard.length;
const score = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
const move = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1)); // 1 diag, 2 up (skip script), 3 left (skip heard)
for (let i = 1; i <= n; i++) (score[i][0] = -i), (move[i][0] = 2);
for (let j = 1; j <= m; j++) (score[0][j] = -j), (move[0][j] = 3);
for (let i = 1; i <= n; i++)
  for (let j = 1; j <= m; j++) {
    const d = score[i - 1][j - 1] + (words[i - 1].word === heard[j - 1].word ? 2 : -1);
    const u = score[i - 1][j] - 1;
    const l = score[i][j - 1] - 1;
    if (d >= u && d >= l) (score[i][j] = d), (move[i][j] = 1);
    else if (u >= l) (score[i][j] = u), (move[i][j] = 2);
    else (score[i][j] = l), (move[i][j] = 3);
  }
const extras = []; // heard but not in the script
for (let i = n, j = m; i > 0 || j > 0; ) {
  const mv = move[i][j];
  if (mv === 1) {
    words[i - 1].heard = heard[j - 1];
    words[i - 1].exact = words[i - 1].word === heard[j - 1].word;
    i--, j--;
  } else if (mv === 2) i--;
  else extras.unshift({ ...heard[j - 1], after: words[i - 1] }), j--;
}

// ---------- sentence spans from the pauses between sentences ----------
// Whisper's word edges drift by a few hundred ms, so each sentence boundary is put in the
// real pause nearest to where Whisper heard the switch from one sentence to the next (longer
// pauses win ties). Pauses are taken in order, so short sentences ("RAG.") can't share one.
const flat = [];
for (const [si, sc] of scenes.entries())
  for (const [ti, s] of sc.sentences.entries()) {
    const ws = words.filter((x) => x.si === si && x.ti === ti);
    const hit = ws.filter((x) => x.exact);
    if (!hit.length) throw new Error(`Couldn't find this sentence in the audio: "${s.text}"`);
    Object.assign(s, { si, first: hit[0].heard, last: hit.at(-1).heard, match: hit.length / ws.length, missing: ws.filter((x) => !x.exact).map((x) => x.word) });
    flat.push(s);
  }
const firstSound = silences[0]?.start <= 0.01 ? silences[0].end : 0;
const lastSound = silences.at(-1)?.end >= duration - 0.01 ? silences.at(-1).start : duration;
flat[0].start = firstSound;
flat.at(-1).end = lastSound;
const cuts = [0];
let floor = firstSound;
for (let i = 0; i < flat.length - 1; i++) {
  const [a, b] = [flat[i], flat[i + 1]];
  const lo = Math.max(floor, a.last.from - SNAP);
  const hi = b.first.to + SNAP;
  const heardAt = (a.last.to + b.first.from) / 2;
  const cost = (x) => Math.max(0, x.start - heardAt, heardAt - x.end) - 0.5 * (x.end - x.start);
  const newScene = b.si !== a.si;
  // Inside a scene, a pause that starts after the next sentence's first word was heard belongs
  // further on (often to the next scene boundary), so don't let this boundary take it.
  const sceneEnd = PARA_GAP ? (forced[a.si]?.start ?? duration) : Infinity;
  const gap = PARA_GAP && newScene
    ? forced[a.si]
    : silences.filter((x) => x.start >= floor && x.end <= sceneEnd && x.end > lo && x.start < hi && (newScene || x.start <= b.first.to)).sort((p, q) => cost(p) - cost(q))[0];
  if (!gap && newScene) throw new Error(`No pause found between scene ${scenes[a.si].n} and ${scenes[b.si].n} (${lo.toFixed(2)}–${hi.toFixed(2)} s). Check the audio before splitting.`);
  const at = Math.min(Math.max(floor + 0.05, heardAt), sceneEnd - 0.05);
  const [end, start] = gap ? [gap.start, gap.end] : [at, at];
  if (!gap) console.log(`  CHECK no pause before: "${b.text}"`);
  a.end = end;
  b.start = start;
  floor = start;
  if (newScene) cuts.push((end + start) / 2);
}
cuts.push(duration);

// ---------- write clips + timings (same shape as voice.mjs) ----------
function trimBounds(a, b, threshold = 0.01) {
  while (a < b && Math.abs(samples[a]) < threshold) a++;
  while (b > a && Math.abs(samples[b - 1]) < threshold) b--;
  const pad = Math.round(RATE * 0.04);
  return [Math.max(0, a - pad), Math.min(samples.length, b + pad)];
}
const sub = id.replace('video-', 'v').replace('short-', 's');
const timingsFile = path.join(chSrc, 'script/timings.json');
const timings = JSON.parse(fs.readFileSync(timingsFile, 'utf8'));
timings[id] = [];
for (const [k, sc] of scenes.entries()) {
  const [a, b] = trimBounds(Math.round(cuts[k] * RATE), Math.round(cuts[k + 1] * RATE));
  const clip = samples.slice(a, b);
  let peak = 0;
  for (const s of clip) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.89 / peak : 1; // -1 dBFS peak, as voice.mjs does
  for (let i = 0; i < clip.length; i++) clip[i] *= gain;
  const rel = `audio/${sub}/s${String(sc.n).padStart(2, '0')}.wav`;
  fs.mkdirSync(path.dirname(path.join(root, 'public', rel)), { recursive: true });
  writeWav(path.join(root, 'public', rel), clip, RATE);
  const t0 = a / RATE;
  const seconds = clip.length / RATE;
  const r = (x) => Number(Math.min(seconds, Math.max(0, x - t0)).toFixed(3));
  timings[id].push({ n: sc.n, file: rel, seconds: Number(seconds.toFixed(3)), sentences: sc.sentences.map((s) => ({ text: s.text, start: r(s.start), end: r(s.end) })) });
}
fs.writeFileSync(timingsFile, JSON.stringify(timings, null, 2) + '\n');

// ---------- report ----------
const total = timings[id].reduce((a, t) => a + t.seconds, 0);
console.log(`${id}: ${scenes.length} scene(s) from ${path.basename(src)} (${duration.toFixed(1)} s) · narration ${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, '0')}`);
for (const t of timings[id]) console.log(`  s${String(t.n).padStart(2, '0')}  ${t.seconds.toFixed(2)} s  ${t.sentences.length} sentences`);
const exact = words.filter((x) => x.exact).length;
console.log(`  words matched: ${exact}/${n} script words; ${extras.length} extra heard word(s)`);
for (const s of flat.filter((x) => x.match < 0.75)) console.log(`  CHECK low match (${Math.round(s.match * 100)}%): "${s.text}" · not heard as written: ${s.missing.join(' ')}`);
// Runs of 2+ script words in a row with no exact match: possible dropped or garbled words.
let run = [];
const flush = () => {
  if (run.length >= 2) console.log(`  CHECK words not heard: "${run.map((x) => x.word).join(' ')}" (heard: "${run.map((x) => x.heard?.raw ?? '—').join(' ')}")`);
  run = [];
};
for (const x of words) x.exact ? flush() : run.push(x);
flush();
if (extras.length) console.log(`  extra heard words: ${extras.map((x) => `"${x.raw}"@${x.from.toFixed(1)}s`).join(', ')}`);
const long = silences.filter((x) => x.end - x.start > 1.2 && x.start > 0.1 && x.end < duration - 0.1);
for (const x of long) console.log(`  CHECK long pause: ${(x.end - x.start).toFixed(2)} s at ${x.start.toFixed(1)} s`);
