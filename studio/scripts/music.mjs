// Synthesizes an original ambient pad as the music bed: slow sustained chords,
// no melody, no samples, so it's royalty-free by construction.
//
//   npm run music -- lesson-03   -> public/audio/music/lesson-03.wav (exact video length)
//
// Every video and every Short needs its music file before finalize.
// To use a real track instead, replace that file (same name, any length; it fades out at the end).
// Video length = scene clips + scene pads + the channel's lead-in and end hold (conventions.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { channelFor, FPS, SCENE_PAD, studioRoot as root } from './lib/channels.mjs';
import { writeWav } from './wav.mjs';

const RATE = 22050;

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// A calm I–vi–IV–V-ish cycle in D, voiced low and close.
const CHORDS = [
  [50, 57, 62, 66, 69], // D  A  D  F# A
  [47, 54, 62, 66, 69], // B  F# D  F# A  (Bm7-ish)
  [43, 50, 59, 62, 66], // G  D  B  D  F# (Gmaj7)
  [45, 52, 61, 64, 69], // A  E  C# E  A
];
const CHORD_SECONDS = 10;
const XFADE = 4;

function synth(seconds) {
  const n = Math.ceil(seconds * RATE);
  const out = new Float32Array(n);
  const cycle = CHORDS.length * CHORD_SECONDS;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const pos = t % cycle;
    const idx = Math.floor(pos / CHORD_SECONDS);
    const into = pos - idx * CHORD_SECONDS;
    let sample = 0;
    // Current chord, plus the previous one fading out over the first XFADE seconds.
    const layers = [[idx, into < XFADE ? 0.5 - 0.5 * Math.cos((Math.PI * into) / XFADE) : 1]];
    if (into < XFADE && t > XFADE) layers.push([(idx + CHORDS.length - 1) % CHORDS.length, 0.5 + 0.5 * Math.cos((Math.PI * into) / XFADE)]);
    for (const [c, g] of layers) {
      CHORDS[c].forEach((m, k) => {
        const f = hz(m);
        const w = k === 0 ? 0.9 : 0.55 / (1 + k * 0.25); // bass a little stronger, top notes softer
        // Two slightly detuned sines per note give a slow, warm chorus; a quiet octave adds air.
        sample += g * w * (Math.sin(2 * Math.PI * (f - 0.18) * t) + Math.sin(2 * Math.PI * (f + 0.18) * t) + 0.12 * Math.sin(2 * Math.PI * 2 * f * t));
      });
    }
    // A very slow swell so it never feels static.
    const swell = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.05 * t);
    out[i] = sample * swell;
  }
  // Fade in 3 s, fade out 5 s.
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    out[i] *= Math.min(1, t / 3) * Math.min(1, (seconds - t) / 5);
  }
  let peak = 0;
  for (const s of out) peak = Math.max(peak, Math.abs(s));
  for (let i = 0; i < n; i++) out[i] = (out[i] / peak) * 0.5;
  return out;
}

for (const id of process.argv.slice(2)) {
  const ch = await channelFor(id);
  const timings = JSON.parse(fs.readFileSync(ch.timingsFile, 'utf8'));
  const scenes = timings[id];
  if (!scenes) throw new Error(`No voice timings for ${id}`);
  const frames = scenes.reduce((a, s) => a + Math.ceil((s.seconds + SCENE_PAD) * FPS), 0) + ch.conv.holdSeconds(id) * FPS + ch.conv.leadFrames(id);
  const seconds = frames / FPS;
  const file = path.join(root, 'public', 'audio', 'music', `${id}.wav`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeWav(file, synth(seconds), RATE);
  console.log(`${id}: ${seconds.toFixed(1)} s pad -> public/audio/music/${id}.wav`);
}
