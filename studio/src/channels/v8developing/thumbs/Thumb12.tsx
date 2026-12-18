import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

/** Video 12 thumbnail (1280 × 720): "SAME APP. 7× BILL." with a receipt going from $210 to $1,410. Green accent. */
export const Thumb12: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #0F2A22 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 140, width: 700 }}>
      <div style={{ fontSize: 124, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>SAME APP.</div>
      <div style={{ fontSize: 124, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, color: colors.success }}>7× BILL.</div>
      <div style={{ marginTop: 40, display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 120, height: 32, borderRadius: 8, border: `4px solid ${colors.human}`, background: `${colors.human}1A` }} />
          ))}
        </div>
        <div style={{ fontSize: 44, fontWeight: 800, color: colors.human }}>servers ≠ tokens</div>
      </div>
    </div>
    <div style={{ position: 'absolute', right: 70, top: 90, width: 420, padding: '30px 34px', borderRadius: 14, background: '#F8FAFC', color: '#0F172A', fontFamily: fonts.mono, rotate: '3deg', boxShadow: '0 16px 50px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ fontFamily: fonts.sans, fontSize: 30, fontWeight: 800, color: '#475569', letterSpacing: '0.1em' }}>AI BILL / MONTH</div>
      <div style={{ fontSize: 64, fontWeight: 700, color: '#94A3B8', textDecoration: 'line-through', textDecorationColor: '#BE123C', textDecorationThickness: 6 }}>$210</div>
      <div style={{ fontSize: 96, fontWeight: 800, color: '#047857', borderTop: '4px dashed #94A3B8', paddingTop: 14 }}>$1,410</div>
    </div>
  </AbsoluteFill>
);
