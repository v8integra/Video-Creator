// Gathers everything a build-along left behind into one JSON file for the episode.
//   node scripts/gather-build.mjs <episode-id> <project-dir> [session.jsonl]
// Per slice: tag, commit, title, build-log note, test count, diff stat, the prompts I typed,
// and Claude's summary at the end of the slice. Personal paths and emails are scrubbed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

const [id, projectDir, sessionArg] = process.argv.slice(2);
if (!id || !projectDir) throw new Error('usage: gather-build.mjs <episode-id> <project-dir> [session.jsonl]');
// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const git = (...a) => execFileSync('git', ['-C', projectDir, ...a], { encoding: 'utf8' }).trim();

const home = os.homedir();
const scrub = (s) =>
  s
    .split(home).join('~')
    .split(home.replace(/\\/g, '/')).join('~')
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
    .replace(/\b(sk|pk|ghp|gho|xox[abp])[-_][A-Za-z0-9_-]{10,}/g, '[key]');

// Build log: "## Slice N · Title" sections
const log = fs.readFileSync(path.join(projectDir, 'build-log.md'), 'utf8').replace(/\r/g, '');
const entries = {};
for (const sec of log.split(/^## /m).slice(1)) {
  const m = sec.match(/^Slice (\d+[a-z]?) · (.+)/);
  if (!m) continue;
  const field = (name) => sec.match(new RegExp(`^- ${name}: (.*)$`, 'm'))?.[1] ?? '';
  const changed = [...sec.matchAll(/^ {2}- (.+)$/gm)].map((x) => x[1]);
  const testsText = field('Tests');
  entries[m[1]] = {
    title: m[2].trim(),
    note: field('My note'),
    planChanges: field('Plan changes'),
    changed,
    tests: testsText,
    testsPassed: Number(testsText.match(/(\d+) passed/)?.[1] ?? 0),
  };
}

// Git: one tag per slice. Changes between slices are tagged slice-5b, slice-5c and sort after slice-5.
const order = (t) => parseInt(t.slice(6), 10) * 100 + (t.match(/[a-z]$/)?.[0].charCodeAt(0) ?? 96) - 96;
const tags = git('tag', '--list', 'slice-*').split('\n').filter(Boolean).sort((a, b) => order(a) - order(b));
const slices = tags.map((tag, i) => {
  const n = tag.slice(6);
  const prev = i ? tags[i - 1] : null;
  const range = prev ? [`${prev}..${tag}`] : [tag];
  const stat = git('diff', '--shortstat', ...(prev ? [prev, tag] : [git('hash-object', '-t', 'tree', '/dev/null'), tag]));
  const files = git('diff', '--numstat', ...(prev ? [prev, tag] : [git('hash-object', '-t', 'tree', '/dev/null'), tag]))
    .split('\n').filter(Boolean)
    .map((l) => { const [add, del, file] = l.split('\t'); return { file, add: +add || 0, del: +del || 0 }; })
    .filter((f) => !/package-lock\.json$/.test(f.file));
  return {
    id: n, n: parseInt(n, 10), extra: /[a-z]$/.test(n), tag,
    commit: git('rev-parse', '--short', tag),
    time: git('log', '-1', '--format=%cI', tag),
    subject: git('log', '-1', '--format=%s', ...range),
    ...entries[n],
    stat, files,
    prompts: [], summary: '',
  };
});

// Session transcript: prompts between checkpoints, and Claude's last reply before each checkpoint
const sessionFile = sessionArg ?? (() => {
  const dir = path.join(home, '.claude', 'projects', path.resolve(projectDir).replace(/[:\\/ ]/g, '-'));
  const f = fs.readdirSync(dir).filter((x) => x.endsWith('.jsonl')).map((x) => path.join(dir, x));
  return f.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0];
})();
const events = fs.readFileSync(sessionFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
let lastReply = '';
let prompts = [];
let first = true;
let current = null;
for (const e of events) {
  const c = e.message?.content;
  if (e.type === 'assistant' && Array.isArray(c)) {
    const t = c.filter((x) => x.type === 'text').map((x) => x.text).join('\n').trim();
    if (t) { lastReply = t; if (current) current.reply = (current.reply ? current.reply + '\n\n' : '') + scrub(t); }
  }
  if (e.type !== 'user' || e.isMeta) continue;
  const text = typeof c === 'string' ? c : Array.isArray(c) && !c.some((x) => x.type === 'tool_result') ? c.filter((x) => x.type === 'text').map((x) => x.text).join('\n') : '';
  if (!text || text.startsWith('<local-command') || text.includes('<system-reminder>') && !text.includes('<command-name>')) continue;
  const cp = text.match(/<command-name>\/checkpoint<\/command-name>[\s\S]*?<command-args>\s*"?(\d+[a-z]?)/);
  if (cp) {
    const s = slices.find((x) => x.id === cp[1]);
    if (s) { s.prompts = prompts; s.summary = scrub(lastReply); }
    prompts = [];
    current = null;
    continue;
  }
  // The very first message is the long kickoff brief; keep it separately
  current = { time: e.timestamp, text: scrub(text.trim()).replace(/\n+Shared notes folder[\s\S]*$/, ''), kickoff: first, reply: '' };
  prompts.push(current);
  first = false;
}

const plan = fs.readdirSync(projectDir).find((f) => f.endsWith('-plan.md'));
const out = {
  id,
  project: path.basename(path.resolve(projectDir)),
  planFile: plan,
  started: events.find((e) => e.timestamp)?.timestamp,
  finished: slices.at(-1)?.time,
  slices,
};
const outDir = path.join(chSrc, 'script/build-data');
fs.mkdirSync(outDir, { recursive: true });
fs.copyFileSync(path.join(projectDir, plan), path.join(outDir, `${id}-plan.md`));
fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(out, null, 2) + '\n');
for (const s of slices) console.log(`slice ${s.n} ${s.commit} ${s.title} | ${s.testsPassed} tests | ${s.stat} | ${s.prompts.length} prompts`);
