// The job queue. Long pipeline commands run here, not in Claude's shell, so they show progress, keep
// going after Claude's turn ends, and share the GPU safely.
//
// - GPU jobs (voice generation, renders, finalize) run one at a time, in the order they were queued.
//   Before one starts, every model loaded in Ollama is unloaded (keep_alive 0), unless the job uses
//   Ollama itself. CPU jobs (captions, music, upload kits, voice preview and import) start at once.
// - Each job runs through job-runner/run-job.cjs, detached, writing videos/<id>/jobs/<job>.log, a pid
//   file and, at the end, an exit file with the real exit code. On reopen the app reads those: a job
//   that ended while the app was closed shows its real result, one still running is followed again,
//   and one whose process is gone with no exit file is marked stopped.
// - When a job ends, Claude gets a [Video-Creator] message in its terminal.
// - Some jobs run inside the app instead of as a command (a trend run needs the API key, which never
//   leaves the main process). They share the same queue and GPU slot, log to a file the same way, and
//   don't survive a restart: one that was running is marked stopped.
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { STEPS, type JobInfo, type JobKind, type JobStatus } from '../shared/types';
import { freezeStep, insideRepo, StepError } from './steps';
import { listVideos, loadChannels, readVideo, repoRoot, writeVideo } from './store';
import { sendToClaude } from './terminal';

const OLLAMA = process.env.OLLAMA_HOST?.replace(/\/$/, '') ?? 'http://127.0.0.1:11434';
const studio = path.join(repoRoot, 'studio');
const runner = path.resolve(__dirname, '../../job-runner/run-job.cjs');
const testJobs = process.env.VIDEO_CREATOR_TEST_JOBS === '1';

export interface JobRequest {
  video: string;
  step: number;
  kind: JobKind;
  /** Video ids the command runs on. Defaults to the video itself; add its Shorts here. */
  ids?: string[];
  /** voice: full (generate and import, the default), preview (text only) or import (an existing take). */
  mode?: 'full' | 'preview' | 'import';
  /** voice: chunk numbers to regenerate, for example "4,9" or "3-5". */
  redo?: string;
  /** render: scale, default 0.5. */
  scale?: number;
  /** thumbs: the thumbnail compositions to render (Remotion <Still> ids), to out/<video>/thumbs/. */
  compositions?: string[];
  /** test-sleep only. */
  seconds?: number;
  gpu?: boolean;
  usesOllama?: boolean;
}

interface Plan {
  args: string[];
  gpu: boolean;
  usesOllama?: boolean;
}

/** Turns a request into the studio command it runs. */
function planFor(r: JobRequest, ids: string[]): Plan {
  const script = (name: string) => path.join(studio, 'scripts', name);
  switch (r.kind) {
    case 'voice': {
      const mode = r.mode ?? 'full';
      if (r.redo && !/^[\d,\- ]+$/.test(r.redo)) throw new StepError('redo takes chunk numbers like "4,9" or "3-5".');
      const flags = [...(mode === 'preview' ? ['--preview'] : mode === 'import' ? ['--import'] : []), ...(r.redo ? [`--redo=${r.redo.replace(/\s/g, '')}`] : [])];
      return { args: [script('voice-bench.mjs'), ...ids, ...flags], gpu: mode === 'full' };
    }
    case 'captions':
      return { args: [script('captions.mjs'), ...ids], gpu: false };
    case 'music':
      return { args: [script('music.mjs'), ...ids], gpu: false };
    case 'upload-kit':
      return { args: [script('upload-kit.mjs'), ...ids], gpu: false };
    case 'render': {
      const scale = r.scale ?? 0.5;
      if (!(scale > 0 && scale <= 1)) throw new StepError('scale is between 0 and 1.');
      return { args: [script('render-draft.mjs'), ...ids, `--scale=${scale}`], gpu: true };
    }
    case 'finalize':
      return { args: [script('finalize.mjs'), ...ids], gpu: true };
    case 'trend':
      throw new StepError('Trend research starts with the run_trends tool, not run_job.');
    case 'package':
      throw new StepError('The package is built with build_package, not run_job.');
    case 'thumb-eval':
      throw new StepError('Thumbnail scoring starts with evaluate_thumbnails, not run_job.');
    case 'thumb-research':
      throw new StepError('Thumbnail research starts with fetch_reference_thumbnails, not run_job.');
    case 'thumbs': {
      const comps = r.compositions ?? [];
      if (!comps.length || comps.length > 12) throw new StepError('thumbs takes 1 to 12 compositions, for example ["ThumbAgentsA"].');
      if (comps.some((c) => !/^[A-Za-z][A-Za-z0-9-]{1,60}$/.test(c))) throw new StepError('Composition ids are letters, digits and dashes.');
      return { args: [script('thumbs.mjs'), ...comps, `--out=out/${ids[0]}/thumbs`], gpu: false };
    }
    case 'test-sleep': {
      if (!testJobs) throw new StepError('Unknown job kind test-sleep.');
      const n = Math.max(1, Math.min(600, Math.round(r.seconds ?? 5)));
      const code = `let i=0;const t=setInterval(()=>{i++;console.log('tick '+i+'/'+${n});if(i>=${n}){clearInterval(t);process.exit(0)}},1000)`;
      return { args: ['-e', code], gpu: r.gpu ?? true, usesOllama: r.usesOllama };
    }
  }
}

// ---------- state ----------

const jobs = new Map<string, JobInfo>();

/** An in-app job's work. */
export interface TaskContext {
  log(line: string): void;
  progress(fraction: number, line?: string): void;
  signal: AbortSignal;
}
const tasks = new Map<string, { fn: (c: TaskContext) => Promise<string | void>; abort: AbortController }>();
const offsets = new Map<string, number>();
let gpuBusy = false;
let nodeExe = 'node';
type Listener = (j: JobInfo) => void;
const listeners = new Set<Listener>();
export const onJobUpdate = (l: Listener) => (listeners.add(l), () => listeners.delete(l));
const emit = (j: JobInfo) => listeners.forEach((l) => l({ ...j }));

const jobDir = (video: string) => path.join(repoRoot, 'videos', video, 'jobs');
const appJobDir = path.join(repoRoot, 'research', 'jobs');
const files = (j: JobInfo) => {
  const base = path.join(j.video ? jobDir(j.video) : appJobDir, j.id);
  return { spec: `${base}.spec.json`, pid: `${base}.pid.json`, exit: `${base}.exit.json`, log: path.join(repoRoot, j.log) };
};

/** Saves the job into its video's state.json (on status changes, not on every progress tick). */
function persist(j: JobInfo) {
  const v = readVideo(j.video);
  if (!v) return;
  const i = v.jobs.findIndex((x) => x.id === j.id);
  if (i >= 0) v.jobs[i] = { ...j };
  else v.jobs.push({ ...j });
  v.updated = new Date().toISOString();
  writeVideo(v);
}

function setStatus(j: JobInfo, status: JobStatus, extra: Partial<JobInfo> = {}) {
  Object.assign(j, { status }, extra);
  persist(j);
  emit(j);
}

// ---------- running ----------

const isAlive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

function runnerPid(j: JobInfo): number | null {
  try {
    return (JSON.parse(fs.readFileSync(files(j).pid, 'utf8')) as { wrapper: number }).wrapper;
  } catch {
    return null;
  }
}

async function ollamaLoaded(): Promise<string[] | null> {
  try {
    const r = await fetch(`${OLLAMA}/api/ps`, { signal: AbortSignal.timeout(2000) });
    const body = (await r.json()) as { models?: { name: string }[] };
    return (body.models ?? []).map((m) => m.name);
  } catch {
    return null; // not running: nothing to unload (and don't start it)
  }
}

/** Unloads every Ollama model so the GPU job gets the whole card. Returns a line for the job log. */
async function unloadOllama(): Promise<string> {
  const loaded = await ollamaLoaded();
  if (loaded === null) return 'Ollama isn\'t running; nothing to unload.';
  if (!loaded.length) return 'Ollama has no model loaded.';
  for (const model of loaded) {
    await fetch(`${OLLAMA}/api/generate`, { method: 'POST', body: JSON.stringify({ model, keep_alive: 0 }) }).catch(() => undefined);
  }
  for (let i = 0; i < 30; i++) {
    const left = await ollamaLoaded();
    if (!left?.length) return `Unloaded ${loaded.join(', ')} from Ollama.`;
    await new Promise((r) => setTimeout(r, 500));
  }
  return `Asked Ollama to unload ${loaded.join(', ')}, but it still reports them loaded.`;
}

async function startTask(j: JobInfo) {
  const t = tasks.get(j.id)!;
  const f = files(j);
  const log = (line: string) => fs.appendFileSync(f.log, line.replace(/\s+$/, '') + '\n');
  if (j.gpu && !j.usesOllama) log(`[app] ${await unloadOllama()}`);
  if (j.status !== 'queued') return;
  log(`[app] ${j.command}`);
  setStatus(j, 'running', { started: new Date().toISOString() });
  const ctx: TaskContext = {
    log: (line) => {
      log(line);
      j.lastLine = line.slice(0, 300);
      emit(j);
    },
    progress: (p, line) => {
      j.progress = Math.max(0, Math.min(1, p));
      if (line) ctx.log(line);
      else emit(j);
    },
    signal: t.abort.signal,
  };
  t.fn(ctx).then(
    (last) => {
      if (j.status !== 'running') return;
      if (last) log(last);
      finish(j, 'done', { ended: new Date().toISOString(), progress: 1, exitCode: 0, ...(last ? { lastLine: last.slice(0, 300) } : {}) });
    },
    (e: unknown) => {
      if (j.status !== 'running') return;
      const msg = e instanceof Error ? e.message : String(e);
      log(`Error: ${msg}`);
      finish(j, 'failed', { ended: new Date().toISOString(), exitCode: 1, lastLine: msg.slice(0, 300) });
    },
  ).finally(() => tasks.delete(j.id));
}

async function start(j: JobInfo) {
  if (tasks.has(j.id)) return startTask(j);
  const f = files(j);
  fs.mkdirSync(jobDir(j.video), { recursive: true });
  if (j.gpu && !j.usesOllama) fs.appendFileSync(f.log, `[app] ${await unloadOllama()}\n`);
  if (j.status !== 'queued') return; // cancelled while unloading
  const spec = JSON.parse(fs.readFileSync(f.spec, 'utf8'));
  fs.appendFileSync(f.log, `[app] ${j.command}\n`);
  const p = spawn(nodeExe, [runner, f.spec], { detached: true, stdio: 'ignore', windowsHide: true, cwd: spec.cwd });
  p.unref();
  setStatus(j, 'running', { started: new Date().toISOString(), pid: p.pid });
}

/** Starts what can start: every queued CPU job, and the oldest queued GPU job if the GPU is free. */
async function pump() {
  const queued = [...jobs.values()].filter((j) => j.status === 'queued').sort((a, b) => a.created.localeCompare(b.created));
  for (const j of queued.filter((x) => !x.gpu)) await start(j);
  if (gpuBusy || [...jobs.values()].some((j) => j.gpu && j.status === 'running')) return;
  const next = queued.find((x) => x.gpu);
  if (!next) return;
  gpuBusy = true;
  try {
    await start(next);
  } finally {
    gpuBusy = false;
  }
}

const elapsed = (j: JobInfo) => {
  if (!j.started || !j.ended) return '';
  const s = Math.round((Date.parse(j.ended) - Date.parse(j.started)) / 1000);
  return ` in ${s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`}`;
};

function finish(j: JobInfo, status: JobStatus, extra: Partial<JobInfo>) {
  if (status === 'failed' && !tasks.has(j.id)) {
    // Node and Python print the error above their version banner or traceback footer; show that line.
    const err = jobLog(j.id, 60).split('\n').reverse().find((l) => /error|exception|failed|cannot|not found/i.test(l) && !/^\s*at /.test(l));
    if (err) extra = { ...extra, lastLine: err.trim().slice(0, 300) };
  }
  setStatus(j, status, extra);
  const step = STEPS[j.step - 1]?.name ?? '';
  const tail = status === 'done' ? '' : ` Last line: "${(j.lastLine ?? '').slice(0, 160)}".`;
  const when = extra.note ? ` (${extra.note})` : '';
  const where = j.video ? `, step ${j.step} ${step}` : '';
  sendToClaude(`[Video-Creator] Job ${j.id} (${j.label}${where}) ${status}${elapsed(j)}${status === 'failed' ? `, exit code ${j.exitCode}` : ''}${when}.${tail} job_log shows the output.`);
  void pump();
}

/** Reads new log output for progress and the last line, and checks whether the job has ended. */
function poll(j: JobInfo) {
  if (tasks.has(j.id)) return;
  const f = files(j);
  try {
    const size = fs.statSync(f.log).size;
    const from = offsets.get(j.id) ?? 0;
    if (size > from) {
      const fd = fs.openSync(f.log, 'r');
      const buf = Buffer.alloc(Math.min(size - from, 256_000));
      fs.readSync(fd, buf, 0, buf.length, size - buf.length);
      fs.closeSync(fd);
      offsets.set(j.id, size);
      const lines = buf.toString('utf8').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean);
      if (lines.length) j.lastLine = lines.at(-1)!.slice(0, 300);
      for (const l of lines.reverse()) {
        const m = l.match(/(\d+)\s*\/\s*(\d+)/);
        if (m && +m[2] > 0 && +m[1] <= +m[2]) {
          j.progress = +m[1] / +m[2];
          break;
        }
      }
      emit(j);
    }
  } catch {
    /* no log yet */
  }
  if (fs.existsSync(f.exit)) {
    const exit = JSON.parse(fs.readFileSync(f.exit, 'utf8')) as { code: number | null; ended: string };
    return finish(j, exit.code === 0 ? 'done' : 'failed', { ended: exit.ended, exitCode: exit.code, ...(exit.code === 0 ? { progress: 1 } : {}) });
  }
  const pid = j.pid ?? runnerPid(j);
  if (pid && !isAlive(pid) && !fs.existsSync(f.exit)) finish(j, 'stopped', { ended: new Date().toISOString(), note: 'its process ended without a result' });
}

// ---------- public ----------

export function runJob(r: JobRequest): { job: JobInfo; position: number } {
  const v = readVideo(r.video);
  if (!v) throw new StepError(`No video "${r.video}".`);
  const step = v.steps.find((s) => s.n === r.step);
  if (!step) throw new StepError(`Steps are 1 to ${STEPS.length}.`);
  if (step.status === 'approved') throw new StepError(`Step ${r.step} is approved. Approved steps are final.`);
  const open = v.steps.find((s) => s.n < r.step && s.status !== 'approved');
  if (open) throw new StepError(`Step ${r.step} can't start: step ${open.n} (${STEPS[open.n - 1].name}) isn't approved yet.`);
  const ch = loadChannels().find((c) => c.id === v.channel)!;
  const ids = r.ids?.length ? r.ids : [v.id];
  for (const id of ids) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || !new RegExp(ch.idPattern).test(id)) throw new StepError(`${id} isn't a ${ch.name} id.`);
  }
  const plan = planFor(r, ids);
  freezeStep(v.id, r.step);
  const id = `${r.kind}-${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}`;
  const log = path.join('videos', v.id, 'jobs', `${id}.log`).split(path.sep).join('/');
  const label = r.kind === 'thumbs' ? `thumbs ${(r.compositions ?? []).join(', ')}` : `${r.kind}${r.mode && r.mode !== 'full' ? ` ${r.mode}` : ''}${r.redo ? ` redo ${r.redo}` : ''} ${ids.join(', ')}`;
  const command = ['node', ...plan.args.map((a) => (a.startsWith(studio) ? path.relative(studio, a).split(path.sep).join('/') : a))].join(' ');
  const job: JobInfo = { id, video: v.id, step: r.step, kind: r.kind, label, command, gpu: plan.gpu, ...(plan.usesOllama ? { usesOllama: true } : {}), status: 'queued', created: new Date().toISOString(), log };
  fs.mkdirSync(jobDir(v.id), { recursive: true });
  const f = files(job);
  fs.writeFileSync(f.spec, JSON.stringify({ cmd: nodeExe, args: plan.args, cwd: studio, env: {}, log: f.log, pidFile: f.pid, exitFile: f.exit }, null, 2));
  fs.writeFileSync(f.log, '');
  jobs.set(id, job);
  persist(job);
  emit(job);
  if (step.status === 'waiting' || step.status === 'redo') {
    // The job is work on the step; keep a redo's note pending until a new version answers it.
    const vv = readVideo(v.id)!;
    const st = vv.steps.find((s) => s.n === r.step)!;
    if (st.status === 'waiting') {
      st.status = 'working';
      writeVideo(vv);
    }
  }
  const position = job.gpu ? [...jobs.values()].filter((j) => j.gpu && (j.status === 'queued' || j.status === 'running')).length - 1 : 0;
  void pump();
  return { job: { ...job }, position };
}

export function cancelJob(jobId: string): JobInfo {
  const j = jobs.get(jobId);
  if (!j) throw new StepError(`No job ${jobId}.`);
  if (j.status === 'queued') {
    setStatus(j, 'cancelled', { ended: new Date().toISOString() });
  } else if (j.status === 'running' && tasks.has(j.id)) {
    tasks.get(j.id)!.abort.abort();
    fs.appendFileSync(files(j).log, '\n[app] Cancelled.\n');
    setStatus(j, 'cancelled', { ended: new Date().toISOString() });
    void pump();
  } else if (j.status === 'running') {
    const f = files(j);
    const pid = j.pid ?? runnerPid(j);
    try {
      if (pid) execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
    } catch {
      /* already gone */
    }
    fs.appendFileSync(f.log, '\n[app] Cancelled.\n');
    setStatus(j, 'cancelled', { ended: new Date().toISOString() });
    void pump();
  } else throw new StepError(`Job ${jobId} already ended (${j.status}).`);
  return { ...j };
}

/**
 * Queues a job that runs inside the app. `video` may be empty (an app-level job); then it logs to
 * research/jobs/. Returns the job and its place in the GPU queue.
 */
export function runTask(opts: { kind: JobKind; label: string; command: string; video?: string; step?: number; gpu: boolean; usesOllama?: boolean; fn: (c: TaskContext) => Promise<string | void> }): { job: JobInfo; position: number } {
  const id = `${opts.kind}-${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}`;
  const dir = opts.video ? jobDir(opts.video) : appJobDir;
  fs.mkdirSync(dir, { recursive: true });
  const log = path.relative(repoRoot, path.join(dir, `${id}.log`)).split(path.sep).join('/');
  const job: JobInfo = { id, video: opts.video ?? '', step: opts.step ?? 0, kind: opts.kind, label: opts.label, command: opts.command, gpu: opts.gpu, ...(opts.usesOllama ? { usesOllama: true } : {}), status: 'queued', created: new Date().toISOString(), log };
  fs.writeFileSync(path.join(repoRoot, log), '');
  tasks.set(id, { fn: opts.fn, abort: new AbortController() });
  jobs.set(id, job);
  persist(job);
  emit(job);
  const position = job.gpu ? [...jobs.values()].filter((j) => j.gpu && (j.status === 'queued' || j.status === 'running')).length - 1 : 0;
  void pump();
  return { job: { ...job }, position };
}

/** Is a GPU job (one that doesn't use Ollama) running or waiting? Then Ollama calls must wait too. */
export const gpuHeldByOther = () => [...jobs.values()].find((j) => j.gpu && !j.usesOllama && (j.status === 'running' || j.status === 'queued')) ?? null;

export const listJobs = (video?: string) =>
  [...jobs.values()].filter((j) => !video || j.video === video).sort((a, b) => b.created.localeCompare(a.created)).map((j) => ({ ...j }));
export const getJob = (id: string) => (jobs.has(id) ? { ...jobs.get(id)! } : null);

export function jobLog(jobId: string, lines = 80): string {
  const j = jobs.get(jobId);
  if (!j) throw new StepError(`No job ${jobId}.`);
  try {
    const text = fs.readFileSync(insideRepo(j.log), 'utf8');
    return text.split(/\r?\n|\r/).filter((l) => l.trim()).slice(-Math.max(1, Math.min(lines, 2000))).join('\n');
  } catch {
    return '';
  }
}

/** Loads every video's jobs, settles the ones that ended while the app was closed, and starts polling. */
export function initJobs() {
  try {
    nodeExe = execFileSync('where.exe', ['node'], { encoding: 'utf8' }).split(/\r?\n/)[0].trim() || 'node';
  } catch {
    /* keep "node" */
  }
  for (const v of listVideos()) {
    for (const saved of v.jobs ?? []) {
      const j = { ...saved };
      jobs.set(j.id, j);
      if (j.status !== 'running') continue;
      const f = files(j);
      try {
        offsets.set(j.id, fs.statSync(f.log).size);
      } catch {
        /* no log */
      }
      if (fs.existsSync(f.exit)) {
        const exit = JSON.parse(fs.readFileSync(f.exit, 'utf8')) as { code: number | null; ended: string };
        j.lastLine = jobLog(j.id, 1);
        finish(j, exit.code === 0 ? 'done' : 'failed', { ended: exit.ended, exitCode: exit.code, note: 'finished while the app was closed' });
        continue;
      }
      const pid = j.pid ?? runnerPid(j);
      if (pid && isAlive(pid)) {
        j.note = 'still running from before the app restarted';
        persist(j);
      } else {
        j.lastLine = jobLog(j.id, 1);
        finish(j, 'stopped', { ended: new Date().toISOString(), note: 'it stopped while the app was closed, with no result' });
      }
    }
  }
  setInterval(() => {
    for (const j of jobs.values()) if (j.status === 'running') poll(j);
  }, 1000);
  void pump();
}
