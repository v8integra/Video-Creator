import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

const WORDS = ['TOKENS', 'CONTEXT WINDOW', 'PROMPT', 'RAG', 'AGENT'];

/** Video 10 thumbnail (1280 × 720): "5 AI WORDS" with the five words stacked as numbered chips. */
export const Thumb10: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #12203F 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 110, width: 560 }}>
      <div style={{ fontSize: 230, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.85, color: colors.ai }}>5</div>
      <div style={{ fontSize: 112, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>AI WORDS</div>
      <div style={{ marginTop: 28, display: 'inline-block', padding: '12px 26px', borderRadius: 16, border: `3px solid ${colors.human}`, background: `${colors.human}18`, fontSize: 44, fontWeight: 800, color: colors.human }}>every beginner needs</div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 70, width: 560, display: 'flex', flexDirection: 'column', gap: 18 }}>
      {WORDS.map((w, i) => (
        <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 22px', borderRadius: 18, background: '#0E1530', border: `4px solid ${i === 3 ? colors.human : colors.ai}` }}>
          <div style={{ width: 62, height: 62, borderRadius: '50%', background: colors.ai, color: colors.bg, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em' }}>{w}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
