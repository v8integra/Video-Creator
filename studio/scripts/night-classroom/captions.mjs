// Builds captions from the script text and the voice's own sentence timings, so
// every word is spelled exactly as written (CLAUDE.md, RAG, evals…) with no
// speech-to-text guessing.
//
//   npm run captions -- video-01     -> public/captions/video-01.srt and .json
//
// Within a sentence, time is shared out by character count, which tracks speech
// closely enough for captions.
import fs from 'node:fs';
import path from 'node:path';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/night-classroom');
const briefsDir = path.resolve(root, '../../The-Night-Classroom');
const FPS = 30;
const SCENE_PAD = 0.5; // must match SCENE_PAD_SECONDS in src/script/load.ts
// Quiet beat before the first word of a long lesson (Shorts start on the hook). Must match LEAD_IN_SECONDS in src/templates/Lesson.tsx.
const leadFor = (id) => (id.includes('-short-') ? 0 : Math.round(0.75 * 30) / 30);
const MAX_LINE = 42;
const MAX_LINES = 2;

const timings = JSON.parse(fs.readFileSync(path.join(chSrc, 'script/timings.json'), 'utf8'));

/** Splits a sentence into caption chunks of at most two lines of ~42 characters. */
function chunk(sentence) {
  const words = sentence.split(/\s+/);
  const chunks = [];
  let lines = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + ' ' + w).trim().length <= MAX_LINE) lines[lines.length - 1] = (cur + ' ' + w).trim();
    else if (lines.length < MAX_LINES) lines.push(w);
    else {
      chunks.push(lines);
      lines = [w];
    }
  }
  chunks.push(lines);
  // Avoid a lonely one- or two-word last caption: pull a word back from the previous one.
  if (chunks.length > 1) {
    const last = chunks[chunks.length - 1];
    if (last.join(' ').split(' ').length <= 2) {
      const prev = chunks[chunks.length - 2];
      const pw = prev[prev.length - 1].split(' ');
      if (pw.length > 1) {
        last[0] = `${pw.pop()} ${last[0]}`;
        prev[prev.length - 1] = pw.join(' ');
      }
    }
  }
  return chunks.map((ls) => ls.join('\n'));
}

const srtTime = (s) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(h)}:${p(m)}:${p(sec)},${p(r, 3)}`;
};

export function buildCaptions(id) {
  const scenes = timings[id];
  if (!scenes) throw new Error(`No voice timings for ${id}. Run: npm run voice -- ${id}`);
  const caps = [];
  let sceneStart = leadFor(id);
  for (const scene of scenes) {
    for (const s of scene.sentences ?? []) {
      const parts = chunk(s.text);
      const totalChars = parts.reduce((a, p) => a + p.length, 0);
      let t = sceneStart + s.start;
      const dur = s.end - s.start;
      for (const p of parts) {
        const d = (dur * p.length) / totalChars;
        caps.push({ text: p, start: t, end: t + d });
        t += d;
      }
    }
    sceneStart += Math.ceil((scene.seconds + SCENE_PAD) * FPS) / FPS;
  }
  // Let each caption linger into the pause after it (up to 0.6 s), never overlapping the next.
  for (let i = 0; i < caps.length; i++) {
    const next = caps[i + 1]?.start ?? caps[i].end + 0.6;
    caps[i].end = Math.min(caps[i].end + 0.6, next - 0.05);
  }
  return caps;
}

const ids = process.argv.slice(2);
if (!ids.length) console.log('Usage: npm run captions -- video-01 [video-02 …]');
for (const id of ids) {
  const caps = buildCaptions(id);
  const dir = path.join(root, 'public', 'captions');
  fs.mkdirSync(dir, { recursive: true });
  const srt = caps.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join('\n');
  fs.writeFileSync(path.join(dir, `${id}.srt`), srt);
  // Word-level Remotion Caption[] for burned-in, word-by-word captions (Shorts). Each word
  // gets a share of its sentence's time by character count; tokens keep a leading space,
  // as createTikTokStyleCaptions expects.
  const words = buildWords(id);
  const wordDir = path.join(chSrc, 'script', 'words');
  fs.mkdirSync(wordDir, { recursive: true });
  fs.writeFileSync(path.join(wordDir, `${id}.json`), JSON.stringify(words) + '\n');
  console.log(`${id}: ${caps.length} captions -> public/captions/${id}.srt, ${words.length} words -> src/script/words/${id}.json`);
}

function buildWords(id) {
  const out = [];
  let sceneStart = leadFor(id);
  for (const scene of timings[id]) {
    for (const s of scene.sentences ?? []) {
      const ws = s.text.split(/\s+/);
      const weights = ws.map((w) => w.length + 1);
      const total = weights.reduce((a, b) => a + b, 0);
      let t = sceneStart + s.start;
      ws.forEach((w, i) => {
        const d = ((s.end - s.start) * weights[i]) / total;
        out.push({ text: `${out.length ? ' ' : ''}${w}`, startMs: Math.round(t * 1000), endMs: Math.round((t + d) * 1000), timestampMs: Math.round((t + d / 2) * 1000), confidence: 1 });
        t += d;
      });
    }
    sceneStart += Math.ceil((scene.seconds + SCENE_PAD) * FPS) / FPS;
  }
  return out;
}
