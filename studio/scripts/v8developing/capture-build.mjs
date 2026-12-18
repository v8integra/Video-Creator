// Screenshots (and short clips) of a build-along app at every slice tag.
//   node scripts/capture-build.mjs <episode-id> <project-dir> <shots.mjs>
// For each slice-N tag: check out a temp worktree, build it with Vite, serve dist/, and run the
// shots the shots file lists for that slice in system Edge. Output: public/build/<id>/slice-N/*.png
// and *.mp4 clips. The shots file exports { viewport, shots: { [n]: [{ name, video?, run(page) }] } }.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

const [id, projectDir, shotsFile] = process.argv.slice(2);
if (!shotsFile) throw new Error('usage: capture-build.mjs <episode-id> <project-dir> <shots.mjs>');
// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const demoReel = path.resolve(root, '../../DemoReel');
const req = createRequire(path.join(demoReel, 'package.json'));
const { chromium } = req('playwright-core');
const ffmpeg = req('ffmpeg-static');
const { viewport, shots } = await import(pathToFileURL(path.resolve(shotsFile)).href);

const git = (...a) => execFileSync('git', ['-C', projectDir, ...a], { encoding: 'utf8' }).trim();
const work = fs.mkdtempSync(path.join(os.tmpdir(), `capture-${id}-`));
const outRoot = path.join(root, 'public/build', id);

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
function serve(dir) {
  const server = http.createServer((q, r) => {
    let p = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(dir, 'index.html');
    r.writeHead(200, { 'content-type': types[path.extname(p)] ?? 'application/octet-stream' });
    fs.createReadStream(p).pipe(r);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

const browser = await chromium.launch({ channel: 'msedge' });
const tags = git('tag', '--list', 'slice-*').split('\n').filter(Boolean);
try {
  // Keys are slice ids: 1, 2, … and changes between slices like "5b".
  const order = (k) => parseInt(k, 10) * 100 + (String(k).match(/[a-z]$/)?.[0].charCodeAt(0) ?? 96) - 96;
  for (const n of Object.keys(shots).sort((a, b) => order(a) - order(b))) {
    const tag = `slice-${n}`;
    if (!tags.includes(tag)) continue;
    const wt = path.join(work, tag);
    git('worktree', 'add', '--detach', wt, tag);
    // node_modules is a junction to the real project's. It must be unlinked before any cleanup:
    // `git worktree remove` and recursive deletes walk into a junction and delete the real packages.
    const link = path.join(wt, 'node_modules');
    try {
      fs.symlinkSync(path.join(projectDir, 'node_modules'), link, 'junction');
      execFileSync(process.execPath, [path.join(wt, 'node_modules/vite/bin/vite.js'), 'build', '--logLevel', 'error'], { cwd: wt, stdio: 'inherit' });
      const server = await serve(path.join(wt, 'dist'));
      const url = `http://127.0.0.1:${server.address().port}/`;
      const outDir = path.join(outRoot, tag);
      fs.mkdirSync(outDir, { recursive: true });
      for (const shot of shots[n]) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2 });
        const page = await ctx.newPage();
        await page.goto(url);
        await page.waitForLoadState('networkidle');
        // Clips: CDP screencast frames (sent only when the page changes), timed into an mp4.
        const frames = [];
        let cdp;
        if (shot.video) {
          const dir = path.join(work, `${tag}-${shot.name}`);
          fs.mkdirSync(dir);
          cdp = await ctx.newCDPSession(page);
          cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
            cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
            const file = path.join(dir, `${String(frames.length).padStart(5, '0')}.jpg`);
            frames.push({ file, t: metadata.timestamp });
            fs.writeFileSync(file, Buffer.from(data, 'base64'));
          });
          await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: viewport.width * 2, maxHeight: viewport.height * 2 });
          await page.evaluate(() => { document.body.style.outline = '0 solid transparent'; });
        }
        await shot.run(page);
        await page.waitForTimeout(shot.video ? 800 : 150);
        if (shot.video) {
          await cdp.send('Page.stopScreencast');
          const end = Date.now() / 1000;
          const list = frames.map((f, i) => `file '${f.file.replace(/\\/g, '/')}'\nduration ${((frames[i + 1]?.t ?? end) - f.t).toFixed(4)}`);
          list.push(`file '${frames.at(-1).file.replace(/\\/g, '/')}'`);
          const listFile = path.join(work, `${tag}-${shot.name}.txt`);
          fs.writeFileSync(listFile, list.join('\n'));
          execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile,
            '-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', path.join(outDir, `${shot.name}.mp4`)]);
        } else {
          await page.screenshot({ path: path.join(outDir, `${shot.name}.png`) });
        }
        await ctx.close();
        console.log(`${tag}/${shot.name}${shot.video ? '.mp4' : '.png'}`);
      }
      server.close();
    } finally {
      if (fs.existsSync(link)) fs.rmdirSync(link); // removes only the junction, never its target
      if (fs.existsSync(link)) throw new Error(`could not unlink ${link}; stopping before cleanup`);
      git('worktree', 'remove', '--force', wt);
    }
  }
} finally {
  await browser.close();
  fs.rmSync(work, { recursive: true, force: true });
}
