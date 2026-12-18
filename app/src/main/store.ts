// Video state on disk: videos/<id>/state.json, one per video. The main process is the only writer.
// Writes go to a temp file first and are then renamed over the old one, so a crash mid-write
// never leaves a half-written state.json.
import fs from 'node:fs';
import path from 'node:path';
import { STATE_SCHEMA, STEPS, type ChannelInfo, type NewVideoRequest, type StartKind, type VideoState } from '../shared/types';

/** The Video-Creator folder (app/ sits inside it). Override with VIDEO_CREATOR_ROOT. */
export const repoRoot = process.env.VIDEO_CREATOR_ROOT ?? path.resolve(__dirname, '../../..');
export const videosDir = path.join(repoRoot, 'videos');

interface ChannelProfile extends ChannelInfo {
  studio: { src: string };
}

export function loadChannels(): ChannelProfile[] {
  const dir = path.join(repoRoot, 'channels');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as ChannelProfile)
    .sort((a, b) => a.name.localeCompare(b.name));
}

const stateFile = (id: string) => path.join(videosDir, id, 'state.json');

export function readVideo(id: string): VideoState | null {
  try {
    return JSON.parse(fs.readFileSync(stateFile(id), 'utf8')) as VideoState;
  } catch {
    return null;
  }
}

export function listVideos(): VideoState[] {
  if (!fs.existsSync(videosDir)) return [];
  return fs
    .readdirSync(videosDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => readVideo(d.name))
    .filter((v): v is VideoState => v !== null)
    .sort((a, b) => b.updated.localeCompare(a.updated));
}

export function writeVideo(v: VideoState): void {
  const file = stateFile(v.id);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(v, null, 2) + '\n');
  fs.renameSync(tmp, file);
}

const ID_SHAPE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Ids already used by a channel: its studio script files (published or in progress) and its videos/ folders. */
function usedIds(ch: ChannelProfile): Set<string> {
  const scriptDir = path.join(repoRoot, ch.studio.src, 'script');
  const fromStudio = fs.existsSync(scriptDir) ? fs.readdirSync(scriptDir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')) : [];
  const fromVideos = listVideos().map((v) => v.id);
  return new Set([...fromStudio, ...fromVideos]);
}

const highest = (ids: Iterable<string>, re: RegExp) => Math.max(0, ...[...ids].map((id) => Number(id.match(re)?.[1] ?? 0)));

/** A free id that matches the channel's naming: the next lesson-NN, or the next video-NN. */
export function suggestId(channelId: string, _start: StartKind): string {
  const ch = loadChannels().find((c) => c.id === channelId);
  if (!ch) throw new Error(`Unknown channel ${channelId}`);
  const used = usedIds(ch);
  const pad = (n: number) => String(n).padStart(2, '0');
  if (channelId === 'night-classroom') return `lesson-${pad(highest(used, /^lesson-(\d+)$/) + 1)}`;
  return `video-${pad(highest(used, /^video-(\d+)$/) + 1)}`;
}

export function createVideo(req: NewVideoRequest): { ok: true; video: VideoState } | { ok: false; error: string } {
  const ch = loadChannels().find((c) => c.id === req.channel);
  if (!ch) return { ok: false, error: `Unknown channel "${req.channel}".` };
  const id = req.id.trim();
  if (!ID_SHAPE.test(id)) return { ok: false, error: 'Use lowercase letters, numbers and single dashes, like lesson-04 or video-17.' };
  if (!new RegExp(ch.idPattern).test(id)) return { ok: false, error: `${ch.name} ids must match ${ch.idPattern} (for example ${suggestId(ch.id, req.start.kind)}).` };
  if (usedIds(ch).has(id)) return { ok: false, error: `${id} is already used (a studio script or a video with that id exists).` };
  if (!req.start.detail.trim()) return { ok: false, error: 'Say what to start from: a seed term, a series item, a lesson or a prompt.' };

  const now = new Date().toISOString();
  const video: VideoState = {
    schema: STATE_SCHEMA,
    id,
    channel: ch.id,
    title: req.title.trim() || id,
    start: { kind: req.start.kind, detail: req.start.detail.trim() },
    created: now,
    updated: now,
    steps: STEPS.map((s) => ({ n: s.n, key: s.key, status: 'waiting', versions: [], currentVersion: null, updated: now })),
    jobs: [],
    packagePath: null,
  };
  writeVideo(video);
  return { ok: true, video };
}
