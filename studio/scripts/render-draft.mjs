// Draft render for review (step 5): out/<id>/<id>-draft.mp4 at half size, with no loudness pass and
// no captions file. Fast to make and good enough to judge timing, scenes and audio. finalize.mjs makes
// the real upload file.
//
//   npm run render-draft -- lesson-04 lesson-04-short-01
//   npm run render-draft -- lesson-04 --scale=1      (full size)
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { channelFor, studioRoot } from './lib/channels.mjs';

const argv = process.argv.slice(2);
const ids = argv.filter((a) => !a.startsWith('--'));
const scale = argv.find((a) => a.startsWith('--scale='))?.slice(8) ?? '0.5';
if (!ids.length) {
  console.log('Usage: npm run render-draft -- <id> [<id> …] [--scale=0.5]');
  process.exit(1);
}
for (const id of ids) {
  const ch = await channelFor(id);
  const comp = ch.conv.compositionFor(id);
  const dir = path.join(studioRoot, 'out', id);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${id}-draft.mp4`);
  console.log(`${id}: rendering ${comp} at scale ${scale}…`);
  execSync(`npx remotion render ${comp} "${file}" --scale=${scale}`, { cwd: studioRoot, stdio: 'inherit' });
  console.log(`${id}: done -> ${path.relative(studioRoot, file)}`);
}
