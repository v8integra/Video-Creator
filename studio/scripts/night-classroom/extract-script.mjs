// Reads every "Learn to Code · Lesson N Brief …" next to this project (the one source of
// truth for narration) and writes, per lesson:
//   src/script/lesson-0N.json            parts and scenes (narration + visual notes)
//   src/script/lesson-0N-short-0M.json   each Short (hook, narration, visuals)
// Run: npm run script -- --channel=ntc          (every lesson)
//      npm run script -- lesson-04 lesson-04-short-01   (only these ids; the others' JSON is left alone)
import fs from 'node:fs';
import path from 'node:path';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/night-classroom.json.
const ch = await channelNamed('night-classroom');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const parent = briefsDir;
const outDir = path.join(chSrc, 'script');
const only = process.argv.slice(2);
const wanted = (id) => !only.length || only.includes(id);
fs.mkdirSync(outDir, { recursive: true });

const cells = (l) => l.split(' | ').map((c, i, a) => (i === 0 ? c.replace(/^\|\s*/, '') : i === a.length - 1 ? c.replace(/\s*\|$/, '') : c).trim());
const pad = (n) => String(n).padStart(2, '0');

const briefs = fs.readdirSync(parent).filter((f) => /^Learn to Code · Lesson \d+ Brief.*\.md$/.test(f));
if (!briefs.length) throw new Error('No "Learn to Code · Lesson N Brief" files found next to the project.');

for (const file of briefs) {
  const n = Number(file.match(/Lesson (\d+)/)[1]);
  const id = `lesson-${pad(n)}`;
  const lines = fs.readFileSync(path.join(parent, file), 'utf8').split(/\r?\n/);
  const titleLine = lines.find((l) => /^\*\*.+\*\* · /.test(l)) ?? '';
  const lesson = { id, number: n, title: titleLine.match(/^\*\*(.+?)\*\*/)?.[1] ?? '', parts: [], scenes: [] };
  const shorts = [];
  let part = 0;
  let inShorts = false;

  for (const line of lines) {
    const p = line.match(/^### Part (\d+) · (.+?) \(/);
    if (p) {
      part = Number(p[1]);
      lesson.parts.push({ n: part, title: p[2] });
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
    if (part && /^\d+$/.test(c[0])) {
      lesson.scenes.push({ n: Number(c[0]), part, narration: c[1], visuals: c[2] });
    } else if (inShorts) {
      const m = c[0].match(/^(\d+) · (.+?)(?: \(([^)]+)\))?$/);
      if (!m) continue;
      shorts.push({
        id: `${id}-short-${pad(Number(m[1]))}`,
        title: m[2],
        day: m[3] ?? '',
        hook: c[1].replace(/^"|"$/g, ''),
        pointsTo: id,
        scenes: [{ n: 1, part: 1, narration: c[2], visuals: c[3] }],
      });
    }
  }

  if (wanted(id)) {
    fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(lesson, null, 2) + '\n');
    const words = lesson.scenes.reduce((a, s) => a + s.narration.split(/\s+/).length, 0);
    console.log(`${id}: ${lesson.scenes.length} scenes in ${lesson.parts.length} parts, ${words} words`);
  }
  for (const s of shorts.filter((x) => wanted(x.id))) {
    fs.writeFileSync(path.join(outDir, `${s.id}.json`), JSON.stringify(s, null, 2) + '\n');
    console.log(`  ${s.id}: ${s.scenes[0].narration.split(/\s+/).length} words`);
  }
}
