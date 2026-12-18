// The trend math. It is ours, not the model's: the model only filters, groups and words things.
//   views/hour    = views ÷ hours since publish
//   outlier ratio = a video's views ÷ the median views of its channel's last 15 uploads
//   flagged       = outlier ratio of 3 or more
//   An idea needs evidence from 2 or more videos, not one viral outlier.
import type { Evidence, TopicOption, TrendRow } from '../shared/types';

export const OUTLIER_FLAG = 3;
export const MIN_EVIDENCE = 2;

export function median(xs: number[]): number | null {
  const a = xs.filter((x) => Number.isFinite(x)).sort((p, q) => p - q);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/** Hours since publish, at least 1 so a video minutes old doesn't get a huge rate. */
export const ageHours = (publishedAt: string, now = Date.now()) => Math.max(1, (now - Date.parse(publishedAt)) / 3_600_000);

export function computeRow(input: { views: number; publishedAt: string; channelMedian: number | null }, now = Date.now()) {
  const hours = ageHours(input.publishedAt, now);
  const viewsPerHour = input.views / hours;
  const outlierRatio = input.channelMedian && input.channelMedian > 0 ? input.views / input.channelMedian : null;
  return {
    ageHours: Math.round(hours * 10) / 10,
    viewsPerHour: Math.round(viewsPerHour * 10) / 10,
    outlierRatio: outlierRatio === null ? null : Math.round(outlierRatio * 100) / 100,
    flagged: outlierRatio !== null && outlierRatio >= OUTLIER_FLAG,
  };
}

export const evidenceOf = (r: TrendRow): Evidence => ({
  videoId: r.videoId,
  title: r.title,
  channel: r.channelTitle,
  views: r.views,
  viewsPerHour: r.viewsPerHour,
  outlierRatio: r.outlierRatio,
  ageDays: Math.round((r.ageHours / 24) * 10) / 10,
  url: r.url,
});

/**
 * Checks drafted options against the table: evidence must be on-seed videos from this run, at least
 * MIN_EVIDENCE distinct ones, from at least 2 channels. Returns kept options (with our evidence
 * objects) and dropped ones with the reason.
 */
export function checkOptions(
  drafts: { title: string; angle?: string; why: string; evidence: string[]; cluster?: string }[],
  rows: TrendRow[],
  windowDays: number,
  clusterSizes: Map<string, { n: number; medianViews: number | null }>,
) {
  const byId = new Map(rows.filter((r) => r.relevant).map((r) => [r.videoId, r]));
  const kept: TopicOption[] = [];
  const dropped: { title: string; reason: string }[] = [];
  const seenTitles = new Set<string>();
  for (const d of drafts) {
    const title = String(d.title ?? '').trim();
    if (!title) continue;
    const key = title.toLowerCase();
    if (seenTitles.has(key)) {
      dropped.push({ title, reason: 'duplicate title' });
      continue;
    }
    const ev = [...new Set(d.evidence ?? [])].map((id) => byId.get(id)).filter((r): r is TrendRow => !!r);
    const unknown = (d.evidence ?? []).filter((id) => !byId.has(id));
    const channels = new Set(ev.map((r) => r.channelId));
    if (ev.length < MIN_EVIDENCE) {
      dropped.push({ title, reason: `evidence from ${ev.length} on-seed video${ev.length === 1 ? '' : 's'}${unknown.length ? ` (${unknown.length} id${unknown.length === 1 ? '' : 's'} not in the run's on-seed results)` : ''}; ideas need ${MIN_EVIDENCE} or more` });
      continue;
    }
    if (channels.size < 2) {
      dropped.push({ title, reason: 'all evidence is from one channel' });
      continue;
    }
    seenTitles.add(key);
    ev.sort((a, b) => b.viewsPerHour - a.viewsPerHour);
    const c = d.cluster ? clusterSizes.get(d.cluster) : undefined;
    const competition = c
      ? `${c.n} on-seed video${c.n === 1 ? '' : 's'} in the last ${windowDays} days on this (median ${c.medianViews === null ? '?' : Math.round(c.medianViews).toLocaleString('en-US')} views)`
      : `${ev.length} on-seed videos in the last ${windowDays} days back it`;
    const flagged = ev.filter((r) => r.flagged).length;
    const numbers = `${ev.length} videos, top ${Math.round(ev[0].viewsPerHour).toLocaleString('en-US')} views/hour${flagged ? `, ${flagged} flagged outlier${flagged === 1 ? '' : 's'}` : ''}`;
    kept.push({ title, ...(d.angle ? { angle: d.angle } : {}), why: `${String(d.why ?? '').trim()} (${numbers})`, evidence: ev.map(evidenceOf), competition });
  }
  return { kept, dropped };
}
