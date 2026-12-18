import { useEffect, useRef, useState } from 'react';
import type { ThumbResearch } from '../../shared/types';
import { mediaUrl } from '../lib/media';
import { num } from './Evidence';

interface Card {
  key: string;
  image: string;
  title: string;
  channel: string;
  meta: string;
  duration?: string;
  ours: boolean;
}

const dur = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(Math.floor(s % 60)).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};
const age = (d: number) => (d < 1 ? `${Math.max(1, Math.round(d * 24))} hours ago` : d < 30 ? `${Math.round(d)} day${Math.round(d) === 1 ? '' : 's'} ago` : d < 365 ? `${Math.round(d / 30)} month${Math.round(d / 30) === 1 ? '' : 's'} ago` : `${Math.round(d / 365)} year${Math.round(d / 365) === 1 ? '' : 's'} ago`);

/** Ours go in at fixed, spread-out places (3rd, 7th, …) so they sit among the references, not first. */
export function feedCards(r: ThumbResearch, ourChannel: string): Card[] {
  const cards: Card[] = r.references.map((x) => ({
    key: x.videoId,
    image: x.image,
    title: x.title,
    channel: x.channel,
    meta: `${num(x.views)} views · ${age(x.ageDays)}`,
    duration: dur(x.durationSec),
    ours: false,
  }));
  r.ours.forEach((o, i) => {
    const at = Math.min(cards.length, 2 + i * 4);
    cards.splice(at, 0, { key: `ours-${o.path}`, image: o.path, title: o.title ?? o.label, channel: ourChannel, meta: 'New · just now', ours: true });
  });
  return cards;
}

/** YouTube's desktop home grid at a 1280-wide window: 3 cards of about 360 px. */
const DESKTOP_W = 1124;

export function MockFeed({ research, ourChannel }: { research: ThumbResearch; ourChannel?: string }) {
  const [mode, setMode] = useState<'desktop' | 'mobile'>('desktop');
  const [reveal, setReveal] = useState(false);
  const cards = feedCards(research, ourChannel ?? research.ourChannel ?? 'Your channel');
  // The desktop feed is laid out at its real size and scaled down to fit, so proportions stay true.
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: 0 });
  useEffect(() => {
    const measure = () => {
      if (!box.current || !inner.current) return;
      const w = box.current.clientWidth;
      const full = mode === 'desktop' ? DESKTOP_W : 375;
      const scale = Math.min(1, w / full);
      setFit({ scale, height: inner.current.offsetHeight * scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, [mode, cards.length]);
  return (
    <div className="mock-feed-wrap">
      <div className="feed-bar">
        {(['desktop', 'mobile'] as const).map((m) => (
          <button key={m} className={`version-tab ${mode === m ? 'on' : ''}`} onClick={() => setMode(m)}>
            {m === 'desktop' ? 'Desktop' : 'Mobile'}
          </button>
        ))}
        <label className="small muted">
          <input type="checkbox" checked={reveal} onChange={(e) => setReveal(e.target.checked)} /> Outline ours ({research.ours.length})
        </label>
        <span className="muted small">References are other channels' thumbnails, shown here only for comparison.</span>
      </div>
      {mode === 'desktop' && fit.scale < 1 && <p className="muted small">Shown at {Math.round(fit.scale * 100)}% of real size.</p>}
      <div ref={box} className="feed-box" style={{ height: fit.height || undefined }}>
      <div ref={inner} className={`mock-feed ${mode}`} style={{ transform: `scale(${fit.scale})`, width: mode === 'desktop' ? DESKTOP_W : 375 }}>
        {cards.map((c) => (
          <div key={c.key} className={`feed-card ${c.ours ? 'ours' : ''} ${reveal && c.ours ? 'reveal' : ''}`}>
            <div className="feed-thumb">
              <img src={mediaUrl(c.image)} alt="" loading="lazy" />
              {c.duration && <span className="feed-dur">{c.duration}</span>}
            </div>
            <div className="feed-info">
              <span className="feed-avatar">{c.channel.slice(0, 1).toUpperCase()}</span>
              <div>
                <div className="feed-title">{c.title}</div>
                <div className="feed-meta">{c.channel}</div>
                <div className="feed-meta">{c.meta}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
