// Cuts one footage clip per scene from a build recording, timed to that scene's narration.
//   node scripts/cut-scenes.mjs <episode-id> <recording.mp4> [scene numbers…]
// Each scene in src/script/<id>.json may have footage: { from, to, kind: 'chat' | 'app' | 'code', crop: [w, h, x, y] }
// (seconds into the recording, and a crop box in recording pixels). The clip is cropped, scaled up to
// fit the episode's footage window, and sped up so it exactly fills the scene. Footage shorter than
// the scene plays at real speed and holds its last frame. Writes public/build/<id>/sNN.mp4 and clips.json.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

const [id, video, ...only] = process.argv.slice(2);
// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const ffmpeg = createRequire(path.join(root, '../../DemoReel/package.json'))('ffmpeg-static');
const PAD = 0.5;
// The largest footage window, per kind, inside a 1920 × 1080 frame with 96 px margins.
const BOX = { chat: [900, 888], app: [1100, 888], code: [1100, 888], demo: [1100, 790] };

const script = JSON.parse(fs.readFileSync(path.join(chSrc, 'script', `${id}.json`), 'utf8'));
const timings = JSON.parse(fs.readFileSync(path.join(chSrc, 'script/timings.json'), 'utf8'))[id];
const outDir = path.join(root, 'public/build', id);
fs.mkdirSync(outDir, { recursive: true });
const metaFile = path.join(outDir, 'clips.json');
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
const even = (v) => Math.round(v / 2) * 2;
// Private text found by scripts/mask-chat.mjs, covered with a solid bar (times are relative to the clip start).
const masksFile = path.join(chSrc, 'script/build-data', `${id}-masks.json`);
const masks = fs.existsSync(masksFile) ? JSON.parse(fs.readFileSync(masksFile, 'utf8')) : {};
/** Merges hits of the same box in back-to-back samples into one time window. */
const mergeMasks = (list) => {
  const out = [];
  for (const m of [...list].sort((a, b) => a.t0 - b.t0)) {
    const prev = out.find((o) => Math.abs(o.x - m.x) < 12 && Math.abs(o.y - m.y) < 12 && m.t0 <= o.t1 + 0.05);
    if (prev) {
      prev.t1 = Math.max(prev.t1, m.t1);
      prev.w = Math.max(prev.w, m.w);
      prev.h = Math.max(prev.h, m.h);
    } else out.push({ ...m });
  }
  return out;
};

for (const scene of script.scenes) {
  const f = scene.footage;
  if (!f || (only.length && !only.includes(String(scene.n)))) continue;
  const dur = timings.find((t) => t.n === scene.n).seconds + PAD;
  const [cw, ch, cx, cy] = f.crop;
  const [bw, bh] = BOX[f.kind] ?? BOX.chat;
  const s = Math.min(bw / cw, bh / ch);
  const w = even(cw * s);
  const h = even(ch * s);
  const raw = f.to - f.from;
  const speed = Math.max(1, raw / dur);
  const hold = Math.max(0, dur - raw / speed);
  const boxes = mergeMasks(masks[scene.n] ?? []).map((m) => `drawbox=x=${m.x}:y=${m.y}:w=${m.w}:h=${m.h}:color=0x2a2a2a@1:t=fill:enable='between(t,${m.t0.toFixed(2)},${m.t1.toFixed(2)})'`);
  const vf = [`crop=${cw}:${ch}:${cx}:${cy}`, ...boxes, `scale=${w}:${h}:flags=lanczos`, `setpts=(PTS-STARTPTS)/${speed.toFixed(4)}`, 'fps=30'];
  if (hold > 0.05) vf.push(`tpad=stop_mode=clone:stop_duration=${hold.toFixed(3)}`);
  const file = `s${String(scene.n).padStart(2, '0')}.mp4`;
  // The filter goes in a file, since hundreds of mask boxes can pass Windows' command-line limit.
  const filterFile = path.join(outDir, `.${file}.filter`);
  fs.writeFileSync(filterFile, vf.join(',\n'));
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(f.from), '-to', String(f.to), '-i', video, '-an', '-filter_script:v', filterFile, '-t', dur.toFixed(3), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(outDir, file)]);
  fs.rmSync(filterFile);
  if (boxes.length) console.log(`  ${file}: ${boxes.length} private-text bar(s)`);
  meta[scene.n] = { file, w, h, speed: +speed.toFixed(2), real: +raw.toFixed(1) };
  console.log(`${file} ${w}×${h} · ${raw.toFixed(1)} s real → ${dur.toFixed(1)} s · ×${speed.toFixed(1)}${hold > 0.05 ? ` (+${hold.toFixed(1)} s hold)` : ''}`);
}
fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n');
