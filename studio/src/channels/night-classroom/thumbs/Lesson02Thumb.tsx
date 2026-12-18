import { AbsoluteFill } from 'remotion';
import { Chef } from '../components/Kitchen';
import { VALUES, WORKED } from '../lessons/lesson-02-real';
import { colors, fonts } from '../theme';

const STARS = Array.from({ length: 40 }, (_, i) => ({ x: Math.abs((Math.sin(i * 91.7) * 1e4) % 1) * 1280, y: Math.abs((Math.sin(i * 47.3) * 1e4) % 1) * 420, r: 1.5 + (i % 3) }));

/** Lesson 2 thumbnail (1280 × 720): "HOW COMPUTERS WORK" with a big 1101 = 13 and the kitchen chef (CPU), on a night sky. */
export const Lesson02Thumb: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 78% 70%, #134E4A 0%, transparent 42%), linear-gradient(180deg, #070D1C 0%, #10204A 62%, ${colors.bg} 100%)`,
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    {STARS.map((s, i) => (
      <div key={i} style={{ position: 'absolute', left: s.x, top: s.y, width: s.r * 2, height: s.r * 2, borderRadius: '50%', background: '#E2E8F0', opacity: 0.35 + (i % 4) * 0.15 }} />
    ))}
    <div style={{ position: 'absolute', left: 70, top: 56, fontSize: 34, fontWeight: 700, letterSpacing: '0.2em', color: colors.concept }}>LEARN TO CODE · LESSON 2</div>
    <div style={{ position: 'absolute', left: 64, top: 110, fontSize: 118, fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.04em' }}>
      HOW
      <br />
      COMPUTERS
      <br />
      <span style={{ color: colors.action }}>WORK</span>
    </div>
    <div style={{ position: 'absolute', left: 70, top: 540, display: 'flex', alignItems: 'center', gap: 26, fontFamily: fonts.mono, fontSize: 96, fontWeight: 700 }}>
      <span style={{ padding: '4px 22px', borderRadius: 18, background: colors.bgDeep, border: `4px solid ${colors.action}`, color: colors.action }}>{WORKED}</span>
      <span>=</span>
      <span style={{ color: colors.success }}>{VALUES.worked}</span>
    </div>
    <svg style={{ position: 'absolute', right: 20, top: 150 }} width={400} height={500} viewBox="-200 -230 400 500">
      <circle cx={0} cy={-10} r={190} fill={`${colors.concept}18`} />
      <Chef x={0} y={40} s={1.7} />
      <text x={0} y={240} textAnchor="middle" fontSize={44} fontWeight={700} fill={colors.concept} fontFamily={fonts.sans}>
        CPU = the chef
      </text>
    </svg>
  </AbsoluteFill>
);
