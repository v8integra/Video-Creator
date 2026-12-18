// The video state model, shared by the main process (which owns and writes it) and the UI.
// One file per video: videos/<id>/state.json. See video-creator-plan-v1-draft.md, "Data model".

export const STATE_SCHEMA = 1;

export type StepKey = 'topic' | 'packaging' | 'brief' | 'voice' | 'visuals' | 'shorts' | 'thumbnails' | 'package';

export interface StepDef {
  n: number;
  key: StepKey;
  name: string;
  /** What happens in the step, shown in the workspace. */
  does: string;
  /** What the user reviews before approving. */
  review: string;
}

export const STEPS: readonly StepDef[] = [
  { n: 1, key: 'topic', name: 'Topic', does: 'Pick the topic: trend research from a seed term, the next item in a series, the next lesson, or a prompt.', review: 'The option list, or the one chosen topic. Reject clears the options.' },
  { n: 2, key: 'packaging', name: 'Packaging draft', does: 'Three working titles, a thumbnail concept and the hook line, before the script.', review: 'The titles, concept and hook.' },
  { n: 3, key: 'brief', name: 'Brief and script', does: 'Research, a sources table, verified code, a word target from the channel pace, and the Shorts scripts.', review: 'The brief.' },
  { n: 4, key: 'voice', name: 'Voice', does: 'voice-bench preview, then generation for the long video and each Short, import into scene clips, and the CHECK list.', review: 'The audio, with notes by timestamp.' },
  { n: 5, key: 'visuals', name: 'Visuals and render', does: 'Remotion scenes, a contact sheet of stills, then a draft render.', review: 'Stills, then the draft video, with notes by timestamp.' },
  { n: 6, key: 'shorts', name: 'Shorts', does: 'Shorts built and rendered.', review: 'Each Short.' },
  { n: 7, key: 'thumbnails', name: 'Thumbnails', does: 'Reference research, 3 long-video variants and one vertical per Short, scored by the local vision model and Claude.', review: 'The feed preview, scores and both opinions.' },
  { n: 8, key: 'package', name: 'Finalize and package', does: 'Captions, music, -14 LUFS, final render, upload kits, the package folder and a final checklist.', review: 'The checklist and the package.' },
];

/** waiting: not started · working: Claude or a job is on it · needs-review: waiting for the user · approved · redo: rejected with a note, being redone. */
export type StepStatus = 'waiting' | 'working' | 'needs-review' | 'approved' | 'redo';

/** feed: a thumbnail research file (research/thumbs/<id>/research.json), shown as the mock feed. */
/** package: a package record (videos/<id>/package/package-v<N>.json) with the checklist. */
export type OutputKind = 'package' | 'feed' | 'thumbeval' | 'markdown' | 'audio' | 'video' | 'image' | 'options' | 'text' | 'file';

/** One voice-bench chunk inside a narration file, from voice/projects/<prefix><id>/manifest.json. */
export interface ChunkInfo {
  n: number;
  /** Seconds in the narration file. */
  start: number;
  end: number;
  text: string;
  /** Why voice-bench or the abrupt-ending check flagged it, if it did. */
  flag?: string;
}

export interface StepOutput {
  kind: OutputKind;
  /** Path relative to the Video-Creator folder. */
  path?: string;
  label: string;
  /** When it was registered; the UI adds it to media URLs so a redone file isn't served from cache. */
  stamp?: number;
  /** Audio made by voice-bench: its chunks, so notes at a time map to the chunk to redo. */
  chunks?: ChunkInfo[];
  /** The voice-bench project the chunks come from. */
  voiceProject?: string;
}

/** A review note at a point in an audio or video output. */
export interface TimeMark {
  /** The output's path. */
  output: string;
  /** Seconds. */
  time: number;
  text: string;
}

export interface StepVersion {
  v: number;
  created: string;
  outputs: StepOutput[];
  /** The user's reject note that started this version, if any. */
  note?: string;
  /** Claude's one-line summary when it asked for review. */
  summary?: string;
  /** Topic step: the option the user approved (1-based). */
  chosen?: number;
  /** Its files were copied to videos/<id>/versions/ so later work can't overwrite them. */
  frozen?: boolean;
  /** The timestamped notes the user rejected this version with. */
  rejectedWith?: { note: string; marks: TimeMark[] };
}

export interface StepState {
  n: number;
  key: StepKey;
  status: StepStatus;
  versions: StepVersion[];
  currentVersion: number | null;
  /** The user's latest reject note, until a new version answers it. */
  redoNote?: string;
  /** The timestamped notes that came with it. */
  redoMarks?: TimeMark[];
  updated: string;
}

export type StartKind = 'trends' | 'series' | 'lesson' | 'prompt';

export interface StartSource {
  kind: StartKind;
  /** The seed term, the series item, the lesson number or the prompt text. */
  detail: string;
}

export interface VideoState {
  schema: number;
  id: string;
  channel: string;
  title: string;
  start: StartSource;
  created: string;
  updated: string;
  steps: StepState[];
  jobs: JobInfo[];
  /** The built package folder (out/<id>), once built. */
  packagePath: string | null;
  /** Where "Copy to YouTubeVideos" put it, and when. */
  copiedTo?: string;
  copiedAt?: string;
}

export interface ChannelInfo {
  id: string;
  name: string;
  idPattern: string;
  defaultSeed?: string;
}

export interface NewVideoRequest {
  channel: string;
  id: string;
  title: string;
  start: StartSource;
}

export type JobKind = 'voice' | 'captions' | 'music' | 'render' | 'finalize' | 'upload-kit' | 'trend' | 'thumbs' | 'thumb-research' | 'thumb-eval' | 'package' | 'test-sleep';

/** queued: waiting for its turn (GPU jobs run one at a time) · running · done · failed (non-zero exit) · stopped: the process ended without a result (for example killed while the app was closed) · cancelled: by the user or Claude. */
export type JobStatus = 'queued' | 'running' | 'done' | 'failed' | 'stopped' | 'cancelled';

export interface JobInfo {
  id: string;
  /** The video it works on; empty for app-level jobs (a trend run from the Trends screen). */
  video: string;
  step: number;
  kind: JobKind;
  /** Short description, for example "finalize lesson-04, lesson-04-short-01". */
  label: string;
  /** The command line, for the log and for Claude. */
  command: string;
  gpu: boolean;
  /** Jobs that use Ollama themselves (thumbnail evaluation) keep it loaded. */
  usesOllama?: boolean;
  status: JobStatus;
  created: string;
  started?: string;
  ended?: string;
  exitCode?: number | null;
  /** The job runner's process id, recorded at start (cancel stops its whole tree). */
  pid?: number;
  /** Log file, relative to the Video-Creator folder. */
  log: string;
  /** 0 to 1 when the output shows a count like 120/450. */
  progress?: number;
  lastLine?: string;
  note?: string;
}

/** One topic option, as posted by Claude with post_options (videos/<id>/topic/options-v<N>.json). */
export interface TopicOption {
  title: string;
  /** The angle or hook in one line. */
  angle?: string;
  /** Why this one: the evidence (views, outlier ratio, search demand) or the series plan it comes from. */
  why: string;
  /** Trend options: the videos behind the idea (2 or more), with our numbers. */
  evidence?: Evidence[];
  /** Trend options: how crowded it is. */
  competition?: string;
}

export interface Evidence {
  videoId: string;
  title: string;
  channel: string;
  views: number;
  viewsPerHour: number;
  outlierRatio: number | null;
  ageDays: number;
  url: string;
}

export interface Settings {
  /** The Claude Code command, found on PATH unless it's a full path. */
  claudeCommand: string;
  /** Extra arguments for claude, for example ["--permission-mode", "acceptEdits"]. Empty means Claude Code's normal permission prompts. */
  claudeArgs: string[];
  /** YouTube API units the app may use per day (YouTube gives 10,000; the day resets at midnight Pacific). */
  quotaLimit: number;
  /** Who filters, clusters and drafts trend options: the local model, or Claude (the app then hands Claude the table). */
  trendAnalysis: 'local' | 'claude';
  thumbnailAnalysis: 'local' | 'claude';
  ollamaModel: string;
}

export interface QuotaInfo {
  /** The quota day, in Pacific time (when YouTube resets it). */
  day: string;
  used: number;
  limit: number;
  calls: number;
  cacheHits: number;
  hasKey: boolean;
}

/** One video in a trend run, with our numbers. */
export interface TrendRow {
  videoId: string;
  title: string;
  description: string;
  channelId: string;
  channelTitle: string;
  publishedAt: string;
  ageHours: number;
  views: number;
  durationSec: number;
  /** 60 s or less: likely a Short. */
  isShort: boolean;
  /** views ÷ hours since publish. */
  viewsPerHour: number;
  /** Median views of the channel's last 15 uploads (null when not looked up). */
  channelMedian: number | null;
  /** views ÷ channel median. */
  outlierRatio: number | null;
  /** Outlier ratio of 3 or more. */
  flagged: boolean;
  /** Set by the filter: on the seed or not. */
  relevant?: boolean;
  url: string;
}

/** A reference thumbnail: someone else's, for analysis and the mock feed only. Never composited, traced or exported with ours. */
export interface RefThumb {
  videoId: string;
  title: string;
  channel: string;
  views: number;
  outlierRatio: number | null;
  viewsPerHour: number;
  ageDays: number;
  durationSec: number;
  /** Why it was picked: top by views, top by outlier ratio, or both. */
  picked: ('views' | 'outlier')[];
  /** Cached image, relative to the Video-Creator folder (research/references/, git-ignored). */
  image: string;
  url: string;
  /** What the vision model saw. */
  look?: ThumbLook;
}

export interface ThumbLook {
  text: string;
  wordCount: number;
  face: boolean;
  expression?: string;
  colors: string[];
  layout: string;
  focal: string;
}

export interface ThumbResearch {
  id: string;
  topic: string;
  created: string;
  status: 'running' | 'done' | 'failed';
  /** Where the candidates came from: a YouTube search, or an existing trend run (0 units). */
  source: { kind: 'search' | 'trend-run'; trendRun?: string };
  video?: string;
  /** The channel name shown under our cards in the feed. */
  ourChannel?: string;
  references: RefThumb[];
  pattern?: { summary: string; stats: string[]; gaps: string[] };
  /** Our thumbnails shown in the feed (paths relative to the Video-Creator folder). */
  ours: { path: string; label: string; title?: string }[];
  quota: { used: number };
  error?: string;
}

/** The fixed thumbnail rubric. Each criterion is scored 1-10. */
export const RUBRIC = [
  { key: 'readable', name: 'Readable', ask: 'At phone size, the words (or, with no words, the message) read in one glance.' },
  { key: 'contrast', name: 'Contrast', ask: 'Text and subject separate clearly from the background; nothing important is muddy or low-contrast.' },
  { key: 'focus', name: 'Focus', ask: 'One clear focal point; the eye knows where to go; not cluttered.' },
  { key: 'curiosity', name: 'Curiosity', ask: 'Makes a viewer want to know more, honestly (no bait the video does not deliver).' },
  { key: 'matchesTitle', name: 'Matches title', ask: 'Works with the title as a pair: same promise, adds to it rather than repeating it word for word.' },
  { key: 'standsOut', name: 'Stands out in feed', ask: 'Looks different from the usual thumbnails for this topic, so it is noticed in a feed of them.' },
] as const;
export type RubricKey = (typeof RUBRIC)[number]['key'];
export type Scores = Record<RubricKey, number>;

export interface EvalVariant {
  label: string;
  title: string;
  /** long = 16:9 for the video; short = 9:16 for a Short. */
  format: 'long' | 'short';
  /** Snapshot of the image as scored (videos/<id>/thumbs/eval-N/…), and the phone-size copy the model judged readability on. */
  image: string;
  small: string;
  width: number;
  height: number;
  source: string;
  /** Measured from the pixels by the app: RMS luminance contrast (0-1) and mean brightness (0-1). */
  measured: { contrast: number; brightness: number };
  /** The median of the samples, per criterion. */
  scores?: Scores;
  samples?: Scores[];
  total?: number;
  modelNotes?: string;
  /** Rules the app applied on top of the model (for example the measured-contrast cap). */
  adjustments?: string[];
  claude?: { notes: string; verdict?: 'keep' | 'revise' | 'drop' };
}

export interface ThumbEval {
  id: string;
  round: number;
  video?: string;
  created: string;
  status: 'running' | 'done' | 'failed';
  analysis: 'local' | 'claude';
  research?: string;
  variants: EvalVariant[];
  /** Totals of the same labels in the round before, to show the change. */
  previous?: Record<string, number>;
  claudeSummary?: string;
  error?: string;
}

export interface PackageFile {
  /** video, srt, kit, thumb (long-video variant), short-video, short-srt, short-kit, short-thumb, checklist */
  role: string;
  /** Path inside the package folder. */
  path: string;
  /** Where it was copied from (relative to the Video-Creator folder). */
  source: string;
  bytes: number;
  short?: string;
}

export interface CheckItem {
  /** What it is about: "video", "kit", "thumbnails", or a Short's id. */
  area: string;
  check: string;
  result: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface PackageRecord {
  video: string;
  version: number;
  built: string;
  /** The package folder, relative to the Video-Creator folder (out/<id>). */
  root: string;
  files: PackageFile[];
  checklist: CheckItem[];
  counts: { pass: number; warn: number; fail: number };
}

export interface AbEntry {
  video: string;
  channel: string;
  title: string;
  /** The day the test ended (or was given up on). */
  date: string;
  variants: { label: string; file: string; score?: number }[];
  winner: string | 'no result';
  /** YouTube's share of watch time for the winner, if shown. */
  share?: string;
  note?: string;
  entered: string;
}

export interface TrendCluster {
  name: string;
  summary: string;
  videoIds: string[];
}

export interface TrendRun {
  id: string;
  seed: string;
  variants: string[];
  windowDays: 7 | 30;
  created: string;
  status: 'running' | 'done' | 'failed' | 'needs-claude';
  /** The video whose step 1 gets the options, when the run was started for one. */
  video?: string;
  analysis: 'local' | 'claude';
  quota: { used: number; cacheHits: number };
  counts: { results: number; relevant: number; channels: number };
  clusters: TrendCluster[];
  options: TopicOption[];
  /** Options the model drafted that failed our checks (fewer than 2 evidence videos, unknown ids). */
  dropped: { title: string; reason: string }[];
  error?: string;
}

export interface OptionsFile {
  video: string;
  version: number;
  created: string;
  options: TopicOption[];
}

export type TerminalStatus = 'starting' | 'running' | 'exited' | 'failed';

export interface TerminalInfo {
  status: TerminalStatus;
  /** Recent output, replayed when the terminal panel opens. */
  buffer: string;
  detail?: string;
}

export type ActionResult = { ok: true } | { ok: false; error: string };

/** 272.4 -> "4:32.4" (tenths only when asked). */
export function fmtTime(sec: number, tenths = false): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${m}:${(tenths ? r.toFixed(1) : String(Math.floor(r))).padStart(tenths ? 4 : 2, '0')}`;
}

/** The chunk covering a time; a time in the silence after a chunk belongs to that chunk. */
export function chunkAt(chunks: ChunkInfo[], t: number): ChunkInfo | undefined {
  let hit: ChunkInfo | undefined;
  for (const c of chunks) if (c.start <= t) hit = c;
  return hit;
}

/** The step the video is on: the first step that isn't approved (null when all are). */
export const currentStep = (v: VideoState): StepState | null => v.steps.find((s) => s.status !== 'approved') ?? null;

export const STATUS_LABEL: Record<StepStatus, string> = {
  waiting: 'Waiting',
  working: 'Working',
  'needs-review': 'Needs review',
  approved: 'Approved',
  redo: 'Redo',
};

/** What the preload script exposes to the UI as window.api. */
export interface Api {
  listChannels(): Promise<ChannelInfo[]>;
  listVideos(): Promise<VideoState[]>;
  getVideo(id: string): Promise<VideoState | null>;
  suggestId(channel: string, start: StartKind): Promise<string>;
  createVideo(req: NewVideoRequest): Promise<{ ok: true; video: VideoState } | { ok: false; error: string }>;
  onVideosChanged(cb: () => void): () => void;
  /** Reads a text output (json, md, txt, srt) inside the Video-Creator folder. */
  readText(relPath: string): Promise<string | null>;
  approveStep(id: string, step: number, chosen?: number): Promise<ActionResult>;
  rejectStep(id: string, step: number, note: string, marks?: TimeMark[]): Promise<ActionResult>;
  terminalAttach(): Promise<TerminalInfo>;
  terminalWrite(data: string): void;
  terminalResize(cols: number, rows: number): void;
  terminalRestart(): Promise<void>;
  onTerminalData(cb: (data: string) => void): () => void;
  onTerminalStatus(cb: (info: Omit<TerminalInfo, 'buffer'>) => void): () => void;
  listJobs(): Promise<JobInfo[]>;
  jobLog(jobId: string, lines?: number): Promise<string>;
  cancelJob(jobId: string): Promise<ActionResult>;
  onJobUpdate(cb: (job: JobInfo) => void): () => void;
  getSettings(): Promise<Settings & { keyHint: string | null; envFileHasKey: boolean }>;
  saveSettings(patch: Partial<Settings>): Promise<ActionResult>;
  setYoutubeKey(key: string | null): Promise<ActionResult>;
  quota(): Promise<QuotaInfo>;
  listTrendRuns(): Promise<TrendRun[]>;
  listThumbResearch(): Promise<ThumbResearch[]>;
  getThumbResearch(id: string): Promise<ThumbResearch | null>;
  startThumbResearch(topic: string, trendRun?: string): Promise<{ ok: true; jobId: string; researchId: string } | { ok: false; error: string }>;
  getTrendRun(id: string): Promise<{ run: TrendRun; rows: TrendRow[] } | null>;
  startTrendRun(seed: string, windowDays: 7 | 30, variants: string[]): Promise<{ ok: true; jobId: string; runId: string } | { ok: false; error: string }>;
  onTrendsChanged(cb: () => void): () => void;
  onThumbsChanged(cb: () => void): () => void;
  copyPackage(id: string, replace: boolean): Promise<{ ok: true; to: string } | { ok: false; error: string; exists?: string }>;
  abLog(): Promise<AbEntry[]>;
  saveAbEntry(entry: Omit<AbEntry, 'entered' | 'channel' | 'title'>): Promise<ActionResult>;
  abCandidates(): Promise<{ video: string; title: string; channel: string; variants: { label: string; file: string; score?: number }[] }[]>;
  openExternal(url: string): void;
}
