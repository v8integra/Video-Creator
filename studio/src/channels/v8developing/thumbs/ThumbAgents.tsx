import { AbsoluteFill } from 'remotion';
import { FileIcon } from '../components/Icons';
import { colors, fonts } from '../theme';
import { ModelCore } from '../videos/v09/Parts';
import { VIO } from '../videos/vAgents/Parts';

// Special-Agents thumbnails (1280 × 720) for YouTube Test & Compare. Same dot-grid background and
// "FULL DEEP DIVE" tag as the other specials so they read as a set; violet accent.

const bg = (glowAt: string, glow = '#2A1A52'): React.CSSProperties => ({
  backgroundColor: colors.bg,
  backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at ${glowAt}, ${glow} 0%, ${colors.bg} 58%)`,
  backgroundSize: '32px 32px, 100% 100%',
  fontFamily: fonts.sans,
  color: colors.text,
});

const DeepDive: React.FC = () => (
  <div style={{ position: 'absolute', left: 54, top: 50, padding: '10px 22px', borderRadius: 12, background: VIO, color: colors.bg, fontSize: 32, fontWeight: 800, letterSpacing: '0.1em' }}>FULL DEEP DIVE</div>
);

const big: React.CSSProperties = { fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9 };
const glowText = (c: string): React.CSSProperties => ({ color: c, textShadow: `0 0 50px ${c}77` });

/** A violet loop arrow (most of a circle, arrowhead at the end) around the blue model core. */
const LoopAround: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => {
  const r = size * 0.42;
  const c = size / 2;
  const a0 = -Math.PI * 0.35;
  const a1 = a0 + Math.PI * 1.65;
  const p = (a: number) => `${c + r * Math.cos(a)} ${c + r * Math.sin(a)}`;
  const tip = { x: c + r * Math.cos(a1), y: c + r * Math.sin(a1) };
  const dir = a1 + Math.PI / 2;
  const h = size * 0.09;
  return (
    <div style={{ position: 'absolute', width: size, height: size, ...style }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0, filter: `drop-shadow(0 0 24px ${VIO}AA)` }}>
        <path d={`M ${p(a0)} A ${r} ${r} 0 1 1 ${p(a1)}`} fill="none" stroke={VIO} strokeWidth={size * 0.06} strokeLinecap="round" />
        <polygon
          points={`${tip.x + h * Math.cos(dir)},${tip.y + h * Math.sin(dir)} ${tip.x + h * 0.9 * Math.cos(dir + 2.3)},${tip.y + h * 0.9 * Math.sin(dir + 2.3)} ${tip.x + h * 0.9 * Math.cos(dir - 2.3)},${tip.y + h * 0.9 * Math.sin(dir - 2.3)}`}
          fill={VIO}
        />
      </svg>
      <div style={{ position: 'absolute', left: c - size * 0.23, top: c - size * 0.23 }}>
        <ModelCore size={size * 0.46} label="AI" />
      </div>
    </div>
  );
};

/** A · the brief's design: "IT'S JUST A LOOP", the loop around the core, a code file marked 100. */
export const ThumbAgentsA: React.FC = () => (
  <AbsoluteFill style={bg('74% 50%')}>
    <DeepDive />
    <div style={{ position: 'absolute', left: 50, top: 140 }}>
      <div style={big}>IT&apos;S</div>
      <div style={big}>JUST A</div>
      <div style={{ ...big, ...glowText(VIO) }}>LOOP</div>
    </div>
    <LoopAround size={500} style={{ left: 700, top: 90 }} />
    <div style={{ position: 'absolute', left: 1010, top: 440, display: 'flex', alignItems: 'center', gap: 10, padding: '14px 20px', borderRadius: 20, border: `6px solid ${colors.human}`, background: '#22180A', rotate: '6deg', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
      <FileIcon size={64} color={colors.human} />
      <div style={{ fontFamily: fonts.mono, fontSize: 64, fontWeight: 800, color: colors.human }}>100</div>
    </div>
  </AbsoluteFill>
);

/** B · "100 LINES": the heart of agent.py's loop, shortened so it reads at thumbnail size. */
export const ThumbAgentsB: React.FC = () => (
  <AbsoluteFill style={bg('72% 55%')}>
    <DeepDive />
    <div style={{ position: 'absolute', left: 50, top: 140 }}>
      <div style={{ ...big, ...glowText(VIO) }}>100</div>
      <div style={big}>LINES</div>
      <div style={{ fontSize: 58, fontWeight: 800, marginTop: 18 }}>= an AI agent</div>
    </div>
    <div style={{ position: 'absolute', left: 560, top: 120, width: 680, borderRadius: 24, overflow: 'hidden', border: `6px solid ${VIO}`, background: '#07090F', boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 70px ${VIO}55` }}>
      <div style={{ display: 'flex', gap: 10, padding: '14px 18px', background: '#17123A', alignItems: 'center' }}>
        {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
        <span style={{ marginLeft: 12, fontFamily: fonts.mono, fontSize: 28, color: colors.muted }}>agent.py</span>
      </div>
      <div style={{ padding: '20px 24px', fontFamily: fonts.mono, fontSize: 31, lineHeight: 1.5, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>
        <div><span style={{ color: VIO }}>for</span> turn <span style={{ color: VIO }}>in</span> range(MAX_TURNS):</div>
        <div>{'    response = claude…'}</div>
        <div>{'    '}<span style={{ color: VIO }}>if</span> stop_reason != <span style={{ color: colors.success }}>&quot;tool_use&quot;</span>:</div>
        <div>{'        '}<span style={{ color: VIO }}>return</span> text</div>
        <div>{'    run_tool(…)'}</div>
      </div>
    </div>
  </AbsoluteFill>
);

/** C · context pollution, with the real run's numbers: 798 tokens on call 1, 8,216 on call 6. */
export const ThumbAgentsC: React.FC = () => (
  <AbsoluteFill style={bg('70% 55%', '#3A0E22')}>
    <DeepDive />
    <div style={{ position: 'absolute', left: 50, top: 140 }}>
      <div style={{ ...big, fontSize: 130 }}>WHY IT</div>
      <div style={{ ...big, fontSize: 130 }}>GETS</div>
      <div style={{ ...big, fontSize: 130, ...glowText(colors.warning) }}>DUMBER</div>
    </div>
    <div style={{ position: 'absolute', left: 700, top: 95, display: 'flex', alignItems: 'flex-end', gap: 40 }}>
      {[
        { n: '798', h: 39, label: 'CALL 1', c: VIO },
        { n: '8,216', h: 400, label: 'CALL 6', c: colors.warning },
      ].map((b) => (
        <div key={b.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ fontFamily: fonts.mono, fontSize: 60, fontWeight: 800, color: b.c, letterSpacing: '-0.06em' }}>{b.n}</div>
          <div style={{ width: 200, height: b.h, borderRadius: 16, background: b.c, boxShadow: `0 0 50px ${b.c}77` }} />
          <div style={{ fontSize: 36, fontWeight: 800, color: colors.muted }}>{b.label}</div>
        </div>
      ))}
    </div>
    <div style={{ position: 'absolute', left: 700, top: 668, fontSize: 26, fontWeight: 700, color: colors.muted }}>tokens sent per call</div>
  </AbsoluteFill>
);
