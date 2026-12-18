import { AbsoluteFill, Img, staticFile } from 'remotion';
import { colors, fonts } from '../theme';

/** Build-Along #3 thumbnail (1280 × 720): "EXPENSE SPLITTER", next to the real "$150025.00" bug from the build. */
export const ThumbB03: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 55%, #2A1218 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 80, width: 620 }}>
      <div style={{ fontSize: 118, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.92 }}>
        EXPENSE
        <br />
        SPLITTER
      </div>
      <div style={{ marginTop: 30, fontSize: 60, fontWeight: 800, color: colors.human, letterSpacing: '-0.02em' }}>BUILT IN 97 MIN</div>
      <div style={{ marginTop: 20, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '12px 24px', borderRadius: 16, border: `3px solid ${colors.ai}`, background: `${colors.ai}22`, fontSize: 36, fontWeight: 700 }}>
        with <span style={{ color: colors.ai }}>Claude Code</span>
      </div>
    </div>
    <div style={{ position: 'absolute', right: 50, top: 150, width: 560, rotate: '3deg', borderRadius: 22, overflow: 'hidden', border: `5px solid ${colors.warning}`, boxShadow: `0 30px 70px rgba(0,0,0,0.6), 0 0 60px ${colors.warning}33` }}>
      <Img src={staticFile('thumbs/b03-bug.png')} style={{ width: '100%', display: 'block' }} />
    </div>
    <div style={{ position: 'absolute', right: 40, top: 70, padding: '10px 26px', borderRadius: 16, background: colors.warning, color: colors.bg, fontSize: 56, fontWeight: 800, rotate: '-6deg', fontFamily: fonts.sans }}>BUG?</div>
    <div style={{ position: 'absolute', right: 70, bottom: 70, padding: '10px 22px', borderRadius: 14, background: colors.bg, border: `3px solid ${colors.warning}`, fontFamily: fonts.mono, fontSize: 40, fontWeight: 700, color: colors.warning, rotate: '-2deg' }}>$25 → $150025</div>
  </AbsoluteFill>
);
