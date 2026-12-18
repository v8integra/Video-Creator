import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

const VIOLET = '#A78BFA';

/** Video 13 thumbnail (1280 × 720): "AI APP BY 5 PM" with a clock swept 1 → 5 and the Ticket Sorter page. Violet accent. */
export const Thumb13: React.FC = () => {
  const r = 120;
  const pt = (h: number, rad: number) => [150 + rad * Math.sin((h / 12) * 2 * Math.PI), 150 - rad * Math.cos((h / 12) * 2 * Math.PI)];
  const [x1, y1] = pt(1, r);
  const [x5, y5] = pt(5, r);
  const [hx, hy] = pt(5, 80);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #221A44 0%, ${colors.bg} 55%)`,
        backgroundSize: '32px 32px, 100% 100%',
        fontFamily: fonts.sans,
        color: colors.text,
      }}
    >
      <div style={{ position: 'absolute', left: 60, top: 70, width: 640 }}>
        <div style={{ fontSize: 136, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>AI APP</div>
        <div style={{ fontSize: 136, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, color: VIOLET }}>BY 5 PM</div>
        <svg width={300} height={300} viewBox="0 0 300 300" style={{ marginTop: 20, marginLeft: -10 }}>
          <circle cx={150} cy={150} r={140} fill={colors.bgRaised} stroke={colors.human} strokeWidth={8} />
          <path d={`M150 150 L${x1} ${y1} A${r} ${r} 0 0 1 ${x5} ${y5} Z`} fill={`${VIOLET}88`} />
          <line x1={150} y1={150} x2={150} y2={70} stroke={colors.text} strokeWidth={10} strokeLinecap="round" />
          <line x1={150} y1={150} x2={hx} y2={hy} stroke={colors.text} strokeWidth={14} strokeLinecap="round" />
          <circle cx={150} cy={150} r={12} fill={colors.human} />
        </svg>
      </div>
      <div style={{ position: 'absolute', right: 60, top: 150, width: 520, borderRadius: 14, overflow: 'hidden', rotate: '2deg', boxShadow: '0 16px 50px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', gap: 10, padding: '12px 16px', background: '#1B2340' }}>
          {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
        </div>
        <div style={{ background: '#F8FAFC', color: '#0F172A', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18, fontFamily: 'Times New Roman, serif' }}>
          <div style={{ fontSize: 48, fontWeight: 700 }}>Ticket Sorter</div>
          <div style={{ height: 110, border: '3px solid #94A3B8', borderRadius: 6, padding: 12, fontSize: 26, fontFamily: fonts.mono }}>I was charged twice…</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30 }}>
            <span style={{ padding: '6px 18px', borderRadius: 10, background: VIOLET, color: '#1E1B4B', fontFamily: fonts.sans, fontWeight: 800 }}>billing</span>
            charged twice
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
