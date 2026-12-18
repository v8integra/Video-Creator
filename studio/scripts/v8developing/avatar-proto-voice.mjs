// Voices the avatar prototype's lines with Kokoro and measures each clip's loudness per frame,
// so the avatar's mouth follows the real audio.
//
//   node scripts/avatar-proto-voice.mjs
//
// Reads  src/avatar/proto-lines.json
// Writes public/avatar-proto/<id>.wav and src/avatar/proto-voice.json
//        ({ fps, lines: { <id>: { seconds, mouth: [0..1 per frame] } } })
import fs from 'node:fs';
import path from 'node:path';
import { readWav, writeWav } from '../wav.mjs';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const FPS = 30;
const config = JSON.parse(fs.readFileSync(path.join(root, 'voice.config.v8developing.json'), 'utf8'));
const lines = JSON.parse(fs.readFileSync(path.join(chSrc, 'avatar', 'proto-lines.json'), 'utf8'));
const outDir = path.join(root, 'public', 'avatar-proto');
fs.mkdirSync(outDir, { recursive: true });

// Same respelling rule as voice.mjs (whole words, longest first), plus prototype-only words.
const pronounce = { ...config.pronounce, NaN: 'nan' };
const spokenForm = (text) => {
  let out = text;
  for (const k of Object.keys(pronounce).sort((a, b) => b.length - a.length)) {
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(?<![\\w.])${esc}(?![\\w])`, 'g'), pronounce[k]);
  }
  return out;
};

const trimSilence = (samples, rate, threshold = 0.01) => {
  let a = 0;
  let b = samples.length - 1;
  while (a < b && Math.abs(samples[a]) < threshold) a++;
  while (b > a && Math.abs(samples[b]) < threshold) b--;
  const pad = Math.round(rate * 0.04);
  return samples.subarray(Math.max(0, a - pad), Math.min(samples.length, b + pad));
};

/** Loudness per video frame, smoothed (fast open, slower close) and scaled to 0..1. */
const mouthEnvelope = (samples, rate) => {
  const win = Math.round(rate / FPS);
  const rms = [];
  for (let i = 0; i < samples.length; i += win) {
    let sum = 0;
    const end = Math.min(samples.length, i + win);
    for (let j = i; j < end; j++) sum += samples[j] * samples[j];
    rms.push(Math.sqrt(sum / Math.max(1, end - i)));
  }
  const sorted = [...rms].sort((x, y) => x - y);
  const peak = sorted[Math.floor(sorted.length * 0.95)] || 1;
  const floor = peak * 0.12;
  let prev = 0;
  return rms.map((v) => {
    const target = Math.max(0, Math.min(1, (v - floor) / (peak - floor)));
    prev = target > prev ? prev + (target - prev) * 0.8 : prev + (target - prev) * 0.45;
    return Math.round(prev * 100) / 100;
  });
};

const { KokoroTTS } = await import('kokoro-js');
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });

const result = { fps: FPS, voice: config.voice, speed: config.speed, lines: {} };
for (const [id, text] of Object.entries(lines)) {
  const audio = await tts.generate(spokenForm(text), { voice: config.voice, speed: config.speed });
  const file = path.join(outDir, `${id}.wav`);
  writeWav(file, trimSilence(audio.audio, audio.sampling_rate), audio.sampling_rate);
  const { samples, rate } = readWav(file);
  const seconds = samples.length / rate;
  result.lines[id] = { seconds: Math.round(seconds * 1000) / 1000, mouth: mouthEnvelope(samples, rate) };
  console.log(`${id.padEnd(6)} ${seconds.toFixed(2)}s  ${text}`);
}

fs.writeFileSync(path.join(chSrc, 'avatar', 'proto-voice.json'), JSON.stringify(result) + '\n');
console.log('Wrote src/avatar/proto-voice.json');
