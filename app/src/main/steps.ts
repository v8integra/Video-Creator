// Step rules, shared by Claude's MCP tools and the user's buttons.
// Claude can start work, add outputs, post topic options and ask for review. Only the user's
// Approve and Reject (IPC from the UI, never MCP) can approve a step or send it back.
import fs from 'node:fs';
import path from 'node:path';
import { STEPS, type OptionsFile, type OutputKind, type StepState, type StepStatus, type TopicOption, type VideoState } from '../shared/types';
import { readVideo, repoRoot, writeVideo } from './store';

export class StepError extends Error {}

const now = () => new Date().toISOString();
const stepName = (n: number) => STEPS.find((s) => s.n === n)?.name ?? `Step ${n}`;

function load(id: string): VideoState {
  const v = readVideo(id);
  if (!v) throw new StepError(`No video "${id}". list_videos shows the ids.`);
  return v;
}

function stepOf(v: VideoState, n: number): StepState {
  const s = v.steps.find((x) => x.n === n);
  if (!s) throw new StepError(`Steps are 1 to ${STEPS.length}; got ${n}.`);
  return s;
}

/** Every earlier step must be approved before a later one moves. */
function requireEarlierApproved(v: VideoState, n: number) {
  const open = v.steps.filter((s) => s.n < n && s.status !== 'approved');
  if (open.length) throw new StepError(`Step ${n} (${stepName(n)}) can't start: step ${open[0].n} (${stepName(open[0].n)}) isn't approved yet.`);
}

function requireNotApproved(s: StepState) {
  if (s.status === 'approved') throw new StepError(`Step ${s.n} (${stepName(s.n)}) is approved. Approved steps are final; ask the user if it needs changing.`);
}

function save(v: VideoState, s: StepState) {
  s.updated = now();
  v.updated = s.updated;
  writeVideo(v);
}

/** Opens a new version on the step. A pending reject note moves onto it, so the version records what it answers. */
function newVersion(s: StepState) {
  const v = (s.versions.at(-1)?.v ?? 0) + 1;
  s.versions.push({ v, created: now(), outputs: [], ...(s.redoNote ? { note: s.redoNote } : {}) });
  s.currentVersion = v;
  delete s.redoNote;
  return s.versions.at(-1)!;
}

/** Resolves a path inside the Video-Creator folder, or throws. */
export function insideRepo(rel: string): string {
  const abs = path.resolve(repoRoot, rel);
  const relBack = path.relative(repoRoot, abs);
  if (relBack.startsWith('..') || path.isAbsolute(relBack)) throw new StepError(`${rel} is outside the Video-Creator folder.`);
  return abs;
}

const toRel = (abs: string) => path.relative(repoRoot, abs).split(path.sep).join('/');

// ---------- Claude (MCP) ----------

const CLAUDE_STATUSES: StepStatus[] = ['working', 'waiting'];

export function setStepStatus(id: string, n: number, status: StepStatus): VideoState {
  if (status === 'approved') throw new StepError('Refused: only the user approves a step, with the Approve button.');
  if (status === 'redo') throw new StepError('Refused: only the user sends a step back, with Reject and a note.');
  if (status === 'needs-review') throw new StepError('Use request_review to ask for review: it checks the step has output to review.');
  if (!CLAUDE_STATUSES.includes(status)) throw new StepError(`Unknown status ${status}.`);
  const v = load(id);
  const s = stepOf(v, n);
  requireNotApproved(s);
  if (status === 'working') requireEarlierApproved(v, n);
  s.status = status;
  save(v, s);
  return v;
}

export function addOutput(id: string, n: number, out: { kind: OutputKind; path: string; label: string }, startNewVersion = false): VideoState {
  const v = load(id);
  const s = stepOf(v, n);
  requireNotApproved(s);
  requireEarlierApproved(v, n);
  const abs = insideRepo(out.path);
  if (!fs.existsSync(abs)) throw new StepError(`${out.path} doesn't exist. Write the file first, then register it.`);
  if (startNewVersion || s.currentVersion === null || s.redoNote !== undefined) newVersion(s);
  const ver = s.versions.find((x) => x.v === s.currentVersion)!;
  ver.outputs = ver.outputs.filter((o) => o.path !== toRel(abs));
  ver.outputs.push({ kind: out.kind, path: toRel(abs), label: out.label });
  if (s.status !== 'needs-review') s.status = 'working';
  save(v, s);
  return v;
}

export function postOptions(id: string, options: TopicOption[]): { video: VideoState; file: string } {
  if (options.length < 1 || options.length > 15) throw new StepError('Post between 1 and 15 options.');
  const v = load(id);
  const s = stepOf(v, 1);
  requireNotApproved(s);
  const ver = newVersion(s);
  const file = path.join(repoRoot, 'videos', id, 'topic', `options-v${ver.v}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const body: OptionsFile = { video: id, version: ver.v, created: ver.created, options };
  fs.writeFileSync(file, JSON.stringify(body, null, 2) + '\n');
  ver.outputs.push({ kind: 'options', path: toRel(file), label: `${options.length} topic option${options.length === 1 ? '' : 's'}` });
  s.status = 'needs-review';
  save(v, s);
  return { video: v, file: toRel(file) };
}

export function requestReview(id: string, n: number, summary?: string): VideoState {
  const v = load(id);
  const s = stepOf(v, n);
  requireNotApproved(s);
  requireEarlierApproved(v, n);
  const ver = s.versions.find((x) => x.v === s.currentVersion);
  if (!ver || !ver.outputs.length) throw new StepError(`Step ${n} (${stepName(n)}) has no output in its current version. Register files with add_output first.`);
  if (s.redoNote !== undefined) throw new StepError(`Step ${n} was rejected with a note and no new version answers it yet. Add the redone output with add_output first.`);
  if (summary) ver.summary = summary;
  s.status = 'needs-review';
  save(v, s);
  return v;
}

// ---------- The user (IPC only) ----------

/** One line for the terminal: newlines in notes would submit early. */
const oneLine = (t: string) => t.replace(/\s*\r?\n\s*/g, ' / ').trim();

export function approve(id: string, n: number, chosen?: number): string {
  const v = load(id);
  const s = stepOf(v, n);
  if (s.status !== 'needs-review') throw new StepError(`Step ${n} isn't waiting for review.`);
  const ver = s.versions.find((x) => x.v === s.currentVersion)!;
  let choice = '';
  if (n === 1) {
    const opts = ver.outputs.find((o) => o.kind === 'options');
    if (opts?.path) {
      const file = JSON.parse(fs.readFileSync(insideRepo(opts.path), 'utf8')) as OptionsFile;
      if (file.options.length > 1 && !chosen) throw new StepError('Pick one option first.');
      const k = chosen ?? 1;
      const pick = file.options[k - 1];
      if (!pick) throw new StepError(`There's no option ${k}.`);
      ver.chosen = k;
      if (v.title === v.id) v.title = pick.title;
      choice = ` Chosen option ${k}: "${pick.title}".`;
    }
  }
  s.status = 'approved';
  save(v, s);
  const next = v.steps.find((x) => x.status !== 'approved');
  const then = next ? ` Go on to step ${next.n} (${stepName(next.n)}).` : ' All steps are approved: the video is done.';
  return `[Video-Creator] ${id} · Step ${n} (${stepName(n)}) was approved (version ${ver.v}).${choice}${then}`;
}

export function reject(id: string, n: number, note: string): string {
  const text = oneLine(note);
  if (!text) throw new StepError('Add a note saying what to change.');
  const v = load(id);
  const s = stepOf(v, n);
  if (s.status !== 'needs-review') throw new StepError(`Step ${n} isn't waiting for review.`);
  s.status = 'redo';
  s.redoNote = text;
  let how: string;
  if (n === 1) {
    // Topic: the options are cleared and the step starts over. The old option files stay on disk as history.
    s.currentVersion = null;
    how = 'The options are cleared. Start step 1 over with the note in mind, and post new options.';
  } else {
    how = 'Redo only what the note is about and keep the rest. Register the result as a new version with add_output, then request_review.';
  }
  save(v, s);
  return `[Video-Creator] ${id} · Step ${n} (${stepName(n)}) was rejected. Note: "${text}". ${how}`;
}
