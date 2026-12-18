import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ramp } from '../../components/Appear';
import { colors } from '../../theme';

// In this video's data scenes, AI work is amber and software is blue, as in Video 4's hiring visuals.
export const AI_C = colors.human;
export const SW_C = colors.ai;

export const SRC = {
  indeedNov: 'Indeed Hiring Lab · Nov 24, 2026',
  fred: 'FRED · Nov 13, 2026',
  indeedJul: 'Indeed Hiring Lab · Jul 8, 2026',
  comptia: 'CompTIA · Nov 6, 2026',
  stanford: 'Stanford HAI · AI Index 2026',
  bls: 'BLS Employment Projections · 2025–35',
} as const;

/** A newspaper-style headline card. */
export const Headline: React.FC<{ text: string; color: string; width?: number; size?: number }> = ({ text, color, width = 720, size = 54 }) => (
  <div style={{ width, padding: '34px 40px', borderRadius: 18, background: colors.bgRaised, border: `3px solid ${color}`, boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}>
    <div style={{ fontSize: 20, letterSpacing: '0.16em', color: colors.muted, fontWeight: 700, marginBottom: 12 }}>HEADLINE</div>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.1, color }}>{text}</div>
  </div>
);

type Seg = { pct: number; color: string; label: string };

/**
 * A horizontal 100% bar that fills in, then splits into segments at `splitAt`.
 * Before the split it's one muted bar; after it, each segment takes its color and label.
 */
export const SplitBar: React.FC<{ title: string; segments: Seg[]; at: number; splitAt: number; width: number; height?: number; labelSize?: number; dimOthers?: boolean }> = ({ title, segments, at, splitAt, width, height = 120, labelSize = 34, dimOthers }) => {
  const frame = useCurrentFrame();
  const fill = interpolate(frame, [at, at + 22], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 2 });
  const split = ramp(frame, splitAt, 14);
  let left = 0;
  return (
    <div style={{ width, opacity: ramp(frame, at, 8) }}>
      <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted, marginBottom: 14 }}>{title}</div>
      <div style={{ position: 'relative', width, height, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}`, background: colors.bgRaised }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: width * fill, background: `${colors.muted}44` }} />
        {segments.map((s, i) => {
          const x = left;
          left += (s.pct / 100) * width;
          const dim = dimOthers && i > 0 ? 0.55 : 1;
          return (
            <div key={s.label} style={{ position: 'absolute', left: x, top: 0, bottom: 0, width: (s.pct / 100) * width, background: `${s.color}${i === 0 ? '66' : '33'}`, borderRight: i < segments.length - 1 ? `4px solid ${colors.bg}` : undefined, opacity: split * dim, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: labelSize + 14, fontWeight: 800, color: s.color }}>
              {s.pct}%
            </div>
          );
        })}
      </div>
      <div style={{ position: 'relative', height: 60, opacity: split }}>
        {(() => {
          let l = 0;
          return segments.map((s, i) => {
            const x = l;
            l += (s.pct / 100) * width;
            return (
              <div key={s.label} style={{ position: 'absolute', left: x, width: (s.pct / 100) * width, top: 12, textAlign: 'center', fontSize: labelSize, fontWeight: 700, color: dimOthers && i > 0 ? colors.muted : s.color }}>
                {s.label}
              </div>
            );
          });
        })()}
      </div>
    </div>
  );
};

/** Two labelled circles that start apart and slide together until they overlap heavily. */
export const Merge: React.FC<{ at: number; mergeAt: number; mergeFrames?: number; size?: number; gap?: number; overlap?: number; labelSize?: number }> = ({ at, mergeAt, mergeFrames = 40, size = 360, gap = 140, overlap = 0.62, labelSize = 40 }) => {
  const frame = useCurrentFrame();
  const m = interpolate(frame, [mergeAt, mergeAt + mergeFrames], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const apart = size / 2 + gap / 2;
  const together = (size * (1 - overlap)) / 2;
  const off = apart + (together - apart) * m;
  const o = ramp(frame, at, 10);
  const W = size * 2 + gap;
  const circle = (c: string, label: string, dx: number) => (
    <>
      <div style={{ position: 'absolute', left: W / 2 + dx - size / 2, top: 0, width: size, height: size, borderRadius: '50%', border: `5px solid ${c}`, background: `${c}2A`, mixBlendMode: 'screen' }} />
      {/* Each label hugs the middle from its own side, so the two never collide once the circles overlap. */}
      <div style={{ position: 'absolute', ...(dx < 0 ? { right: W - Math.min(W / 2 + dx + size * 0.25, W / 2 - 16), textAlign: 'right' } : { left: Math.max(W / 2 + dx - size * 0.25, W / 2 + 16) }), top: size + 14, fontSize: labelSize, fontWeight: 800, color: c, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
  return (
    <div style={{ position: 'relative', width: W, height: size + labelSize * 1.6, opacity: o }}>
      {circle(AI_C, 'AI jobs', -off)}
      {circle(SW_C, 'Software jobs', off)}
    </div>
  );
};

