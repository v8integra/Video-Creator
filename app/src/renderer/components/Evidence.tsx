import type { Evidence, TopicOption } from '../../shared/types';

export const num = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}k` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(Math.round(n)));

/** The videos behind a trend option, with our numbers. Links open in the browser. */
export function EvidenceList({ evidence }: { evidence: Evidence[] }) {
  return (
    <ul className="evidence">
      {evidence.map((e) => (
        <li key={e.videoId}>
          <button className="link" title={e.url} onClick={(ev) => (ev.preventDefault(), window.api.openExternal(e.url))}>
            {e.title}
          </button>
          <span className="muted">
            {' '}
            · {e.channel} · {num(e.views)} views · {num(e.viewsPerHour)}/h · {e.ageDays} d
            {e.outlierRatio !== null && <span className={e.outlierRatio >= 3 ? 'flag' : ''}> · {e.outlierRatio}× channel median</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function OptionExtras({ option }: { option: TopicOption }) {
  if (!option.evidence?.length && !option.competition) return null;
  return (
    <details className="option-extras" onClick={(e) => e.stopPropagation()}>
      <summary>
        Evidence: {option.evidence?.length ?? 0} videos{option.competition ? ` · ${option.competition}` : ''}
      </summary>
      {option.evidence && <EvidenceList evidence={option.evidence} />}
    </details>
  );
}
