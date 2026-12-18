import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

const TAGS = [
  { name: 'ML', sub: 'engineer', color: colors.ai, lit: false },
  { name: 'AI', sub: 'engineer', color: colors.human, lit: true },
  { name: 'Software', sub: 'engineer', color: colors.text, lit: false },
];

/** Video 3 thumbnail (1280 × 720): three name tags, the middle one amber; "WHICH ONE?" */
export const Thumb03: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 50% 70%, #2A2412 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', top: 56, left: 0, right: 0, textAlign: 'center', fontSize: 150, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>
      WHICH <span style={{ color: colors.human }}>ONE?</span>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34 }}>
      {TAGS.map((t, i) => (
        <div
          key={t.name}
          style={{
            width: t.lit ? 400 : 340,
            padding: t.lit ? '40px 0' : '30px 0',
            borderRadius: 26,
            textAlign: 'center',
            background: t.lit ? colors.human : colors.bgRaised,
            border: `6px solid ${t.color}`,
            boxShadow: t.lit ? `0 0 70px ${colors.human}99` : '0 20px 40px rgba(0,0,0,0.5)',
            rotate: `${(i - 1) * 4}deg`,
            opacity: t.lit ? 1 : 0.85,
          }}
        >
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '0.14em', color: t.lit ? colors.bg : colors.muted }}>HELLO, I'M AN</div>
          <div style={{ fontSize: t.lit ? 120 : t.name.length > 2 ? 62 : 100, fontWeight: 700, lineHeight: 1.05, color: t.lit ? colors.bg : t.color }}>{t.name}</div>
          <div style={{ fontSize: 34, fontWeight: 700, color: t.lit ? colors.bg : colors.muted }}>{t.sub}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
