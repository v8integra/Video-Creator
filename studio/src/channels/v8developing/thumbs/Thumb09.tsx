import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

/** Video 9 thumbnail (1280 × 720): "BUG vs HALLUCINATION", a cart total stamped wrong and a confident false chat answer. */
export const Thumb09: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #12203F 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 90, width: 640 }}>
      <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, color: colors.human }}>BUG</div>
      <div style={{ fontSize: 64, fontWeight: 800, color: colors.muted, margin: '6px 0' }}>vs</div>
      <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, color: colors.ai }}>HALLUCINATION</div>
      <div style={{ marginTop: 34, display: 'inline-block', padding: '12px 26px', borderRadius: 16, border: `3px solid ${colors.warning}`, background: `${colors.warning}18`, fontSize: 44, fontWeight: 800, color: colors.warning }}>Two kinds of wrong</div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 120, width: 480, display: 'flex', flexDirection: 'column', gap: 40 }}>
      <div style={{ position: 'relative', padding: '24px 28px', borderRadius: 20, background: '#0E1530', border: `4px solid ${colors.human}`, fontFamily: fonts.mono, fontSize: 40, fontWeight: 700 }}>
        total = <span style={{ color: colors.warning }}>$11.60</span>
        <div style={{ fontFamily: fonts.sans, fontSize: 26, color: colors.muted, marginTop: 6 }}>every single time</div>
      </div>
      <div style={{ position: 'relative', padding: '24px 28px', borderRadius: 22, borderBottomLeftRadius: 6, background: `${colors.ai}22`, border: `4px solid ${colors.ai}`, fontSize: 40, fontWeight: 700 }}>
        “Yes! 30 days, full refund.”
        <div style={{ position: 'absolute', right: -16, top: -30, padding: '8px 18px', borderRadius: 12, background: colors.warning, color: colors.bg, fontSize: 32, fontWeight: 900, rotate: '6deg' }}>FALSE</div>
      </div>
    </div>
  </AbsoluteFill>
);
