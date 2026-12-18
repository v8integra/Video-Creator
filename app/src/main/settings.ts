// App settings: <userData>/settings.json, outside the repo. Missing keys fall back to the defaults.
// Secrets (the YouTube API key) are not here: see secrets.ts.
import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import type { Settings } from '../shared/types';

const DEFAULTS: Settings = {
  claudeCommand: 'claude',
  claudeArgs: [],
  quotaLimit: 3000,
  trendAnalysis: 'local',
  thumbnailAnalysis: 'local',
  ollamaModel: 'qwen3.5:9b',
};

export const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

function readFile(): Partial<Settings> {
  try {
    return JSON.parse(fs.readFileSync(settingsFile(), 'utf8')) as Partial<Settings>;
  } catch {
    return {};
  }
}

export function loadSettings(): Settings {
  let s: Settings = { ...DEFAULTS, ...readFile() };
  // For tests: VIDEO_CREATOR_CLAUDE='["cmd.exe","/k"]' runs another program in place of claude,
  // and VIDEO_CREATOR_QUOTA_LIMIT overrides the daily limit.
  if (process.env.VIDEO_CREATOR_CLAUDE) {
    const [cmd, ...args] = JSON.parse(process.env.VIDEO_CREATOR_CLAUDE) as string[];
    s = { ...s, claudeCommand: cmd, claudeArgs: args };
  }
  if (process.env.VIDEO_CREATOR_QUOTA_LIMIT) s = { ...s, quotaLimit: Number(process.env.VIDEO_CREATOR_QUOTA_LIMIT) };
  return s;
}

/** Saves the changed settings (only known keys, checked). */
export function saveSettings(patch: Partial<Settings>): Settings {
  const cur = { ...DEFAULTS, ...readFile() };
  if (patch.quotaLimit !== undefined) {
    const n = Math.round(Number(patch.quotaLimit));
    if (!(n >= 100 && n <= 10000)) throw new Error('The quota limit is between 100 and 10,000 units a day (YouTube gives 10,000).');
    cur.quotaLimit = n;
  }
  for (const k of ['trendAnalysis', 'thumbnailAnalysis'] as const) {
    if (patch[k] !== undefined) {
      if (patch[k] !== 'local' && patch[k] !== 'claude') throw new Error(`${k} is local or claude.`);
      cur[k] = patch[k];
    }
  }
  if (patch.ollamaModel !== undefined) cur.ollamaModel = String(patch.ollamaModel).trim() || DEFAULTS.ollamaModel;
  if (patch.claudeArgs !== undefined) cur.claudeArgs = patch.claudeArgs.map(String);
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(cur, null, 2) + '\n');
  return loadSettings();
}
