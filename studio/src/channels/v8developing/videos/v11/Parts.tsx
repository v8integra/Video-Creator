import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { CheckMark } from '../../components/Icons';
import { colors, fonts, type } from '../../theme';
import { Fade } from '../v07/Roadmap';

export const SRC = {
  pricing: 'Anthropic docs · Pricing',
  openaiEvals: 'OpenAI · Evaluation best practices',
  evals: 'Anthropic docs · Build evaluations',
  agents: 'Anthropic · Dec 19, 2024',
  owasp: 'OWASP GenAI Security Project · 2025',
} as const;

export const TRANSFERS = ['APIs', 'Testing', 'Debugging', 'System design', 'Reading code', 'Shipping'] as const;
export const NEW = ['Prompts and context', 'Tokens and cost', 'Answers that vary', 'Evals', 'Retrieval, tools, agents', 'Guardrails'] as const;

/** Old-skill colour (off-white) vs new (blue). */
export const OLD_C = colors.text;

/** Visible between `from` and `to` (frames), with short fades at both ends. */
export const Phase: React.FC<{ from: number; to?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ from, to = 1e9, children, style }) => {
  const frame = useCurrentFrame();
  const o = ramp(frame, from, 10) * (1 - ramp(frame, to - 10, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, top: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40, opacity: o, ...style }}>{children}</div>;
};

/** "TRANSFERS · APIs" or "NEW 3 · Answers that vary". */
export const SideHeader: React.FC<{ kind: 'old' | number; title: string }> = ({ kind, title }) => (
  <Fade at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color: kind === 'old' ? colors.muted : colors.ai }}>{kind === 'old' ? 'TRANSFERS' : `NEW ${kind}`}</div>
    <div style={{ fontSize: type.title, fontWeight: 700 }}>{title}</div>
  </Fade>
);

/** A small labelled box. */
export const Box: React.FC<{ text: React.ReactNode; color?: string; size?: number; mono?: boolean; width?: number; fill?: boolean; style?: React.CSSProperties }> = ({ text, color = colors.line, size = 36, mono, width, fill, style }) => (
  <div style={{ width, padding: '16px 26px', borderRadius: 18, background: fill ? `${color}2A` : colors.bgRaised, border: `3px solid ${color}`, fontSize: size, fontWeight: 700, fontFamily: mono ? fonts.mono : undefined, whiteSpace: 'nowrap', textAlign: 'center', ...style }}>{text}</div>
);

export const Arrow: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = colors.muted }) => <span style={{ fontSize: size, color, fontWeight: 700 }}>→</span>;

/** Appears at `at` with a small drop. */
export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 8);
  return <div style={{ opacity: p, translate: `0px ${(1 - p) * -24}px`, ...style }}>{children}</div>;
};

/** A green tick that appears at `at`. */
export const Tick: React.FC<{ at: number; size?: number }> = ({ at, size = 44 }) => {
  const frame = useCurrentFrame();
  return <div style={{ opacity: ramp(frame, at, 6), scale: String(0.6 + 0.4 * ramp(frame, at, 6)) }}><CheckMark size={size} /></div>;
};

/** The two-column board: "Transfers" (off-white) and "New" (blue). Each card appears at its frame; ticks optional. */
export const Board: React.FC<{ tAt: number[]; nAt: number[]; tickAt?: number[]; size?: number; width?: number; dimNew?: boolean }> = ({ tAt, nAt, tickAt = [], size = 36, width = 560 }) => {
  const frame = useCurrentFrame();
  const col = (title: string, items: readonly string[], at: number[], c: string, ticks: number[]) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width }}>
      <div style={{ fontSize: size * 0.85, fontWeight: 800, letterSpacing: '0.12em', color: c === OLD_C ? colors.muted : colors.ai, textAlign: 'center' }}>{title}</div>
      {items.map((t, i) => {
        const p = ramp(frame, at[i] ?? 1e9, 8);
        const lit = frame >= (ticks[i] ?? 1e9);
        return (
          <div key={t} style={{ position: 'relative', padding: '14px 22px', borderRadius: 16, border: `3px ${p > 0 ? 'solid' : 'dashed'} ${p > 0 ? c : colors.line}`, background: p > 0 ? `${c}${lit ? '30' : '14'}` : 'transparent', fontSize: size, fontWeight: 700, height: size * 1.25 + 28, boxSizing: 'border-box' }}>
            <span style={{ opacity: p }}>{t}</span>
            <div style={{ position: 'absolute', right: 16, top: '50%', translate: '0 -50%' }}>{ticks[i] !== undefined ? <Tick at={ticks[i]} size={size} /> : null}</div>
          </div>
        );
      })}
    </div>
  );
  return (
    <div style={{ display: 'flex', gap: 60 }}>
      {col('TRANSFERS', TRANSFERS, tAt, OLD_C, tickAt.slice(0, 6))}
      {col('NEW', NEW, nAt, colors.ai, tickAt.slice(6))}
    </div>
  );
};

/** A mock-up code card. */
export const Code: React.FC<{ lines: string[]; size?: number; width?: number; color?: string; struck?: boolean }> = ({ lines, size = 32, width, color = colors.line, struck }) => (
  <div style={{ width, padding: '20px 28px', borderRadius: 18, background: '#0E1530', border: `3px solid ${color}`, fontFamily: fonts.mono, fontSize: size, lineHeight: 1.45, whiteSpace: 'pre', textDecoration: struck ? 'line-through' : undefined, textDecorationColor: colors.warning, textDecorationThickness: 4 }}>
    {lines.join('\n')}
  </div>
);
