import { AbsoluteFill } from 'remotion';
import { CheckMark, CrossMark } from '../components/Icons';
import { colors, fonts } from '../theme';

/** Video 6 thumbnail (1280 × 720): an exact-match unit test fails on AI output; an eval scores it 47/50. */
export const Thumb06: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 72% 62%, #12203F 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', top: 36, left: 0, right: 0, textAlign: 'center', fontSize: 104, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>
      HOW DO YOU <span style={{ color: colors.human }}>TEST AI?</span>
    </div>
    <div style={{ position: 'absolute', left: 60, top: 230, width: 540 }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: colors.muted, letterSpacing: '0.06em', marginBottom: 16 }}>UNIT TEST</div>
      <div style={{ padding: '24px 26px', borderRadius: 20, background: '#0E1530', border: `4px solid ${colors.warning}`, fontFamily: fonts.mono, fontSize: 32, lineHeight: 1.4 }}>
        expect(answer)
        <br />
        .toBe(<span style={{ color: colors.success }}>"exact"</span>)
      </div>
      <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 800, color: colors.warning }}>
        <CrossMark size={78} /> FLAKY
      </div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 230, width: 520 }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: colors.ai, letterSpacing: '0.06em', marginBottom: 16 }}>EVAL</div>
      <div style={{ padding: '22px 28px', borderRadius: 20, background: `${colors.ai}1E`, border: `4px solid ${colors.ai}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {['Order number', 'One sentence', 'Polite'].map((t) => (
          <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 38, fontWeight: 700 }}>
            <CheckMark size={44} /> {t}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 22, fontSize: 92, fontWeight: 800, color: colors.success, lineHeight: 1 }}>47 / 50</div>
    </div>
  </AbsoluteFill>
);
