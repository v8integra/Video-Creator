import { useEffect, useRef, useState } from 'react';
import { chunkAt, fmtTime, type StepOutput, type TimeMark } from '../../shared/types';
import { mediaUrl } from '../lib/media';

interface CardProps {
  output: StepOutput;
  /** Notes can be added while the step is up for review. */
  canMark: boolean;
  marks: TimeMark[];
  onMark: (m: TimeMark) => void;
}

/** "Note at 1:23" box shared by audio and video. */
function NoteAt({ time, onAdd }: { time: number; onAdd: (text: string, at: number) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [text, setText] = useState('');
  if (open === null)
    return (
      <button className="small-btn" onClick={() => setOpen(time)}>
        Note at {fmtTime(time)}
      </button>
    );
  const add = () => {
    if (text.trim()) onAdd(text.trim(), open);
    setOpen(null);
    setText('');
  };
  return (
    <span className="note-at">
      <span className="muted small">at {fmtTime(open)}</span>
      <input autoFocus value={text} placeholder="the audio cuts out here…" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => (e.key === 'Enter' ? add() : e.key === 'Escape' ? setOpen(null) : undefined)} />
      <button className="small-btn" onClick={add}>
        Add
      </button>
      <button className="small-btn" onClick={() => setOpen(null)}>
        Cancel
      </button>
    </span>
  );
}

export function AudioCard({ output, canMark, marks, onMark }: CardProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [playing, setPlaying] = useState(false);
  const chunks = output.chunks ?? [];
  const flagged = chunks.filter((c) => c.flag);
  const cur = chunkAt(chunks, t);
  const total = dur || chunks.at(-1)?.end || 0;

  const seek = (sec: number) => {
    if (audio.current) audio.current.currentTime = Math.max(0, Math.min(sec, total));
    setT(sec);
  };

  return (
    <div className="media-card audio-card">
      <audio
        ref={audio}
        src={mediaUrl(output.path!, output.stamp)}
        preload="metadata"
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <div className="media-head">
        <button className="play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => (playing ? audio.current?.pause() : audio.current?.play())}>
          {playing ? '❚❚' : '▶'}
        </button>
        <span className="media-title">{output.label}</span>
        <span className="media-time">
          {fmtTime(t)} / {fmtTime(total)}
        </span>
      </div>
      <div
        className="seek"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          seek(((e.clientX - r.left) / r.width) * total);
        }}
      >
        {total > 0 &&
          chunks.map((c) => (
            <span
              key={c.n}
              className={`chunk ${c.flag ? 'flagged' : ''} ${cur?.n === c.n ? 'current' : ''}`}
              style={{ left: `${(c.start / total) * 100}%`, width: `${((c.end - c.start) / total) * 100}%` }}
              title={`Chunk ${c.n} · ${fmtTime(c.start, true)}–${fmtTime(c.end, true)}${c.flag ? ` · ${c.flag}` : ''}`}
            />
          ))}
        {total > 0 && marks.map((m, i) => <span key={i} className="mark" style={{ left: `${(m.time / total) * 100}%` }} title={`${fmtTime(m.time)}: ${m.text}`} />)}
        <span className="playhead" style={{ left: `${total ? (t / total) * 100 : 0}%` }} />
      </div>
      <div className="media-foot">
        <span className="muted small chunk-now">
          {cur ? (
            <>
              Chunk {cur.n} · {fmtTime(cur.start, true)}–{fmtTime(cur.end, true)} · “{cur.text}”
            </>
          ) : chunks.length ? (
            ''
          ) : (
            <span className="muted">No chunk map (not a voice-bench take, or made before slice 8).</span>
          )}
        </span>
        {canMark && <NoteAt time={t} onAdd={(text, at) => onMark({ output: output.path!, time: at, text })} />}
      </div>
      {flagged.length > 0 && (
        <ul className="flagged-list">
          {flagged.map((c) => (
            <li key={c.n}>
              <button className="link" onClick={() => seek(c.start)}>
                #{c.n} at {fmtTime(c.start)}
              </button>{' '}
              <span className="flag-why">{c.flag}</span> <span className="muted small">“{c.text.slice(0, 90)}{c.text.length > 90 ? '…' : ''}”</span>
            </li>
          ))}
        </ul>
      )}
      {chunks.length > 0 && !flagged.length && <p className="muted small">Every chunk passed voice-bench's checks.</p>}
    </div>
  );
}

export function VideoCard({ output, canMark, marks, onMark }: CardProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  useEffect(() => setT(0), [output.path]);
  return (
    <div className="media-card video-card">
      <div className="media-head">
        <span className="media-title">{output.label}</span>
        <span className="muted small">{output.path}</span>
      </div>
      <video ref={video} src={mediaUrl(output.path!, output.stamp)} controls preload="metadata" onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} />
      <div className="media-foot">
        <span className="muted small">{marks.length ? `${marks.length} note${marks.length > 1 ? 's' : ''} on this video` : ''}</span>
        {canMark && <NoteAt time={t} onAdd={(text, at) => onMark({ output: output.path!, time: at, text })} />}
      </div>
    </div>
  );
}
