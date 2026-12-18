import { RUBRIC, type EvalVariant, type RubricKey, type ThumbEval } from '../../shared/types';
import { mediaUrl } from '../lib/media';

const VERDICT = { keep: 'Keep', revise: 'Revise', drop: 'Drop' } as const;

function Bar({ n }: { n: number }) {
  return (
    <span className="score-bar">
      <span className={n <= 3 ? 'low' : n >= 7 ? 'high' : ''} style={{ width: `${n * 10}%` }} />
    </span>
  );
}

function Card({ v, prev }: { v: EvalVariant; prev?: number }) {
  const delta = prev !== undefined && v.total !== undefined ? v.total - prev : null;
  return (
    <div className={`score-card ${v.format}`}>
      <div className="score-imgs">
        <img className="score-full" src={mediaUrl(v.image)} alt="" />
        <figure>
          <img src={mediaUrl(v.small)} alt="" style={{ width: v.format === 'long' ? 168 : 68 }} />
          <figcaption className="muted small">phone size</figcaption>
        </figure>
      </div>
      <div className="score-head">
        <strong>{v.label}</strong>
        <span className="muted small">{v.format === 'long' ? '16:9 video' : '9:16 Short'}</span>
        {v.total !== undefined && (
          <span className="score-total">
            {v.total}
            <span className="muted">/60</span>
            {delta !== null && delta !== 0 && <span className={delta > 0 ? 'up' : 'down'}> {delta > 0 ? `+${delta}` : delta}</span>}
          </span>
        )}
      </div>
      {v.scores ? (
        <table className="score-table">
          <tbody>
            {RUBRIC.map((r) => (
              <tr key={r.key} title={`${r.ask}${v.samples ? ` Samples: ${v.samples.map((s) => s[r.key as RubricKey]).join(', ')}` : ''}`}>
                <td>{r.name}</td>
                <td>
                  <Bar n={v.scores![r.key as RubricKey]} />
                </td>
                <td className="score-n">{v.scores![r.key as RubricKey]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted small">Not scored yet.</p>
      )}
      <p className="muted small">
        Measured: contrast {v.measured.contrast}, brightness {v.measured.brightness}
      </p>
      {v.adjustments?.map((a) => (
        <p key={a} className="small warn-text">
          {a}
        </p>
      ))}
      {v.modelNotes && (
        <p className="small">
          <span className="who">Model</span> {v.modelNotes}
        </p>
      )}
      {v.claude && (
        <p className="small">
          <span className="who claude">Claude{v.claude.verdict ? ` · ${VERDICT[v.claude.verdict]}` : ''}</span> {v.claude.notes}
        </p>
      )}
    </div>
  );
}

export function ScoreCards({ e }: { e: ThumbEval }) {
  const long = e.variants.filter((v) => v.format === 'long');
  const short = e.variants.filter((v) => v.format === 'short');
  return (
    <div className="score-cards-wrap">
      <p className="muted small">
        Round {e.round} · {e.analysis === 'local' ? `scored by the local model (median of ${e.variants[0]?.samples?.length ?? 5})` : 'scored by Claude'} · {long.length} for the video, {short.length} for Shorts
        {long.length > 0 && long.length < 3 ? ' · Test & compare needs 3 for the video' : ''}
        {e.status !== 'done' ? ` · ${e.status}` : ''}
      </p>
      {e.error && <p className="error small">{e.error}</p>}
      {e.claudeSummary && (
        <p className="claude-summary small">
          <span className="who claude">Claude</span> {e.claudeSummary}
        </p>
      )}
      <div className="score-cards">
        {[...long, ...short].map((v) => (
          <Card key={v.label} v={v} prev={e.previous?.[v.label]} />
        ))}
      </div>
    </div>
  );
}
