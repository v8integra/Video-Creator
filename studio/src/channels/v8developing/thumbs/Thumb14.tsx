import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

const TEAL = '#2DD4BF';

/** Video 14 thumbnail (1280 × 720): "#1 SKILL ISN'T AI" with a job post whose buzzwords are crossed out. Teal accent. */
export const Thumb14: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #0F3A3A 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 90, width: 640 }}>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>
        <span style={{ color: TEAL }}>#1</span> SKILL
      </div>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>ISN'T AI</div>
      <div style={{ marginTop: 40, display: 'inline-flex', padding: '14px 28px', borderRadius: 16, border: `5px solid ${TEAL}`, background: `${TEAL}22`, fontSize: 56, fontWeight: 800, fontFamily: fonts.mono }}>
        Python
      </div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 120, width: 500, borderRadius: 16, overflow: 'hidden', rotate: '2deg', background: colors.bgRaised, border: `3px solid ${colors.line}`, boxShadow: '0 16px 50px rgba(0,0,0,0.5)' }}>
      <div style={{ padding: '12px 20px', background: '#1B2340', fontSize: 30, fontWeight: 800 }}>AI Engineer</div>
      <div style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 32, fontWeight: 700 }}>
        {['LLM orchestration', 'Agentic workflows'].map((t) => (
          <span key={t} style={{ color: colors.muted, textDecoration: 'line-through', textDecorationColor: colors.warning, textDecorationThickness: 5 }}>{t}</span>
        ))}
        {['Python', 'Builds with models', 'Evals'].map((t) => (
          <span key={t} style={{ padding: '6px 16px', borderRadius: 10, background: `${TEAL}33`, borderLeft: `6px solid ${TEAL}` }}>{t}</span>
        ))}
      </div>
    </div>
  </AbsoluteFill>
);
