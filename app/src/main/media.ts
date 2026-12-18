// Serves files inside the Video-Creator folder to the UI as vc://media/<path>, with byte ranges so
// audio and video can seek. Nothing outside the folder is served.
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { protocol } from 'electron';
import { insideRepo } from './steps';

const TYPES: Record<string, string> = {
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

/** Must run before app ready. */
export function registerMediaScheme() {
  protocol.registerSchemesAsPrivileged([{ scheme: 'vc', privileges: { standard: true, secure: true, stream: true, supportFetchAPI: true } }]);
}

export function handleMedia() {
  protocol.handle('vc', (req) => {
    let abs: string;
    try {
      abs = insideRepo(decodeURIComponent(new URL(req.url).pathname.replace(/^\/+/, '')));
    } catch {
      return new Response('Outside the Video-Creator folder.', { status: 403 });
    }
    let size: number;
    try {
      const st = fs.statSync(abs);
      if (!st.isFile()) throw new Error();
      size = st.size;
    } catch {
      return new Response('Not found.', { status: 404 });
    }
    const type = TYPES[path.extname(abs).toLowerCase()] ?? 'application/octet-stream';
    const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
    const range = req.headers.get('range')?.match(/bytes=(\d*)-(\d*)/);
    if (range && (range[1] || range[2])) {
      let start = range[1] ? Number(range[1]) : size - Number(range[2]);
      let end = range[1] && range[2] ? Number(range[2]) : size - 1;
      start = Math.max(0, start);
      end = Math.min(size - 1, end);
      if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
      const body = Readable.toWeb(fs.createReadStream(abs, { start, end })) as ReadableStream;
      return new Response(body, { status: 206, headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) } });
    }
    const body = Readable.toWeb(fs.createReadStream(abs)) as ReadableStream;
    return new Response(body, { status: 200, headers: { ...base, 'Content-Length': String(size) } });
  });
}

