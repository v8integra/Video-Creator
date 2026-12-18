// Exposes a small, typed API to the UI. The UI never gets Node or file access directly.
import { contextBridge, ipcRenderer } from 'electron';
import type { Api } from '../shared/types';

const api: Api = {
  listChannels: () => ipcRenderer.invoke('channels:list'),
  listVideos: () => ipcRenderer.invoke('videos:list'),
  getVideo: (id) => ipcRenderer.invoke('videos:get', id),
  suggestId: (channel, start) => ipcRenderer.invoke('videos:suggestId', channel, start),
  createVideo: (req) => ipcRenderer.invoke('videos:create', req),
  onVideosChanged: (cb) => {
    const listener = () => cb();
    ipcRenderer.on('videos:changed', listener);
    return () => ipcRenderer.removeListener('videos:changed', listener);
  },
};

contextBridge.exposeInMainWorld('api', api);
