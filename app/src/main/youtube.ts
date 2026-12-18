// YouTube Data API v3 with a quota guard and a 24-hour cache.
//
// - Costs: search.list 100 units; videos.list, channels.list and playlistItems.list 1 unit per call
//   (up to 50 ids per call).
// - The ledger (<userData>/quota.json) counts units per quota day. YouTube resets the quota at
//   midnight Pacific, so the day is the Pacific date.
// - A call that would take the day past the limit (Settings, default 3,000) is refused before it's sent.
// - Every response is cached in research/cache/youtube/ (gitignored) for 24 hours; a cache hit costs 0.
// - The key comes from secrets.ts and is never logged, cached or returned.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import type { QuotaInfo } from '../shared/types';
import { getYoutubeKey } from './secrets';
import { loadSettings } from './settings';
import { repoRoot } from './store';

const API = 'https://www.googleapis.com/youtube/v3';
const COST: Record<string, number> = { search: 100, videos: 1, channels: 1, playlistItems: 1 };
const TTL_MS = 24 * 3600 * 1000;
const cacheDir = path.join(repoRoot, 'research', 'cache', 'youtube');

export class QuotaError extends Error {}

interface Ledger {
  day: string;
  used: number;
  calls: number;
  cacheHits: number;
  log: { at: string; endpoint: string; units: number }[];
}

const ledgerFile = () => path.join(app.getPath('userData'), 'quota.json');
export const pacificDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(d);

function ledger(): Ledger {
  const today = pacificDay();
  try {
    const l = JSON.parse(fs.readFileSync(ledgerFile(), 'utf8')) as Ledger;
    if (l.day === today) return l;
  } catch {
    /* first use */
  }
  return { day: today, used: 0, calls: 0, cacheHits: 0, log: [] };
}

function saveLedger(l: Ledger) {
  l.log = l.log.slice(-500);
  fs.mkdirSync(path.dirname(ledgerFile()), { recursive: true });
  fs.writeFileSync(ledgerFile(), JSON.stringify(l, null, 2));
}

export function quota(): QuotaInfo {
  const l = ledger();
  return { day: l.day, used: l.used, limit: loadSettings().quotaLimit, calls: l.calls, cacheHits: l.cacheHits, hasKey: !!getYoutubeKey() };
}

/** Units left today under the app's limit. */
export const unitsLeft = () => Math.max(0, quota().limit - quota().used);

type Params = Record<string, string | number | undefined>;

/** One API call: from cache if fresh, else checked against the quota, sent, counted and cached. */
function cacheEntry(endpoint: string, params: Params) {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '').sort(([a], [b]) => a.localeCompare(b))) as Record<string, string | number>;
  const key = crypto.createHash('sha256').update(`${endpoint}?${JSON.stringify(clean)}`).digest('hex').slice(0, 32);
  return { clean, cacheFile: path.join(cacheDir, `${endpoint}-${key}.json`) };
}

/** Would this call come from the cache (fetched in the last 24 hours)? */
export function isCached(endpoint: keyof typeof COST, params: Params): boolean {
  try {
    const c = JSON.parse(fs.readFileSync(cacheEntry(endpoint, params).cacheFile, 'utf8')) as { fetchedAt: string };
    return Date.now() - Date.parse(c.fetchedAt) < TTL_MS;
  } catch {
    return false;
  }
}

export async function ytCall<T>(endpoint: keyof typeof COST, params: Params): Promise<{ data: T; cached: boolean; units: number }> {
  const { clean, cacheFile } = cacheEntry(endpoint, params);
  try {
    const c = JSON.parse(fs.readFileSync(cacheFile, 'utf8')) as { fetchedAt: string; data: T };
    if (Date.now() - Date.parse(c.fetchedAt) < TTL_MS) {
      const l = ledger();
      l.cacheHits++;
      saveLedger(l);
      return { data: c.data, cached: true, units: 0 };
    }
  } catch {
    /* not cached */
  }

  const apiKey = getYoutubeKey();
  if (!apiKey) throw new QuotaError('No YouTube API key yet. Add it in Settings.');
  const cost = COST[endpoint];
  const l = ledger();
  const limit = loadSettings().quotaLimit;
  if (l.used + cost > limit) {
    throw new QuotaError(`Refused: this ${endpoint} call costs ${cost} unit${cost > 1 ? 's' : ''} and today's use is ${l.used} of the ${limit}-unit limit (Settings). The quota resets at midnight Pacific.`);
  }
  // Count before sending: YouTube charges for failed calls too.
  l.used += cost;
  l.calls++;
  l.log.push({ at: new Date().toISOString(), endpoint, units: cost });
  saveLedger(l);

  const url = new URL(`${API}/${endpoint}`);
  for (const [k, v] of Object.entries(clean)) url.searchParams.set(k, String(v));
  url.searchParams.set('key', apiKey);
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  const body = (await res.json().catch(() => ({}))) as T & { error?: { message?: string; errors?: { reason?: string }[] } };
  if (!res.ok || body.error) {
    const reason = body.error?.errors?.[0]?.reason ?? res.status;
    // Strip anything that could echo the key back.
    const msg = String(body.error?.message ?? res.statusText).replace(apiKey, '<key>');
    throw new Error(`YouTube ${endpoint} failed (${reason}): ${msg}`);
  }
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify({ fetchedAt: new Date().toISOString(), endpoint, params: clean, data: body }));
  return { data: body, cached: false, units: cost };
}

// ---------- typed helpers ----------

export interface YtVideo {
  id: string;
  snippet: { title: string; description: string; channelId: string; channelTitle: string; publishedAt: string; tags?: string[]; thumbnails?: Record<string, { url: string; width: number; height: number }> };
  statistics: { viewCount?: string; likeCount?: string; commentCount?: string };
  contentDetails: { duration: string };
}

export interface YtChannel {
  id: string;
  snippet: { title: string };
  statistics: { subscriberCount?: string; videoCount?: string; viewCount?: string };
  contentDetails: { relatedPlaylists: { uploads: string } };
}

const chunks = <T>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

export type SearchOpts = { order?: 'relevance' | 'viewCount' | 'date'; publishedAfter?: string; maxResults?: number; regionCode?: string; relevanceLanguage?: string };
export const searchParams = (q: string, opts: SearchOpts = {}): Params => ({
  part: 'snippet',
  type: 'video',
  q,
  order: opts.order ?? 'relevance',
  publishedAfter: opts.publishedAfter,
  maxResults: opts.maxResults ?? 50,
  regionCode: opts.regionCode,
  relevanceLanguage: opts.relevanceLanguage ?? 'en',
});

export async function search(q: string, opts: SearchOpts = {}) {
  const r = await ytCall<{ items: { id: { videoId?: string } }[] }>('search', searchParams(q, opts));
  return { ids: r.data.items.map((i) => i.id.videoId).filter((x): x is string => !!x), cached: r.cached, units: r.units };
}

export async function videos(ids: string[]) {
  let units = 0;
  let cacheHits = 0;
  const out: YtVideo[] = [];
  for (const part of chunks([...new Set(ids)], 50)) {
    const r = await ytCall<{ items: YtVideo[] }>('videos', { part: 'snippet,statistics,contentDetails', id: part.join(','), maxResults: 50 });
    out.push(...r.data.items);
    units += r.units;
    if (r.cached) cacheHits++;
  }
  return { items: out, units, cacheHits };
}

export async function channels(ids: string[]) {
  let units = 0;
  let cacheHits = 0;
  const out: YtChannel[] = [];
  for (const part of chunks([...new Set(ids)], 50)) {
    const r = await ytCall<{ items: YtChannel[] }>('channels', { part: 'snippet,statistics,contentDetails', id: part.join(','), maxResults: 50 });
    out.push(...r.data.items);
    units += r.units;
    if (r.cached) cacheHits++;
  }
  return { items: out, units, cacheHits };
}

/** The newest video ids on an uploads playlist. */
export async function recentUploads(uploadsPlaylist: string, n = 15) {
  const r = await ytCall<{ items: { contentDetails: { videoId: string } }[] }>('playlistItems', { part: 'contentDetails', playlistId: uploadsPlaylist, maxResults: n });
  return { ids: r.data.items.map((i) => i.contentDetails.videoId), units: r.units, cached: r.cached };
}

/** ISO 8601 duration (PT1H2M3S) to seconds. */
export function durationSec(iso: string): number {
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return (+(m[1] ?? 0)) * 86400 + (+(m[2] ?? 0)) * 3600 + (+(m[3] ?? 0)) * 60 + +(m[4] ?? 0);
}
