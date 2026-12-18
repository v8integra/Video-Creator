import { useEffect, useRef, useState } from 'react';
import { currentStep, fmtTime, STEPS, type OptionsFile, type StepState, type TimeMark, type VideoState } from '../../shared/types';
import { ClaudeTerminal } from '../components/ClaudeTerminal';
import { JobsPanel } from '../components/JobsPanel';
import { OptionExtras } from '../components/Evidence';
import { OutputView } from '../components/OutputView';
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
        <JobsPanel videoId={video.id} />
      </aside>
    </div>
  );
}

function StepPanel({ video, step }: { video: VideoState; step: StepState }) {
  const def = STEPS.find((s) => s.n === step.n)!;
  const current = step.versions.find((v) => v.v === step.currentVersion);
  const [viewV, setViewV] = useState<number | null>(null);
  const version = step.versions.find((v) => v.v === (viewV ?? step.currentVersion)) ?? current;
  const isCurrent = !!version && version.v === step.currentVersion;
  const optionsOut = version?.outputs.find((o) => o.kind === 'options');
  const [options, setOptions] = useState<OptionsFile | null>(null);
  const [chosen, setChosen] = useState<number | undefined>(version?.chosen);
  const [marks, setMarks] = useState<TimeMark[]>([]);

  // A new current version (Claude's redo) opens on it, with no notes carried over.
  useEffect(() => {
    setViewV(null);
    setMarks([]);
  }, [step.currentVersion]);

  useEffect(() => {
    setOptions(null);
    if (!optionsOut?.path) return;
    window.api.readText(optionsOut.path).then((t) => setOptions(t ? (JSON.parse(t) as OptionsFile) : null));
  }, [optionsOut?.path]);

  useEffect(() => setChosen(version?.chosen ?? (options?.options.length === 1 ? 1 : undefined)), [version?.v, version?.chosen, options]);

  const reviewing = step.status === 'needs-review' && isCurrent;
  const others = version?.outputs.filter((o) => o.kind !== 'options') ?? [];
  const shownMarks = reviewing ? marks : (version?.rejectedWith?.marks ?? []);

  return (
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

      {step.versions.length > 0 && (
        <div className="versions">
          <span className="muted small">Versions</span>
          {step.versions.map((v) => (
            <button key={v.v} className={`version-tab ${v.v === version?.v ? 'on' : ''}`} onClick={() => setViewV(v.v === step.currentVersion ? null : v.v)} title={v.note ? `Answers: ${v.note}` : ''}>
              v{v.v}
              {v.v === step.currentVersion ? ' · current' : v.rejectedWith ? ' · rejected' : ''}
            </button>
          ))}
          {!isCurrent && version && <span className="muted small">Older version, kept as you reviewed it.</span>}
        </div>
      )}

      {isCurrent && step.redoNote && (
        <p className="note-box">
          <span className="muted small">Your reject note, sent to Claude</span>
          <br />
          {step.redoNote}
        </p>
      )}
      {!isCurrent && version?.rejectedWith && (
        <p className="note-box">
          <span className="muted small">You rejected this version</span>
          <br />
          {[version.rejectedWith.note, ...version.rejectedWith.marks.map((m) => `at ${fmtTime(m.time)}: ${m.text}`)].filter(Boolean).join(' · ')}
        </p>
      )}
      {version?.note && !(isCurrent && step.redoNote) && (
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
                <label className={`option ${chosen === i + 1 ? 'on' : ''} ${!reviewing ? 'locked' : ''}`}>
                  <input type="radio" name="option" disabled={!reviewing} checked={chosen === i + 1} onChange={() => setChosen(i + 1)} />
                  <span className="option-n">{i + 1}</span>
                  <span>
                    <strong>{o.title}</strong>
                    {o.angle && <span className="option-angle">{o.angle}</span>}
                    <span className="muted small option-why">{o.why}</span>
                  </span>
                </label>
                <OptionExtras option={o} />
              </li>
            ))}
          </ol>
        )}
        {others.map((o) => (
          <OutputView key={`${version!.v}-${o.path}`} output={o} canMark={reviewing} marks={shownMarks.filter((m) => m.output === o.path)} onMark={(m) => setMarks((list) => [...list, m].sort((a, b) => a.time - b.time))} />
        ))}
      </div>

      {reviewing && marks.length > 0 && (
        <div className="marks">
          <span className="muted small">Your notes by time (sent with Reject)</span>
          <ul>
            {marks.map((m, i) => (
              <li key={i}>
                <span className="mark-time">{fmtTime(m.time)}</span> <span className="muted small">{m.output.split('/').pop()}</span> {m.text}{' '}
                <button className="link" onClick={() => setMarks((list) => list.filter((_, k) => k !== i))}>
                  remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isCurrent || !version ? (
        <ReviewBar videoId={video.id} step={step} chosen={chosen} optionCount={options?.options.length ?? 0} marks={marks} onSent={() => setMarks([])} />
      ) : (
        <p className="muted small review-closed">
          <button className="link" onClick={() => setViewV(null)}>
            Back to the current version
          </button>
        </p>
      )}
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
