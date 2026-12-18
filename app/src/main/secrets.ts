// The YouTube API key, encrypted with Electron safeStorage (Windows DPAPI: only this Windows user can
// decrypt it) in <userData>/secrets.json. It never goes into the repo, settings.json, logs, job files,
// Claude's environment or any tool result.
import fs from 'node:fs';
import path from 'node:path';
import { app, safeStorage } from 'electron';
import { repoRoot } from './store';

const file = () => path.join(app.getPath('userData'), 'secrets.json');

function read(): Record<string, string> {
  try {
    return JSON.parse(fs.readFileSync(file(), 'utf8')) as Record<string, string>;
  } catch {
    return {};
  }
}

export function getYoutubeKey(): string | null {
  const enc = read().youtubeApiKey;
  if (!enc || !safeStorage.isEncryptionAvailable()) return null;
  try {
    return safeStorage.decryptString(Buffer.from(enc, 'base64'));
  } catch {
    return null;
  }
}

export function setYoutubeKey(key: string | null) {
  const all = read();
  if (key === null) delete all.youtubeApiKey;
  else {
    const k = key.trim();
    if (!/^[A-Za-z0-9_-]{30,60}$/.test(k)) throw new Error("That doesn't look like a YouTube Data API key.");
    if (!safeStorage.isEncryptionAvailable()) throw new Error('Windows encryption (safeStorage) is not available, so the key can\'t be stored safely.');
    all.youtubeApiKey = safeStorage.encryptString(k).toString('base64');
  }
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(all, null, 2) + '\n');
}

/** "(...last 4)" for the Settings screen; never the key itself. */
export const keyHint = () => {
  const k = getYoutubeKey();
  return k ? `…${k.slice(-4)}` : null;
};

/**
 * First run: if no key is stored yet and the project's .env has YOUTUBE_API_KEY, store it encrypted.
 * The .env file itself is left alone; the Settings screen suggests deleting it, since Claude Code
 * in the app can read any file in the folder.
 */
export function importKeyFromEnv(): 'imported' | 'already-stored' | 'none' {
  if (getYoutubeKey()) return 'already-stored';
  try {
    const text = fs.readFileSync(path.join(repoRoot, '.env'), 'utf8');
    const m = text.match(/^\s*YOUTUBE_API_KEY\s*=\s*["']?([^"'\s#]+)/m);
    if (!m) return 'none';
    setYoutubeKey(m[1]);
    return 'imported';
  } catch {
    return 'none';
  }
}

export const envFileHasKey = () => {
  try {
    return /^\s*YOUTUBE_API_KEY\s*=/m.test(fs.readFileSync(path.join(repoRoot, '.env'), 'utf8'));
  } catch {
    return false;
  }
};
