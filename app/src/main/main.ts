// Electron main process: owns the video state on disk and serves it to the UI over IPC.
import fs from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow, ipcMain } from 'electron';
import type { NewVideoRequest, StartKind } from '../shared/types';
import { createVideo, listVideos, loadChannels, readVideo, suggestId, videosDir } from './store';

let win: BrowserWindow | null = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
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
  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) win.loadURL(devUrl);
  else win.loadFile(path.join(__dirname, '../../dist/renderer/index.html'));
  win.on('closed', () => (win = null));
}

ipcMain.handle('channels:list', () => loadChannels().map(({ id, name, idPattern, defaultSeed }) => ({ id, name, idPattern, defaultSeed })));
ipcMain.handle('videos:list', () => listVideos());
ipcMain.handle('videos:get', (_e, id: string) => readVideo(id));
ipcMain.handle('videos:suggestId', (_e, channel: string, start: StartKind) => suggestId(channel, start));
ipcMain.handle('videos:create', (_e, req: NewVideoRequest) => createVideo(req));

// Tell the UI when any state.json changes on disk (the app, Claude through MCP from slice 6, or a hand edit).
function watchVideos() {
  fs.mkdirSync(videosDir, { recursive: true });
  let timer: NodeJS.Timeout | null = null;
  fs.watch(videosDir, { recursive: true }, (_event, file) => {
    if (!file || !String(file).endsWith('state.json')) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => win?.webContents.send('videos:changed'), 150);
  });
}

app.whenReady().then(() => {
  watchVideos();
  createWindow();
});
app.on('window-all-closed', () => app.quit());
