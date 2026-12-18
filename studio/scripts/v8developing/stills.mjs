// Renders stills from a composition, one per scene at chosen points, for visual checks.
//   node scripts/stills.mjs <CompositionId> <outDir> [fractions=0.35,0.85] [scenes=4-18] [--scale=0.5]
// Fractions are positions within each scene (0 = start, 1 = end).
import fs from 'node:fs';
import path from 'node:path';
import { leadSeconds, leadFrames } from './lead-in.mjs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const [id = 'Video01', outDir = 'out/stills', fracArg = '0.35,0.85', sceneArg] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const scale = Number(process.argv.find((a) => a.startsWith('--scale='))?.split('=')[1] ?? 0.5); // --scale=0.33 for quick contact sheets
// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/v8developing');
const briefsDir = path.resolve(root, '../../AI-Video-Series');
const fps = 30;
const pad = 0.5;
const special = { VideoMCP: 'special-mcp', VideoEvals: 'special-evals', ShortMCP1: 'short-mcp-1', ShortMCP2: 'short-mcp-2', ShortEvals1: 'short-evals-1', ShortEvals2: 'short-evals-2', VideoClaudeCode: 'special-claude-code', VideoAgents: 'special-agents', ShortAgents1: 'short-agents-1', ShortAgents2: 'short-agents-2', ShortCC1: 'short-cc-1', ShortCC2: 'short-cc-2' }[id];
const key = special ?? (/^Build\d+Short\d+$/.test(id) ? id.replace(/^Build(\d+)Short(\d+)$/, 'build-$1-short-$2') : id.startsWith('Short') ? `short-${id.slice(5)}` : { Video01: 'video-01', Video02: 'video-02', Video03: 'video-03', Video04: 'video-04', Video05: 'video-05', Video06: 'video-06', Video07: 'video-07', Video08: 'video-08', Video09: 'video-09', Video10: 'video-10', Video11: 'video-11', Video12: 'video-12', Video13: 'video-13', Video14: 'video-14', Video15: 'video-15', Video16: 'video-16', Build00: 'build-00', BuildTest: 'build-test', BuildSample: 'build-sample', BuildRec: 'build-rec' }[id]);
const timings = JSON.parse(fs.readFileSync(path.join(chSrc, 'script/timings.json'), 'utf8'))[key];
const [lo, hi] = sceneArg ? sceneArg.split('-').map(Number) : [1, timings.length];

let start = leadFrames(key);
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
