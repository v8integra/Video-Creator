import { useEffect, useRef, useState } from 'react';
import { currentStep, STEPS, type OptionsFile, type StepState, type VideoState } from '../../shared/types';
import { ClaudeTerminal } from '../components/ClaudeTerminal';
import { ReviewBar } from '../components/ReviewBar';
import { StatusBadge } from '../components/StatusBadge';

interface Props {
  video: VideoState | null;
  channelName: (id: string) => string;
}

const START_LABEL = { trends: 'Trend seed', series: 'Next in series', lesson: 'Next lesson', prompt: 'Prompt' } as const;
const SIDE_KEY = 'workspace.sideWidth';

export function Workspace({ video, channelName }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [side, setSide] = useState(() => Number(localStorage.getItem(SIDE_KEY)) || 640);

  // Open on the step the video is on.
  useEffect(() => {
    if (video && selected === null) setSelected(currentStep(video)?.n ?? STEPS.length);
  }, [video, selected]);

  if (!video) return <p className="empty">This video's state.json can't be read.</p>;

  const step = video.steps.find((s) => s.n === selected) ?? video.steps[0];

  return (
    <div className="workspace" style={{ gridTemplateColumns: `250px 1fr 6px ${side}px` }}>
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

      <StepPanel key={`${video.id}-${step.n}`} video={video} step={step} />

      <Splitter
        onDrag={(dx) =>
          setSide((w) => {
            const next = Math.min(1100, Math.max(360, w - dx));
            localStorage.setItem(SIDE_KEY, String(next));
            return next;
          })
        }
      />

      <aside className="side-panel">
        <ClaudeTerminal />
        <div className="jobs">
          <h2>Jobs</h2>
          <p className="muted small">No jobs. The job queue arrives in slice 7.</p>
        </div>
      </aside>
    </div>
  );
}

function StepPanel({ video, step }: { video: VideoState; step: StepState }) {
  const def = STEPS.find((s) => s.n === step.n)!;
  const version = step.versions.find((v) => v.v === step.currentVersion);
  const optionsOut = version?.outputs.find((o) => o.kind === 'options');
  const [options, setOptions] = useState<OptionsFile | null>(null);
  const [chosen, setChosen] = useState<number | undefined>(version?.chosen);

  useEffect(() => {
    setOptions(null);
    if (!optionsOut?.path) return;
    window.api.readText(optionsOut.path).then((t) => setOptions(t ? (JSON.parse(t) as OptionsFile) : null));
  }, [optionsOut?.path]);

  useEffect(() => setChosen(version?.chosen ?? (options?.options.length === 1 ? 1 : undefined)), [version?.v, version?.chosen, options]);

  const locked = step.status !== 'needs-review';
  const others = version?.outputs.filter((o) => o.kind !== 'options') ?? [];

  return (
    <section className="step-panel">
      <div className="step-panel-head">
        <h1>
          {def.n}. {def.name}
        </h1>
        <StatusBadge status={step.status} />
        {version && <span className="muted small">version {version.v}</span>}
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

      {step.redoNote && (
        <p className="note-box">
          <span className="muted small">Your reject note, sent to Claude</span>
          <br />
          {step.redoNote}
        </p>
      )}
      {version?.note && !step.redoNote && (
        <p className="note-box answered">
          <span className="muted small">This version answers your note</span>
          <br />
          {version.note}
        </p>
      )}
      {version?.summary && <p className="muted">Claude: {version.summary}</p>}

      <div className="output">
        {!version && <p className="muted">{step.redoNote ? 'Cleared. Claude is preparing new options.' : 'No output yet. Claude produces it from the terminal.'}</p>}
        {options && (
          <ol className="options">
            {options.options.map((o, i) => (
              <li key={i}>
                <label className={`option ${chosen === i + 1 ? 'on' : ''} ${locked ? 'locked' : ''}`}>
                  <input type="radio" name="option" disabled={locked} checked={chosen === i + 1} onChange={() => setChosen(i + 1)} />
                  <span className="option-n">{i + 1}</span>
                  <span>
                    <strong>{o.title}</strong>
                    {o.angle && <span className="option-angle">{o.angle}</span>}
                    <span className="muted small option-why">{o.why}</span>
                  </span>
                </label>
              </li>
            ))}
          </ol>
        )}
        {others.length > 0 && (
          <ul>
            {others.map((o, i) => (
              <li key={i}>
                {o.label} {o.path && <code>{o.path}</code>}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ReviewBar videoId={video.id} step={step} chosen={chosen} optionCount={options?.options.length ?? 0} />
    </section>
  );
}

function Splitter({ onDrag }: { onDrag: (dx: number) => void }) {
  const last = useRef<number | null>(null);
  return (
    <div
      className="splitter"
      onPointerDown={(e) => {
        last.current = e.clientX;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (last.current === null) return;
        onDrag(e.clientX - last.current);
        last.current = e.clientX;
      }}
      onPointerUp={() => (last.current = null)}
    />
  );
}
