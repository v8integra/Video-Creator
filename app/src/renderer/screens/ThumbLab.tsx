import { useCallback, useEffect, useState } from 'react';
import type { JobInfo, ThumbResearch, TrendRun } from '../../shared/types';
import { num } from '../components/Evidence';
import { MockFeed } from '../components/MockFeed';
import { mediaUrl } from '../lib/media';

export function ResearchView({ r, ourChannel }: { r: ThumbResearch; ourChannel?: string }) {
  return (
    <div className="research">
      <p className="muted small">
        {r.status === 'running' ? 'Running' : r.status === 'failed' ? 'Failed' : 'Done'} · {r.references.length} references from{' '}
        {r.source.kind === 'trend-run' ? `trend run ${r.source.trendRun} (0 units)` : `a YouTube search (${r.quota.used} units)`}
        {r.video ? ` · for ${r.video}` : ''}
      </p>
      {r.error && <p className="error">{r.error}</p>}
      {r.pattern && (
        <div className="pattern">
          <h3>What they have in common</h3>
          <p>{r.pattern.summary}</p>
          <ul className="small">
            {r.pattern.stats.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          {r.pattern.gaps.length > 0 && (
            <>
              <h3>Ways to stand out</h3>
              <ul className="small">
                {r.pattern.gaps.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      {r.references.length > 0 && (
        <>
          <h3>Feed preview</h3>
          <MockFeed research={r} ourChannel={ourChannel} />
          <h3>References</h3>
          <div className="ref-grid">
            {r.references.map((x) => (
              <div key={x.videoId} className="ref">
                <img src={mediaUrl(x.image)} alt="" loading="lazy" />
                <button className="link small" title={x.url} onClick={() => window.api.openExternal(x.url)}>
                  {x.title}
                </button>
                <span className="muted small">
                  {x.channel} · {num(x.views)} views{x.outlierRatio !== null && <span className={x.outlierRatio >= 3 ? 'flag' : ''}> · {x.outlierRatio}×</span>} · picked by {x.picked.join(' + ')}
                </span>
                {x.look && (
                  <span className="small look">
                    {x.look.text ? `“${x.look.text}” (${x.look.wordCount} words)` : 'No text'} · {x.look.face ? `face${x.look.expression ? `, ${x.look.expression}` : ''}` : 'no face'} · {x.look.colors.join(', ')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function ThumbLab() {
  const [list, setList] = useState<ThumbResearch[]>([]);
  const [runs, setRuns] = useState<TrendRun[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [cur, setCur] = useState<ThumbResearch | null>(null);
  const [topic, setTopic] = useState('');
  const [fromRun, setFromRun] = useState('');
  const [error, setError] = useState('');
  const [job, setJob] = useState<JobInfo | null>(null);

  const load = useCallback(() => {
    void window.api.listThumbResearch().then((l) => {
      setList(l);
      setSel((s) => s ?? l[0]?.id ?? null);
    });
  }, []);
  useEffect(() => {
    load();
    void window.api.listTrendRuns().then((r) => setRuns(r.filter((x) => x.status === 'done')));
    const off = window.api.onThumbsChanged(load);
    const offJ = window.api.onJobUpdate((j) => j.kind === 'thumb-research' && setJob(j));
    return () => {
      off();
      offJ();
    };
  }, [load]);
  useEffect(() => {
    if (!sel) return setCur(null);
    void window.api.getThumbResearch(sel).then(setCur);
  }, [sel, list]);

  async function start() {
    setError('');
    const r = await window.api.startThumbResearch(topic, fromRun || undefined);
    if (!r.ok) return setError(r.error);
    setSel(r.researchId);
  }
  const running = job && (job.status === 'running' || job.status === 'queued') ? job : null;

  return (
    <div className="trends">
      <h1>Thumbnail lab</h1>
      <div className="trend-form">
        <label>
          Topic
          <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="AI agents explained" />
        </label>
        <label>
          Candidates from
          <select value={fromRun} onChange={(e) => setFromRun(e.target.value)}>
            <option value="">A YouTube search (about 140 units)</option>
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                Trend run {r.id} (0 units)
              </option>
            ))}
          </select>
        </label>
        <button className="primary" disabled={topic.trim().length < 2 || !!running} onClick={start}>
          Pull references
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
          {list.map((r) => (
            <button key={r.id} className={`trend-run ${sel === r.id ? 'on' : ''}`} onClick={() => setSel(r.id)}>
              <strong>{r.topic}</strong>
              <span className="muted small">
                {r.created.slice(0, 10)} · {r.references.length} refs · {r.ours.length} ours · {r.status}
              </span>
            </button>
          ))}
          {!list.length && <p className="muted small">No research yet.</p>}
        </aside>
        {cur && (
          <section className="trend-detail">
            <h2>“{cur.topic}”</h2>
            <ResearchView r={cur} />
          </section>
        )}
      </div>
    </div>
  );
}

