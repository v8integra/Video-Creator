import { useEffect, useState } from 'react';
import { currentStep, STEPS, type VideoState } from '../../shared/types';
import { StatusBadge } from '../components/StatusBadge';

interface Props {
  video: VideoState | null;
  channelName: (id: string) => string;
}

const START_LABEL = { trends: 'Trend seed', series: 'Next in series', lesson: 'Next lesson', prompt: 'Prompt' } as const;

export function Workspace({ video, channelName }: Props) {
  const [selected, setSelected] = useState<number | null>(null);

  // Open on the step the video is on.
  useEffect(() => {
    if (video && selected === null) setSelected(currentStep(video)?.n ?? STEPS.length);
  }, [video, selected]);

  if (!video) return <p className="empty">This video's state.json can't be read.</p>;

  const step = video.steps.find((s) => s.n === selected) ?? video.steps[0];
  const def = STEPS.find((s) => s.n === step.n)!;
  const version = step.versions.find((v) => v.v === step.currentVersion);

  return (
    <div className="workspace">
      <aside className="tracker">
        <div className="tracker-head">
          <div className="video-id">{video.id}</div>
          <div className="tracker-title">{video.title}</div>
          <div className="muted small">{channelName(video.channel)}</div>
        </div>
        <ol>
          {video.steps.map((s) => {
            const d = STEPS.find((x) => x.n === s.n)!;
            return (
              <li key={s.n}>
                <button className={`step ${s.n === step.n ? 'on' : ''}`} onClick={() => setSelected(s.n)}>
                  <span className="step-n">{s.n}</span>
                  <span className="step-name">{d.name}</span>
                  <StatusBadge status={s.status} />
                </button>
              </li>
            );
          })}
        </ol>
      </aside>

      <section className="step-panel">
        <div className="step-panel-head">
          <h1>
            {def.n}. {def.name}
          </h1>
          <StatusBadge status={step.status} />
        </div>
        <p>{def.does}</p>
        <p className="muted small">You review: {def.review}</p>
        {def.n === 1 && (
          <p className="start-box">
            <span className="muted small">{START_LABEL[video.start.kind]}</span>
            <br />
            {video.start.detail}
          </p>
        )}

        <div className="output">
          {version ? (
            <ul>
              {version.outputs.map((o, i) => (
                <li key={i}>
                  {o.label} {o.path && <code>{o.path}</code>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No output yet. Claude produces this step's output from the terminal (slice 6).</p>
          )}
        </div>

        <div className="actions">
          <button className="primary" disabled title="Approve arrives with Claude in slice 6">
            Approve
          </button>
          <button disabled title="Reject with a note arrives in slice 6">
            Reject…
          </button>
        </div>
      </section>

      <aside className="side-panel">
        <h2>Claude</h2>
        <p className="muted small">The Claude Code terminal goes here in slice 6.</p>
        <h2>Jobs</h2>
        <p className="muted small">No jobs. The job queue arrives in slice 7.</p>
      </aside>
    </div>
  );
}
