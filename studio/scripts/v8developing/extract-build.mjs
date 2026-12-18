// Reads every "Build-Along #N Brief …" next to this project and writes:
//   src/script/build-0N.json            parts and scenes (narration + visual notes)
//   src/script/build-0N-short-0M.json   each Short (hook, narration, visuals)
// Run: npm run script:build
import fs from 'node:fs';
import path from 'node:path';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const parent = briefsDir;
const outDir = path.join(chSrc, 'script');
const pad = (n) => String(n).padStart(2, '0');
const cells = (l) => l.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(' | ').map((c) => c.trim());

for (const file of fs.readdirSync(parent).filter((f) => /^Build-Along (#\d+|Test) Brief.*\.md$/.test(f))) {
  const n = file.includes('Test Brief') ? 0 : Number(file.match(/#(\d+)/)[1]);
  const id = file.includes('Test Brief') ? 'build-test' : `build-${pad(n)}`;
  const lines = fs.readFileSync(path.join(parent, file), 'utf8').split(/\r?\n/);
  const titleLine = lines.find((l) => /^\*\*.+\*\* · Build-Along/.test(l)) ?? '';
  const script = { id, number: n, title: titleLine.match(/^\*\*(.+?)\*\*/)?.[1] ?? '', parts: [], scenes: [] };
  const shorts = [];
  let part = 0;
  let inShorts = false;
  for (const line of lines) {
    const p = line.match(/^### Part (\d+) · (.+?) \(/);
    if (p) {
      part = Number(p[1]);
      script.parts.push({ n: part, title: p[2] });
      continue;
    }
    if (/^## Shorts/.test(line)) {
      inShorts = true;
      part = 0;
      continue;
    }
    if (/^## /.test(line)) {
      inShorts = false;
      part = 0;
    }
    if (!line.startsWith('| ')) continue;
    const c = cells(line);
    if (part && /^\d+$/.test(c[0])) script.scenes.push({ n: Number(c[0]), part, narration: c[1], visuals: c[2] });
    else if (inShorts) {
      const m = c[0].match(/^(\d+) · (.+)$/);
      if (m && c.length >= 4) shorts.push({ id: `${id}-short-${pad(Number(m[1]))}`, title: m[2], hook: c[1].replace(/^"|"$/g, ''), pointsTo: id, scenes: [{ n: 1, narration: c[2], visuals: c[3] }] });
    }
  }
  fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(script, null, 2) + '\n');
  const words = script.scenes.reduce((a, s) => a + s.narration.split(/\s+/).length, 0);
  console.log(`${id}: ${script.scenes.length} scenes in ${script.parts.length} parts, ${words} words`);
  for (const s of shorts) {
    fs.writeFileSync(path.join(outDir, `${s.id}.json`), JSON.stringify(s, null, 2) + '\n');
    console.log(`  ${s.id}: ${s.scenes[0].narration.split(/\s+/).length} words`);
  }
}
