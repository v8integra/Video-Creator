// Electron main process: owns the video state on disk, runs the MCP server and the Claude terminal,
// and serves the UI over IPC.
import fs from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow, ipcMain, shell } from 'electron';
import { STEPS, type ActionResult, type NewVideoRequest, type Settings, type StartKind, type TimeMark, type VideoState } from '../shared/types';
import { envFileHasKey, importKeyFromEnv, keyHint, setYoutubeKey } from './secrets';
import { loadSettings, saveSettings } from './settings';
import { abCandidates, copyToYouTubeVideos, readAbLog, saveAbEntry } from './packager';
import { initThumbs, listResearch, onThumbsChanged, readResearch, startThumbResearch } from './thumbs';
import { initTrends, listRuns, onTrendsChanged, readRun, readTable, startTrendRun } from './trends';
import { quota } from './youtube';
import { cancelJob, initJobs, jobLog, listJobs, onJobUpdate } from './jobs';
import { startMcpServer, type McpHandle } from './mcp';
import { handleMedia, registerMediaScheme } from './media';
import { approve, insideRepo, reject, StepError } from './steps';
import { createVideo, listVideos, loadChannels, readVideo, suggestId, videosDir } from './store';
import { onTerminal, resizeTerminal, restartTerminal, sendToClaude, setTerminalEnv, startTerminal, stopTerminal, terminalInfo, writeTerminal } from './terminal';

registerMediaScheme();

let win: BrowserWindow | null = null;
let mcp: McpHandle | null = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1500,
    height: 920,
    minWidth: 1100,
    minHeight: 640,
    backgroundColor: '#0B1020',
    title: 'Video-Creator',
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.setMenuBarVisibility(false);
  // The app is one page: links in briefs never navigate it or open windows.
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) win.loadURL(devUrl);
  else win.loadFile(path.join(__dirname, '../../dist/renderer/index.html'));
  win.on('closed', () => (win = null));
}

const send = (channel: string, ...args: unknown[]) => win?.webContents.send(channel, ...args);

/** Runs a user action and, if it produced a message for Claude, types it into the terminal. */
async function userAction(fn: () => string): Promise<ActionResult> {
  try {
    const message = fn();
    const sent = await sendToClaude(message);
    return sent ? { ok: true } : { ok: false, error: `Saved, but Claude's terminal isn't running, so Claude didn't get this message: ${message}` };
  } catch (e) {
    return { ok: false, error: e instanceof StepError ? e.message : (e as Error).message };
  }
}

const START_WORDS: Record<StartKind, string> = { trends: 'trend research on the seed', series: 'the series item', lesson: 'the lesson', prompt: 'the prompt' };

function newVideoMessage(v: VideoState): string {
  const ch = loadChannels().find((c) => c.id === v.channel)?.name ?? v.channel;
  if (v.start.kind === 'trends') {
    // The app starts the run itself; its checked options land on step 1 when it's done.
    try {
      const r = startTrendRun({ seed: v.start.detail, windowDays: 7, video: v.id });
      return `[Video-Creator] New video ${v.id} for ${ch}, started from trend research on the seed "${v.start.detail}". The app started trend run ${r.runId} (job ${r.jobId}, 7 days); when it finishes, its options are posted to step 1 for my review by themselves. You don't need to post options. If it fails or finds too little, tell me and suggest close variants or the 30-day window (run_trends with video_id ${v.id}).`;
    } catch (e) {
      return `[Video-Creator] New video ${v.id} for ${ch}, started from trend research on the seed "${v.start.detail}", but the trend run couldn't start: ${(e as Error).message} Tell me, and wait.`;
    }
  }
  return `[Video-Creator] New video ${v.id} for ${ch}, started from ${START_WORDS[v.start.kind]} "${v.start.detail}". Do step 1 (${STEPS[0].name}): post the topic options with post_options; I'll pick one.`;
}

ipcMain.handle('channels:list', () => loadChannels().map(({ id, name, idPattern, defaultSeed }) => ({ id, name, idPattern, defaultSeed })));
ipcMain.handle('videos:list', () => listVideos());
ipcMain.handle('videos:get', (_e, id: string) => readVideo(id));
ipcMain.handle('videos:suggestId', (_e, channel: string, start: StartKind) => suggestId(channel, start));
ipcMain.handle('videos:create', async (_e, req: NewVideoRequest) => {
  const res = createVideo(req);
  if (res.ok) await sendToClaude(newVideoMessage(res.video));
  return res;
});
ipcMain.handle('step:approve', (_e, id: string, step: number, chosen?: number) => userAction(() => approve(id, step, chosen)));
ipcMain.handle('step:reject', (_e, id: string, step: number, note: string, marks?: TimeMark[]) => userAction(() => reject(id, step, note, marks ?? [])));

const TEXT_EXT = new Set(['.json', '.md', '.txt', '.srt']);
ipcMain.handle('files:readText', (_e, rel: string) => {
  try {
    const abs = insideRepo(rel);
    if (!TEXT_EXT.has(path.extname(abs).toLowerCase()) || fs.statSync(abs).size > 2_000_000) return null;
    return fs.readFileSync(abs, 'utf8');
  } catch {
    return null;
  }
});

ipcMain.handle('terminal:attach', () => terminalInfo());
ipcMain.on('terminal:write', (_e, data: string) => writeTerminal(data));
ipcMain.on('terminal:resize', (_e, cols: number, rows: number) => resizeTerminal(cols, rows));
ipcMain.handle('terminal:restart', () => restartTerminal());
ipcMain.handle('jobs:list', () => listJobs());
ipcMain.handle('jobs:log', (_e, id: string, lines?: number) => {
  try {
    return jobLog(id, lines ?? 200);
  } catch {
    return '';
  }
});
ipcMain.handle('jobs:cancel', (_e, id: string): ActionResult => {
  try {
    cancelJob(id);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
});
onJobUpdate((j) => send('jobs:update', j));
onTrendsChanged(() => send('trends:changed'));
onThumbsChanged(() => send('thumbs:changed'));
ipcMain.handle('package:copy', async (_e, id: string, replace: boolean) => {
  try {
    const r = await copyToYouTubeVideos(id, replace);
    return 'to' in r ? { ok: true, to: r.to } : { ok: false, error: 'exists', exists: r.exists };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
});
ipcMain.handle('ab:list', () => readAbLog());
ipcMain.handle('ab:candidates', () => abCandidates());
ipcMain.handle('ab:save', (_e, entry) => tryAction(() => saveAbEntry(entry)));
ipcMain.handle('thumbs:list', () => listResearch());
ipcMain.handle('thumbs:get', (_e, id: string) => {
  try {
    return readResearch(id);
  } catch {
    return null;
  }
});
ipcMain.handle('thumbs:start', (_e, topic: string, trendRun?: string) => {
  try {
    const r = startThumbResearch({ topic, trendRun: trendRun || undefined });
    return { ok: true, jobId: r.jobId, researchId: r.researchId };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
});

const tryAction = (fn: () => void): ActionResult => {
  try {
    fn();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
};
ipcMain.handle('settings:get', () => ({ ...loadSettings(), keyHint: keyHint(), envFileHasKey: envFileHasKey() }));
ipcMain.handle('settings:save', (_e, patch: Partial<Settings>) => tryAction(() => saveSettings(patch)));
ipcMain.handle('settings:setKey', (_e, key: string | null) => tryAction(() => setYoutubeKey(key)));
ipcMain.handle('quota:get', () => quota());
ipcMain.handle('trends:list', () => listRuns());
ipcMain.handle('trends:get', (_e, id: string) => {
  try {
    const run = readRun(id);
    return run ? { run, rows: readTable(id) } : null;
  } catch {
    return null;
  }
});
ipcMain.handle('trends:start', (_e, seed: string, windowDays: 7 | 30, variants: string[]) => {
  try {
    const r = startTrendRun({ seed, windowDays, variants });
    return { ok: true, jobId: r.jobId, runId: r.runId };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
});
// Evidence links open in the user's browser; only YouTube video links.
ipcMain.on('shell:openExternal', (_e, url: string) => {
  if (/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{6,20}$/.test(url)) void shell.openExternal(url);
});
onTerminal({ data: (d) => send('terminal:data', d), status: (s) => send('terminal:status', s) });

// Tell the UI when any state.json changes on disk (the app, Claude through MCP, or a hand edit).
function watchVideos() {
  fs.mkdirSync(videosDir, { recursive: true });
  let timer: NodeJS.Timeout | null = null;
  fs.watch(videosDir, { recursive: true }, (_event, file) => {
    if (!file || !String(file).endsWith('state.json')) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => send('videos:changed'), 150);
  });
}

app.whenReady().then(async () => {
  handleMedia();
  watchVideos();
  mcp = await startMcpServer();
  setTerminalEnv({ VIDEO_CREATOR_MCP_URL: mcp.url, VIDEO_CREATOR_TOKEN: mcp.token });
  createWindow();
  startTerminal();
  initJobs();
  initTrends();
  initThumbs();
  const imported = importKeyFromEnv();
  if (imported === 'imported') console.log('Stored the YouTube API key from .env (encrypted).');
});
app.on('window-all-closed', () => {
  stopTerminal();
  mcp?.close();
  app.quit();
});
