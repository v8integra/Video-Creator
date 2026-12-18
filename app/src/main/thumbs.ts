// Thumbnail research: reference thumbnails for a topic, what they have in common, and a mock feed
// with ours among them. research/thumbs/<date>-<topic>[-N]/research.json; images are cached in
// research/references/<videoId>.jpg (git-ignored, never redistributed).
//
// References are references: they are read for analysis and shown in the mock feed, and nothing in
// the app composites, traces or exports them with our thumbnails. Our thumbnails are Remotion stills
// rendered from our own compositions (run_job kind "thumbs").
//
// Flow (one in-app job):
//   1. candidates: an existing trend run's table (0 units) or one YouTube search for the topic
//      (100 units) plus video details and channel medians;
//   2. pick 8–12 long videos: half the top by views, half the top by outlier ratio, at most 2 per channel;
//   3. download their thumbnails from i.ytimg.com into the cache;
//   4. the vision model describes each one (text, faces, colours, layout, focal point); we count;
//      then it writes a short pattern summary and the gaps a new thumbnail could use.
import fs from 'node:fs';
import path from 'node:path';
import type { RefThumb, ThumbLook, ThumbResearch } from '../shared/types';
import { runTask, type TaskContext } from './jobs';
import { chat } from './ollama';
import { loadSettings } from './settings';
import { insideRepo, StepError } from './steps';
import { loadChannels, readVideo, repoRoot } from './store';
import { sendToClaude } from './terminal';
import { readRun, readTable } from './trends';
import { computeRow, median } from './trendmath';
import { channels as ytChannels, durationSec, pacificDay, quota, recentUploads, search, videos as ytVideos } from './youtube';

export const thumbsDir = path.join(repoRoot, 'research', 'thumbs');
export const refsDir = path.join(repoRoot, 'research', 'references');
const REF_TTL_MS = 7 * 86_400_000;
const rel = (abs: string) => path.relative(repoRoot, abs).split(path.sep).join('/');

type Listener = () => void;
const listeners = new Set<Listener>();
export const onThumbsChanged = (l: Listener) => (listeners.add(l), () => listeners.delete(l));

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'topic';
const dirOf = (id: string) => {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+$/.test(id)) throw new StepError(`No thumbnail research "${id}".`);
  return path.join(thumbsDir, id);
};

export function readResearch(id: string): ThumbResearch | null {
  try {
    return JSON.parse(fs.readFileSync(path.join(dirOf(id), 'research.json'), 'utf8')) as ThumbResearch;
  } catch {
    return null;
  }
}

function writeResearch(r: ThumbResearch) {
  const dir = dirOf(r.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'research.json.tmp'), JSON.stringify(r, null, 2) + '\n');
  fs.renameSync(path.join(dir, 'research.json.tmp'), path.join(dir, 'research.json'));
  listeners.forEach((l) => l());
}

export function listResearch(): ThumbResearch[] {
  if (!fs.existsSync(thumbsDir)) return [];
  return fs
    .readdirSync(thumbsDir)
    .map((d) => {
      try {
        return readResearch(d);
      } catch {
        return null;
      }
    })
    .filter((r): r is ThumbResearch => !!r)
    .sort((a, b) => b.created.localeCompare(a.created));
}

export function initThumbs() {
  for (const r of listResearch()) if (r.status === 'running') writeResearch({ ...r, status: 'failed', error: 'The app closed during the run. Start it again; the downloads and API responses are cached.' });
}

/** Our thumbnails in the feed: image files inside the Video-Creator folder. */
export function setOurs(id: string, ours: { path: string; label: string; title?: string }[]) {
  const r = readResearch(id);
  if (!r) throw new StepError(`No thumbnail research "${id}".`);
  if (ours.length > 6) throw new StepError('Up to 6 of our thumbnails in the feed.');
  for (const o of ours) {
    const abs = insideRepo(o.path);
    if (!/\.(png|jpe?g|webp)$/i.test(abs)) throw new StepError(`${o.path} isn't an image.`);
    if (!fs.existsSync(abs)) throw new StepError(`${o.path} doesn't exist.`);
    if (path.resolve(abs).startsWith(path.resolve(refsDir) + path.sep)) throw new StepError('That is a reference thumbnail. References are never used as ours.');
  }
  r.ours = ours.map((o) => ({ path: rel(insideRepo(o.path)), label: o.label, ...(o.title ? { title: o.title } : {}) }));
  writeResearch(r);
  return r;
}

// ---------- candidates ----------

interface Candidate {
  videoId: string;
  title: string;
  channelId: string;
  channel: string;
  views: number;
  viewsPerHour: number;
  outlierRatio: number | null;
  ageHours: number;
  durationSec: number;
}

const isShortish = (c: { durationSec: number; title: string }) => c.durationSec <= 60 || /#shorts?\b/i.test(c.title);

function fromTrendRun(runId: string): Candidate[] {
  if (!readRun(runId)) throw new StepError(`No trend run "${runId}".`);
  return readTable(runId)
    .filter((r) => r.relevant !== false)
    .map((r) => ({ videoId: r.videoId, title: r.title, channelId: r.channelId, channel: r.channelTitle, views: r.views, viewsPerHour: r.viewsPerHour, outlierRatio: r.outlierRatio, ageHours: r.ageHours, durationSec: r.durationSec }));
}

async function fromSearch(topic: string, ctx: TaskContext, spend: (u: number) => void): Promise<Candidate[]> {
  const s = await search(topic, { order: 'relevance' });
  spend(s.units);
  ctx.progress(0.1, `Search "${topic}": ${s.ids.length} results${s.cached ? ' (cached, 0 units)' : ' (100 units)'}`);
  const vd = await ytVideos(s.ids);
  spend(vd.units);
  const now = Date.now();
  const rows = vd.items
    .map((v) => ({ v, dur: durationSec(v.contentDetails.duration) }))
    .filter(({ v, dur }) => dur > 0 && !isShortish({ durationSec: dur, title: v.snippet.title }))
    .map(({ v, dur }) => ({ videoId: v.id, title: v.snippet.title, channelId: v.snippet.channelId, channel: v.snippet.channelTitle, views: Number(v.statistics.viewCount ?? 0), publishedAt: v.snippet.publishedAt, durationSec: dur }));
  // Channel medians for the 25 most-viewed channels (outlier ratio).
  const chanIds = [...new Set([...rows].sort((a, b) => b.views - a.views).map((r) => r.channelId))].slice(0, 25);
  const ch = await ytChannels(chanIds);
  spend(ch.units);
  const uploads = new Map<string, string[]>();
  for (const c of ch.items) {
    const pl = c.contentDetails?.relatedPlaylists?.uploads;
    if (!pl) continue;
    try {
      const u = await recentUploads(pl, 15);
      spend(u.units);
      uploads.set(c.id, u.ids);
    } catch {
      /* a channel without public uploads */
    }
  }
  const upl = await ytVideos([...uploads.values()].flat());
  spend(upl.units);
  const viewsOf = new Map(upl.items.map((v) => [v.id, Number(v.statistics.viewCount ?? 0)]));
  ctx.progress(0.25, `${rows.length} long videos, ${uploads.size} channel medians`);
  return rows.map((r) => {
    const m = uploads.has(r.channelId) ? median(uploads.get(r.channelId)!.map((x) => viewsOf.get(x)).filter((x): x is number => x !== undefined)) : null;
    const c = computeRow({ views: r.views, publishedAt: r.publishedAt, channelMedian: m }, now);
    return { videoId: r.videoId, title: r.title, channelId: r.channelId, channel: r.channel, views: r.views, viewsPerHour: c.viewsPerHour, outlierRatio: c.outlierRatio, ageHours: c.ageHours, durationSec: r.durationSec };
  });
}

/** Half the top by views, half the top by outlier ratio; at most 2 per channel; long videos only. */
export function pickReferences(cands: Candidate[], count: number): (Candidate & { picked: ('views' | 'outlier')[] })[] {
  const long = cands.filter((c) => !isShortish(c));
  const out = new Map<string, Candidate & { picked: ('views' | 'outlier')[] }>();
  const perChannel = new Map<string, number>();
  const add = (c: Candidate, why: 'views' | 'outlier') => {
    const have = out.get(c.videoId);
    if (have) {
      if (!have.picked.includes(why)) have.picked.push(why);
      return false;
    }
    if ((perChannel.get(c.channelId) ?? 0) >= 2) return false;
    perChannel.set(c.channelId, (perChannel.get(c.channelId) ?? 0) + 1);
    out.set(c.videoId, { ...c, picked: [why] });
    return true;
  };
  const byViews = [...long].sort((a, b) => b.views - a.views);
  const byOutlier = long.filter((c) => c.outlierRatio !== null).sort((a, b) => b.outlierRatio! - a.outlierRatio!);
  const half = Math.ceil(count / 2);
  for (const c of byViews) if (out.size < half) add(c, 'views');
  for (const c of byOutlier) {
    if (out.size >= count) break;
    add(c, 'outlier');
  }
  for (const c of byViews) if (out.size < count) add(c, 'views');
  // Mark ones that would have been picked for both reasons.
  const topOut = new Set(byOutlier.slice(0, half).map((c) => c.videoId));
  for (const r of out.values()) if (topOut.has(r.videoId) && !r.picked.includes('outlier')) r.picked.push('outlier');
  return [...out.values()];
}

// ---------- images ----------

/** Downloads a video's thumbnail (largest that exists) into the cache; returns its relative path. */
async function cacheThumb(videoId: string, signal: AbortSignal): Promise<string> {
  if (!/^[\w-]{6,20}$/.test(videoId)) throw new Error(`Bad video id ${videoId}`);
  const file = path.join(refsDir, `${videoId}.jpg`);
  try {
    if (Date.now() - fs.statSync(file).mtimeMs < REF_TTL_MS) return rel(file);
  } catch {
    /* not cached */
  }
  fs.mkdirSync(refsDir, { recursive: true });
  for (const name of ['maxresdefault', 'sddefault', 'hqdefault']) {
    const res = await fetch(`https://i.ytimg.com/vi/${videoId}/${name}.jpg`, { signal });
    if (!res.ok) continue;
    if (!(res.headers.get('content-type') ?? '').startsWith('image/')) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 2000) continue; // YouTube's grey placeholder
    fs.writeFileSync(file, buf);
    return rel(file);
  }
  throw new Error(`No thumbnail found for ${videoId}`);
}

// ---------- the vision model ----------

const LOOK_SCHEMA = {
  type: 'object',
  properties: {
    text: { type: 'string' },
    wordCount: { type: 'integer' },
    face: { type: 'boolean' },
    expression: { type: 'string' },
    colors: { type: 'array', items: { type: 'string' } },
    layout: { type: 'string' },
    focal: { type: 'string' },
  },
  required: ['text', 'wordCount', 'face', 'colors', 'layout', 'focal'],
};

async function look(imageRel: string, title: string, signal: AbortSignal): Promise<ThumbLook> {
  const img = fs.readFileSync(path.join(repoRoot, imageRel)).toString('base64');
  const l = await chat<ThumbLook>(
    [
      {
        role: 'system',
        content:
          'You describe YouTube thumbnails factually. text = the words printed on the thumbnail exactly (empty if none); wordCount = how many words that is; face = a human face is visible; expression = the face\'s expression in 1-3 words, if any; colors = the 2-4 dominant colours as plain names; layout = where things are, in one short phrase; focal = what the eye goes to first, in one short phrase.',
      },
      { role: 'user', content: `Video title (for context only; describe the image): ${title}`, images: [img] },
    ],
    { schema: LOOK_SCHEMA, signal, numCtx: 8192, temperature: 0 },
  );
  return { text: String(l.text ?? '').trim(), wordCount: Math.max(0, Math.round(Number(l.wordCount) || 0)), face: !!l.face, ...(l.expression ? { expression: l.expression } : {}), colors: (l.colors ?? []).slice(0, 4).map(String), layout: String(l.layout ?? ''), focal: String(l.focal ?? '') };
}

/** Counts we do ourselves, so the summary rests on numbers, not impressions. */
export function lookStats(refs: RefThumb[]): string[] {
  const seen = refs.filter((r) => r.look);
  if (!seen.length) return [];
  const n = seen.length;
  const faces = seen.filter((r) => r.look!.face).length;
  const words = seen.map((r) => r.look!.wordCount);
  const noText = words.filter((w) => w === 0).length;
  const short = words.filter((w) => w > 0 && w <= 6).length;
  const busy = words.filter((w) => w > 12).length;
  const colors = new Map<string, number>();
  for (const r of seen) for (const c of new Set(r.look!.colors.map((x) => x.toLowerCase().trim()))) colors.set(c, (colors.get(c) ?? 0) + 1);
  const topColors = [...colors].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, k]) => `${c} (${k})`);
  return [
    `${faces} of ${n} show a face`,
    `words on the image: median ${median(words)}; ${short} of ${n} use 1–6 words, ${noText} none${busy ? `, ${busy} are busy diagrams or screenshots with over 12` : ''}`,
    `most common colours: ${topColors.join(', ')}`,
  ];
}

const PATTERN_SCHEMA = {
  type: 'object',
  properties: { summary: { type: 'string' }, gaps: { type: 'array', items: { type: 'string' } } },
  required: ['summary', 'gaps'],
};

async function summarise(topic: string, refs: RefThumb[], stats: string[], signal: AbortSignal) {
  const lines = refs.map((r, i) => `${i + 1}. "${r.title}" (${r.views} views${r.outlierRatio ? `, ${r.outlierRatio}x channel median` : ''}): text "${r.look?.text}"; face ${r.look?.face ? `yes (${r.look?.expression ?? ''})` : 'no'}; colours ${r.look?.colors.join(', ')}; layout ${r.look?.layout}; focal ${r.look?.focal}`);
  return chat<{ summary: string; gaps: string[] }>(
    [
      {
        role: 'system',
        content:
          'You summarise what the top YouTube thumbnails for a topic have in common, for a creator designing their own. summary = 3-5 sentences on the shared patterns (text length, faces, colours, layout, what they promise). gaps = 3-5 short, concrete ways a new thumbnail could stand out next to these in a feed (things none or few of them do). Use the counts given; do not invent numbers. Never suggest copying or reusing any of these images.',
      },
      { role: 'user', content: `Topic: ${topic}\nCounts: ${stats.join('; ')}\n\nThumbnails:\n${lines.join('\n')}` },
    ],
    { schema: PATTERN_SCHEMA, signal, numCtx: 16384, temperature: 0.2 },
  );
}

// ---------- the run ----------

export function startThumbResearch(req: { topic: string; trendRun?: string; video?: string; count?: number; ours?: { path: string; label: string; title?: string }[] }) {
  const topic = req.topic.trim().replace(/\s+/g, ' ');
  if (topic.length < 2 || topic.length > 80) throw new StepError('The topic is 2 to 80 characters.');
  const count = Math.round(req.count ?? 10);
  if (count < 8 || count > 12) throw new StepError('Pull 8 to 12 references.');
  if (req.trendRun && !readRun(req.trendRun)) throw new StepError(`No trend run "${req.trendRun}".`);
  if (!req.trendRun) {
    const q = quota();
    if (!q.hasKey) throw new StepError('No YouTube API key yet. Add it in Settings, or use a trend run.');
    if (q.used + 140 > q.limit) throw new StepError(`Refused: a reference pull may use up to 140 units (1 search and lookups), and today's use is ${q.used} of the ${q.limit}-unit limit. Use an existing trend run (0 units) or wait for midnight Pacific.`);
  }
  const base = `${pacificDay()}-${slug(topic)}`;
  let id = base;
  for (let n = 2; fs.existsSync(path.join(thumbsDir, id)); n++) id = `${base}-${n}`;
  const local = loadSettings().thumbnailAnalysis === 'local';
  const r: ThumbResearch = {
    id,
    topic,
    created: new Date().toISOString(),
    status: 'running',
    source: req.trendRun ? { kind: 'trend-run', trendRun: req.trendRun } : { kind: 'search' },
    ...(req.video ? { video: req.video, ourChannel: loadChannels().find((c) => c.id === readVideo(req.video!)?.channel)?.name } : {}),
    references: [],
    ours: [],
    quota: { used: 0 },
  };
  writeResearch(r);
  if (req.ours?.length) setOurs(id, req.ours);
  const { job, position } = runTask({
    kind: 'thumb-research',
    label: `thumbnail research "${topic}"`,
    command: `thumbnail research ${id} (${req.trendRun ? `from trend run ${req.trendRun}` : 'YouTube search'}, ${count} references, ${local ? 'local vision model' : 'Claude looks'})`,
    gpu: local,
    usesOllama: local,
    fn: (ctx) => doResearch(id, count, local, ctx),
  });
  return { jobId: job.id, researchId: id, position };
}

async function doResearch(id: string, count: number, local: boolean, ctx: TaskContext): Promise<string> {
  const r = readResearch(id)!;
  const spend = (u: number) => (r.quota.used += u);
  try {
    const cands = r.source.kind === 'trend-run' ? fromTrendRun(r.source.trendRun!) : await fromSearch(r.topic, ctx, spend);
    const picked = pickReferences(cands, count);
    if (picked.length < 8) throw new Error(`Only ${picked.length} long videos to pick from (8 needed). Try a broader topic, or a search instead of the trend run.`);
    for (const [i, c] of picked.entries()) {
      ctx.signal.throwIfAborted();
      const image = await cacheThumb(c.videoId, ctx.signal);
      r.references.push({
        videoId: c.videoId,
        title: c.title,
        channel: c.channel,
        views: c.views,
        outlierRatio: c.outlierRatio,
        viewsPerHour: c.viewsPerHour,
        ageDays: Math.round((c.ageHours / 24) * 10) / 10,
        durationSec: c.durationSec,
        picked: c.picked,
        image,
        url: `https://www.youtube.com/watch?v=${c.videoId}`,
      });
      ctx.progress(0.3 + 0.2 * ((i + 1) / picked.length), `Reference ${i + 1}/${picked.length}: ${c.title.slice(0, 70)}`);
    }
    writeResearch(r);
    if (!local) {
      r.status = 'done';
      writeResearch(r);
      sendToClaude(`[Video-Creator] Thumbnail research ${id} for "${r.topic}" pulled ${r.references.length} references (images in research/references/, listed in research/thumbs/${id}/research.json). Thumbnail analysis is set to Claude: look at them and save the pattern with save_thumb_pattern. They are references only: never copy, trace or composite them.`);
      return `${r.references.length} references; waiting for Claude's pattern summary`;
    }
    for (const [i, ref] of r.references.entries()) {
      ctx.signal.throwIfAborted();
      try {
        ref.look = await look(ref.image, ref.title, ctx.signal);
      } catch (e) {
        if ((e as Error).name === 'AbortError') throw e;
        ctx.log(`Couldn't read ${ref.videoId}: ${(e as Error).message}`);
      }
      ctx.progress(0.5 + 0.4 * ((i + 1) / r.references.length), `Looked at ${i + 1}/${r.references.length}: "${ref.look?.text ?? '?'}"`);
      writeResearch(r);
    }
    const stats = lookStats(r.references);
    const p = await summarise(r.topic, r.references, stats, ctx.signal);
    r.pattern = { summary: String(p.summary ?? '').trim(), stats, gaps: (p.gaps ?? []).map(String).slice(0, 6) };
    r.status = 'done';
    writeResearch(r);
    return `${r.references.length} references, pattern summary written; ${r.quota.used} units`;
  } catch (e) {
    r.status = 'failed';
    r.error = (e as Error).name === 'AbortError' ? 'Cancelled.' : (e as Error).message;
    writeResearch(r);
    throw e;
  }
}

/** Claude's pattern summary (when thumbnail analysis is set to Claude, or to replace the model's). */
export function savePattern(id: string, summary: string, gaps: string[], looks?: Record<string, ThumbLook>) {
  const r = readResearch(id);
  if (!r) throw new StepError(`No thumbnail research "${id}".`);
  if (r.status === 'running') throw new StepError('The research is still running.');
  for (const ref of r.references) if (looks?.[ref.videoId]) ref.look = looks[ref.videoId];
  r.pattern = { summary: summary.trim(), stats: lookStats(r.references), gaps: gaps.slice(0, 6) };
  writeResearch(r);
  return r;
}
