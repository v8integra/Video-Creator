// Renders stills from a composition, one per scene at chosen points, for visual checks.
//   node scripts/stills.mjs <CompositionId> <outDir> [fractions=0.35,0.85] [scenes=4-18]
// Fractions are positions within each scene (0 = start, 1 = end).
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const [id = 'Video01', outDir = 'out/stills', fracArg = '0.35,0.85', sceneArg] = process.argv.slice(2);
// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/night-classroom');
const briefsDir = path.resolve(root, '../../The-Night-Classroom');
const fps = 30;
const pad = 0.5;
// Lesson01 -> lesson-01, Lesson01Short02 -> lesson-01-short-02
const key = id.replace(/([A-Za-z])(\d)/g, '$1-$2').replace(/(\d)([A-Z])/g, '$1-$2').toLowerCase();
const timings = JSON.parse(fs.readFileSync(path.join(chSrc, 'script/timings.json'), 'utf8'))[key];
const [lo, hi] = sceneArg ? sceneArg.split('-').map(Number) : [1, timings.length];

// Long lessons start after a short lead-in (LEAD_IN_SECONDS in src/templates/Lesson.tsx).
let start = key.includes('-short-') ? 0 : Math.round(0.75 * fps);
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
  await renderStill({ serveUrl, composition, frame, output, scale: 0.5, overwrite: true });
  console.log(output);
}
