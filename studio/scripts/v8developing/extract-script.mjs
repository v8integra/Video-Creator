// Reads the series brief (the one source of truth for narration) and writes
// src/script/<id>.json with each scene's narration and visual notes.
// Run: npm run script            (every id in the briefs)
//      npm run script -- short-06  (only these ids; the others' JSON is left alone)
// Briefs: the series brief and any "Shorts Brief …" file, next to the project or in completed/.
import fs from 'node:fs';
import path from 'node:path';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const only = process.argv.slice(2);
const dirs = [briefsDir, path.resolve(briefsDir, 'completed')].filter((d) => fs.existsSync(d));
const briefs = dirs.flatMap((d) =>
  fs.readdirSync(d).filter((f) => f.endsWith('.md') && (f.includes('Video Series Brief') || f.startsWith('Shorts Brief') || /^Video \d+ Brief/.test(f))).map((f) => path.join(d, f)),
);
if (!briefs.length) throw new Error('Could not find the series brief or a Shorts brief.');
const lines = briefs.flatMap((b) => fs.readFileSync(b, 'utf8').split(/\r?\n/));

const cells = (l) => l.split('|').slice(1, -1).map((c) => c.trim());
const out = {};
let current = null;

for (const line of lines) {
  const video = line.match(/^## Video (\d+) · (.+)$/);
  if (video) {
    current = { id: `video-${video[1].padStart(2, '0')}`, title: video[2], scenes: [] };
    out[current.id] = current;
    continue;
  }
  if (/^## Shorts/.test(line)) {
    current = 'shorts';
    continue;
  }
  if (/^## /.test(line)) current = null;
  if (!current || !line.startsWith('| ')) continue;

  const c = cells(line);
  if (current === 'shorts') {
    const m = c[0].match(/^(\d+) · (.+)$/);
    if (!m) continue;
    const id = `short-${m[1].padStart(2, '0')}`;
    out[id] = {
      id,
      title: m[2],
      hook: c[1].replace(/^"|"$/g, ''),
      pointsTo: c[4],
      scenes: [{ n: 1, narration: c[2], visuals: c[3] }],
    };
  } else if (/^\d+$/.test(c[0])) {
    current.scenes.push({ n: Number(c[0]), narration: c[2], visuals: c[3] });
  }
}

const dir = path.join(chSrc, 'script');
fs.mkdirSync(dir, { recursive: true });
for (const s of Object.values(out).filter((x) => !only.length || only.includes(x.id))) {
  fs.writeFileSync(path.join(dir, `${s.id}.json`), JSON.stringify(s, null, 2) + '\n');
  const words = s.scenes.reduce((a, sc) => a + sc.narration.split(/\s+/).length, 0);
  console.log(`${s.id}: ${s.scenes.length} scenes, ${words} words`);
}
