// Turns a raw build recording into a cut list, using the Claude Code session log for timing.
//   node scripts/auto-cut.mjs <episode-id> <recording.mp4> <session.jsonl> [--render]
//
// The recording's start time comes from OBS's default file name ("2026-11-18 09-14-06.mp4", local time).
// Rules (seconds of real time → seconds on screen):
//   - before the first prompt: cut, except the few seconds of typing it
//   - typing a prompt and sending it: real speed
//   - Claude working (prompt → its final reply): squeezed to about WORK_TARGET seconds, with a speed badge
//   - Claude's final reply: real speed for READ seconds, so the summary can be read
//   - your review time: stretches where the screen moves play at REVIEW_SPEED; still stretches shrink to STILL_MAX
// Output: src/script/build-data/<id>-cuts.json (and out/<id>/<id>-rough.mp4 with --render).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

const WORK_TARGET = 8;
const READ = 10;
const TYPE_BEFORE = 6;
const TYPE_AFTER = 2;
const REVIEW_SPEED = 2;
const STILL_MAX = 0.6;

const [id, video, sessionFile] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const render = process.argv.includes('--render');
if (!sessionFile) throw new Error('usage: auto-cut.mjs <episode-id> <recording.mp4> <session.jsonl> [--render]');
// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const req = createRequire(path.join(root, '../../DemoReel/package.json'));
const ffmpeg = req('ffmpeg-static');

// Recording start (local time) from the OBS file name.
const m = path.basename(video).match(/(\d{4})-(\d\d)-(\d\d) (\d\d)-(\d\d)-(\d\d)/);
if (!m) throw new Error('Expected an OBS default file name like "2026-11-18 09-14-06.mp4"');
const start = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
// ffmpeg's info (duration, freezedetect) goes to stderr, whether or not it exits cleanly.
const ffmpegLog = (args) => spawnSync(ffmpeg, args, { encoding: 'utf8', maxBuffer: 1 << 26 }).stderr ?? '';
const dur = ffmpegLog(['-hide_banner', '-i', video]).match(/Duration: (\d+):(\d+):([\d.]+)/);
const duration = +dur[1] * 3600 + +dur[2] * 60 + +dur[3];

// Session events, in recording seconds.
const sec = (ts) => (Date.parse(ts) - start) / 1000;
const rows = fs.readFileSync(sessionFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const prompts = [];
const replies = [];
for (const e of rows) {
  if (!e.timestamp) continue;
  const t = sec(e.timestamp);
  if (t < 0 || t > duration) continue;
  const c = e.message?.content;
  if (e.type === 'user' && !e.isMeta) {
    if (Array.isArray(c) && c.some((x) => x.type === 'tool_result')) continue;
    const text = typeof c === 'string' ? c : Array.isArray(c) ? c.filter((x) => x.type === 'text').map((x) => x.text).join(' ') : '';
    if (!text || text.startsWith('<local-command')) continue;
    const cp = text.match(/<command-name>\/checkpoint<\/command-name>[\s\S]*?<command-args>\s*"?(\d+[a-z]?)/i) ?? text.match(/^\/checkpoint (\d+[a-z]?)/i);
    prompts.push({ t, kind: cp ? 'checkpoint' : 'prompt', slice: cp?.[1] ?? text.match(/slice (\d+[a-z]?)/i)?.[1] ?? null, text: text.replace(/\s+/g, ' ').slice(0, 120) });
  } else if (e.type === 'assistant' && Array.isArray(c) && c.some((x) => x.type === 'text' && x.text.trim())) {
    replies.push(t);
  }
}

// Still stretches in the footage (low frame rate scan is enough).
const stills = [];
{
  const log = ffmpegLog(['-hide_banner', '-i', video, '-vf', 'fps=4,scale=480:-1,freezedetect=n=0.002:d=2', '-an', '-f', 'null', '-']);
  let s = null;
  for (const line of log.split('\n')) {
    const a = line.match(/freeze_start: ([\d.]+)/);
    const b = line.match(/freeze_end: ([\d.]+)/);
    if (a) s = +a[1];
    if (b && s !== null) {
      stills.push([s, +b[1]]);
      s = null;
    }
  }
  if (s !== null) stills.push([s, duration]);
}

// Build segments.
const segs = [];
const add = (from, to, speed, kind, note = '') => {
  from = Math.max(0, from);
  to = Math.min(duration, to);
  if (to - from > 0.2) segs.push({ from: +from.toFixed(2), to: +to.toFixed(2), speed: +speed.toFixed(2), kind, note });
};
const finalReply = (from, to) => replies.filter((t) => t > from && t < to).at(-1) ?? null;

const reviewSpan = (from, to) => {
  // Moving stretches at REVIEW_SPEED, still stretches squeezed to STILL_MAX.
  let cur = from;
  for (const [a, b] of stills) {
    if (b <= cur || a >= to) continue;
    const s0 = Math.max(a, cur);
    const s1 = Math.min(b, to);
    add(cur, s0, REVIEW_SPEED, 'review');
    add(s0, s1, Math.max(REVIEW_SPEED, (s1 - s0) / STILL_MAX), 'still');
    cur = s1;
  }
  add(cur, to, REVIEW_SPEED, 'review');
};

for (let i = 0; i < prompts.length; i++) {
  const p = prompts[i];
  const next = prompts[i + 1]?.t ?? duration;
  add(p.t - TYPE_BEFORE, p.t + TYPE_AFTER, 1, 'type', p.text);
  const f = finalReply(p.t, next) ?? p.t + TYPE_AFTER;
  const workFrom = p.t + TYPE_AFTER;
  if (f > workFrom) add(workFrom, f, Math.max(1, (f - workFrom) / WORK_TARGET), 'work', p.kind === 'checkpoint' ? `checkpoint ${p.slice}` : `slice ${p.slice ?? ''}`.trim());
  const readTo = Math.min(f + READ, next - TYPE_BEFORE);
  add(f, readTo, 1, 'read');
  if (next - TYPE_BEFORE > readTo) reviewSpan(readTo, next - TYPE_BEFORE);
}

const outLen = segs.reduce((a, s) => a + (s.to - s.from) / s.speed, 0);
const outDir = path.join(chSrc, 'script/build-data');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, `${id}-cuts.json`), JSON.stringify({ video: path.basename(video), start: new Date(start).toISOString(), duration, prompts, segments: segs }, null, 2) + '\n');
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const byKind = {};
for (const s of segs) {
  byKind[s.kind] ??= { real: 0, shown: 0 };
  byKind[s.kind].real += s.to - s.from;
  byKind[s.kind].shown += (s.to - s.from) / s.speed;
}
console.log(`${segs.length} segments · raw ${mmss(duration)} → cut ${mmss(outLen)}`);
for (const [k, v] of Object.entries(byKind)) console.log(`  ${k.padEnd(7)} ${mmss(v.real)} → ${mmss(v.shown)}`);

if (render) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), `cut-${id}-`));
  const font = 'C\\:/Windows/Fonts/arialbd.ttf';
  const list = [];
  segs.forEach((s, i) => {
    const file = path.join(work, `${String(i).padStart(4, '0')}.mp4`);
    const badge = s.speed > 1.05 ? `,drawtext=fontfile='${font}':text='×${s.speed >= 10 ? Math.round(s.speed) : s.speed.toFixed(1)}':x=w-tw-40:y=40:fontsize=56:fontcolor=white:box=1:boxcolor=0x0B1020CC:boxborderw=18` : '';
    execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(s.from), '-to', String(s.to), '-i', video, '-an',
      '-vf', `setpts=(PTS-STARTPTS)/${s.speed},fps=30${badge}`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', file]);
    list.push(`file '${file.replace(/\\/g, '/')}'`);
  });
  fs.writeFileSync(path.join(work, 'list.txt'), list.join('\n'));
  fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
  const out = path.join(root, 'out', id, `${id}-rough.mp4`);
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(work, 'list.txt'), '-c', 'copy', out]);
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`rough cut → out/${id}/${id}-rough.mp4`);
}
