// The app's MCP server. Claude Code in the app's terminal connects to it through the project's
// .mcp.json, using the address and token the app puts in that terminal's environment. It listens on
// 127.0.0.1 only and refuses requests without the token, so nothing else on the machine can change state.
//
// Tools: list_videos, get_state, get_settings, start_video, post_options, set_step_status, add_output,
// request_review (slice 6); run_job, job_status, job_log, cancel_job (slice 7).
// There is deliberately no tool that approves or rejects a step.
import crypto from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { STEPS } from '../shared/types';
import { loadSettings } from './settings';
import { cancelJob, getJob, jobLog, listJobs, runJob } from './jobs';
import { addOutput, postOptions, requestReview, setStepStatus, StepError } from './steps';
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
        kind: z.enum(['markdown', 'audio', 'video', 'image', 'text', 'file']),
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

  const kinds = ['voice', 'captions', 'music', 'render', 'finalize', 'upload-kit', ...(process.env.VIDEO_CREATOR_TEST_JOBS === '1' ? ['test-sleep'] : [])] as [string, ...string[]];
  server.registerTool(
    'run_job',
    {
      description: [
        'Queues a pipeline job in the app (never run these in your shell). The Jobs panel shows progress, and you get a [Video-Creator] message when it ends.',
        'Kinds: voice (voice-bench: mode full = generate + import, preview = narration text only, import = an existing take; redo = chunk numbers), captions, music, render (draft render at scale 0.5 to out/<id>/<id>-draft.mp4), finalize (final render, -14 LUFS, srt), upload-kit.',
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
        seconds: z.number().optional(),
        gpu: z.boolean().optional(),
        uses_ollama: z.boolean().optional(),
      },
    },
    ({ id, step, kind, ids, mode, redo, scale, seconds, gpu, uses_ollama }) =>
      guard(() => {
        const { job, position } = runJob({ video: id, step, kind: kind as never, ids, mode, redo, scale, seconds, gpu, usesOllama: uses_ollama });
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
