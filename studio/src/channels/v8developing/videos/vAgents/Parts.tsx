import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { colors, fonts, type } from '../../theme';
import { Fade } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Pop } from '../v11/Parts';
import type { Mark } from '../vMCP/Parts';

/** This video's accent: violet. Teal (MCP) and orange (Claude Code) only for callbacks. */
export const VIO = '#A78BFA';
export const CC_ORANGE = '#FF7A2F';
export const MOCK = 'Mock-up';
export const REAL = 'Real run · 2026-12-17';
export const REAL_FILE = 'Real file';

export const SRC = {
  agent: 'Claude API docs · Building agents',
  tools: 'Claude API docs · Tool use',
  parallel: 'Claude API docs · Tool use',
  structured: 'Claude API docs · Structured outputs',
  stop: 'Claude API docs · Handling stop reasons',
  effort: 'Claude API docs · Effort',
  pricing: 'Claude API pricing · Opus 5.5',
  runner: 'Anthropic SDK · Tool runner',
  context: 'Claude API docs · Context editing, compaction',
} as const;

/** The seven chapters, as the roadmap strip names them. */
export const CHAPTERS = ['What an agent is', 'Tools + structured output', 'Build it', 'Run it', 'Stop + safety', 'Context pollution', 'Frameworks'] as const;

/** Content area under a header. */
export const MID = { top: 130 } as const;
/** A Phase style that keeps a Header at the top-left (for headers that appear after a chapter card). */
export const HEAD = { top: 0, bottom: 'auto', justifyContent: 'flex-start', alignItems: 'flex-start' } as const;

/** A mark (highlighted lines in a Pane) in this video's accent unless told otherwise. */
export const mk = (lines: number[], at: number, color: string = VIO): Mark => ({ lines, at, color });
/** Line indexes from..to inclusive. */
export const span = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** The seven-step roadmap strip. */
export const Roadmap: React.FC<{ current?: number; lit?: number[]; all?: boolean; width?: number; at?: number; size?: number }> = ({ current = 0, lit = [], all, width = 1720, at = 0, size = 26 }) => {
  const frame = useCurrentFrame();
  return (
    <Fade at={at} style={{ width, display: 'flex', gap: 10 }}>
      {CHAPTERS.map((c, i) => {
        const n = i + 1;
        const on = all || n === current || frame >= (lit[i] ?? 1e9);
        const p = all || n === current ? 1 : ramp(frame, lit[i] ?? 1e9, 8);
        return (
          <div
            key={c}
            style={{
              flex: `${c.length + 5} 1 0`,
              height: size * 2.4,
              borderRadius: 14,
              border: `3px solid ${on ? VIO : colors.line}`,
              background: n === current ? `${VIO}40` : `rgba(167, 139, 250, ${0.12 * p})`,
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
            <span style={{ color: on ? VIO : colors.muted }}>{n}</span> {c}
          </div>
        );
      })}
    </Fade>
  );
};

/** The chapter card that opens each chapter. */
export const ChapterCard: React.FC<{ n: number; title: string }> = ({ n, title }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
    <Pop at={0}><div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '0.2em', color: VIO }}>{`CHAPTER ${n}`}</div></Pop>
    <Pop at={4}><div style={{ fontSize: 96, fontWeight: 800, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{title}</div></Pop>
    <Roadmap current={n} at={10} width={1720} size={24} />
  </div>
);

/** Frames the chapter card holds before the chapter's content takes over. */
export const CARD_FRAMES = 75;

/** "KICKER · Title" header in the accent. */
export const Header: React.FC<{ kicker: string; title: string; color?: string }> = ({ kicker, title, color = VIO }) => (
  <Fade at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color, whiteSpace: 'nowrap' }}>{kicker}</div>
    <div style={{ fontSize: type.title, fontWeight: 700, whiteSpace: 'nowrap' }}>{title}</div>
  </Fade>
);

/**
 * The visual motif: the agent loop as a ring. The model sits on the left, "your code" on the
 * right; the top arc carries tool calls, the bottom arc carries results back. The turn counter
 * sits in the middle. `spin` animates a pulse around the ring from a frame; `turns` lists the
 * frames at which the counter steps up; `tools` are cards that land on the right node;
 * `stopAt` adds a STOP exit; `fill` (0–1, can ramp) fills the ring with context sediment.
 */
export const LoopRing: React.FC<{
  size?: number;
  at?: number;
  spin?: { from: number; to?: number; period?: number };
  turns?: number[];
  tools?: { name: string; at: number }[];
  stopAt?: number;
  stopLabels?: string[];
  fill?: { from: number; to: number; at: number; len?: number };
  center?: string;
  rightLabel?: string;
  color?: string;
}> = ({ size = 640, at = 0, spin, turns = [], tools = [], stopAt = 1e9, stopLabels = [], fill, center, rightLabel = 'Your code', color = VIO }) => {
  const frame = useCurrentFrame();
  const r = size * 0.36;
  const cx = size / 2;
  const cy = size / 2;
  const appear = ramp(frame, at, 12);
  const spinning = spin && frame >= spin.from && frame < (spin.to ?? 1e9);
  const period = spin?.period ?? 48;
  const phase = spinning ? ((frame - spin!.from) % period) / period : -1;
  const turn = turns.filter((t) => frame >= t).length;
  const f = fill ? fill.from + (fill.to - fill.from) * ramp(frame, fill.at, fill.len ?? 60) : 0;
  // pulse position on the ring, clockwise from the model (left)
  const ang = Math.PI + phase * Math.PI * 2;
  const px = cx + r * Math.cos(ang);
  const py = cy + r * Math.sin(ang);
  const topOn = phase >= 0 && phase < 0.5;
  const botOn = phase >= 0.5;
  return (
    <div style={{ position: 'relative', width: size * 1.55, height: size, opacity: appear }}>
      <svg width={size} height={size} style={{ position: 'absolute', left: size * 0.275, top: 0 }}>
        <defs>
          <clipPath id="ringfill">
            <rect x={0} y={cy + r - 2 * r * f} width={size} height={size} />
          </clipPath>
        </defs>
        {f > 0 ? <circle cx={cx} cy={cy} r={r - 18} fill={`${colors.muted}40`} clipPath="url(#ringfill)" /> : null}
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={topOn ? color : `${color}66`} strokeWidth={topOn ? 14 : 9} />
        <path d={`M ${cx + r} ${cy} A ${r} ${r} 0 0 1 ${cx - r} ${cy}`} fill="none" stroke={botOn ? colors.human : `${colors.human}66`} strokeWidth={botOn ? 14 : 9} />
        <polygon points={`${cx - 16},${cy - r - 16} ${cx + 18},${cy - r} ${cx - 16},${cy - r + 16}`} fill={color} />
        <polygon points={`${cx + 16},${cy + r - 16} ${cx - 18},${cy + r} ${cx + 16},${cy + r + 16}`} fill={colors.human} />
        {phase >= 0 ? <circle cx={px} cy={py} r={16} fill={colors.text} /> : null}
      </svg>
      <div style={{ position: 'absolute', left: size * 0.275 + cx - r - 110, top: cy - 110 }}>
        <ModelCore size={220} label="Model" />
      </div>
      <div style={{ position: 'absolute', left: size * 0.275 + cx + r - 100, top: cy - 70, width: 200, height: 140, borderRadius: 22, border: `4px solid ${colors.human}`, background: '#1A1A2E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800, color: colors.human, textAlign: 'center' }}>
        {rightLabel}
      </div>
      <div style={{ position: 'absolute', left: size * 0.275 + cx - 100, top: cy - r - 80, width: 200, textAlign: 'center', fontSize: 26, fontWeight: 800, color, fontFamily: fonts.mono }}>tool call</div>
      <div style={{ position: 'absolute', left: size * 0.275 + cx - 100, top: cy + r + 30, width: 200, textAlign: 'center', fontSize: 26, fontWeight: 800, color: colors.human, fontFamily: fonts.mono }}>result</div>
      <div style={{ position: 'absolute', left: size * 0.275 + cx - 90, top: cy - 60, width: 180, height: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {center ? (
          <span style={{ fontSize: 34, fontWeight: 800, color: colors.text, textAlign: 'center' }}>{center}</span>
        ) : turns.length ? (
          <>
            <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: '0.14em', color: colors.muted }}>CALL</span>
            <span style={{ fontSize: 76, fontWeight: 800, color, lineHeight: 1 }}>{turn}</span>
          </>
        ) : null}
      </div>
      {tools.map((t, i) => {
        const p = ramp(frame, t.at, 10);
        return (
          <div key={t.name} style={{ position: 'absolute', left: size * 0.275 + cx + r + 120, top: cy - 120 + i * 62, opacity: p, translate: `${(1 - p) * 40}px 0`, padding: '6px 16px', borderRadius: 12, border: `3px solid ${color}`, background: `${color}22`, fontFamily: fonts.mono, fontSize: 26, fontWeight: 600, whiteSpace: 'nowrap', fontVariantLigatures: 'none' }}>
            {t.name}
          </div>
        );
      })}
      {frame >= stopAt ? (
        <div style={{ position: 'absolute', left: 0, top: cy + r + 70, display: 'flex', flexDirection: 'column', gap: 10, opacity: ramp(frame, stopAt, 10) }}>
          {stopLabels.map((l, i) => (
            <div key={l} style={{ opacity: ramp(frame, stopAt + i * 12, 8), padding: '6px 14px', borderRadius: 10, border: `3px solid ${colors.warning}`, background: `${colors.warning}1E`, fontSize: 24, fontWeight: 800, whiteSpace: 'nowrap' }}>{`EXIT · ${l}`}</div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

/** One printed line from the real run, as the agent's terminal showed it. */
export type RunLine = { t: string; at: number; color?: string; glow?: { at: number; color?: string }; dimAt?: number; bold?: boolean };

/** Tokens sent per call in the real run (scene 40). */
export const TOKENS_IN = [798, 921, 2208, 6854, 8128, 8216] as const;
export const TOKENS_OUT = [26, 103, 240, 1158, 71, 650] as const;
