import { AbsoluteFill } from 'remotion';
import { CheckMark, CrossMark } from '../components/Icons';
import { colors, fonts } from '../theme';

/**
 * A/B test variants (1280 × 720) for YouTube Test & Compare. Each one varies the accent
 * background so the channel grid doesn't read as one repeated template.
 */

const Frame: React.FC<{ glow: string; at?: string; children: React.ReactNode }> = ({ glow, at = '75% 55%', children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px), radial-gradient(circle at ${at}, ${glow} 0%, ${colors.bg} 62%)`,
      backgroundSize: '32px 32px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
    }}
  >
    {children}
  </AbsoluteFill>
);

const headline: React.CSSProperties = { fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 0.95 };

/** Plan Before You Prompt, B: two apps from the same AI, one messy and one clean. */
export const ThumbVB00b: React.FC = () => {
  const AppCard: React.FC<{ good: boolean; x: number }> = ({ good, x }) => {
    const tone = good ? colors.success : colors.warning;
    const rows = good ? [80, 80, 80, 80] : [70, 40, 90, 55];
    return (
      <div style={{ position: 'absolute', left: x, top: 290, width: 500, height: 340, borderRadius: 26, border: `6px solid ${tone}`, background: colors.bgRaised, padding: 34, rotate: good ? '2deg' : '-3deg' }}>
        <div style={{ height: 26, width: good ? '55%' : '35%', borderRadius: 13, background: tone, opacity: 0.9, marginLeft: good ? 0 : 60 }} />
        {rows.map((w, i) => (
          <div key={i} style={{ marginTop: 26, height: 30, width: `${w}%`, borderRadius: 10, background: '#2A3558', marginLeft: good ? 0 : (i % 2) * 70, rotate: good ? '0deg' : `${(i % 2 ? 4 : -3)}deg` }} />
        ))}
        <div style={{ position: 'absolute', right: -44, bottom: -44, width: 116, height: 116, borderRadius: '50%', background: colors.bg, border: `5px solid ${tone}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {good ? <CheckMark size={80} /> : <CrossMark size={80} />}
        </div>
      </div>
    );
  };
  return (
    <Frame glow="#3A2A0E" at="50% 75%">
      <div style={{ ...headline, position: 'absolute', left: 0, right: 0, top: 44, textAlign: 'center', fontSize: 120 }}>
        SAME AI.
        <br />
        <span style={{ color: colors.human }}>DIFFERENT APP.</span>
      </div>
      <AppCard good={false} x={70} />
      <AppCard good x={700} />
    </Frame>
  );
};

/** Video 1, B: the model is the small part; the engineering is everything around it. */
export const ThumbV01b: React.FC = () => {
  const parts = ['Prompts', 'Data', 'Evals', 'UI', 'Cost', 'Safety'];
  const cx = 960;
  const cy = 370;
  return (
    <Frame glow="#0E3A3A" at="75% 52%">
      <div style={{ ...headline, position: 'absolute', left: 64, top: 150, fontSize: 132 }}>
        IT'S NOT
        <br />
        <span style={{ color: colors.success }}>THE</span>
        <br />
        <span style={{ color: colors.success }}>MODEL</span>
      </div>
      {parts.map((p, i) => {
        const a = (-90 + i * 60) * (Math.PI / 180);
        const x = cx + Math.cos(a) * 225;
        const y = cy + Math.sin(a) * 235;
        return (
          <div key={p} style={{ position: 'absolute', left: x - 105, top: y - 40, width: 210, height: 80, borderRadius: 20, border: `5px solid ${colors.human}`, background: '#2A2412', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 700 }}>
            {p}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: cx - 62, top: cy - 62, width: 124, height: 124, borderRadius: '50%', background: `radial-gradient(circle at 40% 36%, #DCE8FF 0%, ${colors.ai} 45%, #1D3F8F 100%)`, boxShadow: `0 0 60px 16px ${colors.ai}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700, color: colors.bg }}>
        model
      </div>
    </Frame>
  );
};

/** Video 2, B: the three-step workflow as big blocks. */
export const ThumbV02b: React.FC = () => {
  const steps = [
    { n: '1', label: 'PLAN', c: colors.human },
    { n: '2', label: 'BUILD', c: colors.ai },
    { n: '3', label: 'REVIEW', c: colors.success },
  ];
  return (
    <Frame glow="#1A2A5C" at="50% 70%">
      <div style={{ ...headline, position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: 128 }}>
        MY <span style={{ color: colors.human }}>AI</span> WORKFLOW
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 330, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {steps.map((s, i) => (
          <div key={s.n} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 320, height: 250, borderRadius: 28, border: `7px solid ${s.c}`, background: `${s.c}22`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <div style={{ fontSize: 90, fontWeight: 700, color: s.c, lineHeight: 1 }}>{s.n}</div>
              <div style={{ fontSize: 64, fontWeight: 700 }}>{s.label}</div>
            </div>
            {i < steps.length - 1 && <div style={{ fontSize: 80, fontWeight: 700, color: colors.muted, margin: '0 6px' }}>→</div>}
          </div>
        ))}
      </div>
    </Frame>
  );
};

/** Video 3, B: "START HERE" pointing at the AI engineer badge; the other two fade back. */
export const ThumbV03b: React.FC = () => {
  const Badge: React.FC<{ role: string; c: string; x: number; y: number; scale: number; dim?: boolean; rot: string }> = ({ role, c, x, y, scale, dim, rot }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 380 * scale, height: 260 * scale, borderRadius: 28 * scale, border: `${6 * scale}px solid ${c}`, background: dim ? colors.bgRaised : c, opacity: dim ? 0.45 : 1, rotate: rot, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: 26 * scale, fontWeight: 700, letterSpacing: '0.12em', color: dim ? colors.muted : colors.bg }}>HELLO, I'M AN</div>
      <div style={{ fontSize: 120 * scale, fontWeight: 700, lineHeight: 1, color: dim ? c : colors.bg }}>{role}</div>
      <div style={{ fontSize: 34 * scale, fontWeight: 600, color: dim ? colors.muted : colors.bg }}>engineer</div>
    </div>
  );
  return (
    <Frame glow="#2E1A4A" at="62% 60%">
      <Badge role="ML" c={colors.ai} x={60} y={420} scale={0.65} dim rot="-6deg" />
      <Badge role="SWE" c={colors.text} x={1000} y={440} scale={0.6} dim rot="5deg" />
      <Badge role="AI" c={colors.human} x={420} y={250} scale={1.15} rot="0deg" />
      <div style={{ ...headline, position: 'absolute', left: 60, top: 60, fontSize: 140 }}>
        START <span style={{ color: colors.human }}>HERE</span>
      </div>
      <div style={{ position: 'absolute', left: 840, top: 150, fontSize: 130, fontWeight: 700, color: colors.human, rotate: '35deg' }}>↓</div>
    </Frame>
  );
};

/** Video 6, B: two right answers worded differently, and a unit test that fails them. */
export const ThumbV06b: React.FC = () => (
  <Frame glow="#3A0E1E" at="72% 60%">
    <div style={{ ...headline, position: 'absolute', left: 60, top: 60, fontSize: 112 }}>
      RIGHT ANSWER.
      <br />
      <span style={{ color: colors.warning }}>TEST FAILS.</span>
    </div>
    {[
      { t: '"Within 30 days."', y: 330 },
      { t: '"You have a month."', y: 470 },
    ].map((b) => (
      <div key={b.t} style={{ position: 'absolute', left: 60, top: b.y, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ padding: '20px 30px', borderRadius: 26, borderBottomLeftRadius: 6, border: `4px solid ${colors.ai}`, background: `${colors.ai}22`, fontSize: 46, fontWeight: 600 }}>{b.t}</div>
        <CheckMark size={70} />
      </div>
    ))}
    <div style={{ position: 'absolute', right: 60, top: 340, width: 440, padding: 30, borderRadius: 20, border: `5px solid ${colors.warning}`, background: colors.bgRaised, fontFamily: fonts.mono, fontSize: 34, lineHeight: 1.4 }}>
      expect(answer)
      <br />
      .toBe(<span style={{ color: colors.success }}>"30 days"</span>)
      <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 14, fontFamily: fonts.sans, fontSize: 48, fontWeight: 700, color: colors.warning }}>
        <CrossMark size={60} /> FAIL
      </div>
    </div>
  </Frame>
);
