import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

const STAGES = ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Grad'];
const STARS = Array.from({ length: 40 }, (_, i) => ({ x: Math.abs((Math.sin(i * 91.7) * 1e4) % 1) * 1280, y: Math.abs((Math.sin(i * 47.3) * 1e4) % 1) * 420, r: 1.5 + (i % 3) }));

/** Lesson 1 thumbnail (1280 × 720): "START HERE" over the course path with Lesson 1 lit in teal, on a night sky. */
export const Lesson01Thumb: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 20% 78%, #134E4A 0%, transparent 42%), linear-gradient(180deg, #070D1C 0%, #10204A 62%, ${colors.bg} 100%)`,
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    {STARS.map((s, i) => (
      <div key={i} style={{ position: 'absolute', left: s.x, top: s.y, width: s.r * 2, height: s.r * 2, borderRadius: '50%', background: '#E2E8F0', opacity: 0.35 + (i % 4) * 0.15 }} />
    ))}
    <div style={{ position: 'absolute', right: 120, top: 70, width: 110, height: 110, borderRadius: '50%', background: '#F8E7B0', boxShadow: '0 0 70px #F8E7B099' }} />
    <div style={{ position: 'absolute', left: 70, top: 56, fontSize: 34, fontWeight: 700, letterSpacing: '0.2em', color: colors.concept }}>LEARN TO CODE FOR 2027</div>
    <div style={{ position: 'absolute', left: 64, top: 112, fontSize: 196, fontWeight: 700, lineHeight: 0.9, letterSpacing: '-0.04em' }}>
      START
      <br />
      <span style={{ color: colors.action }}>HERE</span>
    </div>
    {/* The course path, with Lesson 1 lit at the start. */}
    <div style={{ position: 'absolute', left: 70, right: 70, top: 560, height: 16, borderRadius: 8, background: colors.bgRaised }} />
    <div style={{ position: 'absolute', left: 70, width: 240, top: 560, height: 16, borderRadius: 8, background: colors.concept, boxShadow: `0 0 30px ${colors.concept}` }} />
    {STAGES.map((s, i) => (
      <div key={s} style={{ position: 'absolute', left: 70 + i * 262, top: 594, fontSize: 30, fontWeight: 700, color: i === 0 ? colors.text : colors.muted }}>
        {s}
      </div>
    ))}
    <div style={{ position: 'absolute', left: 58, top: 548, width: 40, height: 40, borderRadius: '50%', background: colors.concept, boxShadow: `0 0 40px 10px ${colors.concept}88` }} />
    <div style={{ position: 'absolute', left: 120, top: 470, padding: '10px 26px', borderRadius: 14, background: colors.concept, color: colors.bg, fontSize: 44, fontWeight: 700 }}>LESSON 1</div>
    {/* A small editor with a first commit, to say "code" at a glance. */}
    <div style={{ position: 'absolute', right: 70, top: 230, width: 480, borderRadius: 22, background: colors.bgDeep, border: `3px solid ${colors.line}`, padding: '24px 28px', fontFamily: fonts.mono, fontSize: 34, lineHeight: 1.5, boxShadow: '0 30px 60px rgba(0,0,0,0.5)' }}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        {[colors.warning, colors.action, colors.success].map((c) => (
          <span key={c} style={{ width: 14, height: 14, borderRadius: '50%', background: c }} />
        ))}
      </div>
      <div style={{ color: colors.concept }}># learning-journal</div>
      <div>Goal: finish Year 1.</div>
      <div style={{ color: colors.success }}>✓ first commit</div>
    </div>
  </AbsoluteFill>
);
