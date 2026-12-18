// App settings: <userData>/settings.json, outside the repo (later slices add the API key via
// safeStorage, model choices, paths and the quota limit). Missing keys fall back to the defaults.
import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';

export interface Settings {
  /** The Claude Code command, found on PATH unless it's a full path. */
  claudeCommand: string;
  /** Extra arguments for claude, for example ["--permission-mode", "acceptEdits"]. Empty means Claude Code's normal permission prompts. */
  claudeArgs: string[];
}

const DEFAULTS: Settings = { claudeCommand: 'claude', claudeArgs: [] };

export const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

export function loadSettings(): Settings {
  let s: Settings;
  try {
    s = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(settingsFile(), 'utf8')) };
  } catch {
    s = { ...DEFAULTS };
  }
  // For tests: VIDEO_CREATOR_CLAUDE='["cmd.exe","/k"]' runs another program in place of claude.
  if (process.env.VIDEO_CREATOR_CLAUDE) {
    const [cmd, ...args] = JSON.parse(process.env.VIDEO_CREATOR_CLAUDE) as string[];
    s = { ...s, claudeCommand: cmd, claudeArgs: args };
  }
  return s;
}
