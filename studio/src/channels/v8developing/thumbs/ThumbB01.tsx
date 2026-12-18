import { AbsoluteFill, Img, staticFile } from 'remotion';
import { colors, fonts } from '../theme';

/** Build-Along #1 thumbnail (1280 × 720): "HABIT TRACKER", built in 73 minutes, next to the real app with its streaks. */
export const ThumbB01: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 55%, #2A1A0E 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 70, width: 600 }}>
      <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.92 }}>
        HABIT
        <br />
        TRACKER
      </div>
      <div style={{ marginTop: 34, fontSize: 64, fontWeight: 800, color: colors.human, letterSpacing: '-0.02em' }}>BUILT IN 73 MIN</div>
      <div style={{ marginTop: 20, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '12px 24px', borderRadius: 16, border: `3px solid ${colors.ai}`, background: `${colors.ai}22`, fontSize: 36, fontWeight: 700 }}>
        with <span style={{ color: colors.ai }}>Claude Code</span>
      </div>
    </div>
    <div style={{ position: 'absolute', right: 50, top: 120, width: 560, rotate: '3deg', borderRadius: 22, overflow: 'hidden', border: `5px solid ${colors.success}`, boxShadow: `0 30px 70px rgba(0,0,0,0.6), 0 0 60px ${colors.success}33` }}>
      <Img src={staticFile('thumbs/b01-app.png')} style={{ width: '100%', display: 'block' }} />
    </div>
    <div style={{ position: 'absolute', right: 40, top: 70, width: 150, height: 150, borderRadius: '50%', background: colors.bg, border: `6px solid ${colors.human}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, rotate: '8deg' }}>
      🔥
    </div>
  </AbsoluteFill>
);
