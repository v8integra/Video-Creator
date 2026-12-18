// The app's MCP server. Claude Code in the app's terminal connects to it through the project's
// .mcp.json, using the address and token the app puts in that terminal's environment. It listens on
// 127.0.0.1 only and refuses requests without the token, so nothing else on the machine can change state.
//
// Tools: list_videos, get_state, get_settings, start_video, post_options, set_step_status, add_output,
// request_review (slice 6); run_job, job_status, job_log, cancel_job (slice 7); youtube_quota,
// youtube_search, youtube_videos, youtube_channels, run_trends, list_trend_runs, trend_run,
// save_trend_analysis, local_model (slice 9); fetch_reference_thumbnails, thumb_research,
// list_thumb_research, set_feed_thumbnails, save_thumb_pattern (slice 10); evaluate_thumbnails,
// thumbnail_scores, review_thumbnails (slice 11); build_package, package_status, ab_log (slice 12). The YouTube API key never appears in any result.
// There is deliberately no tool that approves or rejects a step.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { RUBRIC, STEPS } from '../shared/types';
import { loadSettings } from './settings';
import { cancelJob, getJob, gpuHeldByOther, jobLog, listJobs, runJob } from './jobs';
import { chat } from './ollama';
import { addOutput, insideRepo, postOptions, requestReview, setStepStatus, StepError } from './steps';
import { readAbLog, startPackage } from './packager';
import { listEvals, readEval, reviewThumbnails, startEvaluation } from './thumbeval';
import { listResearch, readResearch, savePattern, setOurs, startThumbResearch } from './thumbs';
import { listRuns, readRun, readTable, saveAnalysis, startTrendRun } from './trends';
import { median } from './trendmath';
import { channels as ytChannels, durationSec, quota, recentUploads, search as ytSearch, videos as ytVideos } from './youtube';
import { createVideo, listVideos, loadChannels, readVideo, repoRoot, suggestId } from './store';

type Result = { content: { type: 'text'; text: string }[]; isError?: boolean };
const ok = (data: unknown): Result => ({ content: [{ type: 'text', text: typeof data === 'string' ? data : JSON.stringify(data, null, 2) }] });
const fail = (msg: string): Result => ({ content: [{ type: 'text', text: msg }], isError: true });

/** Runs a tool body; rule violations come back to Claude as tool errors it can read. */
async function guard(fn: () => unknown): Promise<Result> {
  try {
    return ok(await fn());
  } catch (e) {
    return fail(e instanceof StepError ? e.message : `Error: ${(e as Error).message}`);
  }
}

const stepArg = z.number().int().min(1).max(STEPS.length).describe(`Step number: ${STEPS.map((s) => `${s.n} ${s.name}`).join(', ')}`);
const idArg = z.string().describe('The video id, for example lesson-04 or video-17');

function buildServer(): McpServer {
  const server = new McpServer({ name: 'video-creator', version: '0.1.0' });

  server.registerTool(
    'list_videos',
    { description: 'Every video with its channel, title and the step it is on.', inputSchema: {} },
    () =>
      guard(() =>
        listVideos().map((v) => {
          const cur = v.steps.find((s) => s.status !== 'approved');
          return { id: v.id, channel: v.channel, title: v.title, step: cur ? `${cur.n} ${STEPS[cur.n - 1].name} (${cur.status})` : 'done' };
        }),
      ),
  );

  server.registerTool(
    'get_state',
    { description: "A video's full state: start source, every step's status, versions, outputs and any pending reject note.", inputSchema: { id: idArg } },
    ({ id }) =>
      guard(() => {
        const v = readVideo(id);
        if (!v) throw new StepError(`No video "${id}". list_videos shows the ids.`);
        return v;
      }),
  );

  server.registerTool(
    'get_settings',
    { description: 'The Video-Creator folder, the channel profiles (ids, id patterns, folders, voice settings) and the step list.', inputSchema: {} },
    () => guard(() => ({ repoRoot, channels: loadChannels(), steps: STEPS, claude: loadSettings() })),
  );

  server.registerTool(
    'start_video',
    {
      description: 'Creates a video and its 8 steps. Leave id out to get the next free id for the channel. Use this only when the user asks for a new video.',
      inputSchema: {
        channel: z.string().describe('Channel id from get_settings, for example night-classroom or v8developing'),
        start_kind: z.enum(['trends', 'series', 'lesson', 'prompt']),
        start_detail: z.string().describe('The seed term, series item, lesson or prompt'),
        id: z.string().optional(),
        title: z.string().optional(),
      },
    },
    ({ channel, start_kind, start_detail, id, title }) =>
      guard(() => {
        const res = createVideo({ channel, id: id ?? suggestId(channel, start_kind), title: title ?? '', start: { kind: start_kind, detail: start_detail } });
        if (!res.ok) throw new StepError(res.error);
        return res.video;
      }),
  );

  server.registerTool(
    'post_options',
    {
      description:
        'Step 1 (Topic): posts the topic options for the user to pick from, as a new version, and puts the step up for review. Use one option for a planned series item or lesson; about 10 for trend research.',
      inputSchema: {
        id: idArg,
        options: z
          .array(
            z.object({
              title: z.string(),
              angle: z.string().optional().describe('The angle or hook in one line'),
              why: z.string().describe('The evidence or plan it comes from'),
            }),
          )
          .min(1)
          .max(15),
      },
    },
    ({ id, options }) => guard(() => postOptions(id, options)),
  );

  server.registerTool(
    'set_step_status',
    {
      description: 'Marks a step working (you are on it) or waiting. Approved, redo and needs-review are refused: only the user approves or rejects, and request_review asks for review.',
      inputSchema: { id: idArg, step: stepArg, status: z.string() },
    },
    ({ id, step, status }) => guard(() => setStepStatus(id, step, status as never)),
  );

  server.registerTool(
    'add_output',
    {
      description:
        "Registers a file you wrote so the UI shows it on the step. Paths are relative to the Video-Creator folder and must exist. After a reject, the first add_output starts a new version that records the user's note.",
      inputSchema: {
        id: idArg,
        step: stepArg,
        kind: z.enum(['package', 'feed', 'thumbeval', 'markdown', 'audio', 'video', 'image', 'text', 'file']).describe('feed = a thumbnail research file (research/thumbs/<id>/research.json), shown as the mock feed; thumbeval = an evaluation (videos/<id>/thumbs/eval-<N>/eval.json), shown as score cards'),
        path: z.string(),
        label: z.string(),
        new_version: z.boolean().optional().describe('Start a new version even without a reject'),
      },
    },
    ({ id, step, kind, path, label, new_version }) => guard(() => addOutput(id, step, { kind, path, label }, new_version ?? false)),
  );

  server.registerTool(
    'request_review',
    {
      description: "Puts a step up for the user's review once its current version has output. The user answers with Approve or Reject; you get their answer as a [Video-Creator] message.",
      inputSchema: { id: idArg, step: stepArg, summary: z.string().optional().describe('One line on what changed or what to look at') },
    },
    ({ id, step, summary }) => guard(() => requestReview(id, step, summary)),
  );

  const kinds = ['voice', 'captions', 'music', 'render', 'finalize', 'upload-kit', 'thumbs', ...(process.env.VIDEO_CREATOR_TEST_JOBS === '1' ? ['test-sleep'] : [])] as [string, ...string[]];
  server.registerTool(
    'run_job',
    {
      description: [
        'Queues a pipeline job in the app (never run these in your shell). The Jobs panel shows progress, and you get a [Video-Creator] message when it ends.',
        'Kinds: voice (voice-bench: mode full = generate + import, preview = narration text only, import = an existing take; redo = chunk numbers), captions, music, render (draft render at scale 0.5 to out/<id>/<id>-draft.mp4), finalize (final render, -14 LUFS, srt), upload-kit, thumbs (renders the thumbnail compositions you name to studio/out/<id>/thumbs/<Composition>.png).',
        'GPU jobs (voice full, render, finalize) run one at a time in queue order; Ollama is unloaded first. The others start at once.',
      ].join(' '),
      inputSchema: {
        id: idArg,
        step: stepArg,
        kind: z.enum(kinds),
        ids: z.array(z.string()).optional().describe("Ids to run on; default the video's own id. Add its Shorts here, for example [\"lesson-04\", \"lesson-04-short-01\"]."),
        mode: z.enum(['full', 'preview', 'import']).optional(),
        redo: z.string().optional(),
        scale: z.number().optional(),
        compositions: z.array(z.string()).optional().describe('thumbs: Remotion <Still> ids, for example ["ThumbAgentsA", "ThumbAgentsB"]'),
        seconds: z.number().optional(),
        gpu: z.boolean().optional(),
        uses_ollama: z.boolean().optional(),
      },
    },
    ({ id, step, kind, ids, mode, redo, scale, compositions, seconds, gpu, uses_ollama }) =>
      guard(() => {
        const { job, position } = runJob({ video: id, step, kind: kind as never, ids, mode, redo, scale, compositions, seconds, gpu, usesOllama: uses_ollama });
        return { ...job, queue: job.gpu && position > 0 ? `waiting behind ${position} GPU job(s)` : 'started or starting' };
      }),
  );

  server.registerTool(
    'job_status',
    { description: 'One job by job_id, or every job of a video by id (newest first), or all jobs with neither.', inputSchema: { job_id: z.string().optional(), id: z.string().optional() } },
    ({ job_id, id }) =>
      guard(() => {
        if (job_id) {
          const j = getJob(job_id);
          if (!j) throw new StepError(`No job ${job_id}.`);
          return j;
        }
        return listJobs(id);
      }),
  );

  server.registerTool(
    'job_log',
    { description: "The last lines of a job's output.", inputSchema: { job_id: z.string(), lines: z.number().int().optional().describe('Default 80, at most 2000') } },
    ({ job_id, lines }) => guard(() => jobLog(job_id, lines ?? 80) || '(no output yet)'),
  );

  server.registerTool(
    'cancel_job',
    { description: 'Cancels a queued or running job (stops its whole process tree).', inputSchema: { job_id: z.string() } },
    ({ job_id }) => guard(() => cancelJob(job_id)),
  );

  // ---------- YouTube data and trend research (slice 9) ----------

  server.registerTool(
    'youtube_quota',
    { description: "Today's YouTube API use against the app's daily limit (the day resets at midnight Pacific), and whether a key is set.", inputSchema: {} },
    () => guard(() => quota()),
  );

  server.registerTool(
    'youtube_search',
    {
      description: 'Searches YouTube videos (costs 100 quota units unless the same search ran in the last 24 hours). Prefer run_trends for topic research; use this for a one-off look. Returns video ids; youtube_videos gives their details.',
      inputSchema: {
        q: z.string().min(2).max(80),
        order: z.enum(['relevance', 'viewCount', 'date']).optional(),
        days: z.number().int().min(1).max(365).optional().describe('Only videos published in the last N days'),
        max_results: z.number().int().min(1).max(50).optional(),
      },
    },
    ({ q, order, days, max_results }) =>
      guard(async () => {
        const r = await ytSearch(q, { order, maxResults: max_results, publishedAfter: days ? new Date(Date.now() - days * 86_400_000).toISOString().replace(/\.\d+Z$/, 'Z') : undefined });
        return { ids: r.ids, units: r.units, cached: r.cached, quota: quota() };
      }),
  );

  server.registerTool(
    'youtube_videos',
    { description: 'Details for up to 200 video ids: title, channel, published, views, likes, comments, length (1 unit per 50 ids, cached 24 hours).', inputSchema: { ids: z.array(z.string()).min(1).max(200) } },
    ({ ids }) =>
      guard(async () => {
        const r = await ytVideos(ids);
        return {
          videos: r.items.map((v) => ({
            id: v.id,
            title: v.snippet.title,
            channel: v.snippet.channelTitle,
            channelId: v.snippet.channelId,
            published: v.snippet.publishedAt,
            views: Number(v.statistics.viewCount ?? 0),
            likes: Number(v.statistics.likeCount ?? 0),
            comments: Number(v.statistics.commentCount ?? 0),
            seconds: durationSec(v.contentDetails.duration),
            url: `https://www.youtube.com/watch?v=${v.id}`,
          })),
          units: r.units,
        };
      }),
  );

  server.registerTool(
    'youtube_channels',
    {
      description: 'Details for up to 50 channel ids: title, subscribers, video count; with recent_median, also the median views of each channel\'s last 15 uploads (about 2 more units per channel).',
      inputSchema: { ids: z.array(z.string()).min(1).max(50), recent_median: z.boolean().optional() },
    },
    ({ ids, recent_median }) =>
      guard(async () => {
        const r = await ytChannels(ids);
        let units = r.units;
        const out = [];
        for (const c of r.items) {
          let recentMedian: number | null = null;
          if (recent_median && c.contentDetails?.relatedPlaylists?.uploads) {
            const u = await recentUploads(c.contentDetails.relatedPlaylists.uploads, 15);
            const v = await ytVideos(u.ids);
            units += u.units + v.units;
            recentMedian = median(v.items.map((x) => Number(x.statistics.viewCount ?? 0)));
          }
          out.push({ id: c.id, title: c.snippet.title, subscribers: Number(c.statistics.subscriberCount ?? 0), videos: Number(c.statistics.videoCount ?? 0), ...(recent_median ? { recentMedian } : {}) });
        }
        return { channels: out, units };
      }),
  );

  server.registerTool(
    'run_trends',
    {
      description: [
        'Starts a trend run for a seed term, as a job (the Jobs panel shows it; you get a message when it ends).',
        'It searches the seed (and up to 2 close variants) in the window, computes views/hour and outlier ratios, keeps only on-seed videos, clusters them and drafts about 10 options with 2+ evidence videos each.',
        'With video_id, the checked options are posted to that video\'s step 1 for review. Refused if it could go past the daily quota limit. A repeat on the same day is served from the cache.',
      ].join(' '),
      inputSchema: {
        seed: z.string(),
        window_days: z.union([z.literal(7), z.literal(30)]).optional(),
        variants: z.array(z.string()).max(2).optional().describe('Close variants of the seed, for example ["free online courses"]'),
        video_id: z.string().optional(),
      },
    },
    ({ seed, window_days, variants, video_id }) => guard(() => startTrendRun({ seed, windowDays: window_days ?? 7, variants, video: video_id })),
  );

  server.registerTool(
    'list_trend_runs',
    { description: 'Trend runs, newest first: id, seed, window, status, counts, quota used, option count.', inputSchema: {} },
    () => guard(() => listRuns().map(({ id, seed, variants, windowDays, status, created, counts, quota: q, options, video }) => ({ id, seed, variants, windowDays, status, created, counts, quota: q, options: options.length, video }))),
  );

  server.registerTool(
    'trend_run',
    {
      description: "One trend run: clusters, options (with evidence), dropped drafts, and its table of videos (title, channel, views, views/hour, channel median, outlier ratio, on-seed). on_seed_only limits the table.",
      inputSchema: { run_id: z.string(), on_seed_only: z.boolean().optional(), limit: z.number().int().min(1).max(400).optional() },
    },
    ({ run_id, on_seed_only, limit }) =>
      guard(() => {
        const run = readRun(run_id);
        if (!run) throw new StepError(`No trend run "${run_id}".`);
        const rows = readTable(run_id)
          .filter((r) => !on_seed_only || r.relevant)
          .sort((a, b) => b.viewsPerHour - a.viewsPerHour)
          .slice(0, limit ?? 150)
          .map(({ description: _d, ...r }) => r);
        return { run, table: rows };
      }),
  );

  server.registerTool(
    'save_trend_analysis',
    {
      description: [
        'Saves your analysis of a trend run (when Settings has trend analysis set to Claude, or to replace the local model\'s).',
        'relevant_ids: the videos whose main subject is the seed. clusters: groups of those. options: about 10 ideas for the channel, each with 2+ evidence video ids from different channels.',
        'The app checks every option the same way as the local model\'s and drops ones that fail; the numbers in "why" and "competition" are added by the app. If the run was started for a video, the options go to its step 1.',
      ].join(' '),
      inputSchema: {
        run_id: z.string(),
        relevant_ids: z.array(z.string()),
        clusters: z.array(z.object({ name: z.string(), summary: z.string(), videoIds: z.array(z.string()) })),
        options: z.array(z.object({ title: z.string(), angle: z.string().optional(), why: z.string(), cluster: z.string().optional(), evidence: z.array(z.string()) })).min(1).max(15),
      },
    },
    ({ run_id, relevant_ids, clusters, options }) =>
      guard(() => {
        const r = saveAnalysis(run_id, relevant_ids, { clusters, options });
        return { kept: r.run.options.length, dropped: r.run.dropped, posted: r.posted || 'not posted (no video)' };
      }),
  );

  // ---------- Thumbnail research (slice 10) ----------
  const REF_RULE = 'Reference thumbnails are references: for analysis and the mock feed only. Never copy, trace, composite or export them with ours.';

  server.registerTool(
    'fetch_reference_thumbnails',
    {
      description: [
        'Starts thumbnail research for a topic, as a job: picks 8-12 long videos (half top by views, half top by outlier ratio, at most 2 per channel), caches their thumbnails in research/references/ and has the vision model summarise the patterns.',
        'With trend_run_id the candidates come from that run (0 quota units); otherwise one search (100 units) plus lookups.',
        'ours = our thumbnail image paths to show in the mock feed (set later with set_feed_thumbnails). Register the result on a step with add_output kind "feed" and path research/thumbs/<id>/research.json.',
        REF_RULE,
      ].join(' '),
      inputSchema: {
        topic: z.string(),
        trend_run_id: z.string().optional(),
        video_id: z.string().optional(),
        count: z.number().int().min(8).max(12).optional(),
        ours: z.array(z.object({ path: z.string(), label: z.string(), title: z.string().optional().describe('The title to show under it in the feed') })).max(6).optional(),
      },
    },
    ({ topic, trend_run_id, video_id, count, ours }) => guard(() => startThumbResearch({ topic, trendRun: trend_run_id, video: video_id, count, ours })),
  );

  server.registerTool(
    'thumb_research',
    { description: `One thumbnail research: references with numbers and what the model saw, the pattern summary and gaps, and our thumbnails in the feed. ${REF_RULE}`, inputSchema: { research_id: z.string() } },
    ({ research_id }) =>
      guard(() => {
        const r = readResearch(research_id);
        if (!r) throw new StepError(`No thumbnail research "${research_id}".`);
        return r;
      }),
  );

  server.registerTool(
    'list_thumb_research',
    { description: 'Thumbnail research runs, newest first.', inputSchema: {} },
    () => guard(() => listResearch().map(({ id, topic, status, created, references, ours, video, quota: q }) => ({ id, topic, status, created, references: references.length, ours: ours.length, video, quota: q }))),
  );

  server.registerTool(
    'set_feed_thumbnails',
    { description: 'Sets our thumbnails shown in a research\'s mock feed (image paths in the Video-Creator folder, up to 6). Reference images are refused.', inputSchema: { research_id: z.string(), ours: z.array(z.object({ path: z.string(), label: z.string(), title: z.string().optional() })).max(6) } },
    ({ research_id, ours }) => guard(() => setOurs(research_id, ours).ours),
  );

  server.registerTool(
    'save_thumb_pattern',
    {
      description: `Saves your pattern summary of a research's references (when thumbnail analysis is set to Claude, or to replace the model's). The app recounts faces, words and colours from the looks. ${REF_RULE}`,
      inputSchema: {
        research_id: z.string(),
        summary: z.string(),
        gaps: z.array(z.string()).max(6),
        looks: z.record(z.string(), z.object({ text: z.string(), wordCount: z.number().int(), face: z.boolean(), expression: z.string().optional(), colors: z.array(z.string()), layout: z.string(), focal: z.string() })).optional().describe('Per video id, what you see on its thumbnail'),
      },
    },
    ({ research_id, summary, gaps, looks }) => guard(() => savePattern(research_id, summary, gaps, looks).pattern),
  );

  // ---------- Thumbnail evaluation (slice 11) ----------
  const rubricText = RUBRIC.map((r) => `${r.key} (${r.ask})`).join('; ');

  server.registerTool(
    'evaluate_thumbnails',
    {
      description: [
        'Step 7: scores our thumbnail variants on the fixed rubric, as a job, and keeps the round in videos/<id>/thumbs/eval-<N>/ with a copy of each image as scored.',
        `Rubric, 1-10 each: ${rubricText}. Total out of 60.`,
        'Long-video variants are 16:9 (aim for 3: A/B/C for Test & compare); each Short gets a 9:16 one. The format is read from the image size.',
        'The local vision model scores each image 5 times (median), judging readability at phone size; the app measures contrast from the pixels and caps the contrast score for flat images. You get the scores as a message; then give your view with review_thumbnails.',
        'research_id (optional): a thumbnail research whose pattern the "stands out" score is judged against. Revisions are new rounds; the app shows each label\'s change.',
      ].join(' '),
      inputSchema: {
        id: idArg,
        variants: z.array(z.object({ path: z.string(), label: z.string().describe('For example "A", "B", "C", "short-01"'), title: z.string().optional().describe('Default: the video title') })).min(1).max(8),
        research_id: z.string().optional(),
      },
    },
    ({ id, variants, research_id }) => guard(() => startEvaluation({ video: id, variants, research: research_id })),
  );

  server.registerTool(
    'thumbnail_scores',
    { description: "A video's thumbnail evaluation rounds (all, or one by eval_id like \"eval-2\"): per variant the scores, samples, measured contrast, the model's notes and yours.", inputSchema: { id: idArg, eval_id: z.string().optional() } },
    ({ id, eval_id }) =>
      guard(() => {
        if (eval_id) {
          const e = readEval(id, eval_id);
          if (!e) throw new StepError(`No evaluation ${id}/${eval_id}.`);
          return e;
        }
        return listEvals(id);
      }),
  );

  const scoreShape = z.object(Object.fromEntries(RUBRIC.map((r) => [r.key, z.number().int().min(1).max(10)])) as Record<(typeof RUBRIC)[number]['key'], z.ZodNumber>);
  server.registerTool(
    'review_thumbnails',
    {
      description: [
        "Your view of an evaluation round, shown beside the model's: per variant, notes and a verdict (keep, revise or drop), plus a summary (which to use as the main thumbnail and what to change).",
        'Give scores per variant only when thumbnail analysis is set to Claude (the round says analysis "claude"); the same contrast cap and total apply.',
        'Afterwards register the round on step 7 (add_output kind "thumbeval") and request_review.',
      ].join(' '),
      inputSchema: {
        id: idArg,
        eval_id: z.string(),
        summary: z.string(),
        variants: z.array(z.object({ label: z.string(), notes: z.string(), verdict: z.enum(['keep', 'revise', 'drop']).optional(), scores: scoreShape.optional() })).min(1),
      },
    },
    ({ id, eval_id, summary, variants }) => guard(() => reviewThumbnails(id, eval_id, summary, variants)),
  );

  // ---------- Package and A/B log (slice 12) ----------
  server.registerTool(
    'build_package',
    {
      description: [
        'Step 8: builds the final package in out/<id>/ (one folder: <id>.mp4, <id>.srt, <id>-youtube.txt, <id>-thumb-a/b/c.png, CHECKLIST.txt, shorts/<short-id>/ with its mp4, thumbnail, kit and srt) as a job, checks it, and registers the package record on step 8.',
        'Needs steps 1-7 approved; run finalize and upload-kit first. Defaults: studio/out/<id>/<id>.mp4, .srt and -youtube.txt; the thumbnails are the long-video variants of the scores round registered on step 7 (minus any you marked drop); Shorts are studio/out/<id>-short-* folders. V8developing Shorts have other ids: pass them in shorts.',
        'The checklist measures the files: sizes, length, loudness (-14 LUFS), captions, title (100 chars, no < >), description (5,000), chapters (0:00 first, 3+, 10 s apart), sources, tags (500), AI-disclosure answers, no ElevenLabs, thumbnails (16:9 or 9:16, under 2 MB). You get the result as a message. Rebuilding replaces out/<id>.',
      ].join(' '),
      inputSchema: {
        id: idArg,
        file: z.string().optional(),
        srt: z.string().optional(),
        kit: z.string().optional(),
        thumbnails: z.array(z.object({ label: z.string(), path: z.string() })).max(3).optional(),
        shorts: z.array(z.object({ id: z.string(), video: z.string().optional(), srt: z.string().optional(), kit: z.string().optional(), thumb: z.string().optional() })).optional(),
      },
    },
    ({ id, file, srt, kit, thumbnails, shorts }) => guard(() => startPackage({ video: id, file, srt, kit, thumbnails, shorts })),
  );

  server.registerTool(
    'package_status',
    { description: "A video's latest package record: files and the checklist, plus where it was copied to.", inputSchema: { id: idArg } },
    ({ id }) =>
      guard(() => {
        const v = readVideo(id);
        if (!v) throw new StepError(`No video "${id}".`);
        const dir = `${repoRoot}/videos/${id}/package`;
        const last = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^package-v\d+\.json$/.test(f)).sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0])).at(-1) : undefined;
        return { packagePath: v.packagePath, copiedTo: v.copiedTo ?? null, copiedAt: v.copiedAt ?? null, record: last ? JSON.parse(fs.readFileSync(`${dir}/${last}`, 'utf8')) : null };
      }),
  );

  server.registerTool(
    'ab_log',
    { description: 'The thumbnail A/B log (research/ab-log.json): per video, the variants (with their scores), the winner or "no result", and the date. The user enters results by hand in the app; read it to learn what wins.', inputSchema: {} },
    () => guard(() => readAbLog()),
  );

  server.registerTool(
    'local_model',
    {
      description: [
        'Sends text (and optionally images from the Video-Creator folder) to the local model in Ollama and returns its reply. Use it for bulk reading and first drafts that don\'t need you.',
        'Refused while a GPU job (voice, render, finalize) is running or queued, since the model and those jobs don\'t fit on the card together.',
      ].join(' '),
      inputSchema: {
        prompt: z.string(),
        system: z.string().optional(),
        image_paths: z.array(z.string()).max(6).optional().describe('Paths relative to the Video-Creator folder'),
      },
    },
    ({ prompt, system, image_paths }) =>
      guard(async () => {
        const held = gpuHeldByOther();
        if (held) throw new StepError(`The GPU is taken by job ${held.id} (${held.label}, ${held.status}). Try again when it ends.`);
        const images = (image_paths ?? []).map((p) => fs.readFileSync(insideRepo(p)).toString('base64'));
        return chat([...(system ? [{ role: 'system' as const, content: system }] : []), { role: 'user', content: prompt, ...(images.length ? { images } : {}) }], { numCtx: 16384 });
      }),
  );

  return server;
}

export interface McpHandle {
  url: string;
  token: string;
  close: () => void;
}

export function startMcpServer(): Promise<McpHandle> {
  const token = crypto.randomBytes(24).toString('hex');
  const httpServer = http.createServer(async (req, res) => {
    if (req.url !== '/mcp') return void res.writeHead(404).end();
    if (req.headers.authorization !== `Bearer ${token}`) return void res.writeHead(401).end('Missing or wrong token.');
    if (req.method !== 'POST') return void res.writeHead(405, { Allow: 'POST' }).end();
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    let body: unknown;
    try {
      body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return void res.writeHead(400).end('Bad JSON.');
    }
    // Stateless: a fresh server and transport per request, so nothing leaks between calls.
    const server = buildServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on('close', () => {
      transport.close();
      server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, body);
  });
  return new Promise((resolve) => {
    httpServer.listen(0, '127.0.0.1', () => {
      const { port } = httpServer.address() as AddressInfo;
      resolve({ url: `http://127.0.0.1:${port}/mcp`, token, close: () => httpServer.close() });
    });
  });
}
