import { AbsoluteFill } from 'remotion';
import { OUT_A } from '../lessons/lesson-03-real';
import { colors, fonts } from '../theme';

const STARS = Array.from({ length: 40 }, (_, i) => ({ x: Math.abs((Math.sin(i * 91.7) * 1e4) % 1) * 1280, y: Math.abs((Math.sin(i * 47.3) * 1e4) % 1) * 420, r: 1.5 + (i % 3) }));

/** Lesson 3 thumbnail (1280 × 720): "YOUR FIRST PROGRAM" over a mock editor with console.log("Hello, world"); and its output. */
export const Lesson03Thumb: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 75% 75%, #134E4A 0%, transparent 45%), linear-gradient(180deg, #070D1C 0%, #10204A 62%, ${colors.bg} 100%)`,
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    {STARS.map((s, i) => (
      <div key={i} style={{ position: 'absolute', left: s.x, top: s.y, width: s.r * 2, height: s.r * 2, borderRadius: '50%', background: '#E2E8F0', opacity: 0.35 + (i % 4) * 0.15 }} />
    ))}
    <div style={{ position: 'absolute', left: 70, top: 56, fontSize: 34, fontWeight: 700, letterSpacing: '0.2em', color: colors.concept }}>LEARN TO CODE · LESSON 3</div>
    <div style={{ position: 'absolute', left: 64, top: 110, fontSize: 116, fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.04em' }}>
      YOUR FIRST
      <br />
      <span style={{ color: colors.action }}>PROGRAM</span>
    </div>
    <div style={{ position: 'absolute', left: 70, right: 70, top: 380, borderRadius: 22, background: colors.bgDeep, border: `3px solid ${colors.line}`, boxShadow: '0 30px 70px rgba(0,0,0,0.55)', overflow: 'hidden' }}>
      <div style={{ padding: '22px 34px', fontFamily: fonts.mono, fontSize: 58, fontWeight: 500 }}>
        <span style={{ color: '#93C5FD' }}>console.log(</span>
        <span style={{ color: '#FCD34D' }}>&quot;Hello, world&quot;</span>
        <span>);</span>
      </div>
      <div style={{ padding: '16px 34px', borderTop: `3px solid ${colors.line}`, background: '#060B16', fontFamily: fonts.mono, fontSize: 58, fontWeight: 700, color: colors.action }}>
        {OUT_A[0]}
      </div>
    </div>
    <div style={{ position: 'absolute', right: 70, top: 130, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-end' }}>
      {['VS Code', 'Node'].map((t) => (
        <span key={t} style={{ padding: '10px 26px', borderRadius: 14, border: `3px solid ${colors.concept}`, background: `${colors.concept}1A`, fontSize: 40, fontWeight: 700 }}>
          {t}
        </span>
      ))}
    </div>
  </AbsoluteFill>
);
