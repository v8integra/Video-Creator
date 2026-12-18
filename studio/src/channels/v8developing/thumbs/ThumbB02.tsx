import { AbsoluteFill, Img, staticFile } from 'remotion';
import { colors, fonts } from '../theme';

/** Build-Along #2 thumbnail (1280 × 720): "SNAKE GAME", built in 90 minutes, next to the real game with walls and a Boost. */
export const ThumbB02: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 55%, #0F2A1C 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 70, width: 640 }}>
      <div style={{ fontSize: 140, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.92 }}>
        SNAKE
        <br />
        GAME
      </div>
      <div style={{ marginTop: 30, fontSize: 64, fontWeight: 800, color: colors.human, letterSpacing: '-0.02em' }}>BUILT IN 90 MIN</div>
      <div style={{ marginTop: 20, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '12px 24px', borderRadius: 16, border: `3px solid ${colors.ai}`, background: `${colors.ai}22`, fontSize: 36, fontWeight: 700 }}>
        with <span style={{ color: colors.ai }}>Claude Code</span>
      </div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 70, width: 520, rotate: '3deg', borderRadius: 22, overflow: 'hidden', border: `5px solid ${colors.success}`, boxShadow: `0 30px 70px rgba(0,0,0,0.6), 0 0 60px ${colors.success}33` }}>
      <Img src={staticFile('thumbs/b02-game.png')} style={{ width: '100%', display: 'block' }} />
    </div>
    <div style={{ position: 'absolute', right: 36, top: 36, padding: '10px 22px', borderRadius: 16, background: colors.human, color: colors.bg, fontSize: 44, fontWeight: 800, rotate: '8deg' }}>+ POWER-UPS</div>
  </AbsoluteFill>
);
