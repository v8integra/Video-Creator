// Voiceover with Kokoro TTS (local, free) or ElevenLabs (cloud, your cloned voice).
//
//   npm run voice -- audition                 Kokoro: four candidate voices reading Video 1, scene 3
//                                             ElevenLabs: your configured voice reading the same scene
//   npm run voice -- video-01 [video-02 …]    one clip per scene + src/script/timings.json
//   npm run voice -- all                      every video and Short
//   npm run voice -- video-01 --speed=0.9     a comparison take at another speed; saved
//                                             separately (audio/v01-speed090, timings key "video-01@0.9")
//   npm run voice -- voices                   ElevenLabs: list the voices on your account (find your voice ID)
//   npm run voice -- short-23 --estimate      ElevenLabs: count the characters (credits) a run would use; generates nothing
//   --engine=kokoro | --engine=elevenlabs     override "engine" in voice.config.json for this run
//
// Settings live in voice.config.json. "engine" picks the voice; the "elevenlabs" block holds
// the voice ID, model, voice settings and its own pronunciation map (Kokoro's respellings
// like "JSON" → "Jason" would sound wrong there). The API key comes from ELEVENLABS_API_KEY,
// read from the environment or from a .env file in this folder (.env is git-ignored).
//
// Clips are cached by text + engine + voice settings, so re-running only regenerates
// sentences whose narration changed. With ElevenLabs that also means you only pay once per
// sentence: delete a clip from .voice-cache to re-roll a line you don't like.
//
// Your own recordings win: if recordings/<id>/clips/ holds a take for a sentence
// (made with `npm run record`), that take is used instead of the AI voice.
// --ai ignores recordings for this run.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { sentences, sentenceKey } from './sentences.mjs';
import { readWav, writeWav } from './wav.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/v8developing');
const briefsDir = path.resolve(root, '../../AI-Video-Series');
const scriptDir = path.join(chSrc, 'script');
const audioDir = path.join(root, 'public', 'audio');
const cacheDir = path.join(root, '.voice-cache');
const config = JSON.parse(fs.readFileSync(path.join(root, 'voice.config.v8developing.json'), 'utf8'));
if (fs.existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const SENTENCE_GAP = 0.28; // seconds of silence between sentences inside a scene
const AUDITION_VOICES = ['af_heart', 'af_bella', 'am_michael', 'bf_emma'];

const engineFlag = process.argv.find((a) => a.startsWith('--engine='));
const ENGINE = engineFlag ? engineFlag.split('=')[1] : (config.engine ?? 'kokoro');
if (!['kokoro', 'elevenlabs'].includes(ENGINE)) throw new Error(`Unknown engine "${ENGINE}" (use kokoro or elevenlabs).`);
const estimateOnly = process.argv.includes('--estimate');

// ---------- ElevenLabs ----------

const EL_RATE = 24000; // pcm_24000 matches Kokoro's rate, so mixed clips join cleanly
const el = {
  voiceId: '',
  model: 'eleven_multilingual_v2',
  stability: 0.5,
  similarityBoost: 0.75,
  style: 0,
  speakerBoost: true,
  speed: 1.0,
  pronounce: {},
  ...config.elevenlabs,
};
const elUsage = { chars: 0, clips: 0, cached: 0 };

function elKey() {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('Set ELEVENLABS_API_KEY in a .env file in the ai-eng-series folder (see .env.example).');
  return key;
}

async function elFetch(url, init, attempt = 1) {
  const res = await fetch(url, { ...init, headers: { 'xi-api-key': elKey(), ...init?.headers } });
  if ((res.status === 429 || res.status >= 500) && attempt < 5) {
    const wait = 2 ** attempt * 1000;
    console.log(`  ElevenLabs ${res.status}, retrying in ${wait / 1000}s…`);
    await new Promise((r) => setTimeout(r, wait));
    return elFetch(url, init, attempt + 1);
  }
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 400)}`);
  return res;
}

/** One sentence → mono float samples at 24 kHz. Neighbouring sentences are sent as context for natural intonation. */
async function elGenerate(text, speed, context = {}) {
  if (!el.voiceId) throw new Error('Set "elevenlabs.voiceId" in voice.config.json (run `npm run voice -- voices` to find it).');
  const res = await elFetch(`https://api.elevenlabs.io/v1/text-to-speech/${el.voiceId}?output_format=pcm_24000`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      model_id: el.model,
      previous_text: context.previous || undefined,
      next_text: context.next || undefined,
      voice_settings: {
        stability: el.stability,
        similarity_boost: el.similarityBoost,
        style: el.style,
        use_speaker_boost: el.speakerBoost,
        speed,
      },
    }),
  });
  const buf = Buffer.from(await res.arrayBuffer());
  const samples = new Float32Array(Math.floor(buf.length / 2));
  for (let i = 0; i < samples.length; i++) samples[i] = buf.readInt16LE(i * 2) / 32768;
  elUsage.chars += text.length;
  elUsage.clips++;
  return samples;
}

async function listVoices() {
  const res = await elFetch('https://api.elevenlabs.io/v1/voices', { method: 'GET' });
  const { voices } = await res.json();
  for (const v of voices) console.log(`${v.voice_id}  ${v.category.padEnd(12)} ${v.name}`);
  const sub = await (await elFetch('https://api.elevenlabs.io/v1/user/subscription', { method: 'GET' })).json();
  console.log(`\nCredits this period: ${sub.character_count.toLocaleString()} used of ${sub.character_limit.toLocaleString()} (${sub.tier})`);
}

// ---------- Kokoro ----------

let tts;
async function engine() {
  if (!tts) {
    const { KokoroTTS } = await import('kokoro-js');
    // First run downloads the model (~90 MB); after that it runs offline.
    tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
  }
  return tts;
}

/** Applies the active engine's pronunciation map, longest keys first, so "APIs" wins over "API". */
export function spokenForm(text, map = ENGINE === 'elevenlabs' ? el.pronounce : config.pronounce) {
  let out = text;
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(?<![\\w.])${esc}(?![\\w])`, 'g'), map[k]);
  }
  return out;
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

async function sentenceClip(text, voice, speed, context = {}) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const spoken = spokenForm(text);
  // Kokoro keeps its original key format so the existing cache stays valid.
  const id =
    ENGINE === 'elevenlabs'
      ? `elevenlabs|${el.voiceId}|${el.model}|${el.stability}|${el.similarityBoost}|${el.style}|${el.speakerBoost}|${speed}|${spoken}`
      : `${voice}|${speed}|${spoken}`;
  const key = crypto.createHash('sha1').update(id).digest('hex').slice(0, 16);
  const file = path.join(cacheDir, `${key}.wav`);
  if (fs.existsSync(file)) {
    if (ENGINE === 'elevenlabs') elUsage.cached++;
    return estimateOnly ? silence() : readWav(file);
  }
  if (estimateOnly) {
    elUsage.chars += spoken.length;
    elUsage.clips++;
    return silence();
  }
  const t = Date.now();
  if (ENGINE === 'elevenlabs') {
    const samples = await elGenerate(spoken, speed, { previous: context.previous && spokenForm(context.previous), next: context.next && spokenForm(context.next) });
    writeWav(file, trimSilence(samples, EL_RATE), EL_RATE);
  } else {
    const audio = await (await engine()).generate(spoken, { voice, speed });
    writeWav(file, trimSilence(audio.audio, audio.sampling_rate), audio.sampling_rate);
  }
  console.log(`  ${((Date.now() - t) / 1000).toFixed(1)}s  ${text.slice(0, 70)}`);
  return readWav(file);
}

const silence = () => ({ samples: new Float32Array(2400), rate: 24000 });

/**
 * Renders one scene's narration to a single WAV. Returns its length in seconds and
 * where each sentence starts and ends inside it (used for captions).
 */
async function sceneClip(text, voice, speed, outFile, recordedDir = null, usage = { recorded: 0, ai: [] }) {
  const parts = [];
  const spans = [];
  let rate = 24000;
  let cursor = 0;
  const list = sentences(text);
  for (const [i, s] of list.entries()) {
    const take = recordedDir && path.join(recordedDir, `${sentenceKey(s)}.wav`);
    const useTake = take && fs.existsSync(take);
    if (recordedDir) {
      if (useTake) usage.recorded++;
      else usage.ai.push(s);
    }
    const clip = useTake ? readWav(take) : await sentenceClip(s, voice, speed, { previous: list[i - 1], next: list[i + 1] });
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
  if (estimateOnly) return { seconds: 0, sentences: spans };
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  writeWav(outFile, normalize(joined), rate);
  return { seconds: total / rate, sentences: spans };
}

const loadScript = (id) => JSON.parse(fs.readFileSync(path.join(scriptDir, `${id}.json`), 'utf8'));

async function audition() {
  const scene = loadScript('video-01').scenes[2];
  if (ENGINE === 'elevenlabs') {
    const out = path.join(audioDir, 'audition', 'elevenlabs.wav');
    const { seconds: secs } = await sceneClip(scene.narration, null, speedOverride ?? el.speed, out);
    if (!estimateOnly) console.log(`  -> public/audio/audition/elevenlabs.wav (${secs.toFixed(1)} s)`);
    return;
  }
  for (const voice of AUDITION_VOICES) {
    console.log(`audition: ${voice}`);
    const { seconds: secs } = await sceneClip(scene.narration, voice, config.speed, path.join(audioDir, 'audition', `${voice}.wav`));
    console.log(`  -> public/audio/audition/${voice}.wav (${secs.toFixed(1)} s)`);
  }
}

async function build(ids, speedOverride) {
  const speed = speedOverride ?? (ENGINE === 'elevenlabs' ? el.speed : config.speed);
  const variant = speedOverride === undefined ? '' : `-speed${String(Math.round(speedOverride * 100)).padStart(3, '0')}`;
  if (ENGINE === 'kokoro' && !config.voice) throw new Error('Pick a voice first: set "voice" in voice.config.json after the audition.');
  console.log(`engine: ${ENGINE}${estimateOnly ? ' (estimate only, nothing generated)' : ''}`);
  const timingsFile = path.join(scriptDir, 'timings.json');
  const timings = fs.existsSync(timingsFile) ? JSON.parse(fs.readFileSync(timingsFile, 'utf8')) : {};
  for (const id of ids) {
    const s = loadScript(id);
    console.log(`${id}: ${s.title}`);
    const sub = id.replace('video-', 'v').replace('short-', 's') + variant;
    const key = speedOverride === undefined ? id : `${id}@${speed}`;
    timings[key] = [];
    const clipsDir = path.join(root, 'recordings', id, 'clips');
    const recordedDir = !aiOnly && fs.existsSync(clipsDir) && fs.readdirSync(clipsDir).length ? clipsDir : null;
    const usage = { recorded: 0, ai: [] };
    for (const scene of s.scenes) {
      const rel = `audio/${sub}/s${String(scene.n).padStart(2, '0')}.wav`;
      const { seconds, sentences: spans } = await sceneClip(scene.narration, config.voice, speed, path.join(root, 'public', rel), recordedDir, usage);
      timings[key].push({ n: scene.n, file: rel, seconds: Number(seconds.toFixed(3)), sentences: spans });
    }
    if (recordedDir) {
      console.log(`  your voice: ${usage.recorded} sentences · AI voice fallback: ${usage.ai.length}`);
      for (const line of usage.ai) console.log(`    AI: ${line}`);
    }
    if (estimateOnly) continue;
    const total = timings[key].reduce((a, t) => a + t.seconds, 0);
    console.log(`  total narration ${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, '0')}`);
  }
  if (!estimateOnly) fs.writeFileSync(timingsFile, JSON.stringify(timings, null, 2) + '\n');
}

function report() {
  if (ENGINE !== 'elevenlabs') return;
  const verb = estimateOnly ? 'would use' : 'used';
  console.log(`ElevenLabs: ${elUsage.clips} new sentence(s) ${verb} ~${elUsage.chars.toLocaleString()} characters · ${elUsage.cached} cached (free)`);
}

const speedFlag = process.argv.find((a) => a.startsWith('--speed='));
const speedOverride = speedFlag ? Number(speedFlag.split('=')[1]) : undefined;
const aiOnly = process.argv.includes('--ai');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (args[0] === 'voices') await listVoices();
else if (args[0] === 'audition') await audition();
else if (args[0] === 'all') {
  const ids = fs.readdirSync(scriptDir).filter((f) => /^(video|short)-\d+\.json$/.test(f)).map((f) => f.replace('.json', ''));
  await build(ids.sort(), speedOverride);
} else if (args.length) await build(args, speedOverride);
else console.log('Usage: npm run voice -- voices | audition | all | video-01 [short-01 …] [--engine=elevenlabs] [--estimate]');
if (args[0] !== 'voices') report();
