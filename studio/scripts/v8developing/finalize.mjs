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
const chSrc = path.join(root, 'src/channels/v8developing');
const briefsDir = path.resolve(root, '../../AI-Video-Series');
const COMPOSITIONS = {
  'video-01': 'Video01',
  'video-02': 'Video02',
  'video-03': 'Video03',
  'video-04': 'Video04',
  'video-05': 'Video05',
  'video-06': 'Video06',
  'video-07': 'Video07',
  'video-08': 'Video08',
  'video-09': 'Video09',
  'video-10': 'Video10',
  'video-11': 'Video11',
  'video-12': 'Video12',
  'video-13': 'Video13',
  'video-14': 'Video14',
  'video-15': 'Video15',
  'video-16': 'Video16',
  'build-sample': 'BuildSample',
  'build-rec': 'BuildRec',
  'build-rec2': 'BuildRec2',
  'build-rec2-header': 'BuildRec2Header',
  'build-01': 'Build01',
  'build-02': 'Build02',
  'build-03': 'Build03',
  'short-01': 'Short01',
  'short-02': 'Short02',
  'short-03': 'Short03',
  'short-04': 'Short04',
  'short-05': 'Short05',
  'short-06': 'Short06',
  'short-07': 'Short07',
  'short-08': 'Short08',
  'short-09': 'Short09',
  'short-10': 'Short10',
  'short-11': 'Short11',
  'short-12': 'Short12',
  'short-13': 'Short13',
  'short-14': 'Short14',
  'short-15': 'Short15',
  'short-16': 'Short16',
  'short-17': 'Short17',
  'short-18': 'Short18',
  'short-19': 'Short19',
  'short-20': 'Short20',
  'short-21': 'Short21',
  'short-22': 'Short22',
  'short-23': 'Short23',
  'short-24': 'Short24',
  'short-25': 'Short25',
  'short-26': 'Short26',
  'short-27': 'Short27',
  'short-28': 'Short28',
  'short-29': 'Short29',
  'short-30': 'Short30',
  'short-31': 'Short31',
  'short-32': 'Short32',
  'short-33': 'Short33',
  'short-34': 'Short34',
  'short-35': 'Short35',
  'short-36': 'Short36',
  'short-37': 'Short37',
  'short-38': 'Short38',
  'short-39': 'Short39',
  'short-40': 'Short40',
  'short-41': 'Short41',
  'build-00': 'Build00',
  'build-test': 'BuildTest',
  'build-00-short-01': 'Build00Short01',
  'build-00-short-02': 'Build00Short02',
  'build-01-short-01': 'Build01Short01',
  'build-01-short-02': 'Build01Short02',
  'build-02-short-01': 'Build02Short01',
  'build-02-short-02': 'Build02Short02',
  'build-03-short-01': 'Build03Short01',
  'build-03-short-02': 'Build03Short02',
  'special-mcp': 'VideoMCP',
  'special-evals': 'VideoEvals',
  'short-mcp-1': 'ShortMCP1',
  'short-mcp-2': 'ShortMCP2',
  'short-evals-1': 'ShortEvals1',
  'short-evals-2': 'ShortEvals2',
  'special-claude-code': 'VideoClaudeCode',
  'special-agents': 'VideoAgents',
  'short-agents-1': 'ShortAgents1',
  'short-agents-2': 'ShortAgents2',
  'short-cc-1': 'ShortCC1',
  'short-cc-2': 'ShortCC2',
};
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
  const comp = COMPOSITIONS[id];
  if (!comp) throw new Error(`Unknown id ${id}`);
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

  const a = measure(final);
  console.log(`  after:  ${a.input_i} LUFS, true peak ${a.input_tp} dBTP`);

  // Shorts have captions burned in, so only long videos get a separate .srt.
  const srt = id.includes('short-') ? '' : path.join(root, 'public', 'captions', `${id}.srt`);
  if (srt && fs.existsSync(srt)) fs.copyFileSync(srt, path.join(root, 'out', id, `${id}.srt`));
  fs.rmSync(path.join(root, raw));
  console.log(`${id}: done -> ${final}${srt && fs.existsSync(srt) ? ` and out/${id}/${id}.srt` : ''}`);
}
