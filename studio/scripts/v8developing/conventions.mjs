// V8developing id conventions, used through lib/channels.mjs by every shared pipeline script.
// Ids: video-NN, short-NN, build-NN(-short-NN), build-<name>, special-<name>, short-<name>-N.
import fs from 'node:fs';
import path from 'node:path';

const lead = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../src/channels/v8developing/lead-in.json'), 'utf8'));

/** Shorts: short-NN, short-<name>-N and build-NN-short-NN. */
export const isShort = (id) => id.includes('short-');

/** Lead-in frames before the first word of a long video (src/lead-in.json); 0 for Shorts and videos rendered before the lead-in existed. */
export const leadFrames = (id) => (id.includes('short') || lead.finished.includes(id.split('@')[0]) ? 0 : lead.frames);
export const leadSeconds = (id) => leadFrames(id) / lead.fps;

/** Seconds held after the last scene; must match Root.tsx (long videos) and SHORT_END (Shorts). */
export const holdSeconds = (id) => (id.includes('short-') ? 2.5 : 10);

/** Folder under public/audio for an id's scene clips: video-01 -> v01, short-agents-1 -> sagents-1, special-agents -> special-agents. */
export const audioSub = (id) => id.replace('video-', 'v').replace('short-', 's');

// Ids whose composition name doesn't follow the rules below.
const IRREGULAR = {
  'build-rec2': 'BuildRec2',
  'build-rec2-header': 'BuildRec2Header',
  'special-mcp': 'VideoMCP',
  'special-evals': 'VideoEvals',
  'special-claude-code': 'VideoClaudeCode',
  'special-agents': 'VideoAgents',
  'short-mcp-1': 'ShortMCP1',
  'short-mcp-2': 'ShortMCP2',
  'short-evals-1': 'ShortEvals1',
  'short-evals-2': 'ShortEvals2',
  'short-agents-1': 'ShortAgents1',
  'short-agents-2': 'ShortAgents2',
  'short-cc-1': 'ShortCC1',
  'short-cc-2': 'ShortCC2',
};

const pascal = (s) => s.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');

/** Composition id for a video id: video-01 -> Video01, short-12 -> Short12, build-01-short-02 -> Build01Short02, build-test -> BuildTest. */
export const compositionFor = (id) => IRREGULAR[id] ?? pascal(id);

/** Video id for a composition id (the inverse of compositionFor). */
export const idForComposition = (comp) => {
  const irregular = Object.entries(IRREGULAR).find(([, c]) => c === comp);
  if (irregular) return irregular[0];
  if (/^Build\d+Short\d+$/.test(comp)) return comp.replace(/^Build(\d+)Short(\d+)$/, 'build-$1-short-$2');
  return comp.replace(/([a-z])([A-Z0-9])/g, '$1-$2').replace(/(\d)([A-Z])/g, '$1-$2').toLowerCase();
};
