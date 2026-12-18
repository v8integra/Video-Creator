import { useEffect, useState } from 'react';
import type { CheckItem, PackageRecord, VideoState } from '../../shared/types';

const AREA = (a: string) => (a === 'video' ? 'Video' : a === 'kit' ? 'Upload kit' : a === 'thumbnails' ? 'Thumbnails' : `Short ${a}`);
const ICON = { pass: '✓', warn: '!', fail: '✗' } as const;
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

/** Step 8: the package record's checklist and files, and "Copy to YouTubeVideos" once approved. */
export function PackageView({ path }: { path: string }) {
  const [rec, setRec] = useState<PackageRecord | null | undefined>(undefined);
  const [video, setVideo] = useState<VideoState | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [exists, setExists] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRec(undefined);
    window.api.readText(path).then((t) => setRec(t ? (JSON.parse(t) as PackageRecord) : null));
  }, [path]);
  useEffect(() => {
    if (!rec) return;
    const load = () => void window.api.getVideo(rec.video).then(setVideo);
    load();
    return window.api.onVideosChanged(load);
  }, [rec]);

  if (rec === undefined) return <p className="muted small">Loading…</p>;
  if (rec === null) return <p className="error small">Can't read {path}.</p>;
  const approved = video?.steps[7].status === 'approved';
  const latest = video?.packagePath === rec.root;

  async function copy(replace: boolean) {
    setBusy(true);
    setErr('');
    setMsg('');
    setExists(null);
    const r = await window.api.copyPackage(rec!.video, replace);
    setBusy(false);
    if (r.ok) setMsg(`Copied to ${r.to}`);
    else if (r.exists) setExists(r.exists);
    else setErr(r.error);
  }

  const areas = [...new Set(rec.checklist.map((c) => c.area))];
  return (
    <div className="package">
      <p className="small">
        <code>{rec.root}</code> · built {new Date(rec.built).toLocaleString()} · <span className="ok">{rec.counts.pass} pass</span>
        {rec.counts.warn > 0 && <span className="warn-text"> · {rec.counts.warn} to look at</span>}
        {rec.counts.fail > 0 && <span className="error"> · {rec.counts.fail} failing</span>}
      </p>
      {areas.map((a) => (
        <div key={a} className="check-area">
          <h3>{AREA(a)}</h3>
          <ul className="checklist">
            {rec.checklist
              .filter((c) => c.area === a)
              .map((c: CheckItem, i) => (
                <li key={i} className={c.result}>
                  <span className="check-icon">{ICON[c.result]}</span> <strong>{c.check}</strong> <span className="muted">{c.detail}</span>
                </li>
              ))}
          </ul>
        </div>
      ))}
      <details className="small">
        <summary className="muted">{rec.files.length} files</summary>
        <ul className="files">
          {rec.files.map((f) => (
            <li key={f.path}>
              <code>{f.path}</code> <span className="muted">{kb(f.bytes)} · from {f.source}</span>
            </li>
          ))}
        </ul>
      </details>
      <div className="copy-box">
        {approved && latest ? (
          <>
            <button className="primary" disabled={busy} onClick={() => copy(false)}>
              {busy ? 'Copying…' : 'Copy to YouTubeVideos'}
            </button>
            {video?.copiedTo && <span className="muted small"> Last copied to {video.copiedTo} on {new Date(video.copiedAt!).toLocaleString()}</span>}
          </>
        ) : (
          <span className="muted small">{latest ? 'Approve step 8 to copy the package to YouTubeVideos.' : 'A newer package was built; this one is kept for the record.'}</span>
        )}
        {exists && (
          <p className="warn-box small">
            {exists} already exists. Replace it? The old folder is renamed "(replaced …)", not deleted.{' '}
            <button disabled={busy} onClick={() => copy(true)}>
              Replace
            </button>{' '}
            <button onClick={() => setExists(null)}>Keep it</button>
          </p>
        )}
        {msg && <p className="ok small">{msg}</p>}
        {err && <p className="error small">{err}</p>}
      </div>
    </div>
  );
}
