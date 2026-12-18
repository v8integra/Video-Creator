import { useEffect, useState } from 'react';
import type { ChannelInfo, StartKind } from '../../shared/types';
import type { Route } from '../App';

interface Props {
  channels: ChannelInfo[];
  go: (r: Route) => void;
  onCreated: () => void;
}

const SOURCES: { kind: StartKind; label: string; hint: string; placeholder: string }[] = [
  { kind: 'trends', label: 'Trend research', hint: 'A seed term. Step 1 searches YouTube around it and brings back topic options.', placeholder: 'claude code' },
  { kind: 'series', label: 'Next in series', hint: 'The series item to make next, from the briefs or the schedule workbook.', placeholder: 'Video 17: …' },
  { kind: 'lesson', label: 'Next lesson', hint: 'The lesson to make next.', placeholder: 'Lesson 4' },
  { kind: 'prompt', label: 'Prompt', hint: 'Say what you want in your own words.', placeholder: "Let's start lesson 4 of the Learn to Code series" },
];

export function NewVideo({ channels, go, onCreated }: Props) {
  const [channel, setChannel] = useState('');
  const [kind, setKind] = useState<StartKind>('trends');
  const [detail, setDetail] = useState('');
  const [id, setId] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!channel && channels.length) setChannel(channels[0].id);
  }, [channels, channel]);

  // Suggest the next free id whenever the channel or start source changes.
  useEffect(() => {
    if (channel) window.api.suggestId(channel, kind).then(setId);
  }, [channel, kind]);

  const source = SOURCES.find((s) => s.kind === kind)!;

  async function start() {
    setBusy(true);
    setError('');
    const res = await window.api.createVideo({ channel, id, title, start: { kind, detail } });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    onCreated();
    go({ screen: 'video', id: res.video.id });
  }

  return (
    <div className="new-video">
      <h1>New video</h1>

      <fieldset>
        <legend>Channel</legend>
        <div className="choices">
          {channels.map((c) => (
            <label key={c.id} className={`choice ${channel === c.id ? 'on' : ''}`}>
              <input type="radio" name="channel" checked={channel === c.id} onChange={() => setChannel(c.id)} />
              {c.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Start from</legend>
        <div className="choices">
          {SOURCES.map((s) => (
            <label key={s.kind} className={`choice ${kind === s.kind ? 'on' : ''}`}>
              <input type="radio" name="kind" checked={kind === s.kind} onChange={() => setKind(s.kind)} />
              {s.label}
            </label>
          ))}
        </div>
        <p className="muted small">{source.hint}</p>
      </fieldset>

      <label className="field">
        <span>Start</span>
        <textarea rows={3} value={detail} placeholder={source.placeholder} onChange={(e) => setDetail(e.target.value)} />
      </label>

      <div className="row">
        <label className="field">
          <span>Video id</span>
          <input value={id} onChange={(e) => setId(e.target.value)} />
        </label>
        <label className="field grow">
          <span>Working title (optional)</span>
          <input value={title} placeholder="Set later in step 2" onChange={(e) => setTitle(e.target.value)} />
        </label>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button className="primary" disabled={busy || !channel || !detail.trim() || !id.trim()} onClick={start}>
          Start
        </button>
        <button onClick={() => go({ screen: 'home' })}>Cancel</button>
      </div>
    </div>
  );
}
