import { useCallback, useEffect, useMemo, useState } from 'react';
import type { JobInfo, QuotaInfo, TrendRow, TrendRun } from '../../shared/types';
import { EvidenceList, num } from '../components/Evidence';

const STATUS: Record<TrendRun['status'], string> = { running: 'Running', done: 'Done', failed: 'Failed', 'needs-claude': "Waiting for Claude's analysis" };

export function QuotaLine({ q }: { q: QuotaInfo | null }) {
  if (!q) return null;
  if (!q.hasKey) return <span className="muted small">YouTube: no API key yet (Settings).</span>;
  const pct = Math.min(100, (q.used / q.limit) * 100);
  return (
    <span className="quota small">
      YouTube quota today: <strong>{q.used.toLocaleString()}</strong> of {q.limit.toLocaleString()} units
      <span className="quota-bar"><span style={{ width: `${pct}%` }} /></span>
      <span className="muted">{q.calls} calls, {q.cacheHits} from cache · resets midnight Pacific</span>
    </span>
  );
}

export function useQuota() {
  const [q, setQ] = useState<QuotaInfo | null>(null);
  useEffect(() => {
    const load = () => void window.api.quota().then(setQ);
    load();
    const offT = window.api.onTrendsChanged(load);
    const offJ = window.api.onJobUpdate(load);
    return () => {
      offT();
      offJ();
    };
  }, []);
  return q;
}

export function Trends({ defaultSeed }: { defaultSeed?: string }) {
  const q = useQuota();
  const [runs, setRuns] = useState<TrendRun[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [detail, setDetail] = useState<{ run: TrendRun; rows: TrendRow[] } | null>(null);
  const [seed, setSeed] = useState(defaultSeed ?? '');
  const [variants, setVariants] = useState('');
  const [days, setDays] = useState<7 | 30>(7);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [job, setJob] = useState<JobInfo | null>(null);
  const [showAll, setShowAll] = useState(false);

  const load = useCallback(() => {
    void window.api.listTrendRuns().then((r) => {
      setRuns(r);
      setSel((cur) => cur ?? r[0]?.id ?? null);
    });
  }, []);
  useEffect(() => {
    load();
    return window.api.onTrendsChanged(load);
  }, [load]);
  useEffect(() => {
    if (!sel) return setDetail(null);
    void window.api.getTrendRun(sel).then(setDetail);
  }, [sel, runs]);
  useEffect(() => window.api.onJobUpdate((j) => j.kind === 'trend' && setJob(j)), []);

  async function start() {
    setBusy(true);
    setError('');
    const r = await window.api.startTrendRun(seed, days, variants.split(',').map((v) => v.trim()).filter(Boolean));
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setSel(r.runId);
  }

  const run = detail?.run;
  const rows = useMemo(() => {
    const all = [...(detail?.rows ?? [])].sort((a, b) => b.viewsPerHour - a.viewsPerHour);
    return showAll ? all : all.filter((r) => r.relevant !== false);
  }, [detail, showAll]);
  const byId = useMemo(() => new Map((detail?.rows ?? []).map((r) => [r.videoId, r])), [detail]);
  const running = job && (job.status === 'running' || job.status === 'queued') ? job : null;

  return (
    <div className="trends">
      <div className="home-head">
        <h1>Trends</h1>
        <QuotaLine q={q} />
      </div>
      <div className="trend-form">
        <label>
          Seed
          <input value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="AI Engineering" />
        </label>
        <label>
          Close variants <span className="muted">(optional, comma-separated, up to 2; 100 units each)</span>
          <input value={variants} onChange={(e) => setVariants(e.target.value)} placeholder="free online courses" />
        </label>
        <div className="window">
          Window
          {[7, 30].map((d) => (
            <button key={d} className={`version-tab ${days === d ? 'on' : ''}`} onClick={() => setDays(d as 7 | 30)}>
              {d} days
            </button>
          ))}
        </div>
        <button className="primary" disabled={busy || seed.trim().length < 2 || !!running} onClick={start}>
          Run
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      {running && (
        <p className="muted small">
          {running.status === 'queued' ? 'Waiting for the GPU…' : `Running${running.progress !== undefined ? ` ${Math.round(running.progress * 100)}%` : ''}`}: {running.lastLine}
        </p>
      )}

      <div className="trend-body">
        <aside className="trend-runs">
          {runs.map((r) => (
            <button key={r.id} className={`trend-run ${sel === r.id ? 'on' : ''}`} onClick={() => setSel(r.id)}>
              <strong>{r.seed}</strong>
              <span className="muted small">
                {r.created.slice(0, 10)} · {r.windowDays} d · {STATUS[r.status]}
                {r.status === 'done' ? ` · ${r.options.length} options` : ''}
              </span>
            </button>
          ))}
          {!runs.length && <p className="muted small">No runs yet.</p>}
        </aside>

        {run && (
          <section className="trend-detail">
            <h2>
              “{run.seed}” <span className="muted small">{run.variants.length ? `+ ${run.variants.join(', ')} · ` : ''}last {run.windowDays} days · {run.analysis === 'local' ? 'local model' : 'Claude'}</span>
            </h2>
            <p className="muted small">
              {STATUS[run.status]} · {run.counts.results} videos found, {run.counts.relevant} on the seed, {run.counts.channels} channel medians · {run.quota.used} units used, {run.quota.cacheHits} cached calls
              {run.video ? ` · for ${run.video}` : ''}
            </p>
            {run.error && <p className="error">{run.error}</p>}

            {run.options.length > 0 && (
              <>
                <h3>Options</h3>
                <ol className="trend-options">
                  {run.options.map((o, i) => (
                    <li key={i}>
                      <strong>{o.title}</strong>
                      {o.angle && <span className="option-angle">{o.angle}</span>}
                      <span className="muted small option-why">{o.why}</span>
                      {o.competition && <span className="small">Competition: {o.competition}</span>}
                      {o.evidence && <EvidenceList evidence={o.evidence} />}
                    </li>
                  ))}
                </ol>
              </>
            )}
            {run.dropped.length > 0 && (
              <details className="small">
                <summary className="muted">{run.dropped.length} drafted idea{run.dropped.length === 1 ? '' : 's'} dropped by the evidence check</summary>
                <ul>
                  {run.dropped.map((d, i) => (
                    <li key={i}>
                      {d.title}: <span className="muted">{d.reason}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {run.clusters.length > 0 && (
              <>
                <h3>Clusters</h3>
                <div className="clusters">
                  {run.clusters.map((c) => (
                    <div key={c.name} className="cluster">
                      <strong>{c.name}</strong> <span className="muted small">{c.videoIds.length} videos</span>
                      <p className="small">{c.summary}</p>
                      <p className="muted small">{c.videoIds.slice(0, 4).map((id) => byId.get(id)?.title).filter(Boolean).join(' · ')}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {detail.rows.length > 0 && (
              <>
                <h3>
                  Results{' '}
                  <label className="small muted">
                    <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> include off-seed ({detail.rows.filter((r) => r.relevant === false).length})
                  </label>
                </h3>
                <div className="table-wrap">
                  <table className="trend-table">
                    <thead>
                      <tr>
                        <th>Video</th>
                        <th>Channel</th>
                        <th>Age</th>
                        <th>Views</th>
                        <th>Views/h</th>
                        <th>Channel median</th>
                        <th>Outlier</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.videoId} className={r.relevant === false ? 'off-seed' : ''}>
                          <td>
                            <button className="link" title={r.url} onClick={() => window.api.openExternal(r.url)}>
                              {r.title}
                            </button>
                            {r.isShort && <span className="muted small"> · Short</span>}
                            {r.relevant === false && <span className="muted small"> · off-seed</span>}
                          </td>
                          <td>{r.channelTitle}</td>
                          <td>{r.ageHours < 48 ? `${Math.round(r.ageHours)} h` : `${Math.round(r.ageHours / 24)} d`}</td>
                          <td>{num(r.views)}</td>
                          <td>{num(r.viewsPerHour)}</td>
                          <td>{r.channelMedian === null ? '–' : num(r.channelMedian)}</td>
                          <td className={r.flagged ? 'flag' : ''}>{r.outlierRatio === null ? '–' : `${r.outlierRatio}×`}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
