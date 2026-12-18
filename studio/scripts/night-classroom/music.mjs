// Synthesizes an original ambient pad as the music bed: slow sustained chords,
// no melody, no samples, so it's royalty-free by construction.
//
//   npm run music -- video-01   -> public/audio/music/video-01.wav (exact video length)
//
// To use a real track instead, replace that file (same name, any length; it fades out at the end).
import fs from 'node:fs';
import path from 'node:path';
import { writeWav } from './wav.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/night-classroom');
const briefsDir = path.resolve(root, '../../The-Night-Classroom');
const RATE = 22050;
const FPS = 30;
const SCENE_PAD = 0.5;
// Seconds held after the last scene; must match Root.tsx (long videos) and SHORT_END (Shorts).
const holdFor = (id) => (id.includes('-short-') ? 2.5 : 10);
// Quiet beat before the first word of a long lesson (Shorts start on the hook). Must match LEAD_IN_SECONDS in src/templates/Lesson.tsx.
const leadFor = (id) => (id.includes('-short-') ? 0 : Math.round(0.75 * 30) / 30);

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

const timings = JSON.parse(fs.readFileSync(path.join(chSrc, 'script/timings.json'), 'utf8'));
for (const id of process.argv.slice(2)) {
  const scenes = timings[id];
  if (!scenes) throw new Error(`No voice timings for ${id}`);
  const frames = scenes.reduce((a, s) => a + Math.ceil((s.seconds + SCENE_PAD) * FPS), 0) + holdFor(id) * FPS + Math.round(leadFor(id) * FPS);
  const seconds = frames / FPS;
  const file = path.join(root, 'public', 'audio', 'music', `${id}.wav`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeWav(file, synth(seconds), RATE);
  console.log(`${id}: ${seconds.toFixed(1)} s pad -> public/audio/music/${id}.wav`);
}
