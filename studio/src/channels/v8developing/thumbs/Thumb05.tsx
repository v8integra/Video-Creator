import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

/** Video 5 thumbnail (1280 × 720): code repeats "4 4 4"; AI answers three different ways. */
export const Thumb05: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 72% 62%, #12203F 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', fontSize: 96, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>
      SAME QUESTION.
      <div style={{ color: colors.human }}>DIFFERENT ANSWER?</div>
    </div>
    <div style={{ position: 'absolute', left: 70, top: 300, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ fontSize: 40, fontWeight: 700, color: colors.muted, letterSpacing: '0.1em' }}>CODE</div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: fonts.mono, fontSize: 56, fontWeight: 500 }}>
          2+2 →<span style={{ color: colors.success, fontWeight: 700 }}>4</span>
        </div>
      ))}
    </div>
    <div style={{ position: 'absolute', right: 60, top: 300, display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-end' }}>
      <div style={{ fontSize: 40, fontWeight: 700, color: colors.ai, letterSpacing: '0.1em' }}>AI</div>
      {["It's four.", '2 + 2 equals 4.', 'The answer is 4!'].map((t, i) => (
        <div key={t} style={{ padding: '14px 26px', borderRadius: 22, borderBottomLeftRadius: 6, background: `${colors.ai}2A`, border: `3px solid ${colors.ai}`, fontSize: 44, fontWeight: 700, rotate: `${(i - 1) * 3}deg`, translate: `${(i - 1) * -30}px 0px` }}>
          {t}
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
