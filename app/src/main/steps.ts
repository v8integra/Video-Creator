// Step rules, shared by Claude's MCP tools and the user's buttons.
// Claude can start work, add outputs, post topic options and ask for review. Only the user's
// Approve and Reject (IPC from the UI, never MCP) can approve a step or send it back.
import fs from 'node:fs';
import path from 'node:path';
import { chunkAt, fmtTime, STEPS, type ChunkInfo, type OptionsFile, type OutputKind, type StepOutput, type StepState, type StepStatus, type TimeMark, type TopicOption, type VideoState } from '../shared/types';
import { loadChannels, readVideo, repoRoot, writeVideo } from './store';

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
  delete s.redoMarks;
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

/**
 * For a narration file made by voice-bench (public/audio/source/<id>.wav), the chunks it was built
 * from, with their times and any flags. Needs the start/end times voice-bench writes since slice 8.
 */
function voiceChunks(channel: string, abs: string): { chunks: ChunkInfo[]; voiceProject: string } | null {
  const ch = loadChannels().find((c) => c.id === channel) as unknown as { voice?: { projectPrefix?: string } } | undefined;
  const name = (ch?.voice?.projectPrefix ?? '') + path.basename(abs, path.extname(abs));
  const dir = path.join(repoRoot, 'voice', 'projects', name);
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')) as {
      chunks: { idx: number; text: string; start?: number; end?: number; flagged?: boolean; wer?: number; pace?: number; pace_ok?: boolean }[];
    };
    if (!manifest.chunks.length || manifest.chunks.some((c) => c.start === undefined || c.end === undefined)) return null;
    let abrupt: number[] = [];
    try {
      abrupt = (JSON.parse(fs.readFileSync(path.join(dir, 'checks.json'), 'utf8')) as { abrupt: number[] }).abrupt;
    } catch {
      /* no abrupt-ending check yet */
    }
    const chunks = manifest.chunks.map((c) => {
      const flags = [
        ...(c.flagged ? [`word errors ${Math.round((c.wer ?? 0) * 100)}%${c.pace_ok === false ? `, unusual pace ${c.pace} words/s` : ''}`] : []),
        ...(abrupt.includes(c.idx) ? ['abrupt ending'] : []),
      ];
      return { n: c.idx, start: c.start!, end: c.end!, text: c.text, ...(flags.length ? { flag: flags.join('; ') } : {}) };
    });
    return { chunks, voiceProject: name };
  } catch {
    return null;
  }
}

/**
 * Copies the current version's files to videos/<id>/versions/s<step>-v<N>/ and points the version at
 * the copies, so a redo that rewrites the same paths can't change what an older version shows.
 * Runs when the user rejects a version, when a job starts on the step, and before a new version.
 */
function freeze(v: VideoState, s: StepState) {
  const ver = s.versions.find((x) => x.v === s.currentVersion);
  if (!ver || ver.frozen || !ver.outputs.length) return;
  const moved = new Map<string, string>();
  const dir = path.join(repoRoot, 'videos', v.id, 'versions', `s${s.n}-v${ver.v}`);
  for (const o of ver.outputs) {
    if (!o.path || o.kind === 'options') continue; // option files are already one per version
    const abs = insideRepo(o.path);
    if (!fs.existsSync(abs) || abs.startsWith(dir)) continue;
    fs.mkdirSync(dir, { recursive: true });
    let dest = path.join(dir, path.basename(abs));
    for (let k = 2; fs.existsSync(dest); k++) dest = path.join(dir, `${path.parse(abs).name}-${k}${path.extname(abs)}`);
    fs.copyFileSync(abs, dest);
    moved.set(o.path, toRel(dest));
    o.path = toRel(dest);
  }
  // Notes the version was rejected with follow their files.
  for (const m of ver.rejectedWith?.marks ?? []) m.output = moved.get(m.output) ?? m.output;
  ver.frozen = true;
}

/**
 * Called by run_job: a version that's up for review is frozen before a job reworks the step. A version
 * still being built isn't (Claude keeps adding to it), and a rejected one was frozen at the reject.
 */
export function freezeStep(id: string, n: number) {
  const v = load(id);
  const s = stepOf(v, n);
  if (s.status !== 'needs-review') return;
  const before = JSON.stringify(s.versions);
  freeze(v, s);
  if (JSON.stringify(s.versions) !== before) save(v, s);
}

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
  if (out.kind === 'package' && !new RegExp('^videos/' + id + '/package/package-v\\d+\\.json$').test(toRel(abs))) throw new StepError('A package output is a package record: videos/' + id + '/package/package-v<N>.json (build_package registers it).');
  if (out.kind === 'thumbeval' && !new RegExp(`^videos/${id}/thumbs/eval-\\d+/eval\\.json$`).test(toRel(abs))) throw new StepError(`A thumbeval output is an evaluation file of this video: videos/${id}/thumbs/eval-<N>/eval.json.`);
  if (out.kind === 'feed' && !/^research\/thumbs\/[\w-]+\/research\.json$/.test(toRel(abs))) throw new StepError('A feed output is a thumbnail research file: research/thumbs/<id>/research.json.');
  if (startNewVersion || s.currentVersion === null || s.redoNote !== undefined) {
    freeze(v, s);
    newVersion(s);
  }
  const ver = s.versions.find((x) => x.v === s.currentVersion)!;
  if (ver.frozen) throw new StepError(`Version ${ver.v} of step ${n} is kept as it was reviewed. Pass new_version: true to start a new one.`);
  ver.outputs = ver.outputs.filter((o) => o.path !== toRel(abs));
  const entry: StepOutput = { kind: out.kind, path: toRel(abs), label: out.label, stamp: Date.now() };
  if (out.kind === 'audio') Object.assign(entry, voiceChunks(v.channel, abs) ?? {});
  ver.outputs.push(entry);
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

export function reject(id: string, n: number, note: string, marks: TimeMark[] = []): string {
  const text = oneLine(note);
  const v = load(id);
  const s = stepOf(v, n);
  if (s.status !== 'needs-review') throw new StepError(`Step ${n} isn't waiting for review.`);
  const ver = s.versions.find((x) => x.v === s.currentVersion);
  const cleanMarks = marks.map((m) => ({ ...m, text: oneLine(m.text) })).filter((m) => m.text);
  if (!text && !cleanMarks.length) throw new StepError('Add a note saying what to change, or a note at a time.');

  // Each timed note, with the voice-bench chunk it falls in when the output has chunks.
  const redo = new Map<string, Set<number>>(); // voice id -> chunk numbers
  const timed = cleanMarks
    .sort((a, b) => a.time - b.time)
    .map((m) => {
      const o = ver?.outputs.find((x) => x.path === m.output);
      const file = path.basename(m.output);
      const c = o?.chunks ? chunkAt(o.chunks, m.time) : undefined;
      if (c && o?.path) {
        // Marks are read before the version is frozen, so the file name is still the video id (lesson-04.wav).
        const voiceId = path.basename(o.path, path.extname(o.path));
        if (!redo.has(voiceId)) redo.set(voiceId, new Set());
        redo.get(voiceId)!.add(c.n);
        return `at ${fmtTime(m.time)} in ${file} (chunk ${c.n}, ${fmtTime(c.start, true)}-${fmtTime(c.end, true)}, "${c.text.slice(0, 60)}${c.text.length > 60 ? '…' : ''}"): ${m.text}`;
      }
      return `at ${fmtTime(m.time)} in ${file}: ${m.text}`;
    });
  const full = [text, ...(timed.length ? [`Notes by time: ${timed.join('; ')}`] : [])].filter(Boolean).join(' · ');

  if (ver) ver.rejectedWith = { note: text, marks: cleanMarks };
  freeze(v, s);
  s.status = 'redo';
  s.redoNote = full;
  if (cleanMarks.length) s.redoMarks = cleanMarks;
  else delete s.redoMarks;
  let how: string;
  if (n === 1) {
    // Topic: the options are cleared and the step starts over. The old option files stay on disk as history.
    s.currentVersion = null;
    how = 'The options are cleared. Start step 1 over with the note in mind, and post new options.';
  } else {
    how = 'Redo only what the note is about and keep the rest. Register the result as a new version with add_output, then request_review.';
    if (redo.size) {
      const jobs = [...redo].map(([vid, ns]) => `run_job voice with ids ["${vid}"] and redo "${[...ns].sort((a, b) => a - b).join(',')}"`).join(', then ');
      how = `Regenerate only the chunk(s) named: ${jobs}; every other chunk is reused as it is. Then register the new take with add_output and request_review.`;
    }
  }
  save(v, s);
  return `[Video-Creator] ${id} · Step ${n} (${stepName(n)}) was rejected. Note: "${full}". ${how}`;
}
