import { AbsoluteFill } from 'remotion';
import { CheckMark, FileIcon } from '../components/Icons';
import { colors, fonts } from '../theme';
import { LockIcon, ModelCore } from '../videos/v09/Parts';
import { CC } from '../videos/vClaudeCode/Parts';

// Special-ClaudeCode thumbnails (1280 × 720) for YouTube Test & Compare. Same dot-grid background and
// "FULL DEEP DIVE" tag as ThumbMCP and ThumbEvals so the specials read as a set; orange accent.

const bg = (glowAt: string, glow = '#4A230C'): React.CSSProperties => ({
  backgroundColor: colors.bg,
  backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at ${glowAt}, ${glow} 0%, ${colors.bg} 58%)`,
  backgroundSize: '32px 32px, 100% 100%',
  fontFamily: fonts.sans,
  color: colors.text,
});

const DeepDive: React.FC = () => (
  <div style={{ position: 'absolute', left: 54, top: 50, padding: '10px 22px', borderRadius: 12, background: CC, color: colors.bg, fontSize: 32, fontWeight: 800, letterSpacing: '0.1em' }}>FULL DEEP DIVE</div>
);

/** The series' terminal mock-up, big and simple. */
const Term: React.FC<{ width: number; lines: { t: string; c?: string; mark?: string; mc?: string }[]; size?: number; style?: React.CSSProperties }> = ({ width, lines, size = 34, style }) => (
  <div style={{ width, borderRadius: 24, overflow: 'hidden', border: `6px solid ${CC}`, background: '#07090F', boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 70px ${CC}55`, ...style }}>
    <div style={{ display: 'flex', gap: 10, padding: '14px 18px', background: '#1A1410' }}>
      {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
    </div>
    <div style={{ padding: '20px 24px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.4, fontVariantLigatures: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
      {lines.map((l, i) => (
        <div key={i} style={{ whiteSpace: 'pre', color: l.c ?? colors.text }}>
          <span style={{ color: l.mc ?? colors.muted }}>{l.mark ?? ''}</span>
          {l.t}
        </div>
      ))}
    </div>
  </div>
);

/**
 * A · the brief's design. "THE FULL SETUP" on the left; on the right the terminal mock-up with a
 * glowing CLAUDE.md card in front, a padlock (rules) and a green tick (checks) on the card.
 */
export const ThumbClaudeCodeA: React.FC = () => (
  <AbsoluteFill style={bg('74% 52%')}>
    <DeepDive />
    <div style={{ position: 'absolute', left: 50, top: 140 }}>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9 }}>THE</div>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9 }}>FULL</div>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, color: CC, textShadow: `0 0 50px ${CC}77` }}>SETUP</div>
    </div>
    <Term
      width={560}
      style={{ position: 'absolute', right: 50, top: 70 }}
      lines={[
        { mark: '> ', t: 'claude' },
        { mark: '● ', mc: CC, t: 'Read(CLAUDE.md)' },
        { t: '' },
        { t: '' },
        { t: '' },
      ]}
    />
    <div style={{ position: 'absolute', left: 600, top: 330, display: 'flex', alignItems: 'center', gap: 18, padding: '26px 30px', borderRadius: 26, border: `7px solid ${CC}`, background: '#2A160C', boxShadow: `0 0 90px ${CC}AA, 0 24px 60px rgba(0,0,0,0.6)`, rotate: '-4deg' }}>
      <FileIcon size={96} color={CC} />
      <div style={{ fontFamily: fonts.mono, fontSize: 64, fontWeight: 700, letterSpacing: '-0.02em' }}>CLAUDE.md</div>
    </div>
    <div style={{ position: 'absolute', left: 1080, top: 280, padding: 12, borderRadius: 50, background: colors.bg, border: `5px solid ${colors.human}` }}><LockIcon size={80} color={colors.human} /></div>
    <div style={{ position: 'absolute', left: 1110, top: 470, padding: 10, borderRadius: 50, background: colors.bg, border: `5px solid ${colors.success}` }}><CheckMark size={80} /></div>
  </AbsoluteFill>
);

/**
 * B · "CLAUDE.md is a request, a hook is a rule" (scenes 16 + 31). "RULES IT CAN'T BREAK" with the
 * real message the protect hook sent back when an edit to matters.json was tried.
 */
export const ThumbClaudeCodeB: React.FC = () => (
  <AbsoluteFill style={bg('72% 58%', '#4A0E1C')}>
    <DeepDive />
    <div style={{ position: 'absolute', left: 50, top: 135 }}>
      <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.92 }}>RULES IT</div>
      <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.92 }}>
        <span style={{ color: colors.warning, textShadow: `0 0 50px ${colors.warning}66` }}>CAN&apos;T</span> BREAK
      </div>
    </div>
    <Term
      width={1180}
      size={34}
      style={{ position: 'absolute', left: 50, top: 420 }}
      lines={[
        { mark: '● ', mc: CC, t: 'Edit(matters.json)' },
        { mark: '  ⎿  ', t: "Blocked: matters.json is the firm's live data.", c: colors.warning },
      ]}
    />
    <div style={{ position: 'absolute', right: 70, top: 60 }}>
      <svg width={300} height={300} viewBox="0 0 100 100">
        <polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill={colors.warning} stroke={colors.text} strokeWidth={4} />
        <text x="50" y="59" textAnchor="middle" fontSize="24" fontWeight="800" fill={colors.text} fontFamily="Inter, sans-serif">exit 2</text>
      </svg>
    </div>
  </AbsoluteFill>
);

/**
 * C · the Stop hook (scene 33). "NOT DONE YET": Claude's "Done!" struck out by the real failing test
 * line, and the loop arrow: it keeps working until the tests pass.
 */
export const ThumbClaudeCodeC: React.FC = () => (
  <AbsoluteFill style={bg('70% 50%')}>
    <DeepDive />
    <div style={{ position: 'absolute', left: 50, top: 140 }}>
      <div style={{ fontSize: 160, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9 }}>NOT</div>
      <div style={{ fontSize: 160, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, color: CC, textShadow: `0 0 50px ${CC}77` }}>DONE</div>
      <div style={{ fontSize: 160, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9 }}>YET</div>
    </div>
    <div style={{ position: 'absolute', left: 640, top: 90, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ position: 'relative', padding: '18px 40px', borderRadius: 30, border: `6px solid ${colors.ai}`, background: `${colors.ai}2A`, fontSize: 80, fontWeight: 800 }}>
        &quot;Done!&quot;
        <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 16, borderRadius: 8, background: colors.warning, rotate: '-8deg' }} />
      </div>
      <div style={{ padding: '14px 26px', borderRadius: 18, border: `5px solid ${colors.warning}`, background: '#07090F', fontFamily: fonts.mono, fontSize: 46, color: colors.warning, fontVariantLigatures: 'none' }}>1 failed, 4 passed</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <ModelCore size={170} label="AI" />
        <div style={{ fontSize: 170, fontWeight: 800, color: CC, lineHeight: 1, textShadow: `0 0 40px ${CC}AA` }}>↻</div>
      </div>
    </div>
  </AbsoluteFill>
);
