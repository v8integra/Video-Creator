import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

const OLD = ['APIs', 'Testing', 'Debugging', 'Shipping'];
const NEW = ['Tokens', 'Evals', 'Guardrails'];

/** Video 11 thumbnail (1280 × 720): "SWE → AI ENGINEER" with a ticked "transfers" list and a blue "new" list. */
export const Thumb11: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #12203F 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 150, width: 760 }}>
      <div style={{ fontSize: 108, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>SWE <span style={{ color: colors.human }}>→</span></div>
      <div style={{ fontSize: 108, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, color: colors.ai }}>AI ENGINEER</div>
      <div style={{ marginTop: 34, display: 'inline-block', padding: '12px 26px', borderRadius: 16, border: `3px solid ${colors.human}`, background: `${colors.human}18`, fontSize: 44, fontWeight: 800, color: colors.human }}>what transfers?</div>
    </div>
    <div style={{ position: 'absolute', right: 50, top: 48, width: 400, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {OLD.map((w) => (
        <div key={w} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 22px', borderRadius: 16, background: '#0E1530', border: `4px solid ${colors.text}55`, fontSize: 42, fontWeight: 800 }}>
          {w} <span style={{ color: colors.success }}>✓</span>
        </div>
      ))}
      {NEW.map((w) => (
        <div key={w} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 22px', borderRadius: 16, background: `${colors.ai}30`, border: `4px solid ${colors.ai}`, fontSize: 42, fontWeight: 800 }}>
          {w} <span style={{ color: colors.ai, fontSize: 30 }}>NEW</span>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
