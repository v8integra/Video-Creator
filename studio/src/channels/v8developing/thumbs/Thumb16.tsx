import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

const LIME = '#A3E635';

/** Video 16 thumbnail (1280 × 720): "LESS TYPING. MORE JUDGMENT." with the workday bar: Write shrinks, Review and Test grow. Lime accent. */
export const Thumb16: React.FC = () => {
  const seg = (t: string, w: number, c: string, arrow: string) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: w }}>
      <span style={{ fontSize: 56, fontWeight: 900, color: c, lineHeight: 1 }}>{arrow}</span>
      <div style={{ width: '100%', height: 150, borderRadius: 14, border: `5px solid ${c}`, background: `${c}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800, writingMode: w < 100 ? 'vertical-rl' : undefined }}>{t}</div>
    </div>
  );
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #26340F 0%, ${colors.bg} 55%)`,
        backgroundSize: '32px 32px, 100% 100%',
        fontFamily: fonts.sans,
        color: colors.text,
      }}
    >
      <div style={{ position: 'absolute', left: 56, top: 70, width: 660, fontSize: 108, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>
        <div>LESS</div>
        <div>TYPING.</div>
        <div style={{ color: LIME, marginTop: 18 }}>MORE</div>
        <div style={{ color: LIME }}>JUDGMENT.</div>
      </div>
      <div style={{ position: 'absolute', right: 60, top: 110, display: 'flex', gap: 14, alignItems: 'flex-end' }}>
        {seg('Write', 80, colors.human, '↓')}
        {seg('Review', 210, LIME, '↑')}
        {seg('Test', 170, LIME, '↑')}
      </div>
      <div style={{ position: 'absolute', right: 60, top: 450, display: 'flex', alignItems: 'center', gap: 18, padding: '14px 24px', borderRadius: 16, border: `4px solid ${colors.human}`, background: colors.bgRaised }}>
        <svg width={70} height={70} viewBox="0 0 100 100" fill="none" stroke={colors.human} strokeWidth={9} strokeLinecap="round">
          <circle cx="42" cy="42" r="26" />
          <path d="M62 62 L86 86" />
        </svg>
        <span style={{ fontSize: 40, fontFamily: fonts.mono, fontWeight: 700 }}>review the diff</span>
      </div>
    </AbsoluteFill>
  );
};
