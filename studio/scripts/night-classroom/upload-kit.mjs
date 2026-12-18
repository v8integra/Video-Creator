// Writes out/<id>/<id>-youtube.txt from the lesson brief: title, the description template
// with the practice checklist pasted in and chapter times filled from the real voice
// timings, tags, playlist, thumbnail and upload settings. Shorts get a short kit.
//
//   npm run upload-kit -- lesson-01 lesson-01-short-01 lesson-01-short-02
import fs from 'node:fs';
import path from 'node:path';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/night-classroom');
const briefsDir = path.resolve(root, '../../The-Night-Classroom');
const parent = briefsDir;
const FPS = 30;
const SCENE_PAD = 0.5;
// Quiet beat before the first word of a long lesson (Shorts start on the hook). Must match LEAD_IN_SECONDS in src/templates/Lesson.tsx.
const leadFor = (id) => (id.includes('-short-') ? 0 : Math.round(0.75 * 30) / 30);
const timings = JSON.parse(fs.readFileSync(path.join(chSrc, 'script/timings.json'), 'utf8'));
const stamp = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const AI_USE = `- AI use (Studio asks four questions): answer No to all four.
  - Real person appears to say or do something they didn't: No. The narration is an AI clone of my own voice (voice-bench with Qwen3-TTS, run locally), reading my own script. YouTube lists using a clone of your own voice as not needing disclosure.
  - Altered footage of a real event or place: No. There's no real footage.
  - Realistic-looking scene that didn't happen: No. These are clearly animated graphics and original mock-ups.
  - Music that's the main focus: No. It's a quiet background pad.`;

const briefFor = (n) => {
  const f = fs.readdirSync(parent).find((x) => new RegExp(`^Learn to Code · Lesson ${n} Brief`).test(x));
  if (!f) throw new Error(`No brief for lesson ${n}`);
  // Briefs may arrive with Windows line endings; the parsing below expects \n.
  return fs.readFileSync(path.join(parent, f), 'utf8').replace(/\r\n/g, '\n');
};
const field = (brief, name) => brief.match(new RegExp(`^\\| ${name} \\| (.+) \\|$`, 'm'))?.[1] ?? '';

function lessonKit(id) {
  const n = Number(id.split('-')[1]);
  const brief = briefFor(n);
  const script = JSON.parse(fs.readFileSync(path.join(chSrc, 'script', `${id}.json`), 'utf8'));
  // Real start time of each part, from the voice clip lengths.
  const partStart = {};
  let t = leadFor(id);
  for (const s of timings[id]) {
    const scene = script.scenes.find((x) => x.n === s.n);
    if (partStart[scene.part] === undefined) partStart[scene.part] = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
  }
  const template = brief.match(/\*\*Description template\*\*\s*```\s*\n([\s\S]*?)```/)[1];
  // YouTube shows backticks literally, so drop the Markdown code marks.
  const checklist = brief.match(/\*\*Checklist[^\n]*\n\n([\s\S]*?)\n\n/)[1].replace(/`/g, '');
  let chapterIndex = 0;
  const description = template
    .replace('<paste the checklist from the brief>', checklist)
    .split('\n')
    .map((line) => {
      const m = line.match(/^(\d+:\d\d) (.+)$/);
      if (!m) return line;
      chapterIndex += 1;
      return `${stamp(partStart[chapterIndex] ?? 0)} ${m[2]}`;
    })
    .join('\n')
    .trimEnd();
  return `TITLE
${field(brief, 'Title')}

DESCRIPTION
${description}

TAGS
${field(brief, 'Tags')}

PLAYLIST
${field(brief, 'Playlist')}

UPLOAD SETTINGS
- Thumbnail: out/${id}/${id}-thumb.png
- Audience: No, it's not made for kids
${AI_USE}
- Subtitles: upload out/${id}/${id}.srt (English)
- Before publishing: replace <link> with the course repo link (also on the end card).
`;
}

function shortKit(id) {
  const s = JSON.parse(fs.readFileSync(path.join(chSrc, 'script', `${id}.json`), 'utf8'));
  const lesson = JSON.parse(fs.readFileSync(path.join(chSrc, 'script', `${s.pointsTo}.json`), 'utf8'));
  const first = s.scenes[0].narration.split(/(?<=[.?!])\s+/)[0];
  return `TITLE
${s.hook}

DESCRIPTION
${first}

Full lesson: The Night Classroom · Learn to Code · Lesson ${lesson.number}: ${lesson.title}
<link to Lesson ${lesson.number}>

#Shorts #LearnToCode #TheNightClassroom

UPLOAD SETTINGS
- Upload out/${id}/${id}.mp4 as a Short. Captions are burned in, so no .srt is needed.
- Release: ${s.day || 'see the brief'}${fs.existsSync(path.join(root, 'out', id, `${id}-thumb.png`)) ? `\n- Cover: out/${id}/${id}-thumb.png (set it as the thumbnail if the upload screen offers a custom image; otherwise pick the closest frame)` : ''}
- Audience: No, it's not made for kids
${AI_USE}
- In Studio, link the Short to Lesson ${lesson.number} as its related video.
`;
}

for (const id of process.argv.slice(2)) {
  const text = id.includes('-short-') ? shortKit(id) : lessonKit(id);
  fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
  fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), text);
  console.log(`${id}: out/${id}/${id}-youtube.txt`);
}
