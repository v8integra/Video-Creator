import { useEffect, useState } from 'react';
import type { JobInfo } from '../../shared/types';

const ACTIVE = new Set(['queued', 'running']);

function since(iso?: string, end?: string) {
  if (!iso) return '';
  const s = Math.max(0, Math.round(((end ? Date.parse(end) : Date.now()) - Date.parse(iso)) / 1000));
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
}

/** This video's jobs, plus any job still active on another video (the GPU queue is shared). */
export function JobsPanel({ videoId }: { videoId: string }) {
  const [jobs, setJobs] = useState<JobInfo[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [log, setLog] = useState('');
  const [, tick] = useState(0);

  useEffect(() => {
    window.api.listJobs().then(setJobs);
    const off = window.api.onJobUpdate((j) =>
      setJobs((list) => {
        const i = list.findIndex((x) => x.id === j.id);
        if (i < 0) return [j, ...list];
        const next = list.slice();
        next[i] = j;
        return next;
      }),
    );
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => {
      off();
      clearInterval(t);
    };
  }, []);

  // Keep the open log fresh while its job runs.
  const openJob = jobs.find((j) => j.id === open);
  useEffect(() => {
    if (!open) return;
    let alive = true;
    const load = () => window.api.jobLog(open, 200).then((t) => alive && setLog(t));
    load();
    const t = openJob && ACTIVE.has(openJob.status) ? setInterval(load, 1500) : undefined;
    return () => {
      alive = false;
      if (t) clearInterval(t);
    };
  }, [open, openJob?.status]);

  const shown = jobs
    .filter((j) => j.video === videoId || ACTIVE.has(j.status))
    .sort((a, b) => b.created.localeCompare(a.created))
    .slice(0, 30);
  const gpuQueue = jobs.filter((j) => j.gpu && ACTIVE.has(j.status)).sort((a, b) => a.created.localeCompare(b.created));

  return (
    <div className="jobs">
      <h2>
        Jobs <span className="muted small">GPU queue: {gpuQueue.length ? gpuQueue.map((j) => `${j.label}${j.status === 'running' ? ' (running)' : ''}`).join(' → ') : 'empty'}</span>
      </h2>
      {!shown.length && <p className="muted small">No jobs yet. Claude starts them with run_job.</p>}
      <ul className="job-list">
        {shown.map((j) => (
          <li key={j.id} className={`job job-${j.status}`}>
            <div className="job-row">
              <span className={`badge job-badge-${j.status}`}>{j.status}</span>
              {j.gpu && <span className="gpu-tag">GPU</span>}
              <span className="job-label">
                {j.label}
                {j.video !== videoId && <span className="muted"> · {j.video}</span>}
              </span>
              <span className="muted small">{j.status === 'queued' ? 'waiting' : since(j.started, j.ended)}</span>
              <button className="small-btn" onClick={() => setOpen(open === j.id ? null : j.id)}>
                {open === j.id ? 'Hide log' : 'Log'}
              </button>
              {ACTIVE.has(j.status) && (
                <button className="small-btn" onClick={() => window.api.cancelJob(j.id)}>
                  Cancel
                </button>
              )}
            </div>
            {j.status === 'running' && (
              <div className="progress">
                <div className="bar" style={{ width: `${Math.round((j.progress ?? 0) * 100)}%` }} />
              </div>
            )}
            {(j.lastLine || j.note) && (
              <div className="muted small job-line">
                {j.note ? `${j.note}. ` : ''}
                {j.lastLine}
              </div>
            )}
            {open === j.id && <pre className="job-log">{log || '(no output yet)'}</pre>}
          </li>
        ))}
      </ul>
    </div>
  );
}
