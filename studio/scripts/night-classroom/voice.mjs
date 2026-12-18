// Voiceover with Kokoro TTS, run locally on the CPU.
//
//   npm run voice -- audition                 four candidate voices reading Video 1, scene 3
//   npm run voice -- video-01 [video-02 …]    one clip per scene + src/script/timings.json
//   npm run voice -- all                      every video and Short
//   npm run voice -- video-01 --speed=0.9     a comparison take at another speed; saved
//                                             separately (audio/v01-speed090, timings key "video-01@0.9")
//
// The voice is read from voice.config.json. Clips are cached by text+voice+speed,
// so re-running only regenerates scenes whose narration changed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { readWav, writeWav } from './wav.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/night-classroom');
const briefsDir = path.resolve(root, '../../The-Night-Classroom');
const scriptDir = path.join(chSrc, 'script');
const audioDir = path.join(root, 'public', 'audio');
const cacheDir = path.join(root, '.voice-cache');
const config = JSON.parse(fs.readFileSync(path.join(root, 'voice.config.night-classroom.json'), 'utf8'));

const SENTENCE_GAP = 0.28; // seconds of silence between sentences inside a scene
const AUDITION_VOICES = ['af_heart', 'af_bella', 'am_michael', 'bf_emma'];

let tts;
async function engine() {
  if (!tts) {
    const { KokoroTTS } = await import('kokoro-js');
    // First run downloads the model (~90 MB); after that it runs offline.
    tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
  }
  return tts;
}

/** Applies the pronunciation map, longest keys first, so "APIs" wins over "API". */
export function spokenForm(text) {
  let out = text;
  const keys = Object.keys(config.pronounce).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(?<![\\w.])${esc}(?![\\w])`, 'g'), config.pronounce[k]);
  }
  return out;
}

/**
 * Splits narration into sentences at . ! ? followed by a space (or the end), so
 * dotted names like CLAUDE.md stay whole and quoted sentences stay intact.
 */
function sentences(text) {
  return text.split(/(?<=[.!?]["”']?)\s+/).map((s) => s.trim()).filter(Boolean);
}

function trimSilence(samples, rate, threshold = 0.01) {
  let a = 0;
  let b = samples.length - 1;
  while (a < b && Math.abs(samples[a]) < threshold) a++;
  while (b > a && Math.abs(samples[b]) < threshold) b--;
  const pad = Math.round(rate * 0.04);
  return samples.subarray(Math.max(0, a - pad), Math.min(samples.length, b + pad));
}

/** Peak-normalizes to -1 dBFS so every clip sits at the same level before the final loudnorm. */
function normalize(samples) {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.89 / peak : 1;
  return samples.map((s) => s * gain);
}

async function sentenceClip(text, voice, speed) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const spoken = spokenForm(text);
  const key = crypto.createHash('sha1').update(`${voice}|${speed}|${spoken}`).digest('hex').slice(0, 16);
  const file = path.join(cacheDir, `${key}.wav`);
  if (!fs.existsSync(file)) {
    const t = Date.now();
    const audio = await (await engine()).generate(spoken, { voice, speed });
    writeWav(file, trimSilence(audio.audio, audio.sampling_rate), audio.sampling_rate);
    console.log(`  ${((Date.now() - t) / 1000).toFixed(1)}s  ${text.slice(0, 70)}`);
  }
  return readWav(file);
}

/**
 * Renders one scene's narration to a single WAV. Returns its length in seconds and
 * where each sentence starts and ends inside it (used for captions).
 */
async function sceneClip(text, voice, speed, outFile) {
  const parts = [];
  const spans = [];
  let rate = 24000;
  let cursor = 0;
  for (const s of sentences(text)) {
    const clip = await sentenceClip(s, voice, speed);
    rate = clip.rate;
    const gap = Math.round(SENTENCE_GAP * rate);
    spans.push({ text: s, start: Number((cursor / rate).toFixed(3)), end: Number(((cursor + clip.samples.length) / rate).toFixed(3)) });
    cursor += clip.samples.length + gap;
    parts.push(clip.samples, new Float32Array(gap));
  }
  parts.pop();
  const total = parts.reduce((a, p) => a + p.length, 0);
  const joined = new Float32Array(total);
  let off = 0;
  for (const p of parts) {
    joined.set(p, off);
    off += p.length;
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  writeWav(outFile, normalize(joined), rate);
  return { seconds: total / rate, sentences: spans };
}

const loadScript = (id) => JSON.parse(fs.readFileSync(path.join(scriptDir, `${id}.json`), 'utf8'));

async function audition() {
  const scene = loadScript('video-01').scenes[2];
  for (const voice of AUDITION_VOICES) {
    console.log(`audition: ${voice}`);
    const { seconds: secs } = await sceneClip(scene.narration, voice, config.speed, path.join(audioDir, 'audition', `${voice}.wav`));
    console.log(`  -> public/audio/audition/${voice}.wav (${secs.toFixed(1)} s)`);
  }
}

async function build(ids, speedOverride) {
  const speed = speedOverride ?? config.speed;
  const variant = speedOverride === undefined ? '' : `-speed${String(Math.round(speedOverride * 100)).padStart(3, '0')}`;
  if (!config.voice) throw new Error('Pick a voice first: set "voice" in voice.config.json after the audition.');
  const timingsFile = path.join(scriptDir, 'timings.json');
  const timings = fs.existsSync(timingsFile) ? JSON.parse(fs.readFileSync(timingsFile, 'utf8')) : {};
  for (const id of ids) {
    const s = loadScript(id);
    console.log(`${id}: ${s.title}`);
    const sub = id + variant;
    const key = speedOverride === undefined ? id : `${id}@${speed}`;
    timings[key] = [];
    for (const scene of s.scenes) {
      const rel = `audio/${sub}/s${String(scene.n).padStart(2, '0')}.wav`;
      const { seconds, sentences: spans } = await sceneClip(scene.narration, config.voice, speed, path.join(root, 'public', rel));
      timings[key].push({ n: scene.n, file: rel, seconds: Number(seconds.toFixed(3)), sentences: spans });
    }
    const total = timings[key].reduce((a, t) => a + t.seconds, 0);
    console.log(`  total narration ${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, '0')}`);
  }
  fs.writeFileSync(timingsFile, JSON.stringify(timings, null, 2) + '\n');
}

const speedFlag = process.argv.find((a) => a.startsWith('--speed='));
const speedOverride = speedFlag ? Number(speedFlag.split('=')[1]) : undefined;
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (args[0] === 'audition') await audition();
else if (args[0] === 'all') {
  const ids = fs.readdirSync(scriptDir).filter((f) => /^lesson-\d+(-short-\d+)?\.json$/.test(f)).map((f) => f.replace('.json', ''));
  await build(ids.sort(), speedOverride);
} else if (args.length) await build(args, speedOverride);
else console.log('Usage: npm run voice -- all | lesson-01 [lesson-01-short-01 …]');
