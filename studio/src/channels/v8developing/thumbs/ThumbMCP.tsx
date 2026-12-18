import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';
import { ModelCore } from '../videos/v09/Parts';
import { PlugIcon, TEAL } from '../videos/vMCP/Parts';

const bg = (glowAt: string, glow = '#0E4744'): React.CSSProperties => ({
  backgroundColor: colors.bg,
  backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at ${glowAt}, ${glow} 0%, ${colors.bg} 58%)`,
  backgroundSize: '32px 32px, 100% 100%',
  fontFamily: fonts.sans,
  color: colors.text,
});

/** A glowing teal cable, drawn as a thick bar. */
const Cable: React.FC<{ width: number; style?: React.CSSProperties }> = ({ width, style }) => (
  <div style={{ width, height: 18, borderRadius: 9, background: TEAL, boxShadow: `0 0 30px ${TEAL}AA`, ...style }} />
);

/** A big amber "YOUR APP" window with a socket in it. */
const AppSocket: React.FC<{ width?: number; label?: string }> = ({ width = 330, label = 'YOUR APP' }) => (
  <div style={{ width, borderRadius: 22, overflow: 'hidden', border: `6px solid ${colors.human}`, background: '#1C1A22', boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 60px ${colors.human}44` }}>
    <div style={{ display: 'flex', gap: 10, padding: '12px 16px', background: '#2A2433' }}>
      {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
    </div>
    <div style={{ padding: '26px 20px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 150, height: 150, borderRadius: 34, border: `8px solid ${TEAL}`, background: `${TEAL}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, boxShadow: `0 0 50px ${TEAL}88` }}>
        <div style={{ width: 16, height: 46, borderRadius: 5, background: TEAL }} />
        <div style={{ width: 16, height: 46, borderRadius: 5, background: TEAL }} />
      </div>
      <div style={{ fontSize: 46, fontWeight: 800, color: colors.human, letterSpacing: '0.02em' }}>{label}</div>
    </div>
  </div>
);

/**
 * Special-MCP thumbnail (1280 × 720), main version. "MCP FROM ZERO" huge on the left; on the right
 * the blue model cabled by a glowing teal plug into a "YOUR APP" socket. One focal idea: AI plugs into your app.
 */
export const ThumbMCP: React.FC = () => (
  <AbsoluteFill style={bg('72% 52%')}>
    <div style={{ position: 'absolute', left: 54, top: 50, padding: '10px 22px', borderRadius: 12, background: TEAL, color: colors.bg, fontSize: 32, fontWeight: 800, letterSpacing: '0.1em' }}>FULL DEEP DIVE</div>
    <div style={{ position: 'absolute', left: 50, top: 130 }}>
      <div style={{ fontSize: 250, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.86, color: TEAL, textShadow: `0 0 50px ${TEAL}66` }}>MCP</div>
      <div style={{ fontSize: 136, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, marginTop: 10 }}>FROM</div>
      <div style={{ fontSize: 136, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>ZERO</div>
    </div>
    <div style={{ position: 'absolute', right: 40, top: 100 }}>
      <AppSocket />
    </div>
    <div style={{ position: 'absolute', left: 1015, top: 418 }}><PlugIcon size={120} /></div>
    <Cable width={330} style={{ position: 'absolute', left: 750, top: 522 }} />
    <div style={{ position: 'absolute', left: 1066, top: 522, width: 18, height: 18, borderRadius: 9, background: TEAL }} />
    <div style={{ position: 'absolute', left: 560, top: 430 }}><ModelCore size={200} label="AI" /></div>
  </AbsoluteFill>
);

/**
 * A/B variant: "BUILD YOUR OWN MCP SERVER" with the decorator that does the work, and the plug.
 * Leans on the "how to build one" half of the title for viewers who already know what MCP is.
 */
export const ThumbMCPb: React.FC = () => (
  <AbsoluteFill style={bg('70% 45%')}>
    <div style={{ position: 'absolute', left: 54, top: 60, width: 640 }}>
      <div style={{ fontSize: 108, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>BUILD YOUR</div>
      <div style={{ fontSize: 108, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>OWN</div>
      <div style={{ fontSize: 170, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, color: TEAL, textShadow: `0 0 50px ${TEAL}66` }}>MCP</div>
      <div style={{ fontSize: 108, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>SERVER</div>
    </div>
    <div style={{ position: 'absolute', right: 50, top: 170, width: 520, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
      <div style={{ width: 520, rotate: '-3deg', borderRadius: 18, overflow: 'hidden', border: `5px solid ${TEAL}`, background: '#0E1530', boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 50px ${TEAL}55` }}>
        <div style={{ display: 'flex', gap: 10, padding: '12px 16px', background: '#17204A' }}>
          {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
        </div>
        <div style={{ padding: '22px 26px', fontFamily: fonts.mono, fontSize: 40, lineHeight: 1.35, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>
          <div style={{ color: TEAL, fontWeight: 600 }}>@mcp.tool()</div>
          <div>def log_time(…):</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <PlugIcon size={150} />
        <div style={{ fontSize: 54, fontWeight: 800, color: colors.human }}>in Python</div>
      </div>
    </div>
  </AbsoluteFill>
);
