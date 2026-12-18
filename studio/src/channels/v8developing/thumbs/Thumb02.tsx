import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

/** Video 2 thumbnail (1280 × 720): the Build → Review → Test loop as a bold circle, "NOT 1 PROMPT". */
export const Thumb02: React.FC = () => {
  const cx = 975;
  const cy = 360;
  const R = 195;
  const nodes = ['BUILD', 'REVIEW', 'TEST'];
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #2A2412 0%, ${colors.bg} 60%)`,
        backgroundSize: '32px 32px, 100% 100%',
        fontFamily: fonts.sans,
        color: colors.text,
      }}
    >
      <svg width={1280} height={720} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <marker id="head" markerUnits="userSpaceOnUse" markerWidth="44" markerHeight="44" refX="16" refY="22" orient="auto">
            <path d="M0 4 L40 22 L0 40 Z" fill={colors.human} />
          </marker>
        </defs>
        {/* Three arcs with arrowheads, leaving gaps for the labels. */}
        {[0, 1, 2].map((i) => {
          const a0 = (-90 + i * 120 + 26) * (Math.PI / 180);
          const a1 = (-90 + (i + 1) * 120 - 26) * (Math.PI / 180);
          return (
            <path
              key={i}
              d={`M ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A ${R} ${R} 0 0 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}`}
              fill="none"
              stroke={colors.human}
              strokeWidth={18}
              strokeLinecap="round"
              markerEnd="url(#head)"
              style={{ filter: `drop-shadow(0 0 18px ${colors.human}88)` }}
            />
          );
        })}
      </svg>
      {nodes.map((n, i) => {
        const a = (-90 + i * 120) * (Math.PI / 180);
        return (
          <div
            key={n}
            style={{
              position: 'absolute',
              left: cx + R * Math.cos(a),
              top: cy + R * Math.sin(a),
              translate: '-50% -50%',
              padding: '10px 22px',
              borderRadius: 14,
              background: colors.bgRaised,
              border: `4px solid ${colors.human}`,
              fontSize: 40,
              fontWeight: 700,
            }}
          >
            {n}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 64, top: 150, display: 'flex', flexDirection: 'column', gap: 0 }}>
        <div style={{ fontSize: 140, fontWeight: 700, lineHeight: 0.92, letterSpacing: '-0.03em' }}>NOT</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, fontSize: 132, fontWeight: 700, lineHeight: 0.92, letterSpacing: '-0.03em' }}>
          <span style={{ color: colors.warning }}>1</span>
          <span>PROMPT</span>
        </div>
        <div style={{ marginTop: 34, alignSelf: 'flex-start', padding: '8px 24px', borderRadius: 14, background: colors.human, color: colors.bg, fontSize: 52, fontWeight: 700 }}>
          the real workflow
        </div>
      </div>
    </AbsoluteFill>
  );
};
