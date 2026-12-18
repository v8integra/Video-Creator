// Joins narration that had to be generated in several parts (ElevenLabs caps the characters
// per generation) into one file for import-voice.mjs. A short silence goes between parts, so
// import-voice always finds a pause at the scene boundary where one part ends and the next begins.
//
//   node scripts/join-audio.mjs public/mcp_audio.wav public/mcp_part1.mp3 public/mcp_part2.mp3 …
//
// The output is a 24 kHz mono WAV (the rate the pipeline uses), so nothing is re-encoded twice.
// The input files are only read, never changed.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/night-classroom');
const briefsDir = path.resolve(root, '../../The-Night-Classroom');
const GAP = 0.8; // seconds of silence between parts

const [out, ...inputs] = process.argv.slice(2);
if (!out || inputs.length < 2) {
  console.log('Usage: node scripts/join-audio.mjs <output.wav> <part1> <part2> [part3 …]');
  process.exit(1);
}
const files = inputs.map((f) => path.resolve(root, f));
for (const f of files) if (!fs.existsSync(f)) throw new Error(`Missing part: ${f}`);

const args = files.map((f) => `-i "${f}"`).join(' ');
const chain = [];
const labels = [];
files.forEach((_, i) => {
  chain.push(`[${i}:a]aformat=sample_rates=24000:channel_layouts=mono[a${i}]`);
  labels.push(`[a${i}]`);
  if (i < files.length - 1) {
    chain.push(`anullsrc=r=24000:cl=mono,atrim=duration=${GAP}[g${i}]`);
    labels.push(`[g${i}]`);
  }
});
chain.push(`${labels.join('')}concat=n=${labels.length}:v=0:a=1[out]`);

execSync(
  `npx remotion ffmpeg -hide_banner -loglevel error -y ${args} -filter_complex "${chain.join(';')}" -map "[out]" -c:a pcm_s16le "${path.resolve(root, out)}"`,
  { cwd: root, stdio: 'inherit' },
);
console.log(`Joined ${files.length} parts with ${GAP}s gaps → ${out}`);
