import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';
import { ModelCore } from '../videos/v09/Parts';
import { EVAL, JUDGE, Magnifier } from '../videos/vEvals/Parts';

// Special-Evals thumbnails (1280 × 720) for YouTube Test & Compare. Same dot-grid background and
// "FULL DEEP DIVE" tag as ThumbMCP so the specials read as a set; blue accent. About three words each.

const bg = (glowAt: string, glow = '#0B3A55'): React.CSSProperties => ({
  backgroundColor: colors.bg,
  backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at ${glowAt}, ${glow} 0%, ${colors.bg} 58%)`,
  backgroundSize: '32px 32px, 100% 100%',
  fontFamily: fonts.sans,
  color: colors.text,
});

const DeepDive: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ position: 'absolute', left: 54, top: 50, padding: '10px 22px', borderRadius: 12, background: EVAL, color: colors.bg, fontSize: 32, fontWeight: 800, letterSpacing: '0.1em', ...style }}>FULL DEEP DIVE</div>
);

const Dot: React.FC<{ c: string; size: number }> = ({ c, size }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: c, boxShadow: `0 0 ${size * 0.5}px ${c}AA` }} />
);

/**
 * A · the brief's design. "TEST YOUR AI" on the left; on the right the scoreboard (3 runs per case)
 * all green but one red dot, and the blue core with a magnifying glass on the red dot.
 */
export const ThumbEvalsA: React.FC = () => {
  const size = 62;
  const red = { r: 2, c: 2 };
  return (
    <AbsoluteFill style={bg('74% 50%')}>
      <DeepDive />
      <div style={{ position: 'absolute', left: 50, top: 140 }}>
        <div style={{ fontSize: 178, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.88, color: EVAL, textShadow: `0 0 50px ${EVAL}66` }}>TEST</div>
        <div style={{ fontSize: 178, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.88 }}>YOUR</div>
        <div style={{ fontSize: 178, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.88 }}>AI</div>
      </div>
      <div style={{ position: 'absolute', left: 735, top: 110, padding: '30px 36px', borderRadius: 30, background: colors.bgRaised, border: `6px solid ${EVAL}`, display: 'grid', gridTemplateColumns: `repeat(3, ${size}px)`, gap: 28, boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 60px ${EVAL}44` }}>
        {Array.from({ length: 15 }, (_, i) => {
          const r = Math.floor(i / 3);
          const c = i % 3;
          return <Dot key={i} c={r === red.r && c === red.c ? colors.warning : colors.success} size={size} />;
        })}
      </div>
      {/* magnifier ring centered on the red dot (row 2, col 2) */}
      <div style={{ position: 'absolute', left: 735 + 6 + 36 + 2 * (size + 28) + size / 2 - 78, top: 110 + 6 + 30 + 2 * (size + 28) + size / 2 - 78 }}>
        <Magnifier size={240} color={colors.text} />
      </div>
      <div style={{ position: 'absolute', left: 1030, top: 455 }}><ModelCore size={190} label="AI" /></div>
    </AbsoluteFill>
  );
};

/**
 * B · the real do-nothing result. "IT DID NOTHING" and a huge amber "40%": an agent that never
 * called a tool or replied still scored 40% on code checks (scene 25).
 */
export const ThumbEvalsB: React.FC = () => (
  <AbsoluteFill style={bg('70% 55%', '#3A2A0B')}>
    <DeepDive />
    <div style={{ position: 'absolute', left: 50, top: 140 }}>
      <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>IT DID</div>
      <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>NOTHING</div>
    </div>
    <div style={{ position: 'absolute', left: 40, top: 395, fontSize: 290, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 0.85, color: colors.human, textShadow: `0 0 60px ${colors.human}66` }}>40%</div>
    <div style={{ position: 'absolute', right: 70, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ filter: 'grayscale(1)', opacity: 0.6 }}><ModelCore size={260} label="AI" /></div>
      <div style={{ width: 360, height: 120, borderRadius: 28, border: `6px dashed ${colors.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 800, color: colors.muted, letterSpacing: '0.2em' }}>…</div>
      <div style={{ padding: '10px 22px', borderRadius: 12, border: `4px solid ${colors.success}`, color: colors.success, fontSize: 40, fontWeight: 800, rotate: '-4deg' }}>PASSED?!</div>
    </div>
  </AbsoluteFill>
);

/**
 * C · the judge-fix story. "THE TEST WAS WRONG" with "80%" struck through in red and "100%" in
 * green: the first real failures were the grader's fault, and fixing the judge (not the agent)
 * took the score from 80% to 100% (scenes 29–37).
 */
export const ThumbEvalsC: React.FC = () => (
  <AbsoluteFill style={bg('72% 50%', '#2A1F55')}>
    <DeepDive />
    <div style={{ position: 'absolute', left: 50, top: 140 }}>
      <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.92 }}>THE TEST</div>
      <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.92 }}>WAS <span style={{ color: colors.warning, textShadow: `0 0 50px ${colors.warning}66` }}>WRONG</span></div>
    </div>
    <div style={{ position: 'absolute', left: 50, top: 450, display: 'flex', alignItems: 'center', gap: 34 }}>
      <div style={{ position: 'relative', fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', color: colors.warning }}>
        80%
        <div style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 16, borderRadius: 8, background: colors.text, rotate: '-8deg' }} />
      </div>
      <div style={{ fontSize: 110, fontWeight: 800, color: colors.muted }}>→</div>
      <div style={{ fontSize: 170, fontWeight: 800, letterSpacing: '-0.05em', color: colors.success, textShadow: `0 0 50px ${colors.success}77` }}>100%</div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 250, height: 250, borderRadius: '50%', background: `radial-gradient(circle, ${JUDGE}66, ${JUDGE}18 70%)`, border: `7px solid ${JUDGE}`, boxShadow: `0 0 80px ${JUDGE}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800 }}>JUDGE</div>
      <div style={{ padding: '8px 20px', borderRadius: 12, border: `4px solid ${colors.warning}`, color: colors.warning, fontSize: 36, fontWeight: 800, rotate: '5deg', background: `${colors.bg}CC` }}>FAILED IT</div>
    </div>
  </AbsoluteFill>
);
