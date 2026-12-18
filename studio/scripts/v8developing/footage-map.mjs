// Maps a build recording second by second: where a light app window is on screen (the app under test,
// against the dark editor and chat), and whether the code editor area changed since the last second.
//   node scripts/footage-map.mjs <episode-id> <recording.mp4>
// Output: src/script/build-data/<id>-map.json → { seconds: [{ t, app: {x,y,w,h} | null, editor: boolean }] }
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

const [id, video] = process.argv.slice(2);
// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const ffmpeg = createRequire(path.join(root, '../../DemoReel/package.json'))('ffmpeg-static');
const W = 96;
const H = 54;
const SCALE = 1920 / W;
const BRIGHT = 200;
const MIN_CELLS = 120; // a real app window, not a small screenshot in the chat

const r = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-i', video, '-vf', `fps=1,scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 28 });
const buf = r.stdout;
const frames = Math.floor(buf.length / (W * H));
// Editor area (right side of VS Code) in grid cells.
const ed = { x0: 60, x1: 95, y0: 4, y1: 50 };
const seconds = [];
let prev = null;
for (let f = 0; f < frames; f++) {
  const px = buf.subarray(f * W * H, (f + 1) * W * H);
  let x0 = W, y0 = H, x1 = -1, y1 = -1, n = 0;
  for (let y = 2; y < H - 3; y++) {
    for (let x = 0; x < W; x++) {
      if (px[y * W + x] > BRIGHT) {
        n++;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  let diff = 0;
  if (prev) for (let y = ed.y0; y < ed.y1; y++) for (let x = ed.x0; x < ed.x1; x++) diff += Math.abs(px[y * W + x] - prev[y * W + x]);
  prev = px;
  const app = n >= MIN_CELLS ? { x: Math.round(x0 * SCALE), y: Math.round(y0 * SCALE), w: Math.round((x1 - x0 + 1) * SCALE), h: Math.round((y1 - y0 + 1) * SCALE) } : null;
  seconds.push({ t: f, app, editor: diff / ((ed.x1 - ed.x0) * (ed.y1 - ed.y0)) > 1.5 });
}
fs.writeFileSync(path.join(chSrc, 'script/build-data', `${id}-map.json`), JSON.stringify({ video: path.basename(video), seconds }) + '\n');
// Summary: runs of app-visible seconds.
let run = null;
for (const s of [...seconds, { t: frames, app: null }]) {
  if (s.app && !run) run = { from: s.t, box: s.app };
  if (!s.app && run) {
    console.log(`app ${run.from}–${s.t - 1}s  box ${run.box.x},${run.box.y} ${run.box.w}×${run.box.h}`);
    run = null;
  }
}
console.log(`${frames} s mapped; editor changes in ${seconds.filter((s) => s.editor).length} s`);
