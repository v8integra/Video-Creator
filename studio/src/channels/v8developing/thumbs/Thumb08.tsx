import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

/** Video 8 thumbnail (1280 × 720): "AI JOBS vs SOFTWARE JOBS", two circles merging, "7.8%" record tag. */
export const Thumb08: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #12203F 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 100, width: 640 }}>
      <div style={{ fontSize: 118, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, color: colors.human }}>AI JOBS</div>
      <div style={{ fontSize: 64, fontWeight: 800, color: colors.muted, margin: '6px 0' }}>vs</div>
      <div style={{ fontSize: 100, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, color: colors.ai }}>SOFTWARE JOBS</div>
      <div style={{ marginTop: 34, display: 'inline-block', padding: '12px 26px', borderRadius: 16, border: `3px solid ${colors.text}`, background: `${colors.text}14`, fontSize: 44, fontWeight: 800 }}>The data · Nov 2026</div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 150, width: 520, height: 420 }}>
      {[
        { c: colors.human, l: 'AI', x: 0 },
        { c: colors.ai, l: 'Software', x: 190 },
      ].map((k) => (
        <div key={k.l} style={{ position: 'absolute', left: k.x, top: 40, width: 330, height: 330, borderRadius: '50%', border: `8px solid ${k.c}`, background: `${k.c}30`, mixBlendMode: 'screen' }} />
      ))}
      <div style={{ position: 'absolute', left: 160, top: 150, width: 200, textAlign: 'center', fontSize: 92, fontWeight: 800, lineHeight: 1 }}>=</div>
      <div style={{ position: 'absolute', right: 0, top: -30, padding: '10px 22px', borderRadius: 14, background: colors.human, color: colors.bg, fontSize: 40, fontWeight: 800, rotate: '6deg' }}>Record AI share</div>
    </div>
  </AbsoluteFill>
);
