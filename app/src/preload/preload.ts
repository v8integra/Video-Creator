// Exposes a small, typed API to the UI. The UI never gets Node or file access directly.
import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type { Api } from '../shared/types';

function subscribe<T>(channel: string, cb: (value: T) => void) {
  const listener = (_e: IpcRendererEvent, value: T) => cb(value);
  ipcRenderer.on(channel, listener);
  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
}

const api: Api = {
  listChannels: () => ipcRenderer.invoke('channels:list'),
  listVideos: () => ipcRenderer.invoke('videos:list'),
  getVideo: (id) => ipcRenderer.invoke('videos:get', id),
  suggestId: (channel, start) => ipcRenderer.invoke('videos:suggestId', channel, start),
  createVideo: (req) => ipcRenderer.invoke('videos:create', req),
  onVideosChanged: (cb) => subscribe('videos:changed', () => cb()),
  readText: (rel) => ipcRenderer.invoke('files:readText', rel),
  approveStep: (id, step, chosen) => ipcRenderer.invoke('step:approve', id, step, chosen),
  rejectStep: (id, step, note, marks) => ipcRenderer.invoke('step:reject', id, step, note, marks),
  terminalAttach: () => ipcRenderer.invoke('terminal:attach'),
  terminalWrite: (data) => ipcRenderer.send('terminal:write', data),
  terminalResize: (cols, rows) => ipcRenderer.send('terminal:resize', cols, rows),
  terminalRestart: () => ipcRenderer.invoke('terminal:restart'),
  onTerminalData: (cb) => subscribe('terminal:data', cb),
  onTerminalStatus: (cb) => subscribe('terminal:status', cb),
  listJobs: () => ipcRenderer.invoke('jobs:list'),
  jobLog: (id, lines) => ipcRenderer.invoke('jobs:log', id, lines),
  cancelJob: (id) => ipcRenderer.invoke('jobs:cancel', id),
  onJobUpdate: (cb) => subscribe('jobs:update', cb),
};

contextBridge.exposeInMainWorld('api', api);
