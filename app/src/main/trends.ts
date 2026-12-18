// Trend research by seed term. One run = research/trends/<date>-<seed>[-N]/ with:
//   run.json    the run: seed, window, status, quota used, clusters, options, dropped drafts
//   table.json  every video found, with our numbers (views/hour, channel median, outlier ratio)
//   raw/        the API responses it used (gitignored)
//
// Flow (one job in the GPU queue, since the local model needs the card):
//   1. search the seed (by relevance and by views) and each close variant, inside the time window
//   2. look up those videos (views, duration, channel)
//   3. the local model marks each result on-seed or not; only on-seed videos go further
//   4. channel medians for the on-seed videos' channels (their last 15 uploads)
//   5. our math; then the local model groups on-seed videos into clusters and drafts ~10 options,
//      each citing its videos by id. Our check keeps only options with 2+ on-seed videos from 2+ channels.
// With Settings → trend analysis = Claude, steps 3 and 5 are Claude's (save_trend_analysis).
import fs from 'node:fs';
import path from 'node:path';
import type { TrendCluster, TrendRow, TrendRun } from '../shared/types';
import { runTask, type TaskContext } from './jobs';
import { chat } from './ollama';
import { loadSettings } from './settings';
import { postOptions, StepError } from './steps';
import { loadChannels, readVideo, repoRoot, writeVideo } from './store';
import { sendToClaude } from './terminal';
import { checkOptions, computeRow, median } from './trendmath';
import { channels as ytChannels, durationSec, isCached, pacificDay, quota, recentUploads, search, searchParams, videos as ytVideos, type YtVideo } from './youtube';

export const trendsDir = path.join(repoRoot, 'research', 'trends');
const MAX_CHANNELS = 60;
const MAX_VARIANTS = 2;

type Listener = () => void;
const listeners = new Set<Listener>();
export const onTrendsChanged = (l: Listener) => (listeners.add(l), () => listeners.delete(l));
const changed = () => listeners.forEach((l) => l());

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'seed';
const runDir = (id: string) => {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+$/.test(id)) throw new StepError(`No trend run "${id}".`);
  return path.join(trendsDir, id);
};

export function readRun(id: string): TrendRun | null {
  try {
    return JSON.parse(fs.readFileSync(path.join(runDir(id), 'run.json'), 'utf8')) as TrendRun;
  } catch {
    return null;
  }
}

export function readTable(id: string): TrendRow[] {
  try {
    return JSON.parse(fs.readFileSync(path.join(runDir(id), 'table.json'), 'utf8')) as TrendRow[];
  } catch {
    return [];
  }
}

function writeRun(run: TrendRun) {
  const dir = runDir(run.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'run.json.tmp'), JSON.stringify(run, null, 2) + '\n');
  fs.renameSync(path.join(dir, 'run.json.tmp'), path.join(dir, 'run.json'));
  changed();
}

const writeTable = (id: string, rows: TrendRow[]) => fs.writeFileSync(path.join(runDir(id), 'table.json'), JSON.stringify(rows, null, 2) + '\n');
const writeRaw = (id: string, name: string, data: unknown) => {
  const dir = path.join(runDir(id), 'raw');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data));
};

export function listRuns(): TrendRun[] {
  if (!fs.existsSync(trendsDir)) return [];
  return fs
    .readdirSync(trendsDir)
    .map((d) => {
      try {
        return readRun(d);
      } catch {
        return null;
      }
    })
    .filter((r): r is TrendRun => !!r)
    .sort((a, b) => b.created.localeCompare(a.created));
}

/** A run that was going when the app closed can't resume (it ran inside the app). */
export function initTrends() {
  for (const r of listRuns()) {
    if (r.status === 'running') writeRun({ ...r, status: 'failed', error: 'The app closed during the run. Start it again; the API responses are cached, so it costs nothing extra today.' });
  }
}

/** The window starts at midnight UTC, so every run of the same seed on the same day sends the same request (and hits the cache). */
function windowStart(days: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - days * 86_400_000).toISOString();
}

function searchesFor(seed: string, variants: string[], days: number) {
  const after = windowStart(days);
  return [
    { q: seed, opts: { order: 'relevance' as const, publishedAfter: after } },
    { q: seed, opts: { order: 'viewCount' as const, publishedAfter: after } },
    ...variants.map((q) => ({ q, opts: { order: 'relevance' as const, publishedAfter: after } })),
  ];
}

/** Units a run may spend: 100 per uncached search, plus up to ~100 for video and channel lookups. */
export function estimateUnits(seed: string, variants: string[], days: number) {
  const s = searchesFor(seed, variants, days);
  const uncached = s.filter((x) => !isCached('search', searchParams(x.q, x.opts))).length;
  return { searches: s.length, uncachedSearches: uncached, estimate: uncached * 100 + 100 };
}

// ---------- the model's parts ----------

const FILTER_SCHEMA = {
  type: 'object',
  properties: { items: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, onSeed: { type: 'boolean' } }, required: ['id', 'onSeed'] } } },
  required: ['items'],
};

async function filterToSeed(rows: TrendRow[], seed: string, variants: string[], ctx: TaskContext) {
  const terms = [seed, ...variants].map((t) => `"${t}"`).join(', ');
  const system = [
    `You sort YouTube search results for a creator researching the topic ${terms}.`,
    'A video is onSeed only if its main subject is that topic (or a close variant of it), judged from its title and description.',
    'Videos that merely showed up in the search, are popular in general, or are about a neighbouring subject are not onSeed.',
    `For example, for the seed "free classes" a video about AI agents is not onSeed, but "Harvard's free CS50 course, explained" is.`,
    'Answer for every id you are given.',
  ].join(' ');
  const verdict = new Map<string, boolean>();
  const batches = Array.from({ length: Math.ceil(rows.length / 40) }, (_, i) => rows.slice(i * 40, i * 40 + 40));
  for (const [i, batch] of batches.entries()) {
    const list = batch.map((r) => ({ id: r.videoId, title: r.title, channel: r.channelTitle, description: r.description.replace(/\s+/g, ' ').slice(0, 220) }));
    const res = await chat<{ items: { id: string; onSeed: boolean }[] }>(
      [
        { role: 'system', content: system },
        { role: 'user', content: `Seed: ${terms}\n\nResults:\n${JSON.stringify(list, null, 1)}` },
      ],
      { schema: FILTER_SCHEMA, signal: ctx.signal },
    );
    for (const it of res.items ?? []) verdict.set(it.id, !!it.onSeed);
    ctx.progress(0.35 + 0.2 * ((i + 1) / batches.length), `Seed filter: batch ${i + 1}/${batches.length}`);
  }
  // A result the model skipped stays out: the seed rule favours leaving things out.
  for (const r of rows) r.relevant = verdict.get(r.videoId) === true;
}

const DRAFT_SCHEMA = {
  type: 'object',
  properties: {
    clusters: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, summary: { type: 'string' }, videoIds: { type: 'array', items: { type: 'string' } } }, required: ['name', 'summary', 'videoIds'] } },
    options: {
      type: 'array',
      items: {
        type: 'object',
        properties: { title: { type: 'string' }, angle: { type: 'string' }, why: { type: 'string' }, cluster: { type: 'string' }, evidence: { type: 'array', items: { type: 'string' } } },
        required: ['title', 'angle', 'why', 'cluster', 'evidence'],
      },
    },
  },
  required: ['clusters', 'options'],
};

type Draft = { clusters: TrendCluster[]; options: { title: string; angle?: string; why: string; cluster?: string; evidence: string[] }[] };

async function clusterAndDraft(rows: TrendRow[], seed: string, about: string, ctx: TaskContext, feedback = ''): Promise<Draft> {
  const top = [...rows].sort((a, b) => b.viewsPerHour - a.viewsPerHour).slice(0, 80);
  const lines = top.map((r) => `${r.videoId} | ${r.title} | ${r.channelTitle} | ${r.views} views | ${r.viewsPerHour} views/h | outlier ${r.outlierRatio ?? '?'}${r.flagged ? ' FLAGGED' : ''} | ${r.isShort ? 'short' : `${Math.round(r.durationSec / 60)} min`}`);
  const system = [
    `You help a YouTube creator pick their next video. Their channel: ${about}`,
    `All videos below are recent, on the seed "${seed}". Numbers are computed already; don't recalculate them.`,
    '1. Group the videos into 4 to 8 clusters by what they are about. Each cluster lists its video ids.',
    '2. Draft about 10 video ideas for THIS creator. Each idea comes from a cluster and cites at least 2 of its video ids, from different channels, as evidence. Prefer clusters where several videos (not one viral one) do well: high views/hour or FLAGGED outliers.',
    'Titles are the creator\'s own: specific, honest, under 70 characters, not copies of the evidence titles. angle = the hook in one line. why = one sentence on what the evidence shows, in words (no video ids or links in it; ids go only in evidence).',
    'Only use ids from the list.',
  ].join('\n');
  return chat<Draft>(
    [
      { role: 'system', content: system },
      { role: 'user', content: `Videos (id | title | channel | views | views/hour | outlier ratio | length):\n${lines.join('\n')}${feedback}` },
    ],
    { schema: DRAFT_SCHEMA, signal: ctx.signal, numCtx: 24576, temperature: 0.4 },
  );
}

// ---------- the run ----------

export interface StartRun {
  seed: string;
  windowDays: 7 | 30;
  variants?: string[];
  /** Post the options to this video's step 1 when done. */
  video?: string;
}

export function startTrendRun(req: StartRun): { jobId: string; runId: string; estimate: number; position: number } {
  const seed = req.seed.trim().replace(/\s+/g, ' ');
  if (seed.length < 2 || seed.length > 60) throw new StepError('The seed is 2 to 60 characters.');
  if (req.windowDays !== 7 && req.windowDays !== 30) throw new StepError('The window is 7 or 30 days.');
  const variants = [...new Set((req.variants ?? []).map((v) => v.trim().replace(/\s+/g, ' ')).filter((v) => v && v.toLowerCase() !== seed.toLowerCase()))];
  if (variants.length > MAX_VARIANTS) throw new StepError(`Up to ${MAX_VARIANTS} close variants (each search costs 100 units).`);
  if (variants.some((v) => v.length > 60)) throw new StepError('Variants are up to 60 characters.');
  const q = quota();
  if (!q.hasKey) throw new StepError('No YouTube API key yet. Add it in Settings.');
  const est = estimateUnits(seed, variants, req.windowDays);
  if (q.used + est.estimate > q.limit) {
    throw new StepError(`Refused: this run may use up to ${est.estimate} units (${est.uncachedSearches} new search${est.uncachedSearches === 1 ? '' : 'es'} at 100 each, plus lookups), and today's use is ${q.used} of the ${q.limit}-unit limit. The quota resets at midnight Pacific; the limit is in Settings.`);
  }
  let about = 'a YouTube channel';
  if (req.video) {
    const v = readVideo(req.video);
    if (!v) throw new StepError(`No video "${req.video}".`);
    const s1 = v.steps[0];
    if (s1.status === 'approved') throw new StepError('Step 1 is approved. Approved steps are final.');
    const ch = loadChannels().find((c) => c.id === v.channel) as { about?: string; name: string } | undefined;
    about = ch?.about ? `${ch.name}: ${ch.about}` : (ch?.name ?? about);
  }

  const base = `${pacificDay()}-${slug(seed)}`;
  let id = base;
  for (let n = 2; fs.existsSync(path.join(trendsDir, id)); n++) id = `${base}-${n}`;
  const analysis = loadSettings().trendAnalysis;
  const run: TrendRun = {
    id,
    seed,
    variants,
    windowDays: req.windowDays,
    created: new Date().toISOString(),
    status: 'running',
    analysis,
    quota: { used: 0, cacheHits: 0 },
    counts: { results: 0, relevant: 0, channels: 0 },
    clusters: [],
    options: [],
    dropped: [],
    ...(req.video ? { video: req.video } : {}),
  };
  writeRun(run);

  if (req.video) {
    const v = readVideo(req.video)!;
    if (v.steps[0].status === 'waiting') {
      v.steps[0].status = 'working';
      writeVideo(v);
    }
  }

  const { job, position } = runTask({
    kind: 'trend',
    label: `trends "${seed}" ${req.windowDays}d${variants.length ? ` + ${variants.map((x) => `"${x}"`).join(', ')}` : ''}`,
    command: `trend run ${id} (seed "${seed}", ${req.windowDays} days, analysis: ${analysis === 'local' ? 'local model' : 'Claude'})`,
    video: req.video,
    step: req.video ? 1 : 0,
    gpu: analysis === 'local',
    usesOllama: analysis === 'local',
    fn: (ctx) => doRun(run, about, ctx),
  });
  return { jobId: job.id, runId: id, estimate: est.estimate, position };
}

async function doRun(run: TrendRun, about: string, ctx: TaskContext): Promise<string> {
  const spend = (units: number, hit: boolean) => {
    run.quota.used += units;
    if (hit) run.quota.cacheHits++;
  };
  try {
    // 1. Searches.
    const ids = new Set<string>();
    const s = searchesFor(run.seed, run.variants, run.windowDays);
    for (const [i, x] of s.entries()) {
      ctx.signal.throwIfAborted();
      const r = await search(x.q, x.opts);
      spend(r.units, r.cached);
      writeRaw(run.id, `search-${i + 1}-${slug(x.q)}-${x.opts.order}`, r.ids);
      r.ids.forEach((v) => ids.add(v));
      ctx.progress(0.05 + 0.15 * ((i + 1) / s.length), `Search ${i + 1}/${s.length}: "${x.q}" by ${x.opts.order}: ${r.ids.length} results${r.cached ? ' (cached, 0 units)' : ' (100 units)'}`);
    }

    // 2. Video details.
    const vd = await ytVideos([...ids]);
    run.quota.used += vd.units;
    run.quota.cacheHits += vd.cacheHits;
    writeRaw(run.id, 'videos', vd.items);
    const now = Date.now();
    const rows: TrendRow[] = vd.items
      .filter((v: YtVideo) => durationSec(v.contentDetails.duration) > 0) // live and upcoming have no duration
      .map((v: YtVideo) => {
        const views = Number(v.statistics.viewCount ?? 0);
        const dur = durationSec(v.contentDetails.duration);
        return {
          videoId: v.id,
          title: v.snippet.title,
          description: (v.snippet.description ?? '').slice(0, 600),
          channelId: v.snippet.channelId,
          channelTitle: v.snippet.channelTitle,
          publishedAt: v.snippet.publishedAt,
          views,
          durationSec: dur,
          isShort: dur <= 60,
          channelMedian: null,
          url: `https://www.youtube.com/watch?v=${v.id}`,
          ...computeRow({ views, publishedAt: v.snippet.publishedAt, channelMedian: null }, now),
        };
      });
    run.counts.results = rows.length;
    ctx.progress(0.3, `${rows.length} videos looked up (${vd.units} units${vd.cacheHits ? `, ${vd.cacheHits} cached` : ''})`);
    writeTable(run.id, rows);
    writeRun(run);

    // 3. Seed filter.
    if (run.analysis === 'local') {
      await filterToSeed(rows, run.seed, run.variants, ctx);
      run.counts.relevant = rows.filter((r) => r.relevant).length;
      ctx.log(`On the seed: ${run.counts.relevant} of ${rows.length}`);
    }
    const focus = run.analysis === 'local' ? rows.filter((r) => r.relevant) : rows;

    // 4. Channel medians (the channels with the most-viewed focus videos first).
    const chanIds: string[] = [];
    for (const r of [...focus].sort((a, b) => b.views - a.views)) if (!chanIds.includes(r.channelId) && chanIds.length < MAX_CHANNELS) chanIds.push(r.channelId);
    const ch = await ytChannels(chanIds);
    run.quota.used += ch.units;
    run.quota.cacheHits += ch.cacheHits;
    writeRaw(run.id, 'channels', ch.items);
    const uploads = new Map<string, string[]>();
    for (const [i, c] of ch.items.entries()) {
      ctx.signal.throwIfAborted();
      const pl = c.contentDetails?.relatedPlaylists?.uploads;
      if (!pl) continue;
      try {
        const u = await recentUploads(pl, 15);
        spend(u.units, u.cached);
        uploads.set(c.id, u.ids);
      } catch (e) {
        ctx.log(`Uploads of ${c.snippet.title}: ${(e as Error).message}`);
      }
      if (i % 10 === 9) ctx.progress(0.55 + 0.15 * ((i + 1) / ch.items.length), `Channel uploads: ${i + 1}/${ch.items.length}`);
    }
    const upl = await ytVideos([...uploads.values()].flat());
    run.quota.used += upl.units;
    run.quota.cacheHits += upl.cacheHits;
    const viewsOf = new Map(upl.items.map((v) => [v.id, Number(v.statistics.viewCount ?? 0)]));
    const medians = new Map([...uploads].map(([cid, vids]) => [cid, median(vids.map((v) => viewsOf.get(v)).filter((x): x is number => x !== undefined))]));
    for (const r of rows) {
      const m = medians.get(r.channelId) ?? null;
      Object.assign(r, { channelMedian: m === null ? null : Math.round(m) }, computeRow({ views: r.views, publishedAt: r.publishedAt, channelMedian: m }, now));
    }
    run.counts.channels = medians.size;
    writeTable(run.id, rows);
    ctx.progress(0.72, `Channel medians for ${medians.size} channels; ${rows.filter((r) => r.flagged).length} flagged outliers`);
    writeRun(run);

    // 5. Clusters and options.
    if (run.analysis === 'claude') {
      run.status = 'needs-claude';
      writeRun(run);
      sendToClaude(`[Video-Creator] Trend run ${run.id} pulled ${rows.length} videos for the seed "${run.seed}". Trend analysis is set to Claude: read research/trends/${run.id}/table.json, keep only videos whose main subject is the seed, group them, draft about 10 options with 2+ evidence video ids each (from different channels), and save with save_trend_analysis.`);
      return `Pulled ${rows.length} videos (${run.quota.used} units). Waiting for Claude's analysis.`;
    }
    if (focus.length < 2) throw new Error(`Only ${focus.length} result${focus.length === 1 ? ' is' : 's are'} on the seed "${run.seed}"; there isn't enough to draft from. Try the 30-day window or a broader seed.`);
    let draft = await clusterAndDraft(focus, run.seed, about, ctx);
    let checked = applyDraft(run, rows, draft);
    ctx.progress(0.9, `Drafted ${draft.options.length} options; ${checked.kept.length} pass the evidence check`);
    if (checked.kept.length < 6 && focus.length >= 6) {
      const fb = `\n\nYour previous ideas were dropped for these reasons; draft about 10 again, citing only ids from the list, 2+ per idea from different channels:\n${checked.dropped.map((d) => `- ${d.title}: ${d.reason}`).join('\n')}`;
      const again = await clusterAndDraft(focus, run.seed, about, ctx, fb);
      const second = applyDraft(run, rows, again);
      if (second.kept.length > checked.kept.length) {
        draft = again;
        checked = second;
      }
      ctx.log(`Second draft: ${second.kept.length} pass`);
    }
    run.clusters = cleanClusters(draft.clusters, rows);
    run.options = checked.kept.slice(0, 12);
    run.dropped = checked.dropped;
    run.status = 'done';
    writeRun(run);
    const posted = postToVideo(run);
    return `${run.options.length} options from ${run.counts.relevant} on-seed videos; ${run.quota.used} units, ${run.quota.cacheHits} cached calls${posted}`;
  } catch (e) {
    run.status = 'failed';
    run.error = (e as Error).name === 'AbortError' ? 'Cancelled.' : (e as Error).message;
    writeRun(run);
    throw e;
  }
}

function cleanClusters(clusters: TrendCluster[], rows: TrendRow[]): TrendCluster[] {
  const ok = new Set(rows.filter((r) => r.relevant).map((r) => r.videoId));
  return (clusters ?? [])
    .map((c) => ({ name: String(c.name ?? '').trim(), summary: String(c.summary ?? '').trim(), videoIds: [...new Set((c.videoIds ?? []).filter((id) => ok.has(id)))] }))
    .filter((c) => c.name && c.videoIds.length);
}

function applyDraft(run: TrendRun, rows: TrendRow[], draft: Draft) {
  const clusters = cleanClusters(draft.clusters, rows);
  const byId = new Map(rows.map((r) => [r.videoId, r]));
  const sizes = new Map(clusters.map((c) => [c.name, { n: c.videoIds.length, medianViews: median(c.videoIds.map((id) => byId.get(id)?.views ?? 0)) }]));
  return checkOptions(draft.options ?? [], rows, run.windowDays, sizes);
}

/** Step 1 integration: a run started for a video posts its options there. */
function postToVideo(run: TrendRun): string {
  if (!run.video || !run.options.length) return '';
  try {
    postOptions(run.video, run.options);
    return `; posted to ${run.video} step 1 for review`;
  } catch (e) {
    return `; couldn't post to ${run.video}: ${(e as Error).message}`;
  }
}

/** Claude's analysis, for runs set to Claude (or to redo a local one). Same checks as the local model's. */
export function saveAnalysis(runId: string, relevantIds: string[], draft: Draft) {
  const run = readRun(runId);
  if (!run) throw new StepError(`No trend run "${runId}".`);
  if (run.status === 'running') throw new StepError('The run is still pulling data.');
  const rows = readTable(runId);
  if (!rows.length) throw new StepError('The run has no table to analyse.');
  const keep = new Set(relevantIds);
  const unknown = relevantIds.filter((id) => !rows.some((r) => r.videoId === id));
  if (unknown.length) throw new StepError(`Not in this run: ${unknown.slice(0, 5).join(', ')}.`);
  for (const r of rows) r.relevant = keep.has(r.videoId);
  writeTable(runId, rows);
  run.counts.relevant = keep.size;
  const checked = applyDraft(run, rows, draft);
  run.clusters = cleanClusters(draft.clusters, rows);
  run.options = checked.kept.slice(0, 12);
  run.dropped = checked.dropped;
  run.analysis = 'claude';
  run.status = 'done';
  delete run.error;
  writeRun(run);
  const posted = postToVideo(run);
  return { run, posted: posted.replace(/^; /, '') };
}
