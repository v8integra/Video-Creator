// Finds private text (by default the Windows username in paths) in each chat footage clip of a
// recorded build, so cut-scenes.mjs can cover it with a solid bar.
//   node scripts/mask-chat.mjs <episode-id> <recording.mp4> [pattern] [scene numbers…]
// For each chat scene it samples the cropped footage at 3 fps, enlarges and sharpens each frame
// (Windows OCR misses small grey code text otherwise), OCRs it, and records the boxes of matching
// lines. Writes src/script/build-data/<id>-masks.json:
//   { "<scene n>": [{ "t0": s, "t1": s, "x": px, "y": px, "w": px, "h": px }] }
// with times relative to the clip start and boxes in crop pixels.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

const [id, video, pattern = 'Raven|Users', ...only] = process.argv.slice(2);
// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const ffmpeg = createRequire(path.join(root, '../../DemoReel/package.json'))('ffmpeg-static');
const FPS = 3;
const SCALE = 2;
const PAD = 8;
const ocr = path.join(import.meta.dirname, 'ocr.ps1');

const script = JSON.parse(fs.readFileSync(path.join(chSrc, 'script', `${id}.json`), 'utf8'));
const outFile = path.join(chSrc, 'script/build-data', `${id}-masks.json`);
const masks = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};

for (const scene of script.scenes) {
  const f = scene.footage;
  if (!f || f.kind !== 'chat' || (only.length && !only.includes(String(scene.n)))) continue;
  const [cw, ch, cx, cy] = f.crop;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `mask-${id}-${scene.n}-`));
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-ss', String(f.from), '-to', String(f.to), '-i', video, '-vf', `crop=${cw}:${ch}:${cx}:${cy},fps=${FPS},scale=iw*${SCALE}:ih*${SCALE}:flags=lanczos,format=gray,eq=contrast=1.6:brightness=0.05,negate`, path.join(dir, 'f%05d.png')]);
  const json = path.join(dir, 'hits.json');
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ocr, '-Dir', dir, '-Pattern', pattern, '-Out', json], { stdio: 'pipe' });
  const raw = fs.existsSync(json) ? fs.readFileSync(json, 'utf8').replace(/^﻿/, '').trim() : '';
  const hits = raw ? [].concat(JSON.parse(raw)) : [];
  const boxes = hits.map((h) => {
    const t = (Number(h.file.match(/\d+/)[0]) - 1) / FPS;
    const x = Math.max(0, Math.floor(h.x / SCALE) - PAD);
    const y = Math.max(0, Math.floor(h.y / SCALE) - PAD);
    return { t0: Math.max(0, t - 0.4), t1: t + 0.4, x, y, w: Math.min(cw - x, Math.ceil((h.x2 - h.x) / SCALE) + PAD * 2), h: Math.ceil((h.y2 - h.y) / SCALE) + PAD * 2 };
  });
  masks[scene.n] = boxes;
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`scene ${scene.n}: ${f.to - f.from}s, ${boxes.length} masked frame(s)`);
}
fs.writeFileSync(outFile, JSON.stringify(masks, null, 2) + '\n');
