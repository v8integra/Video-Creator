// Final render for upload:
//   1. renders the composition to out/<id>/<id>-raw.mp4 (deleted at the end)
//   2. two-pass loudness normalization to YouTube's level (-14 LUFS, -1.5 dBTP), video untouched
//   3. writes out/<id>/<id>.mp4 and copies the captions to out/<id>/<id>.srt
//
//   npm run finalize -- video-01
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); this channel's src and briefs live below.
const root = path.resolve(import.meta.dirname, '../..');
const chSrc = path.join(root, 'src/channels/night-classroom');
const briefsDir = path.resolve(root, '../../The-Night-Classroom');
// lesson-01 -> Lesson01, lesson-01-short-02 -> Lesson01Short02
const compositionFor = (id) => id.split('-').map((p) => (/^\d+$/.test(p) ? p : p[0].toUpperCase() + p.slice(1))).join('');
const TARGET = 'I=-14:TP=-1.5:LRA=11';

const run = (cmd) => execSync(cmd, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString();

/** Runs ffmpeg's loudnorm analysis (printed on stderr, hence 2>&1) and returns its JSON. */
const measure = (file) => {
  const out = execSync(`npx remotion ffmpeg -hide_banner -i ${file} -vn -af loudnorm=${TARGET}:print_format=json -f null - 2>&1`, {
    cwd: root,
    shell: true,
    maxBuffer: 1 << 26,
  }).toString();
  return JSON.parse(out.slice(out.lastIndexOf('{'), out.lastIndexOf('}') + 1));
};

for (const id of process.argv.slice(2)) {
  const comp = compositionFor(id);
  fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
  const raw = `out/${id}/${id}-raw.mp4`;
  const final = `out/${id}/${id}.mp4`;

  console.log(`${id}: rendering ${comp}…`);
  execSync(`npx remotion render ${comp} ${raw} --log=error`, { cwd: root, stdio: 'inherit' });

  console.log(`${id}: measuring loudness…`);
  const json = measure(raw);
  console.log(`  before: ${json.input_i} LUFS, true peak ${json.input_tp} dBTP`);

  const second = `loudnorm=${TARGET}:measured_I=${json.input_i}:measured_TP=${json.input_tp}:measured_LRA=${json.input_lra}:measured_thresh=${json.input_thresh}:offset=${json.target_offset}:linear=true`;
  run(`npx remotion ffmpeg -hide_banner -y -i ${raw} -af ${second} -c:v copy -c:a aac -b:a 192k -ar 48000 ${final}`);

  let a = measure(final);
  console.log(`  after:  ${a.input_i} LUFS, true peak ${a.input_tp} dBTP`);
  // Linear mode can't lower peaks when the raw mix already peaks near 0 dBFS. If the true
  // peak is still too hot: try one dynamic loudnorm pass, and keep it only if it really gets
  // the peak under -1 dBTP (it doesn't always; it once made a peak worse). Otherwise turn the
  // linear result down just enough to reach -1.5 dBTP, which always works. The bundled ffmpeg
  // has no true limiter filter, so these are the two tools available.
  if (Number(a.input_tp) > -1) {
    const tryDynamic = `out/${id}/${id}-dynamic.mp4`;
    run(`npx remotion ffmpeg -hide_banner -y -i ${final} -af loudnorm=${TARGET} -c:v copy -c:a aac -b:a 192k -ar 48000 ${tryDynamic}`);
    const d = measure(tryDynamic);
    console.log(`  dynamic: ${d.input_i} LUFS, true peak ${d.input_tp} dBTP`);
    if (Number(d.input_tp) <= -1) {
      fs.renameSync(path.join(root, tryDynamic), path.join(root, final));
      a = d;
    } else {
      fs.rmSync(path.join(root, tryDynamic));
      const cut = (-1.5 - Number(a.input_tp)).toFixed(2);
      const quieter = `out/${id}/${id}-quieter.mp4`;
      run(`npx remotion ffmpeg -hide_banner -y -i ${final} -af volume=${cut}dB -c:v copy -c:a aac -b:a 192k -ar 48000 ${quieter}`);
      fs.renameSync(path.join(root, quieter), path.join(root, final));
      a = measure(final);
      console.log(`  turned down ${cut} dB: ${a.input_i} LUFS, true peak ${a.input_tp} dBTP`);
    }
  }

  // Shorts have captions burned in, so only long videos get a separate .srt.
  const srt = id.includes('-short-') ? '' : path.join(root, 'public', 'captions', `${id}.srt`);
  if (srt && fs.existsSync(srt)) fs.copyFileSync(srt, path.join(root, 'out', id, `${id}.srt`));
  fs.rmSync(path.join(root, raw));
  console.log(`${id}: done -> ${final}${srt && fs.existsSync(srt) ? ` and out/${id}/${id}.srt` : ''}`);
}
