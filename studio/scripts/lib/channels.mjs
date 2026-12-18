// Channel profiles (Video-Creator/channels/*.json) and each channel's id conventions
// (studio/scripts/<channel>/conventions.mjs), shared by every pipeline script.
//
//   const ch = await channelFor('lesson-03');   // by video id (matches the profile's idPattern)
//   const ch = await channelNamed('v8developing');
//   ch.src, ch.briefsDir, ch.voiceConfig (parsed), ch.conv.isShort(id), ch.conv.leadFrames(id) …
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const studioRoot = path.resolve(import.meta.dirname, '../..');
export const repoRoot = path.resolve(studioRoot, '..');
export const FPS = 30;
// Must match SCENE_PAD_SECONDS in each channel's src/script/load.ts.
export const SCENE_PAD = 0.5;

const profileDir = path.join(repoRoot, 'channels');
const profiles = fs
  .readdirSync(profileDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(profileDir, f), 'utf8')));

const cache = new Map();

async function load(profile) {
  if (cache.has(profile.id)) return cache.get(profile.id);
  const conv = await import(pathToFileURL(path.join(repoRoot, profile.studio.conventions)).href);
  const voiceConfigFile = path.join(repoRoot, profile.studio.voiceConfig);
  const ch = {
    ...profile,
    src: path.join(repoRoot, profile.studio.src),
    scriptDir: path.join(repoRoot, profile.studio.src, 'script'),
    timingsFile: path.join(repoRoot, profile.studio.src, 'script', 'timings.json'),
    briefsDir: path.resolve(repoRoot, profile.briefsDir),
    voiceConfigFile,
    voiceConfig: JSON.parse(fs.readFileSync(voiceConfigFile, 'utf8')),
    conv,
  };
  cache.set(profile.id, ch);
  return ch;
}

export const channelIds = () => profiles.map((p) => p.id);

export async function channelNamed(name) {
  const p = profiles.find((x) => x.id === name || x.npmPrefix === name);
  if (!p) throw new Error(`Unknown channel "${name}". Channels: ${channelIds().join(', ')}`);
  return load(p);
}

/** The channel a video id belongs to, from the profiles' idPattern. A "@variant" suffix is ignored. */
export async function channelFor(id) {
  const base = id.split('@')[0];
  const hits = profiles.filter((p) => new RegExp(p.idPattern).test(base));
  if (hits.length !== 1) throw new Error(`Id "${id}" matches ${hits.length ? hits.map((h) => h.id).join(' and ') : 'no channel'}. Check channels/*.json idPattern.`);
  return load(hits[0]);
}

/** The channel a composition id belongs to. Profiles are tried most specific first (the catch-all "." last). */
export async function channelForComposition(comp) {
  const ordered = [...profiles].sort((a, b) => b.compositionPattern.length - a.compositionPattern.length);
  return load(ordered.find((p) => new RegExp(p.compositionPattern).test(comp)));
}

/** --channel=<id or npm prefix> from argv, if given. */
export const channelArg = (argv) => argv.find((a) => a.startsWith('--channel='))?.split('=')[1];

/** Scene start times for an id: lead-in, then each scene's clip plus the scene pad, rounded to frames like the composition. */
export function sceneStarts(ch, id, scenes) {
  let t = ch.conv.leadSeconds(id);
  return scenes.map((s) => {
    const start = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
    return start;
  });
}
