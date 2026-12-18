// Renders stills from a composition, one per scene at chosen points, for visual checks.
//   npm run stills -- <CompositionId> <outDir> [fractions=0.35,0.85] [scenes=4-18] [--scale=0.5]
// Fractions are positions within each scene (0 = start, 1 = end).
// The channel comes from the composition id (Lesson… -> The Night Classroom, anything else -> V8developing).
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { channelForComposition, FPS as fps, SCENE_PAD as pad, studioRoot as root } from './lib/channels.mjs';

const [id = 'Video01', outDir = 'out/stills', fracArg = '0.35,0.85', sceneArg] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const scale = Number(process.argv.find((a) => a.startsWith('--scale='))?.split('=')[1] ?? 0.5); // --scale=0.33 for quick contact sheets
const ch = await channelForComposition(id);
const key = ch.conv.idForComposition(id);
const timings = JSON.parse(fs.readFileSync(ch.timingsFile, 'utf8'))[key];
if (!timings) throw new Error(`No voice timings for ${key} (composition ${id})`);
const [lo, hi] = sceneArg ? sceneArg.split('-').map(Number) : [1, timings.length];

let start = ch.conv.leadFrames(key);
const frames = [];
for (const t of timings) {
  const len = Math.ceil((t.seconds + pad) * fps);
  if (t.n >= lo && t.n <= hi) for (const f of fracArg.split(',').map(Number)) frames.push({ n: t.n, f, frame: start + Math.floor(len * f) });
  start += len;
}

fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const composition = await selectComposition({ serveUrl, id });
for (const { n, f, frame } of frames) {
  const output = path.join(outDir, `s${String(n).padStart(2, '0')}-${Math.round(f * 100)}.png`);
  await renderStill({ serveUrl, composition, frame, output, scale, overwrite: true });
  console.log(output);
}
