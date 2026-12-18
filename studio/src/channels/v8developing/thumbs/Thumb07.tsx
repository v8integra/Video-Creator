import { AbsoluteFill } from 'remotion';
import { CheckMark } from '../components/Icons';
import { colors, fonts } from '../theme';

const STOPS = ['Code', 'Apps', 'AI tutor', 'Call a model', 'Context', 'Tools', 'Evals', 'Projects', 'Apply'];

/** Video 7 thumbnail (1280 × 720): "AI ENGINEER FROM ZERO", with a nine-stop roadmap climbing on the right. */
export const Thumb07: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at 75% 50%, #12203F 0%, ${colors.bg} 55%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    <div style={{ position: 'absolute', left: 60, top: 90, width: 640 }}>
      <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95 }}>
        AI
        <br />
        ENGINEER
      </div>
      <div style={{ marginTop: 18, fontSize: 92, fontWeight: 800, color: colors.human, letterSpacing: '-0.03em' }}>FROM ZERO</div>
      <div style={{ marginTop: 26, display: 'inline-block', padding: '12px 26px', borderRadius: 16, border: `3px solid ${colors.ai}`, background: `${colors.ai}22`, fontSize: 44, fontWeight: 800 }}>9-step roadmap</div>
    </div>
    <div style={{ position: 'absolute', right: 70, top: 40, width: 430, height: 640 }}>
      <div style={{ position: 'absolute', left: 31, top: 30, bottom: 30, width: 6, background: colors.line, borderRadius: 3 }} />
      {STOPS.map((s, i) => {
        const n = STOPS.length - i;
        const ai = n >= 4 && n <= 7;
        const c = ai ? colors.ai : colors.human;
        const label = STOPS[n - 1];
        return (
          <div key={s} style={{ position: 'absolute', left: 0, top: i * 70, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 68, height: 68, borderRadius: 34, background: n <= 3 ? `${colors.success}33` : `${c}33`, border: `4px solid ${n <= 3 ? colors.success : c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800 }}>
              {n <= 3 ? <CheckMark size={38} /> : n}
            </div>
            <div style={{ fontSize: 38, fontWeight: 800, color: n <= 3 ? colors.muted : colors.text }}>{label}</div>
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);
