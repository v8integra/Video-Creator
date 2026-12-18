import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

const ROSE = '#FB7185';

/** Video 15 thumbnail (1280 × 720): "ADD AI. BREAK NOTHING." with an app window whose one new button filled the form. Rose accent. */
export const Thumb15: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #3B1426 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 110, width: 640 }}>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>
        <span style={{ color: ROSE }}>ADD AI.</span>
      </div>
      <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, marginTop: 10 }}>BREAK NOTHING.</div>
      <div style={{ marginTop: 40, display: 'inline-flex', padding: '12px 26px', borderRadius: 16, border: `5px solid ${colors.success}`, background: `${colors.success}22`, fontSize: 44, fontWeight: 800 }}>
        0 parts changed
      </div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 110, width: 480, borderRadius: 16, overflow: 'hidden', rotate: '2deg', background: colors.bgRaised, border: `3px solid ${colors.line}`, boxShadow: '0 16px 50px rgba(0,0,0,0.5)' }}>
      <div style={{ padding: '12px 20px', background: '#1B2340', fontSize: 28, fontWeight: 800 }}>New booking</div>
      <div style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: 12, border: `5px solid ${ROSE}`, background: `${ROSE}33`, fontSize: 32, fontWeight: 800, boxShadow: `0 0 30px ${ROSE}88` }}>Fill from email</div>
        {['Sam Lee', '2026-11-07', '19:30', '4'].map((t) => (
          <div key={t} style={{ padding: '8px 16px', borderRadius: 8, border: `3px solid ${ROSE}`, background: colors.bg, fontSize: 30, fontFamily: fonts.mono, fontStyle: 'italic', color: ROSE }}>{t}</div>
        ))}
        {['Booking list', 'Database'].map((t) => (
          <div key={t} style={{ padding: '6px 16px', borderRadius: 8, border: `2px solid ${colors.line}`, fontSize: 24, color: colors.muted }}>{t}</div>
        ))}
      </div>
    </div>
  </AbsoluteFill>
);
