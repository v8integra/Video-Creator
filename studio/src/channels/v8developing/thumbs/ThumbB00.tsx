import { AbsoluteFill } from 'remotion';
import { CheckMark, CrossMark } from '../components/Icons';
import { colors, fonts } from '../theme';

/** Build-Along #0 thumbnail (1280 × 720): one-line prompt with a red cross vs one-page plan with a green check; "PLAN FIRST". */
export const ThumbB00: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 78% 60%, #2A2412 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontSize: 150, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>
      PLAN <span style={{ color: colors.human }}>FIRST</span>
    </div>
    {/* Left: the one-line prompt. */}
    <div style={{ position: 'absolute', left: 70, top: 300, width: 470 }}>
      <div style={{ padding: '26px 30px', borderRadius: 30, borderBottomRightRadius: 8, border: `4px solid ${colors.human}`, background: `${colors.human}1C`, fontSize: 38, fontWeight: 600, lineHeight: 1.25, opacity: 0.9 }}>
        "Build me a habit tracker app."
      </div>
      <div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 16, fontSize: 36, fontWeight: 700, color: colors.warning }}>
        <CrossMark size={84} /> one line
      </div>
    </div>
    {/* Right: the one-page plan. */}
    <div style={{ position: 'absolute', right: 90, top: 250, width: 380, padding: 28, borderRadius: 16, background: '#F8FAFC', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', rotate: '3deg', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 24, color: '#475569', fontWeight: 600 }}>plan.md</div>
      {[85, 65, 90, 55, 80, 70, 60, 75].map((w, i) => (
        <div key={i} style={{ height: 13, width: `${w}%`, borderRadius: 7, background: i % 3 === 0 ? '#F59E0B' : '#CBD5E1' }} />
      ))}
      <div style={{ position: 'absolute', right: -40, bottom: -46, width: 120, height: 120, borderRadius: '50%', background: colors.bg, border: `5px solid ${colors.success}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CheckMark size={84} />
      </div>
    </div>
  </AbsoluteFill>
);
