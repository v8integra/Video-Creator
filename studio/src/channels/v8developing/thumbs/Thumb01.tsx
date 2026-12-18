import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

/** Video 1 thumbnail (1280 × 720): the core with amber parts, "AI ENGINEERING explained". */
export const Thumb01: React.FC = () => {
  const core = 230;
  const cx = 1010;
  const cy = 360;
  const parts = Array.from({ length: 6 }, (_, i) => {
    const a = (-90 + i * 60) * (Math.PI / 180);
    return { x: cx + Math.cos(a) * 212, y: cy + Math.sin(a) * 215 };
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 79% 50%, #1A2A5C 0%, ${colors.bg} 60%)`,
        backgroundSize: '32px 32px, 100% 100%',
        fontFamily: fonts.sans,
        color: colors.text,
      }}
    >
      {/* The system: amber parts around the glowing model. */}
      {parts.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: p.x - 64,
            top: p.y - 32,
            width: 128,
            height: 64,
            borderRadius: 18,
            border: `5px solid ${colors.human}`,
            background: 'rgba(255,181,71,0.22)',
            boxShadow: `0 0 30px ${colors.human}55`,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          left: cx - core / 2,
          top: cy - core / 2,
          width: core,
          height: core,
          borderRadius: '50%',
          background: `radial-gradient(circle at 40% 36%, #DCE8FF 0%, ${colors.ai} 40%, #1D3F8F 100%)`,
          boxShadow: `0 0 110px 40px ${colors.ai}77`,
        }}
      />
      <div style={{ position: 'absolute', left: 64, top: 120, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 150, fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.03em' }}>
          <span style={{ color: colors.ai }}>AI</span>
        </div>
        <div style={{ fontSize: 104, fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.03em' }}>ENGINEERING</div>
        <div
          style={{
            marginTop: 26,
            alignSelf: 'flex-start',
            padding: '8px 26px',
            borderRadius: 16,
            background: colors.human,
            color: colors.bg,
            fontSize: 64,
            fontWeight: 700,
          }}
        >
          explained
        </div>
      </div>
    </AbsoluteFill>
  );
};
