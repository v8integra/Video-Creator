// Lead-in before the first word of a long video, shared by captions, music, upload-kit and stills.
// The rule lives in src/lead-in.json so the composition and these scripts always agree.
import fs from 'node:fs';
import path from 'node:path';

const config = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../..', 'src/channels/v8developing', 'lead-in.json'), 'utf8'));

/** Lead-in frames for a script id (e.g. "video-06"); 0 for Shorts and finished videos. */
export const leadFrames = (id) => (id.includes('short') || config.finished.includes(id.split('@')[0]) ? 0 : config.frames);

/** Lead-in in seconds for a script id. */
export const leadSeconds = (id) => leadFrames(id) / config.fps;
