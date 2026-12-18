// Reads a channel's briefs (the one source of truth for narration) and writes script/<id>.json
// files into that channel's src. Brief formats differ per channel, so each channel has its own
// parser in scripts/<channel>/extract-script.mjs; this picks the right one.
//
//   npm run script -- --channel=ntc             every Learn to Code lesson brief
//   npm run script -- --channel=v8              every V8developing series and Shorts brief
//   npm run script -- short-06 short-07         only these ids (channel from the ids; the others' JSON is left alone)
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { channelArg, channelFor, channelNamed } from './lib/channels.mjs';

const argv = process.argv.slice(2);
const ids = argv.filter((a) => !a.startsWith('--'));
const name = channelArg(argv);
if (!name && !ids.length) {
  console.log('Usage: npm run script -- --channel=<v8|ntc>  |  npm run script -- <id> [<id> …]');
  process.exit(1);
}
const ch = name ? await channelNamed(name) : await channelFor(ids[0]);
for (const id of ids) if ((await channelFor(id)).id !== ch.id) throw new Error(`${id} isn't a ${ch.name} id; run each channel separately.`);
const r = spawnSync(process.execPath, [path.join(import.meta.dirname, ch.id, 'extract-script.mjs'), ...ids], { stdio: 'inherit' });
process.exit(r.status ?? 1);
