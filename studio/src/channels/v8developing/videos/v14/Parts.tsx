import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';

/** This video's accent: teal. */
export const TEAL = '#2DD4BF';

export const SRC = {
  index: 'Stanford AI Index 2026 · Lightcast data',
  indeed: 'Indeed Hiring Lab, May 2025–May 2026',
} as const;

/** The live posts are shown without names: this tag stands in for the employer. */
export const LIVE = 'Live AI engineer post · Dec 2026';

/** The three layers, bottom to top. */
export const LAYERS = [
  { n: 1, title: 'Software engineer', color: colors.human },
  { n: 2, title: 'Builds with models', color: colors.ai },
  { n: 3, title: 'Proves it works', color: TEAL },
] as const;

/**
 * The three-layer stack. Layers up to `shown` are drawn; `slideAt[i]` slides layer i in.
 * `chips[i]` adds small chips to a layer; `notes[i]` replaces its title (scene 12's project).
 */
export const LayerStack: React.FC<{
  shown?: number;
  slideAt?: (number | undefined)[];
  ghosts?: boolean;
  chips?: { text: string; at: number }[][];
  notes?: string[];
  tickAt?: number[];
  width?: number;
  size?: number;
}> = ({ shown = 3, slideAt = [], ghosts, chips = [], notes = [], tickAt = [], width = 900, size = 40 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 14, width }}>
      {LAYERS.map((l, i) => {
        if (i >= shown) return <div key={l.n} style={{ height: size * 2.3, borderRadius: 18, border: ghosts ? `4px dashed ${TEAL}88` : undefined }} />;
        const at = slideAt[i];
        const p = at !== undefined ? ramp(frame, at, 12) : 1;
        const ticked = tickAt[i] !== undefined && frame >= tickAt[i];
        return (
          <div
            key={l.n}
            style={{
              height: size * 2.3,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              padding: '0 28px',
              borderRadius: 18,
              border: `4px solid ${l.color}`,
              background: `${l.color}22`,
              opacity: p,
              translate: `0 ${(1 - p) * -60}px`,
            }}
          >
            <span style={{ fontSize: size * 0.7, fontWeight: 800, color: l.color }}>{l.n}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{notes[i] ?? l.title}</span>
            <div style={{ flex: 1 }} />
            {(chips[i] ?? []).map((c) => (
              <span key={c.text} style={{ opacity: ramp(frame, c.at, 8), padding: '6px 14px', borderRadius: 10, border: `3px solid ${l.color}`, fontSize: size * 0.6, fontWeight: 800 }}>
                {c.text}
              </span>
            ))}
            {ticked ? <span style={{ fontSize: size, color: colors.success, fontWeight: 800 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** A job post (mock-up) at the fake "Example Co". `lines` show one by one from their frames. */
export const PostCard: React.FC<{
  title?: string;
  lines: { text: React.ReactNode; at: number; color?: string }[];
  width?: number;
  size?: number;
}> = ({ title = 'AI Engineer · Example Co', lines, width = 900, size = 34 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}`, background: colors.bgRaised, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
      <div style={{ padding: '10px 20px', background: '#1B2340', fontSize: 22, fontFamily: fonts.mono, color: colors.muted }}>jobs.example.com</div>
      <div style={{ padding: '22px 30px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: size * 1.25, fontWeight: 800 }}>{title}</div>
        <div style={{ fontSize: size * 0.7, fontWeight: 700, color: colors.muted, letterSpacing: '0.1em' }}>WHAT YOU'LL DO</div>
        {lines.map((l, i) => (
          <div key={i} style={{ opacity: ramp(frame, l.at, 6), fontSize: size, display: 'flex', gap: 12, color: l.color ?? colors.text }}>
            <span style={{ color: colors.muted }}>•</span>
            {l.text}
          </div>
        ))}
        <Tag text="Mock-up" style={{ alignSelf: 'flex-start' }} />
      </div>
    </div>
  );
};

/** A quoted phrase from a live post, tagged without the employer's name. */
export const Quote: React.FC<{ text: string; width?: number; size?: number }> = ({ text, width = 760, size = 44 }) => (
  <div style={{ width, padding: '24px 32px', borderRadius: 18, borderLeft: `8px solid ${TEAL}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', gap: 14 }}>
    <div style={{ fontSize: size, fontWeight: 700, fontStyle: 'italic' }}>“{text}”</div>
    <Tag text={LIVE} style={{ alignSelf: 'flex-start' }} />
  </div>
);

/** Horizontal bars, each growing from `at`. Values on the right. */
export const HBars: React.FC<{
  rows: { label: string; value: number; text: string; color?: string; at: number }[];
  max: number;
  width?: number;
  labelWidth?: number;
  size?: number;
  barH?: number;
}> = ({ rows, max, width = 1500, labelWidth = 420, size = 30, barH = 44 }) => {
  const frame = useCurrentFrame();
  const track = width - labelWidth - 240;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width }}>
      {rows.map((r) => {
        const g = ramp(frame, r.at, 18);
        const c = r.color ?? colors.muted;
        return (
          <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(frame, r.at, 4) }}>
            <div style={{ width: labelWidth, textAlign: 'right', fontSize: size, fontWeight: 700 }}>{r.label}</div>
            <div style={{ width: track, height: barH, position: 'relative' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(r.value / max) * 100 * g}%`, borderRadius: 8, background: `${c}55`, border: `3px solid ${c}` }} />
            </div>
            <div style={{ width: 220, fontSize: size, fontWeight: 800, color: c, fontVariantNumeric: 'tabular-nums', opacity: g }}>{r.text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** 2024 → 2025 pair for one skill: two thin bars and the change. */
export const PairBars: React.FC<{ label: string; a: number; b: number; aText: string; bText: string; change: string; max: number; at: number; width?: number; color?: string }> = ({
  label,
  a,
  b,
  aText,
  bText,
  change,
  max,
  at,
  width = 1500,
  color = colors.ai,
}) => {
  const frame = useCurrentFrame();
  const track = width - 420 - 260;
  const ga = ramp(frame, at, 14);
  const gb = ramp(frame, at + 10, 20);
  const bar = (v: number, g: number, c: string, t: string, y: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ width: 70, fontSize: 20, color: colors.muted, fontWeight: 700 }}>{y}</span>
      <div style={{ width: (v / max) * track * g, height: 30, borderRadius: 6, background: `${c}55`, border: `3px solid ${c}` }} />
      <span style={{ fontSize: 26, fontWeight: 700, opacity: g, fontVariantNumeric: 'tabular-nums' }}>{t}</span>
    </div>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, width, opacity: ramp(frame, at, 4) }}>
      <div style={{ width: 400, textAlign: 'right', fontSize: 32, fontWeight: 800 }}>{label}</div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {bar(a, ga, colors.muted, aText, '2024')}
        {bar(b, gb, color, bText, '2025')}
      </div>
      <div style={{ width: 160, fontSize: 40, fontWeight: 800, color: TEAL, opacity: gb }}>{change}</div>
    </div>
  );
};

/** A counter that runs from `from` to `to` over `len` frames starting at `at`. */
export const Counter: React.FC<{ from: number; to: number; at: number; len?: number; size?: number; color?: string }> = ({ from, to, at, len = 40, size = 96, color = TEAL }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, len);
  const eased = 1 - (1 - p) * (1 - p);
  const v = Math.round(from + (to - from) * eased);
  return <span style={{ fontSize: size, fontWeight: 800, color, fontVariantNumeric: 'tabular-nums' }}>{v.toLocaleString('en-US')}</span>;
};
