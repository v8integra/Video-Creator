// Migration check (slice 3): compares a new render with a reference video.
// Prints duration, SSIM on frames sampled every 5 s (pass: all >= 0.99) and loudness (pass: within 0.1 LU).
//   node scripts/compare-videos.mjs <new.mp4> <reference.mp4>
// Remotion's bundled ffmpeg lacks the fps filter, so SSIM uses DemoReel's ffmpeg-static (Projects\DemoReel).
import { execSync } from 'node:child_process';
import path from 'node:path';

const FFMPEG = path.resolve(import.meta.dirname, '../../../DemoReel/node_modules/ffmpeg-static/ffmpeg.exe');

const [a, b] = process.argv.slice(2);
const sh = (cmd) => execSync(cmd, { shell: true, maxBuffer: 1 << 28 }).toString();

const dur = (f) => Number(sh(`npx remotion ffprobe -v error -show_entries format=duration -of csv=p=0 "${f}"`).trim());
const loud = (f) => {
  const out = sh(`npx remotion ffmpeg -hide_banner -i "${f}" -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1`);
  const j = JSON.parse(out.slice(out.lastIndexOf('{'), out.lastIndexOf('}') + 1));
  return { lufs: Number(j.input_i), tp: Number(j.input_tp) };
};

const da = dur(a), db = dur(b);
console.log(`duration  new ${da.toFixed(3)} s   ref ${db.toFixed(3)} s   diff ${(da - db).toFixed(3)} s`);

const ssimOut = sh(
  `"${FFMPEG}" -hide_banner -i "${a}" -i "${b}" -lavfi "[0:v]fps=1/5,format=yuv420p[x];[1:v]fps=1/5,format=yuv420p[y];[x][y]ssim=stats_file=-" -f null - 2>&1`,
);
const vals = [...ssimOut.matchAll(/n:(\d+).*?All:([\d.]+)/g)].map((m) => ({ n: Number(m[1]), all: Number(m[2]) }));
const min = vals.reduce((m, v) => (v.all < m.all ? v : m), { all: 2 });
const below = vals.filter((v) => v.all < 0.99);
console.log(`SSIM      ${vals.length} frames sampled, min ${min.all.toFixed(4)} at ~${((min.n - 1) * 5)} s, below 0.99: ${below.length}`);
if (below.length) console.log('          low frames (s):', below.map((v) => `${(v.n - 1) * 5}:${v.all.toFixed(3)}`).join(' '));

const la = loud(a), lb = loud(b);
console.log(`loudness  new ${la.lufs} LUFS / ${la.tp} dBTP   ref ${lb.lufs} LUFS / ${lb.tp} dBTP   diff ${(la.lufs - lb.lufs).toFixed(2)} LU`);
