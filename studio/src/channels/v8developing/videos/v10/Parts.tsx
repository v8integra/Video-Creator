import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { colors, fonts, type } from '../../theme';
import { Fade } from '../v07/Roadmap';

export const SRC = {
  openai: 'OpenAI Help Center · Tokens',
  glossary: 'Anthropic docs · Glossary',
  context: 'Anthropic docs · Context windows',
  models: 'Anthropic docs · Models overview',
  agents: 'Anthropic · Dec 19, 2024',
} as const;

export const WORDS = ['Tokens', 'Context window', 'Prompt', 'RAG', 'Agent'] as const;

/** Soft token colours, cycled so neighbouring tokens are easy to tell apart. */
export const TOKEN_C = ['#4F8CFF', '#FFB547', '#3DDC97', '#C084FC', '#FF8A5C'];

/** A numbered word chip, "1 · Tokens". */
export const WordChip: React.FC<{ n: number; text: string; size?: number; dim?: boolean }> = ({ n, text, size = 44, dim }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: dim ? 0.4 : 1 }}>
    <div style={{ width: size * 1.4, height: size * 1.4, borderRadius: '50%', background: colors.ai, color: colors.bg, fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</div>
    <div style={{ fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>{text}</div>
  </div>
);

/** The scene header for each of the five words: "Word 2 · Context window". */
export const WordHeader: React.FC<{ n: number }> = ({ n }) => (
  <Fade at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color: colors.ai }}>WORD {n}</div>
    <div style={{ fontSize: type.title, fontWeight: 700 }}>{WORDS[n - 1]}</div>
  </Fade>
);

/** Text split into coloured token blocks that appear one after another from `at`. */
export const TokenRow: React.FC<{ tokens: string[]; at: number; every?: number; size?: number; highlight?: number[]; highlightAt?: number }> = ({ tokens, at, every = 4, size = 48, highlight = [], highlightAt = Infinity }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontFamily: fonts.mono, fontSize: size }}>
      {tokens.map((t, i) => {
        const c = TOKEN_C[i % TOKEN_C.length];
        const hl = highlight.includes(i) && frame >= highlightAt;
        return (
          <span key={i} style={{ opacity: ramp(frame, at + i * every, 6), padding: '6px 10px', borderRadius: 10, background: `${c}${hl ? '55' : '26'}`, border: `3px solid ${hl ? colors.text : c}`, whiteSpace: 'pre' }}>
            {t.replace(/ /g, '·')}
          </span>
        );
      })}
    </div>
  );
};

/** A tall context-window box that fills from the bottom with labelled strips. */
export const WindowBox: React.FC<{ strips: { t: string; c: string; at: number; h?: number }[]; width?: number; height?: number; label?: string; size?: number }> = ({ strips, width = 560, height = 640, label = 'Context window', size = 32 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ fontSize: size, fontWeight: 800, color: colors.ai }}>{label}</div>
      <div style={{ width, height, borderRadius: 22, border: `4px solid ${colors.ai}`, background: '#0E1530', padding: 14, display: 'flex', flexDirection: 'column-reverse', gap: 10 }}>
        {strips.map((s) => {
          const p = ramp(frame, s.at, 10);
          return (
            <div key={s.t} style={{ height: s.h ?? 90, flexShrink: 0, borderRadius: 14, background: `${s.c}2E`, border: `3px solid ${s.c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 700, opacity: p, translate: `0px ${(1 - p) * -30}px` }}>
              {s.t}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Arrow between steps. */
export const Arrow: React.FC<{ size?: number }> = ({ size = 40 }) => <span style={{ fontSize: size, color: colors.muted }}>→</span>;

/** The agent loop: four stops on a ring, each lit at its own frame, with a "Done" exit. */
export const AgentLoop: React.FC<{ at: number[]; doneAt?: number; size?: number; label?: number }> = ({ at, doneAt = 1e9, size = 520, label = 32 }) => {
  const frame = useCurrentFrame();
  const stops = ['Act', 'See the result', 'Decide next step'];
  const r = size / 2 - 60;
  const lit = stops.map((_, i) => frame >= at[i]);
  const spin = ramp(frame, at[0], 30);
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.human} strokeWidth={6} strokeDasharray={2 * Math.PI * r} strokeDashoffset={2 * Math.PI * r * (1 - spin)} transform={`rotate(-90 ${size / 2} ${size / 2})`} opacity={0.8} />
      </svg>
      {stops.map((s, i) => {
        const a = (-90 + i * 120) * (Math.PI / 180);
        return (
          <div key={s} style={{ position: 'absolute', left: size / 2 + r * Math.cos(a), top: size / 2 + r * Math.sin(a), translate: '-50% -50%', padding: '12px 20px', borderRadius: 14, background: lit[i] ? colors.human : colors.bgRaised, color: lit[i] ? colors.bg : colors.text, border: `3px solid ${colors.human}`, fontSize: label, fontWeight: 800, whiteSpace: 'nowrap', opacity: ramp(frame, at[0] - 6, 8) }}>
            {s}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: '50%', top: '50%', translate: '-50% -50%', fontSize: label * 1.1, fontWeight: 800, color: colors.success, opacity: ramp(frame, doneAt, 10) }}>Done ✓</div>
    </div>
  );
};
