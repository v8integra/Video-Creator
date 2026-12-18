import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

/** Video 4 thumbnail (1280 × 720): a dip-and-recover line, "+24%" vs "still −19%"; "DEV JOBS: THE REAL DATA". */
export const Thumb04: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 70% 65%, #10261F 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', top: 48, left: 0, right: 0, textAlign: 'center', fontSize: 86, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>
      DEV JOBS: <span style={{ color: colors.human }}>THE REAL DATA</span>
    </div>
    <svg width={560} height={368} viewBox="0 0 700 460" style={{ position: 'absolute', left: 50, top: 230 }}>
      <line x1={20} x2={680} y1={150} y2={150} stroke={colors.muted} strokeWidth={4} strokeDasharray="10 14" opacity={0.6} />
      <path d="M30 150 L200 40 L520 400 L660 270" fill="none" stroke={colors.muted} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M520 400 L660 270" fill="none" stroke={colors.success} strokeWidth={20} strokeLinecap="round" />
      <path d="M626 262 L668 262 L664 304" fill="none" stroke={colors.success} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
      <text x={30} y={190} fill={colors.muted} fontSize={30} fontWeight={700} fontFamily={fonts.sans}>2020</text>
    </svg>
    <div style={{ position: 'absolute', right: 70, top: 240, textAlign: 'right' }}>
      <div style={{ fontSize: 210, fontWeight: 800, color: colors.success, lineHeight: 1, letterSpacing: '-0.04em' }}>+24%</div>
      <div style={{ fontSize: 64, fontWeight: 700, color: colors.warning, marginTop: 20 }}>still −19%</div>
      <div style={{ fontSize: 40, fontWeight: 700, color: colors.muted }}>vs 2020</div>
    </div>
  </AbsoluteFill>
);
