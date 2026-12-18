import { interpolate, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { colors, fonts, type } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Fade } from '../v07/Roadmap';

export const SRC = {
  pricing: 'Anthropic docs · Pricing',
  openai: 'OpenAI Help Center · Tokens',
  aws: 'AWS · EC2 On-Demand pricing',
  counting: 'Anthropic docs · Token counting',
  messages: 'Anthropic docs · Messages API',
} as const;

/** This video's accent: green for money. */
export const MONEY = colors.success;
export const LIST = 'List price, checked Dec 2026';
export const LEVERS = ['Pick the model', 'Send less', 'Cap the output', 'Batch what can wait', 'Measure'] as const;

/** "SERVERS · How servers are billed" or "LEVER 2 · Send less", with the five lever dots on the right for levers. */
export const Header: React.FC<{ kicker: string; title: string; color?: string; lever?: number }> = ({ kicker, title, color = MONEY, lever }) => (
  <Fade at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color }}>{kicker}</div>
    <div style={{ fontSize: type.title, fontWeight: 700 }}>{title}</div>
    {lever ? (
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
        {LEVERS.map((_, i) => (
          <div key={i} style={{ width: 46, height: 46, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, border: `3px solid ${i + 1 <= lever ? MONEY : colors.line}`, background: i + 1 === lever ? MONEY : i + 1 < lever ? `${MONEY}33` : 'transparent', color: i + 1 === lever ? colors.bg : colors.text }}>
            {i + 1}
          </div>
        ))}
      </div>
    ) : null}
  </Fade>
);

/** A small rack server in amber. */
export const ServerIcon: React.FC<{ size?: number }> = ({ size = 200 }) => (
  <div style={{ width: size, display: 'flex', flexDirection: 'column', gap: size * 0.06 }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ height: size * 0.26, borderRadius: size * 0.06, border: `4px solid ${colors.human}`, background: `${colors.human}1A`, display: 'flex', alignItems: 'center', gap: size * 0.06, padding: `0 ${size * 0.08}px` }}>
        <div style={{ width: size * 0.07, height: size * 0.07, borderRadius: '50%', background: colors.success }} />
        <div style={{ flex: 1, height: 4, background: `${colors.human}66`, borderRadius: 2 }} />
      </div>
    ))}
  </div>
);

/** A clock face whose hand sweeps from `at`. */
export const Clock: React.FC<{ size?: number; at?: number; label?: string }> = ({ size = 110, at = 0, label }) => {
  const frame = useCurrentFrame();
  const deg = Math.max(0, frame - at) * 6;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: size, height: size, borderRadius: '50%', border: `4px solid ${colors.human}`, background: colors.bgRaised }}>
        <div style={{ position: 'absolute', left: size / 2 - 3, top: size * 0.14, width: 6, height: size * 0.36, borderRadius: 3, background: colors.human, transformOrigin: `3px ${size * 0.36}px`, rotate: `${deg}deg` }} />
        <div style={{ position: 'absolute', left: size / 2 - 7, top: size / 2 - 7, width: 14, height: 14, borderRadius: '50%', background: colors.human }} />
      </div>
      {label ? <div style={{ fontSize: 28, fontWeight: 700, color: colors.muted }}>{label}</div> : null}
    </div>
  );
};

/** Coins that drop in one at a time. */
export const Coins: React.FC<{ n: number; at: number; gap?: number; size?: number; color?: string }> = ({ n, at, gap = 5, size = 40, color = MONEY }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {Array.from({ length: n }).map((_, i) => {
        const p = ramp(frame, at + i * gap, 5);
        return <div key={i} style={{ width: size, height: size, borderRadius: '50%', background: `${color}55`, border: `3px solid ${color}`, opacity: p, translate: `0px ${(1 - p) * -20}px` }} />;
      })}
    </div>
  );
};

/** A horizontal meter that fills to `frac` (0–1) between `at` and `at + frames`. */
export const Meter: React.FC<{ label: string; frac: number; at: number; frames?: number; color?: string; value?: string; width?: number }> = ({ label, frac, at, frames = 20, color = MONEY, value, width = 620 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 700 }}>
        <span style={{ color: colors.muted }}>{label}</span>
        {value ? <span style={{ color }}>{value}</span> : null}
      </div>
      <div style={{ height: 34, borderRadius: 17, background: colors.bgRaised, border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${frac * ramp(frame, at, frames) * 100}%`, background: `${color}88`, borderRadius: 17 }} />
      </div>
    </div>
  );
};

/** A vertical bar that grows from `at`. */
export const VBar: React.FC<{ label: string; h: number; at: number; color: string; top?: React.ReactNode; width?: number }> = ({ label, h, at, color, top, width = 150 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{ width, height: 340, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 10 }}>
        {top}
        <div style={{ width: '100%', height: h * ramp(frame, at, 14), borderRadius: 14, background: `${color}55`, border: `3px solid ${color}` }} />
      </div>
      <div style={{ fontSize: 32, fontWeight: 700 }}>{label}</div>
    </div>
  );
};

/** A model price card with its list-price tag. */
export const PriceCard: React.FC<{ model: string; input: string; output: string; note?: string; width?: number; size?: number }> = ({ model, input, output, note, width = 820, size = 40 }) => (
  <div style={{ width, padding: '22px 30px', borderRadius: 20, background: colors.bgRaised, border: `3px solid ${colors.ai}`, display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div style={{ fontSize: size, fontWeight: 800, color: colors.ai }}>{model}</div>
    <div style={{ display: 'flex', gap: 40, fontSize: size * 0.85, fontWeight: 700 }}>
      <span>{input} <span style={{ color: colors.muted, fontSize: size * 0.6 }}>/ 1M input</span></span>
      <span>{output} <span style={{ color: colors.muted, fontSize: size * 0.6 }}>/ 1M output</span></span>
    </div>
    {note ? <div style={{ fontSize: size * 0.6, color: colors.muted, fontWeight: 600 }}>{note}</div> : null}
    <Tag text={LIST} style={{ alignSelf: 'flex-start' }} />
  </div>
);

/** A receipt (mock-up): lines appear at their frames, then the total. */
export const Receipt: React.FC<{ title: string; lines: { l: string; v: string; at: number }[]; total?: { l: string; v: string; at: number; color?: string }; width?: number; size?: number }> = ({ title, lines, total, width = 640, size = 34 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, padding: '24px 30px', borderRadius: 12, background: '#F8FAFC', color: '#0F172A', fontFamily: fonts.mono, fontSize: size, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 12px 40px rgba(0,0,0,0.35)' }}>
      <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: size * 0.8, color: '#475569', letterSpacing: '0.1em' }}>{title}</div>
      {lines.map((x) => (
        <div key={x.l} style={{ display: 'flex', justifyContent: 'space-between', opacity: ramp(frame, x.at, 6) }}>
          <span>{x.l}</span>
          <span>{x.v}</span>
        </div>
      ))}
      {total ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '3px dashed #94A3B8', paddingTop: 10, fontWeight: 700, opacity: ramp(frame, total.at, 6), color: total.color ?? '#0F172A' }}>
          <span>{total.l}</span>
          <span>{total.v}</span>
        </div>
      ) : null}
      <div style={{ fontFamily: fonts.sans, fontSize: 18, color: '#64748B' }}>Mock-up · list prices</div>
    </div>
  );
};

/** A dollar amount that counts from `from` to `to` between frames `a` and `b`. */
export const CountUp: React.FC<{ from: number; to: number; a: number; b: number; prefix?: string; suffix?: string; style?: React.CSSProperties }> = ({ from, to, a, b, prefix = '$', suffix = '', style }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <span style={style}>{prefix}{Math.round(v).toLocaleString('en-US')}{suffix}</span>;
};

/** A white-on-dark big statement line. */
export const Big: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = colors.text, size = 56 }) => (
  <div style={{ fontSize: size, fontWeight: 800, color, textAlign: 'center' }}>{children}</div>
);
