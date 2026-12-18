import { useCallback, useEffect, useState } from 'react';
import type { AbEntry } from '../../shared/types';
import { mediaUrl } from '../lib/media';

type Candidate = Awaited<ReturnType<typeof window.api.abCandidates>>[number];

/** The thumbnail A/B log: what YouTube's Test & compare said, entered by hand. */
export function AbLog() {
  const [log, setLog] = useState<AbEntry[]>([]);
  const [cands, setCands] = useState<Candidate[]>([]);
  const [video, setVideo] = useState('');
  const [winner, setWinner] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [share, setShare] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    void window.api.abLog().then(setLog);
    void window.api.abCandidates().then(setCands);
  }, []);
  useEffect(load, [load]);

  const cur = cands.find((c) => c.video === video);
  useEffect(() => {
    const had = log.find((e) => e.video === video);
    setWinner(had?.winner ?? '');
    setShare(had?.share ?? '');
    setNote(had?.note ?? '');
    if (had) setDate(had.date);
  }, [video, log]);

  async function save() {
    if (!cur) return;
    setErr('');
    setMsg('');
    const r = await window.api.saveAbEntry({ video: cur.video, date, variants: cur.variants, winner, ...(share.trim() ? { share: share.trim() } : {}), ...(note.trim() ? { note: note.trim() } : {}) });
    if (!r.ok) return setErr(r.error);
    setMsg('Saved.');
    load();
  }

  // Did the highest-scored variant win? A running tally, to see whether the scores predict anything.
  const judged = log.filter((e) => e.winner !== 'no result' && e.variants.every((v) => v.score !== undefined));
  const agree = judged.filter((e) => {
    const top = Math.max(...e.variants.map((v) => v.score!));
    return e.variants.find((v) => v.label === e.winner)?.score === top;
  }).length;

  return (
    <div className="trends">
      <h1>A/B log</h1>
      <p className="muted small">YouTube's Test & compare results, entered by hand. Kept in research/ab-log.json.</p>
      <section className="ab-form">
        <label>
          Video
          <select value={video} onChange={(e) => setVideo(e.target.value)}>
            <option value="">Pick a packaged video</option>
            {cands.map((c) => (
              <option key={c.video} value={c.video}>
                {c.video}: {c.title}
                {log.some((e) => e.video === c.video) ? ' (entered)' : ''}
              </option>
            ))}
          </select>
        </label>
        {cur && (
          <>
            <div className="ab-variants">
              {cur.variants.map((v) => (
                <label key={v.label} className={`ab-variant ${winner === v.label ? 'on' : ''}`}>
                  <input type="radio" name="winner" checked={winner === v.label} onChange={() => setWinner(v.label)} />
                  <img src={mediaUrl(v.file)} alt="" />
                  <span>
                    {v.label}
                    {v.score !== undefined && <span className="muted small"> · scored {v.score}/60</span>}
                  </span>
                </label>
              ))}
              <label className={`ab-variant none ${winner === 'no result' ? 'on' : ''}`}>
                <input type="radio" name="winner" checked={winner === 'no result'} onChange={() => setWinner('no result')} />
                <span>No result ("not enough views")</span>
              </label>
            </div>
            <div className="row">
              <label>
                Date <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label>
                Watch-time share <input value={share} onChange={(e) => setShare(e.target.value)} placeholder="e.g. 41%" style={{ width: 90 }} />
              </label>
              <label className="grow">
                Note <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="optional" />
              </label>
              <button className="primary" disabled={!winner} onClick={save}>
                Save
              </button>
            </div>
          </>
        )}
        {!cands.length && <p className="muted small">No packaged videos yet. A video shows up here once step 8 has built its package.</p>}
        {err && <p className="error small">{err}</p>}
        {msg && <p className="ok small">{msg}</p>}
      </section>

      {log.length > 0 && (
        <>
          <h2>Results</h2>
          {judged.length > 0 && (
            <p className="small">
              The highest-scored thumbnail won {agree} of {judged.length} test{judged.length === 1 ? '' : 's'} with a result.
            </p>
          )}
          <table className="trend-table ab-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Video</th>
                <th>Variants (score)</th>
                <th>Winner</th>
                <th>Share</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {log.map((e) => (
                <tr key={e.video}>
                  <td>{e.date}</td>
                  <td>
                    {e.video}
                    <div className="muted small">{e.title}</div>
                  </td>
                  <td>{e.variants.map((v) => `${v.label}${v.score !== undefined ? ` (${v.score})` : ''}`).join(', ')}</td>
                  <td className={e.winner === 'no result' ? 'muted' : 'ok'}>{e.winner}</td>
                  <td>{e.share ?? ''}</td>
                  <td>{e.note ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
