// The final package: out/<id>/ (git-ignored), one folder per video:
//   <id>.mp4  <id>.srt  <id>-youtube.txt  <id>-thumb-a.png  -b  -c   CHECKLIST.txt
//   shorts/<short-id>/<short-id>.mp4  <short-id>-thumb.png  <short-id>-youtube.txt  [<short-id>.srt]
// Building it is a job (step 8, after steps 1-7 are approved). The checklist is measured from the
// files themselves (ffprobe and ffmpeg's loudness analysis through the studio's Remotion, image sizes,
// the kit's sections). The record (files and checklist) is videos/<id>/package/package-v<N>.json and
// is registered on step 8 for review. "Copy to YouTubeVideos" is the user's button after approval.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { nativeImage } from 'electron';
import type { AbEntry, CheckItem, PackageFile, PackageRecord, ThumbEval } from '../shared/types';
import { runTask, type TaskContext } from './jobs';
import { addOutput, insideRepo, StepError } from './steps';
import { loadChannels, readVideo, repoRoot, writeVideo } from './store';
import { sendToClaude } from './terminal';

const studio = path.join(repoRoot, 'studio');
const remotionCli = path.join(studio, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
const MARKER = '.video-creator-package';
const rel = (abs: string) => path.relative(repoRoot, abs).split(path.sep).join('/');
const pkgRoot = (id: string) => path.join(repoRoot, 'out', id);

// ---------- measuring ----------

/** Runs Remotion's bundled ffprobe/ffmpeg with Electron as Node (no PATH needed). */
function remotion(args: string[], signal?: AbortSignal): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [remotionCli, ...args], { cwd: studio, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, maxBuffer: 64 * 1024 * 1024, signal, windowsHide: true }, (err, stdout, stderr) => {
      // ffmpeg's -f null run exits 0; the loudness JSON is on stderr either way.
      if (err && !stderr.includes('input_i')) reject(new Error(`${args[0]} failed: ${(stderr || err.message).split('\n').filter(Boolean).slice(-2).join(' ')}`));
      else resolve({ stdout, stderr });
    });
  });
}

export async function probe(file: string, signal?: AbortSignal) {
  const { stdout } = await remotion(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', file], signal);
  const j = JSON.parse(stdout) as { format?: { duration?: string }; streams?: { codec_type: string; width?: number; height?: number }[] };
  const v = j.streams?.find((s) => s.codec_type === 'video');
  return { duration: Number(j.format?.duration ?? 0), width: v?.width ?? 0, height: v?.height ?? 0, hasAudio: !!j.streams?.some((s) => s.codec_type === 'audio') };
}

export async function loudness(file: string, signal?: AbortSignal) {
  const { stderr } = await remotion(['ffmpeg', '-hide_banner', '-i', file, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], signal);
  const m = stderr.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
  if (!m) throw new Error('No loudness reading');
  const j = JSON.parse(m[0]) as { input_i: string; input_tp: string };
  return { lufs: Number(j.input_i), truePeak: Number(j.input_tp) };
}

const srtTime = (t: string) => {
  const m = t.match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000 : NaN;
};

export function parseSrt(text: string) {
  return [...text.matchAll(/(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)/g)].map((m) => ({ start: srtTime(m[1]), end: srtTime(m[2]) }));
}

/** The upload kit's sections: TITLE, A/B TITLE ALTERNATIVES, DESCRIPTION, TAGS, PLAYLIST, UPLOAD SETTINGS. */
export function kitSections(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  let cur = '';
  for (const line of text.split(/\r?\n/)) {
    // A heading is an all-caps line, optionally followed by a note in brackets:
    // "A/B TITLE ALTERNATIVES (Studio > Test & compare)".
    if (/^[A-Z][A-Z0-9 /&-]{2,}(?:\s*\([^)]*\))?$/.test(line.trim())) {
      cur = line.trim();
      out[cur] = '';
    } else if (cur) out[cur] += line + '\n';
  }
  for (const k of Object.keys(out)) out[k] = out[k].trim();
  return out;
}

const chapterSec = (t: string) => t.split(':').reduce((s, x) => s * 60 + Number(x), 0);
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// ---------- checks ----------

type Add = (area: string, check: string, result: CheckItem['result'], detail: string) => void;

async function checkVideo(add: Add, area: string, file: string, kind: 'long' | 'short', signal: AbortSignal) {
  const p = await probe(file, signal);
  if (kind === 'long') add(area, 'Video size', p.width === 1920 && p.height === 1080 ? 'pass' : p.width > p.height ? 'warn' : 'fail', `${p.width}×${p.height}${p.width === 1920 && p.height === 1080 ? '' : ' (expected 1920×1080)'}`);
  else add(area, 'Vertical video', p.width === 1080 && p.height === 1920 ? 'pass' : p.height > p.width ? 'warn' : 'fail', `${p.width}×${p.height}${p.width === 1080 && p.height === 1920 ? '' : ' (expected 1080×1920)'}`);
  if (kind === 'short') add(area, 'Length', p.duration <= 180 ? 'pass' : 'fail', `${fmt(p.duration)}${p.duration > 180 ? ' (Shorts are 3 minutes at most)' : ''}`);
  else add(area, 'Length', p.duration > 0 ? 'pass' : 'fail', fmt(p.duration));
  if (!p.hasAudio) {
    add(area, 'Audio', 'fail', 'No audio track');
    return p;
  }
  const l = await loudness(file, signal);
  const off = Math.abs(l.lufs + 14);
  add(area, 'Loudness', off <= 1 ? 'pass' : off <= 2 ? 'warn' : 'fail', `${l.lufs} LUFS (target -14), true peak ${l.truePeak} dBTP${l.truePeak > -1 ? ' (above -1 dBTP)' : ''}`);
  if (l.truePeak > -1) add(area, 'True peak', 'warn', `${l.truePeak} dBTP; finalize aims for -1.5`);
  return p;
}

function checkSrt(add: Add, area: string, file: string | null, duration: number, required: boolean) {
  if (!file) {
    add(area, 'Captions (.srt)', required ? 'fail' : 'warn', 'Missing');
    return;
  }
  const cues = parseSrt(fs.readFileSync(file, 'utf8'));
  if (!cues.length) return add(area, 'Captions (.srt)', 'fail', 'No cues in the file');
  const last = Math.max(...cues.map((c) => c.end));
  const overlaps = cues.filter((c, i) => i > 0 && c.start < cues[i - 1].end - 0.01).length;
  const bad = cues.filter((c) => !(c.end > c.start)).length;
  const r = last > duration + 1 || bad ? 'fail' : overlaps ? 'warn' : 'pass';
  add(area, 'Captions (.srt)', r, `${cues.length} cues, last ends ${fmt(last)} of ${fmt(duration)}${overlaps ? `, ${overlaps} overlapping` : ''}${bad ? `, ${bad} with end before start` : ''}${last > duration + 1 ? ' (runs past the video)' : ''}`);
}

function checkKit(add: Add, area: string, text: string, kind: 'long' | 'short', duration: number, disclosure: { narration?: string } | undefined, packaged: Set<string>) {
  const s = kitSections(text);
  const title = (s.TITLE ?? '').split('\n')[0].trim();
  add(area, 'Title', title && title.length <= 100 && !/[<>]/.test(title) ? 'pass' : 'fail', title ? `"${title}" (${title.length} characters${title.length > 100 ? ', over 100' : ''}${/[<>]/.test(title) ? ', has < or >, which YouTube refuses' : ''})` : 'No TITLE section');
  const desc = s.DESCRIPTION ?? '';
  add(area, 'Description', desc && desc.length <= 5000 ? 'pass' : 'fail', desc ? `${desc.length} characters${desc.length > 5000 ? ' (over 5,000)' : ''}` : 'No DESCRIPTION section');
  const placeholders = desc.match(/<[^>\n]{2,60}>/g) ?? [];
  if (placeholders.length) add(area, 'Placeholders', 'warn', `Fill in before uploading (YouTube doesn't allow < > in descriptions): ${[...new Set(placeholders)].join(', ')}`);
  if (kind === 'long') {
    const alts = (Object.entries(s).find(([k]) => k.startsWith('A/B TITLE'))?.[1] ?? '').split('\n').filter((l) => l.trim().startsWith('-'));
    add(area, 'Title options', alts.length >= 2 ? 'pass' : 'warn', `${alts.length + (title ? 1 : 0)} titles for Test & compare${alts.length < 2 ? ' (3 wanted)' : ''}`);
    const ch = [...desc.matchAll(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+\S.*$/gm)].map((m) => chapterSec(m[1]));
    if (!ch.length) add(area, 'Chapters', 'warn', 'No chapters in the description');
    else {
      const problems: string[] = [];
      if (ch[0] !== 0) problems.push('the first must be 0:00');
      if (ch.length < 3) problems.push('YouTube needs at least 3');
      if (ch.some((t, i) => i > 0 && t - ch[i - 1] < 10)) problems.push('some are under 10 s apart');
      if (ch.some((t, i) => i > 0 && t <= ch[i - 1])) problems.push('not in order');
      if (ch.at(-1)! >= duration) problems.push(`the last (${fmt(ch.at(-1)!)}) is past the end`);
      add(area, 'Chapters', problems.length ? 'fail' : 'pass', `${ch.length} chapters${problems.length ? `: ${problems.join('; ')}` : ', valid for YouTube'}`);
    }
    const links = (desc.match(/https?:\/\/\S+/g) ?? []).length;
    add(area, 'Sources', links ? 'pass' : 'warn', links ? `${links} links in the description` : 'No source links in the description');
    const tags = (s.TAGS ?? '').replace(/\n/g, ' ').trim();
    add(area, 'Tags', tags && tags.length <= 500 ? 'pass' : tags ? 'fail' : 'warn', tags ? `${tags.split(',').filter((x) => x.trim()).length} tags, ${tags.length} characters${tags.length > 500 ? ' (over 500)' : ''}` : 'No TAGS section');
  }
  const settings = s['UPLOAD SETTINGS'] ?? '';
  const hasAi = /AI use|AI-use|altered or synthetic|disclos/i.test(settings + desc);
  add(area, 'AI-disclosure answers', hasAi ? 'pass' : 'fail', hasAi ? 'Present' : 'No AI-use answers in UPLOAD SETTINGS');
  if (disclosure?.narration) {
    const has = desc.includes(disclosure.narration);
    if (kind === 'long' || has) add(area, 'Narration line', has ? 'pass' : 'warn', has ? "The channel's narration line is in the description" : "The channel's narration line is not in the description");
  }
  if (/eleven ?labs/i.test(text)) add(area, 'No ElevenLabs', 'fail', 'The kit mentions ElevenLabs; the voice is voice-bench only');
  const names = new Set([...packaged].map((p) => path.posix.basename(p)));
  const refs = [...new Set(text.match(/[\w./-]+\.(?:png|jpe?g|mp4|srt)\b/g) ?? [])].filter((r) => !/^https?:|\/\//.test(r) && !r.includes('://'));
  const missing = refs.filter((r) => !names.has(path.posix.basename(r)));
  if (missing.length) add(area, 'Files named in the kit', 'warn', `The kit names files not in the package: ${missing.join(', ')}`);
}

function checkThumb(add: Add, area: string, file: string, kind: 'long' | 'short', label: string) {
  const img = nativeImage.createFromPath(file);
  const { width, height } = img.getSize();
  const bytes = fs.statSync(file).size;
  const ratio = width / height;
  const okRatio = kind === 'long' ? Math.abs(ratio - 16 / 9) < 0.01 : Math.abs(ratio - 9 / 16) < 0.01;
  const problems = [
    ...(img.isEmpty() ? ["can't be read"] : []),
    ...(okRatio ? [] : [`${width}×${height} isn't ${kind === 'long' ? '16:9' : '9:16'}`]),
    ...(bytes > 2 * 1024 * 1024 ? [`${(bytes / 1048576).toFixed(1)} MB is over YouTube's 2 MB limit`] : []),
  ];
  const small = kind === 'long' ? width < 1280 : width < 1080;
  add(area, `Thumbnail ${label}`, problems.length ? 'fail' : small ? 'warn' : 'pass', `${width}×${height}, ${Math.round(bytes / 1024)} KB${problems.length ? `: ${problems.join('; ')}` : small ? ' (smaller than recommended)' : ''}`);
}

// ---------- the build ----------

export interface ShortSpec {
  id: string;
  video?: string;
  srt?: string;
  kit?: string;
  thumb?: string;
}

export interface PackageSpec {
  video: string;
  file?: string;
  srt?: string;
  kit?: string;
  thumbnails?: { label: string; path: string }[];
  shorts?: ShortSpec[];
}

const exists = (p?: string | null) => !!p && fs.existsSync(insideRepo(p));

/** The latest thumbnail evaluation registered on step 7: its scored images are what was approved. */
function approvedThumbs(id: string): { label: string; path: string; format: string; score?: number }[] {
  const v = readVideo(id)!;
  const s7 = v.steps[6];
  const ver = s7.versions.find((x) => x.v === s7.currentVersion);
  const out = ver?.outputs.filter((o) => o.kind === 'thumbeval').at(-1);
  if (!out?.path) return [];
  try {
    const e = JSON.parse(fs.readFileSync(insideRepo(out.path), 'utf8')) as ThumbEval;
    return e.variants.filter((x) => x.claude?.verdict !== 'drop').map((x) => ({ label: x.label, path: x.image, format: x.format, score: x.total }));
  } catch {
    return [];
  }
}

export function resolveSpec(spec: PackageSpec) {
  const id = spec.video;
  const out = `studio/out/${id}`;
  const thumbs = spec.thumbnails ?? approvedThumbs(id).filter((t) => t.format === 'long').map(({ label, path: p }) => ({ label, path: p }));
  const evalShorts = approvedThumbs(id).filter((t) => t.format === 'short');
  let shortIds = spec.shorts;
  if (!shortIds) {
    const dir = path.join(studio, 'out');
    shortIds = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => d.startsWith(`${id}-short-`)).sort().map((s) => ({ id: s })) : [];
  }
  const shorts = shortIds.map((s) => {
    const o = `studio/out/${s.id}`;
    const fromEval = evalShorts.find((t) => t.label === s.id || t.path.includes(s.id));
    return {
      id: s.id,
      video: s.video ?? `${o}/${s.id}.mp4`,
      srt: s.srt ?? (exists(`${o}/${s.id}.srt`) ? `${o}/${s.id}.srt` : null),
      kit: s.kit ?? `${o}/${s.id}-youtube.txt`,
      thumb: s.thumb ?? fromEval?.path ?? `${o}/${s.id}-thumb.png`,
    };
  });
  return { id, file: spec.file ?? `${out}/${id}.mp4`, srt: spec.srt ?? `${out}/${id}.srt`, kit: spec.kit ?? `${out}/${id}-youtube.txt`, thumbs, shorts };
}

export function startPackage(spec: PackageSpec) {
  const v = readVideo(spec.video);
  if (!v) throw new StepError(`No video "${spec.video}".`);
  if (v.steps[7].status === 'approved') throw new StepError('Step 8 is approved. Approved steps are final.');
  const open = v.steps.find((s) => s.n < 8 && s.status !== 'approved');
  if (open) throw new StepError(`The package needs steps 1-7 approved; step ${open.n} isn't yet.`);
  const r = resolveSpec(spec);
  const need: [string, string | null][] = [['the video', r.file], ['the upload kit', r.kit], ...r.thumbs.map((t) => [`thumbnail ${t.label}`, t.path] as [string, string]), ...r.shorts.flatMap((s) => [[`${s.id} video`, s.video], [`${s.id} kit`, s.kit], [`${s.id} thumbnail`, s.thumb]] as [string, string][])];
  const missing = need.filter(([, p]) => !exists(p)).map(([what, p]) => `${what} (${p})`);
  if (missing.length) throw new StepError(`Missing: ${missing.join('; ')}. Run finalize and upload-kit first, or pass the paths.`);
  if (!r.thumbs.length) throw new StepError('No long-video thumbnails: approve step 7 with a scores round registered, or pass thumbnails.');
  const root = pkgRoot(v.id);
  if (fs.existsSync(root) && fs.readdirSync(root).length && !fs.existsSync(path.join(root, MARKER))) throw new StepError(`out/${v.id} exists and wasn't made by the packager; move it first.`);
  const { job, position } = runTask({
    kind: 'package',
    label: `package ${v.id}${r.shorts.length ? ` + ${r.shorts.length} Short${r.shorts.length === 1 ? '' : 's'}` : ''}`,
    command: `package ${v.id} to out/${v.id} (${r.thumbs.length} thumbnails, ${r.shorts.length} Shorts) and check it`,
    video: v.id,
    step: 8,
    gpu: false,
    fn: (ctx) => build(v.id, r, ctx),
  });
  return { jobId: job.id, position, files: r };
}

async function build(id: string, r: ReturnType<typeof resolveSpec>, ctx: TaskContext): Promise<string> {
  const v = readVideo(id)!;
  const ch = loadChannels().find((c) => c.id === v.channel) as { disclosure?: { narration?: string } } | undefined;
  const root = pkgRoot(id);
  // Rebuild from clean: only ever a folder the packager made.
  if (fs.existsSync(root)) fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(path.join(root, MARKER), 'Built by Video-Creator. Rebuilding replaces this folder.\n');
  const files: PackageFile[] = [];
  const kitMap = new Map<string, string>();
  const copy = (src: string, dest: string, role: string, short?: string) => {
    const abs = path.join(root, dest);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.copyFileSync(insideRepo(src), abs);
    files.push({ role, path: dest, source: rel(insideRepo(src)), bytes: fs.statSync(abs).size, ...(short ? { short } : {}) });
    // The kit names files by their studio path (out/<id>/<file>); point those at the package copy.
    kitMap.set(rel(insideRepo(src)).replace(/^studio\//, ''), dest);
  };
  ctx.progress(0.05, 'Copying files');
  copy(r.file, `${id}.mp4`, 'video');
  if (exists(r.srt)) copy(r.srt, `${id}.srt`, 'srt');
  r.thumbs.forEach((t) => copy(t.path, `${id}-thumb-${t.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}${path.extname(t.path).toLowerCase()}`, 'thumb'));
  for (const s of r.shorts) {
    const d = `shorts/${s.id}`;
    copy(s.video, `${d}/${s.id}.mp4`, 'short-video', s.id);
    if (s.srt) copy(s.srt, `${d}/${s.id}.srt`, 'short-srt', s.id);
    copy(s.thumb, `${d}/${s.id}-thumb${path.extname(s.thumb).toLowerCase()}`, 'short-thumb', s.id);
  }
  const writeKit = (src: string, dest: string, role: string, short?: string) => {
    let text = fs.readFileSync(insideRepo(src), 'utf8');
    for (const [from, to] of kitMap) text = text.split(from).join(to);
    // The kit names files the studio way (out/<id>/<file>); in the package they sit beside the kit.
    const own = short ?? id;
    text = text.split(`out/${own}/`).join('');
    // Point the thumbnail line at the packaged thumbnails.
    const thumbs = files.filter((f) => (short ? f.role === 'short-thumb' && f.short === short : f.role === 'thumb')).map((f) => path.posix.basename(f.path));
    if (thumbs.length) {
      const line = short || thumbs.length === 1 ? `- Thumbnail: ${thumbs[0]}` : `- Thumbnail: ${thumbs[0]}. Test & compare: add ${thumbs.slice(1).join(' and ')}`;
      if (/^- (?:Thumbnail|Cover): .*$/m.test(text)) text = text.replace(/^- (?:Thumbnail|Cover): .*$/m, line);
      else if (/^UPLOAD SETTINGS$/m.test(text)) text = text.replace(/^UPLOAD SETTINGS\r?\n/m, (h) => h + line + '\n');
      else text = text.trimEnd() + '\n\nUPLOAD SETTINGS\n' + line + '\n';
    }
    const abs = path.join(root, dest);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, text);
    files.push({ role, path: dest, source: rel(insideRepo(src)), bytes: Buffer.byteLength(text), ...(short ? { short } : {}) });
    return text;
  };
  const kitText = writeKit(r.kit, `${id}-youtube.txt`, 'kit');
  const shortKits = r.shorts.map((s) => writeKit(s.kit, `shorts/${s.id}/${s.id}-youtube.txt`, 'short-kit', s.id));
  ctx.progress(0.15, `Copied ${files.length} files`);

  const checklist: CheckItem[] = [];
  const add: Add = (area, check, result, detail) => checklist.push({ area, check, result, detail });
  const packaged = new Set(files.map((f) => f.path));
  ctx.log('Measuring the video (duration, size, loudness)…');
  const main = await checkVideo(add, 'video', path.join(root, `${id}.mp4`), 'long', ctx.signal);
  ctx.progress(0.45, 'Main video measured');
  checkSrt(add, 'video', exists(r.srt) ? path.join(root, `${id}.srt`) : null, main.duration, true);
  checkKit(add, 'kit', kitText, 'long', main.duration, ch?.disclosure, packaged);
  const longThumbs = files.filter((f) => f.role === 'thumb');
  add('thumbnails', 'Variants for Test & compare', longThumbs.length === 3 ? 'pass' : longThumbs.length ? 'warn' : 'fail', `${longThumbs.length} long-video thumbnail${longThumbs.length === 1 ? '' : 's'} (3 for Test & compare)`);
  longThumbs.forEach((f) => checkThumb(add, 'thumbnails', path.join(root, f.path), 'long', path.basename(f.path)));
  for (const [i, s] of r.shorts.entries()) {
    ctx.signal.throwIfAborted();
    const d = path.join(root, 'shorts', s.id);
    const p = await checkVideo(add, s.id, path.join(d, `${s.id}.mp4`), 'short', ctx.signal);
    if (s.srt) checkSrt(add, s.id, path.join(d, `${s.id}.srt`), p.duration, false);
    checkKit(add, s.id, shortKits[i], 'short', p.duration, ch?.disclosure, packaged);
    const t = files.find((f) => f.role === 'short-thumb' && f.short === s.id)!;
    checkThumb(add, s.id, path.join(root, t.path), 'short', path.basename(t.path));
    ctx.progress(0.5 + 0.45 * ((i + 1) / r.shorts.length), `Checked ${s.id}`);
  }
  const counts = { pass: checklist.filter((c) => c.result === 'pass').length, warn: checklist.filter((c) => c.result === 'warn').length, fail: checklist.filter((c) => c.result === 'fail').length };

  // CHECKLIST.txt in the package, the record in the repo, the output on step 8.
  const mark = { pass: '[x]', warn: '[!]', fail: '[ ]' } as const;
  const lines = [`${v.title || id}: package checklist (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`, `${counts.pass} pass, ${counts.warn} to look at, ${counts.fail} failing`, ''];
  for (const area of [...new Set(checklist.map((c) => c.area))]) {
    lines.push(area === 'video' ? 'VIDEO' : area === 'kit' ? 'UPLOAD KIT' : area === 'thumbnails' ? 'THUMBNAILS' : `SHORT ${area}`);
    for (const c of checklist.filter((x) => x.area === area)) lines.push(`${mark[c.result]} ${c.check}: ${c.detail}`);
    lines.push('');
  }
  lines.push('FILES', ...files.map((f) => `${f.path} (${Math.round(f.bytes / 1024).toLocaleString('en-US')} KB)`));
  fs.writeFileSync(path.join(root, 'CHECKLIST.txt'), lines.join('\n') + '\n');
  const recDir = path.join(repoRoot, 'videos', id, 'package');
  fs.mkdirSync(recDir, { recursive: true });
  const version = fs.readdirSync(recDir).filter((f) => /^package-v\d+\.json$/.test(f)).length + 1;
  const record: PackageRecord = { video: id, version, built: new Date().toISOString(), root: rel(root), files, checklist, counts };
  const recFile = path.join(recDir, `package-v${version}.json`);
  fs.writeFileSync(recFile, JSON.stringify(record, null, 2) + '\n');
  const vv = readVideo(id)!;
  vv.packagePath = rel(root);
  writeVideo(vv);
  addOutput(id, 8, { kind: 'package', path: rel(recFile), label: `Package v${version}: ${counts.pass} pass, ${counts.warn} to look at, ${counts.fail} failing` }, true);
  const issues = checklist.filter((c) => c.result !== 'pass').map((c) => `${c.result.toUpperCase()} ${c.area} ${c.check}: ${c.detail}`);
  sendToClaude(`[Video-Creator] Package for ${id} built in out/${id} and registered on step 8 (${counts.pass} pass, ${counts.warn} warn, ${counts.fail} fail).${issues.length ? ` To look at: ${issues.join(' | ').slice(0, 1500)}` : ''} Fix what you can (failing items first) and rebuild with build_package, or request_review on step 8 with a summary of what's left for me.`);
  return `${files.length} files; ${counts.pass} pass, ${counts.warn} warn, ${counts.fail} fail`;
}

// ---------- Copy to YouTubeVideos (the user's button) ----------

const expandEnv = (p: string) => p.replace(/%([^%]+)%/g, (_, k: string) => process.env[k] ?? `%${k}%`);

export async function copyToYouTubeVideos(id: string, replace: boolean): Promise<{ to: string } | { exists: string }> {
  const v = readVideo(id);
  if (!v) throw new StepError(`No video "${id}".`);
  if (v.steps[7].status !== 'approved') throw new StepError('Approve step 8 first; the package is copied once you have approved it.');
  const root = pkgRoot(id);
  if (!fs.existsSync(path.join(root, MARKER))) throw new StepError(`There's no built package in out/${id}.`);
  const ch = loadChannels().find((c) => c.id === v.channel) as { outputFolder?: string } | undefined;
  if (!ch?.outputFolder) throw new StepError(`The ${v.channel} profile has no outputFolder.`);
  // VIDEO_CREATOR_COPY_ROOT (tests only) copies under another folder instead of Desktop\YouTubeVideos.
  const destRoot = process.env.VIDEO_CREATOR_COPY_ROOT ? path.join(process.env.VIDEO_CREATOR_COPY_ROOT, path.basename(expandEnv(ch.outputFolder))) : path.resolve(expandEnv(ch.outputFolder));
  if (/%[^%]+%/.test(destRoot)) throw new StepError(`The output folder has an unknown variable: ${ch.outputFolder}`);
  const dest = path.join(destRoot, id);
  if (fs.existsSync(dest)) {
    if (!replace) return { exists: dest };
    // Never delete what's there: move it aside.
    fs.renameSync(dest, `${dest} (replaced ${new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-')})`);
  }
  fs.mkdirSync(destRoot, { recursive: true });
  await fs.promises.cp(root, dest, { recursive: true, filter: (src) => path.basename(src) !== MARKER });
  const vv = readVideo(id)!;
  vv.copiedTo = dest;
  vv.copiedAt = new Date().toISOString();
  writeVideo(vv);
  return { to: dest };
}

// ---------- A/B log (entered by hand) ----------

const abFile = path.join(repoRoot, 'research', 'ab-log.json');

export function readAbLog(): AbEntry[] {
  try {
    return JSON.parse(fs.readFileSync(abFile, 'utf8')) as AbEntry[];
  } catch {
    return [];
  }
}

/** Videos with a package, and the thumbnails that went into it (with their scores, if scored). */
export function abCandidates() {
  const out: { video: string; title: string; channel: string; variants: { label: string; file: string; score?: number }[] }[] = [];
  const dir = path.join(repoRoot, 'videos');
  for (const id of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const v = readVideo(id);
    if (!v?.packagePath) continue;
    const recDir = path.join(dir, id, 'package');
    const last = fs.existsSync(recDir) ? fs.readdirSync(recDir).filter((f) => /^package-v\d+\.json$/.test(f)).sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0])).at(-1) : undefined;
    if (!last) continue;
    const rec = JSON.parse(fs.readFileSync(path.join(recDir, last), 'utf8')) as PackageRecord;
    const scored = approvedThumbs(id);
    const variants = rec.files
      .filter((f) => f.role === 'thumb')
      .map((f) => {
        const label = (f.path.match(/-thumb-([a-z0-9-]+)\.\w+$/)?.[1] ?? f.path).toUpperCase();
        const s = scored.find((x) => x.label.toUpperCase() === label || f.source === x.path);
        return { label, file: `${rec.root}/${f.path}`, ...(s?.score !== undefined ? { score: s.score } : {}) };
      });
    out.push({ video: id, title: v.title, channel: v.channel, variants });
  }
  return out;
}

export function saveAbEntry(e: Omit<AbEntry, 'entered' | 'channel' | 'title'>) {
  const v = readVideo(e.video);
  if (!v) throw new StepError(`No video "${e.video}".`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) throw new StepError('The date is YYYY-MM-DD.');
  if (e.variants.length < 2) throw new StepError('An A/B test has 2 or 3 variants.');
  if (e.winner !== 'no result' && !e.variants.some((x) => x.label === e.winner)) throw new StepError('The winner is one of the variants, or "no result".');
  const log = readAbLog().filter((x) => x.video !== e.video);
  log.push({ ...e, channel: v.channel, title: v.title, entered: new Date().toISOString() });
  log.sort((a, b) => b.date.localeCompare(a.date));
  fs.mkdirSync(path.dirname(abFile), { recursive: true });
  fs.writeFileSync(abFile, JSON.stringify(log, null, 2) + '\n');
}
