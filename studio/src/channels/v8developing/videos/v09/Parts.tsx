import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { CheckMark, CrossMark } from '../../components/Icons';
import { colors, fonts } from '../../theme';

// Bugs live in the code (amber, the human's side); hallucinations come from the model (blue core).
export const BUG_C = colors.human;
export const HAL_C = colors.ai;

export const SRC = {
  openai: 'OpenAI · Sep 5, 2025',
  anthropic: 'Anthropic docs · Reduce hallucinations',
  citations: 'Anthropic docs · Citations',
} as const;

/** A small bug drawn in strokes. */
export const BugIcon: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = BUG_C }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round">
    <ellipse cx="50" cy="58" rx="20" ry="26" />
    <circle cx="50" cy="28" r="10" />
    <path d="M50 36 V84 M30 50 H14 M70 50 H86 M30 66 L16 76 M70 66 L84 76 M32 40 L18 30 M68 40 L82 30 M44 20 L38 10 M56 20 L62 10" />
  </svg>
);

/** A padlock, for "you can't open the model". */
export const LockIcon: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = colors.text }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round">
    <rect x="22" y="44" width="56" height="44" rx="8" />
    <path d="M34 44 V32 C34 14 66 14 66 32 V44 M50 60 V72" />
  </svg>
);

/** The blue model core, a glowing circle with a label. */
export const ModelCore: React.FC<{ size?: number; label?: string; locked?: boolean }> = ({ size = 260, label = 'Model', locked }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: `radial-gradient(circle, ${HAL_C}66, ${HAL_C}18 70%)`, border: `5px solid ${HAL_C}`, boxShadow: `0 0 80px ${HAL_C}55`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
    {locked ? <LockIcon size={size * 0.34} /> : null}
    <div style={{ fontSize: size * 0.14, fontWeight: 800, color: colors.text }}>{label}</div>
  </div>
);

/** A labelled card with a big title line and a smaller body. */
export const InfoCard: React.FC<{ title: string; body?: string; color: string; width?: number; icon?: React.ReactNode; size?: number }> = ({ title, body, color, width = 640, icon, size = 46 }) => (
  <div style={{ width, padding: '30px 36px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${color}`, display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 24px 60px rgba(0,0,0,0.45)' }}>
    {icon}
    <div>
      <div style={{ fontSize: size, fontWeight: 800, color }}>{title}</div>
      {body ? <div style={{ fontSize: size * 0.68, marginTop: 6, color: colors.text }}>{body}</div> : null}
    </div>
  </div>
);

/** The made-up shop's real return policy. */
export const PolicyCard: React.FC<{ width?: number; size?: number }> = ({ width = 560, size = 36 }) => (
  <div style={{ width, padding: '24px 30px', borderRadius: 18, background: '#0E1530', border: `3px solid ${colors.success}` }}>
    <div style={{ fontSize: size * 0.6, letterSpacing: '0.14em', color: colors.muted, fontWeight: 700 }}>RETURN POLICY · REAL</div>
    <div style={{ fontSize: size, fontWeight: 700, marginTop: 8 }}>Returns: 14 days, store credit only</div>
  </div>
);

/** A one-line cart run: "$10.00 → cart → $11.60" with an expected value struck beside it. */
export const CartRun: React.FC<{ at: number; size?: number }> = ({ at, size = 40 }) => {
  const frame = useCurrentFrame();
  const o = ramp(frame, at, 8);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: o, translate: `0px ${(1 - o) * 10}px`, fontSize: size, fontWeight: 700, fontFamily: fonts.mono }}>
      <span>$10.00</span>
      <span style={{ color: colors.muted }}>→</span>
      <span style={{ padding: '8px 20px', borderRadius: 12, border: `3px solid ${BUG_C}`, color: BUG_C, fontFamily: fonts.sans }}>cart</span>
      <span style={{ color: colors.muted }}>→</span>
      <span style={{ color: colors.warning, textDecoration: `underline ${colors.warning} 4px`, textUnderlineOffset: 10 }}>$11.60</span>
      <span style={{ fontSize: size * 0.6, color: colors.muted, fontFamily: fonts.sans }}>expected $10.80</span>
    </div>
  );
};

/** A numbered tool header, "1 · Ground it". */
export const ToolChip: React.FC<{ n: number; text: string; size?: number }> = ({ n, text, size = 44 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
    <div style={{ width: size * 1.4, height: size * 1.4, borderRadius: '50%', background: BUG_C, color: colors.bg, fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    <div style={{ fontSize: size, fontWeight: 800 }}>{text}</div>
  </div>
);

/** An answer row with a check or a cross. */
export const Verdict: React.FC<{ ok: boolean; text: string; size?: number; width?: number }> = ({ ok, text, size = 36, width = 520 }) => (
  <div style={{ width, display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px', borderRadius: 16, background: colors.bgRaised, border: `3px solid ${ok ? colors.success : colors.warning}`, fontSize: size, fontWeight: 700 }}>
    {ok ? <CheckMark size={size * 1.1} /> : <CrossMark size={size * 1.1} />}
    {text}
  </div>
);
