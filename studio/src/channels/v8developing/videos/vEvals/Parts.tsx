import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { CheckMark, CrossMark } from '../../components/Icons';
import { colors, fonts, type } from '../../theme';
import { Chip, Fade } from '../v07/Roadmap';
import { Pop } from '../v11/Parts';
import type { Mark } from '../vMCP/Parts';

/** This video's accent: sky blue, used for everything eval-related (chapter cards, checks, the scoreboard). */
export const EVAL = '#38BDF8';
/** The judge model: a different blue from the agent's core. */
export const JUDGE = '#A78BFA';
export const MOCK = 'Mock-up';
export const REAL = 'Real run · 2026-12-05';

export const SRC = {
  demystify: 'Anthropic · Demystifying evals for AI agents',
  develop: 'Anthropic docs · Define success criteria and build evaluations',
  sdk: 'Anthropic Python SDK',
} as const;

/** The seven chapters, as the roadmap strip names them. */
export const CHAPTERS = ['Why', 'What to measure', 'Build', 'Test the eval', 'Run & read', 'Fix & prove', 'Keep it running'] as const;

/** Content area under a header. */
export const MID = { top: 130 } as const;

/** A mark (highlighted lines in a Pane) in this video's accent unless told otherwise. */
export const mk = (lines: number[], at: number, color: string = EVAL): Mark => ({ lines, at, color });

/** The seven-step roadmap strip: `current` outlined, steps light at `lit` frames, tick at `ticks` frames. */
export const Roadmap: React.FC<{ current?: number; lit?: number[]; ticks?: number[]; all?: boolean; width?: number; at?: number; size?: number }> = ({
  current = 0,
  lit = [],
  ticks = [],
  all,
  width = 1700,
  at = 0,
  size = 28,
}) => {
  const frame = useCurrentFrame();
  return (
    <Fade at={at} style={{ width, display: 'flex', gap: 10 }}>
      {CHAPTERS.map((c, i) => {
        const n = i + 1;
        const on = all || n === current || frame >= (lit[i] ?? 1e9);
        const ticked = frame >= (ticks[i] ?? 1e9);
        const p = all || n === current ? 1 : ramp(frame, lit[i] ?? 1e9, 8);
        return (
          <div
            key={c}
            style={{
              flex: `${c.length + 4} 1 0`,
              height: size * 2.4,
              borderRadius: 14,
              border: `3px solid ${on ? EVAL : colors.line}`,
              background: n === current ? `${EVAL}40` : `rgba(56, 189, 248, ${0.12 * p})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: size,
              fontWeight: 800,
              color: on ? colors.text : colors.muted,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: on ? EVAL : colors.muted }}>{n}</span> {c}
            {ticked ? <span style={{ color: colors.success, opacity: ramp(frame, ticks[i], 6) }}>✓</span> : null}
          </div>
        );
      })}
    </Fade>
  );
};

/** The chapter card that opens each chapter: "CHAPTER 3", its title, and the roadmap with this step lit. */
export const ChapterCard: React.FC<{ n: number; title: string }> = ({ n, title }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
    <Pop at={0}><div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '0.2em', color: EVAL }}>{`CHAPTER ${n}`}</div></Pop>
    <Pop at={4}><div style={{ fontSize: 104, fontWeight: 800, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{title}</div></Pop>
    <Roadmap current={n} at={10} width={1650} size={25} />
  </div>
);

/** Frames the chapter card holds before the chapter's content takes over. */
export const CARD_FRAMES = 75;

/** "KICKER · Title" header in the accent. */
export const Header: React.FC<{ kicker: string; title: string; color?: string }> = ({ kicker, title, color = EVAL }) => (
  <Fade at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color, whiteSpace: 'nowrap' }}>{kicker}</div>
    <div style={{ fontSize: type.title, fontWeight: 700, whiteSpace: 'nowrap' }}>{title}</div>
  </Fade>
);

export type DotState = 'p' | 'f' | '-';
/** One scoreboard dot: empty until `at`, then green (pass) or red (fail); can flip to `to` at `toAt`. */
export type Dot = { s: DotState; at?: number; to?: DotState; toAt?: number };

const dotColor = (s: DotState) => (s === 'p' ? colors.success : s === 'f' ? colors.warning : 'transparent');

export const ScoreDot: React.FC<{ dot: Dot; size?: number }> = ({ dot, size = 34 }) => {
  const frame = useCurrentFrame();
  const shown = ramp(frame, dot.at ?? 0, 6);
  const flipped = dot.to !== undefined && frame >= (dot.toAt ?? 1e9);
  const s = flipped ? dot.to! : dot.s;
  const c = dotColor(s);
  const pulse = flipped ? 1 + 0.25 * (1 - ramp(frame, dot.toAt!, 10)) : 1;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `3px solid ${colors.line}` }} />
      {s !== '-' ? (
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: c, boxShadow: `0 0 ${size * 0.6}px ${c}88`, opacity: shown, scale: String((0.5 + 0.5 * shown) * pulse) }} />
      ) : null}
    </div>
  );
};

export type Row = { label?: string; tag?: string; dots: Dot[]; note?: string; noteColor?: string; bright?: boolean };

/**
 * The scoreboard motif: one row per case, one dot per run. `dimAt` dims every row that isn't
 * `bright` from a frame; `rowAt` fades each row in.
 */
export const Scoreboard: React.FC<{ rows: Row[]; size?: number; labelWidth?: number; dimAt?: number; rowAt?: number[]; mono?: boolean; gap?: number; badge?: { text: string; at: number; color?: string } }> = ({
  rows,
  size = 34,
  labelWidth = 0,
  dimAt = 1e9,
  rowAt = [],
  mono = true,
  gap,
  badge,
}) => {
  const frame = useCurrentFrame();
  const dim = ramp(frame, dimAt, 10);
  return (
    <div style={{ position: 'relative', padding: '22px 30px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${EVAL}`, display: 'flex', flexDirection: 'column', gap: gap ?? size * 0.45 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: size * 0.5, opacity: ramp(frame, rowAt[i] ?? 0, 8) * (r.bright ? 1 : 1 - 0.7 * dim) }}>
          {labelWidth ? (
            <div style={{ width: labelWidth, fontFamily: mono ? fonts.mono : undefined, fontSize: size * 0.72, fontWeight: 600, whiteSpace: 'nowrap', fontVariantLigatures: 'none' }}>{r.label}</div>
          ) : null}
          {r.tag !== undefined ? <div style={{ width: size * 3.4, fontFamily: fonts.mono, fontSize: size * 0.56, color: r.tag === 'log' ? colors.human : colors.muted, whiteSpace: 'nowrap' }}>{r.tag}</div> : null}
          {r.dots.map((d, k) => <ScoreDot key={k} dot={d} size={size} />)}
          {r.note ? <div style={{ fontFamily: fonts.mono, fontSize: size * 0.6, color: r.noteColor ?? colors.warning, whiteSpace: 'nowrap', marginLeft: 8 }}>{r.note}</div> : null}
        </div>
      ))}
      {badge ? (
        <Pop at={badge.at} style={{ position: 'absolute', top: -26, right: -20 }}>
          <Chip text={badge.text} color={badge.color ?? colors.human} size={26} />
        </Pop>
      ) : null}
    </div>
  );
};

/** A row of dots spread from `at`, `step` frames apart. */
export const dotsAt = (states: DotState[], at: number, step = 0): Dot[] => states.map((s, k) => ({ s, at: at + k * step }));

/** A terminal (mock-up) whose lines each appear at a frame, can glow (row highlight) and dim. */
export type ShellLine = { t: string; at: number; color?: string; glow?: { at: number; color?: string }; dimAt?: number; bold?: boolean };
export const Shell: React.FC<{ lines: ShellLine[]; width?: number; size?: number; title?: string; tag?: string }> = ({ lines, width = 1300, size = 26, title = 'PowerShell', tag }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 16, background: '#05070F', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
      <div style={{ display: 'flex', padding: '8px 18px', background: '#141A2E', fontSize: 22, fontWeight: 700, color: colors.muted }}>
        <span>{title}</span>
        {tag ? <span style={{ marginLeft: 'auto', fontSize: 18, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{tag}</span> : null}
      </div>
      <div style={{ padding: '12px 20px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.42, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>
        {lines.map((l, i) => {
          const g = l.glow && frame >= l.glow.at ? l.glow.color ?? EVAL : null;
          const dim = l.dimAt !== undefined ? ramp(frame, l.dimAt, 10) : 0;
          return (
            <div key={i} style={{ opacity: ramp(frame, l.at, 4) * (1 - 0.65 * dim), color: l.color ?? colors.text, fontWeight: l.bold ? 700 : 400, background: g ? `${g}30` : 'transparent', borderLeft: `5px solid ${g ?? 'transparent'}`, marginLeft: -12, paddingLeft: 7 }}>
              {l.t || ' '}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Colour for a results-table line: fails red, the summary lines in the accent. */
export const tableColor = (l: string) => (l.includes('failed') ? colors.warning : l.startsWith('Pass rate') || l.startsWith('Passed every') ? EVAL : l.startsWith('case') ? colors.muted : undefined);

/** One named check, idle / passed / failed. */
export const CheckChip: React.FC<{ name: string; state?: 'p' | 'f' | 'idle'; size?: number }> = ({ name, state = 'idle', size = 30 }) => {
  const c = state === 'p' ? colors.success : state === 'f' ? colors.warning : colors.line;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderRadius: 14, border: `3px solid ${c}`, background: state === 'idle' ? colors.bgRaised : `${c}22`, fontFamily: fonts.mono, fontSize: size, fontWeight: 600, whiteSpace: 'nowrap', fontVariantLigatures: 'none' }}>
      {state === 'p' ? <CheckMark size={size} /> : state === 'f' ? <CrossMark size={size} /> : null}
      {name}
    </div>
  );
};

/** A stamp ("Claim ≠ result") that thumps in at a frame. */
export const Stamp: React.FC<{ text: string; at: number; color?: string; size?: number; rotate?: number; style?: React.CSSProperties }> = ({ text, at, color = colors.warning, size = 40, rotate = -6, style }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 6);
  return (
    <div style={{ padding: '10px 24px', border: `5px solid ${color}`, borderRadius: 14, color, fontSize: size, fontWeight: 800, letterSpacing: '0.04em', whiteSpace: 'nowrap', rotate: `${rotate}deg`, opacity: p, scale: String(1.4 - 0.4 * p), background: `${colors.bg}DD`, ...style }}>
      {text}
    </div>
  );
};

/** A magnifying glass (line art). */
export const Magnifier: React.FC<{ size?: number; color?: string }> = ({ size = 120, color = colors.text }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round">
    <circle cx="40" cy="40" r="26" fill={`${color}14`} />
    <path d="M60 60 L88 88" strokeWidth={12} />
  </svg>
);

/** A small shield (line art). */
export const Shield: React.FC<{ size?: number; color?: string }> = ({ size = 70, color = EVAL }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round">
    <path d="M50 8 L86 22 V48 C86 72 68 86 50 94 C32 86 14 72 14 48 V22 Z" fill={`${color}22`} />
    <path d="M34 50 L46 62 L68 38" strokeLinecap="round" />
  </svg>
);

/** A coin (line art), for cost. */
export const Coin: React.FC<{ size?: number; color?: string }> = ({ size = 60, color = colors.human }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={7}>
    <circle cx="50" cy="50" r="40" fill={`${color}22`} />
    <text x="50" y="66" textAnchor="middle" fontSize="46" fontWeight="800" fill={color} stroke="none">¢</text>
  </svg>
);

/** A database cylinder (line art). */
export const Cylinder: React.FC<{ size?: number; color?: string }> = ({ size = 120, color = colors.muted }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={6}>
    <ellipse cx="50" cy="20" rx="34" ry="12" fill={`${color}22`} />
    <path d="M16 20 V78 C16 86 32 92 50 92 C68 92 84 86 84 78 V20" />
    <path d="M16 49 C16 57 32 63 50 63 C68 63 84 57 84 49" />
  </svg>
);

/** A horizontal number line from 0 to 100% with a score marker and a ± band. */
export const NoiseBand: React.FC<{ score: number; band: number; width?: number; at?: number; color?: string; label?: string; bandColor?: string }> = ({ score, band, width = 1300, at = 0, color = EVAL, label, bandColor = colors.human }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 14);
  const x = (v: number) => (Math.max(0, Math.min(100, v)) / 100) * width;
  const lo = x(score - band * p);
  const hi = x(score + band * p);
  return (
    <div style={{ position: 'relative', width, height: 150 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 70, height: 6, borderRadius: 3, background: colors.line }} />
      {[0, 25, 50, 75, 100].map((v) => (
        <div key={v} style={{ position: 'absolute', left: x(v) - 40, width: 80, top: 92, textAlign: 'center', fontSize: 24, color: colors.muted, fontWeight: 700 }}>{`${v}%`}</div>
      ))}
      <div style={{ position: 'absolute', left: lo, width: hi - lo, top: 52, height: 42, borderRadius: 12, background: `${bandColor}33`, border: `3px solid ${bandColor}` }} />
      <div style={{ position: 'absolute', left: x(score) - 5, top: 34, width: 10, height: 78, borderRadius: 5, background: color, boxShadow: `0 0 20px ${color}` }} />
      {label ? <div style={{ position: 'absolute', left: Math.min(x(score), width - 260) - 10, top: -6, fontSize: 30, fontWeight: 800, color: bandColor, whiteSpace: 'nowrap', opacity: p }}>{label}</div> : null}
    </div>
  );
};
