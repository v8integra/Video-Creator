import { useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../../components/Appear';
import { CheckMark } from '../../components/Icons';
import { colors, fonts, type } from '../../theme';

export const STOPS = ['Learn to program', 'How apps fit together', 'AI as a tutor', 'Call a model', 'Instructions + context', 'Tools', 'Evals + guardrails', 'Three real projects', 'Share and apply'];

/** Stops 4–7 are the AI parts (blue); the rest are amber. */
const isAI = (n: number) => n >= 4 && n <= 7;

/**
 * The nine-stop roadmap as a vertical path. `current` is highlighted, earlier stops are checked.
 * `checkAt` (optional) checks stops off at given frames instead, for the recap.
 */
export const Roadmap: React.FC<{ current?: number; checkAt?: number[]; height?: number; showLabels?: boolean; bracketAt?: number }> = ({ current = 0, checkAt, height = 820, showLabels = true, bracketAt }) => {
  const frame = useCurrentFrame();
  const gap = height / STOPS.length;
  return (
    <div style={{ position: 'relative', width: showLabels ? 440 : 80, height }}>
      <div style={{ position: 'absolute', left: 27, top: gap / 2, height: height - gap, width: 4, background: colors.line, borderRadius: 2 }} />
      {bracketAt !== undefined ? (
        <div style={{ position: 'absolute', left: -14, top: gap * 3 + 6, height: gap * 4 - 12, width: 470, border: `3px solid ${colors.human}`, borderRadius: 18, opacity: ramp(frame, bracketAt, 10) }} />
      ) : null}
      {STOPS.map((label, i) => {
        const n = i + 1;
        const done = checkAt ? frame >= checkAt[i] : n < current;
        const now = !checkAt && n === current;
        const c = isAI(n) ? colors.ai : colors.human;
        return (
          <div key={label} style={{ position: 'absolute', left: 0, top: i * gap + gap / 2 - 29, display: 'flex', alignItems: 'center', gap: 18, opacity: now || done ? 1 : 0.45 }}>
            <div style={{ width: 58, height: 58, borderRadius: 29, flexShrink: 0, background: now ? c : done ? `${colors.success}33` : colors.bg, border: `3px solid ${now ? c : done ? colors.success : colors.line}`, color: now ? colors.bg : colors.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, boxShadow: now ? `0 0 26px ${c}88` : 'none' }}>
              {done ? <CheckMark size={32} /> : n}
            </div>
            {showLabels ? <div style={{ fontSize: now ? 32 : 28, fontWeight: now ? 800 : 600, color: now ? c : colors.text, whiteSpace: 'nowrap' }}>{label}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

/** A step scene: the roadmap on the left, "Step N · title" and the step's visual on the right. */
export const StepLayout: React.FC<{ n: number; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <div style={{ position: 'absolute', inset: 0, display: 'flex', gap: 70 }}>
    <Roadmap current={n} height={880} />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 34 }}>
      <Appear at={0}>
        <div>
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '0.14em', color: isAI(n) ? colors.ai : colors.human }}>STEP {n}</div>
          <div style={{ fontSize: type.title, fontWeight: 700, lineHeight: 1.05 }}>{title}</div>
        </div>
      </Appear>
      <div style={{ position: 'relative', flex: 1 }}>{children}</div>
    </div>
  </div>
);

export const Chip: React.FC<{ text: string; color?: string; size?: number; mono?: boolean }> = ({ text, color = colors.line, size = 30, mono }) => (
  <div style={{ padding: '8px 18px', borderRadius: 12, border: `2px solid ${color}`, background: `${color}18`, fontSize: size, fontWeight: 700, whiteSpace: 'nowrap', fontFamily: mono ? fonts.mono : undefined }}>{text}</div>
);

/** Fades in without changing layout. */
export const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 10);
  return <div style={{ opacity: p, translate: `0px ${(1 - p) * 10}px`, ...style }}>{children}</div>;
};

export const Card: React.FC<{ children: React.ReactNode; color?: string; width?: number; style?: React.CSSProperties }> = ({ children, color = colors.line, width, style }) => (
  <div style={{ width, padding: '20px 26px', borderRadius: 20, background: colors.bgRaised, border: `3px solid ${color}`, fontSize: 32, fontWeight: 600, ...style }}>{children}</div>
);
