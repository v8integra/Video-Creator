// Writes out/<id>/<id>-youtube.txt for each id: title, description with chapters from the real
// voice timings, sources, tags, playlist, thumbnails, upload settings and the AI-disclosure answers.
// Kit layouts differ per channel, so each channel has its own builder in
// scripts/<channel>/upload-kit.mjs; this groups the ids by channel and runs the right one.
//
//   npm run upload-kit -- lesson-03 lesson-03-short-01 special-agents
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { channelFor } from './lib/channels.mjs';

const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!ids.length) {
  console.log('Usage: npm run upload-kit -- <id> [<id> …]');
  process.exit(1);
}
const groups = new Map();
for (const id of ids) {
  const ch = await channelFor(id);
  groups.set(ch.id, [...(groups.get(ch.id) ?? []), id]);
}
for (const [chId, list] of groups) {
  const r = spawnSync(process.execPath, [path.join(import.meta.dirname, chId, 'upload-kit.mjs'), ...list], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
