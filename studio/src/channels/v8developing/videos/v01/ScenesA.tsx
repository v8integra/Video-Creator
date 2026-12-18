import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CoreSystem, SIX_PARTS } from '../../components/CoreSystem';
import { AlertIcon, Figure } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { TermCard } from '../../components/TermCard';
import { colors, enter, enterStyle, fonts, type } from '../../theme';

const Chip: React.FC<{ children: React.ReactNode; color?: string; lit?: number }> = ({ children, color = colors.text, lit = 1 }) => (
  <div
    style={{
      padding: '14px 26px',
      borderRadius: 999,
      border: `2px solid ${lit > 0.5 ? color : colors.line}`,
      background: lit > 0.5 ? `${color}22` : colors.bgRaised,
      color: lit > 0.5 ? colors.text : colors.muted,
      fontSize: type.label,
      fontWeight: 600,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);

/** A small glowing core on its own, for diagrams. */
export const MiniCore: React.FC<{ size?: number; label?: string }> = ({ size = 150, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glow = 0.75 + 0.25 * Math.sin((frame / fps) * Math.PI * 0.6);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: `radial-gradient(circle at 40% 38%, #CFE0FF 0%, ${colors.ai} 38%, #1D3F8F 100%)`,
          boxShadow: `0 0 ${size * 0.45 * glow}px ${size * 0.15 * glow}px ${colors.ai}66`,
        }}
      />
      {label ? <div style={{ fontSize: type.label, fontWeight: 600, color: colors.ai }}>{label}</div> : null}
    </div>
  );
};

/** Scene 4 · Foundation models and the API. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fmAt = beat(scene, 'foundation model');
  const modelsAt = beat(scene, 'Models like Claude');
  const trainAt = beat(scene, "so you don't train");
  const apiAt = beat(scene, 'You reach them');
  const apiTermAt = beat(scene, 'An API is just');
  const sendAt = beat(scene, 'Your app sends text');
  const backAt = beat(scene, 'the model sends text');
  const cleverAt = beat(scene, 'Everything clever happens');

  const phase1 = interpolate(frame, [apiAt - 10, apiAt], [1, 0], clamp);
  // Diagram geometry: App box, API door, Model core, left to right.
  const appX = 160;
  const modelX = 1180;
  const goOut = interpolate(frame, [sendAt, sendAt + 36], [appX, modelX], clamp);
  const goBack = interpolate(frame, [backAt, backAt + 36], [modelX, appX], clamp);
  const outVis = frame >= sendAt && frame < sendAt + 40 ? 1 : 0;
  const backVis = frame >= backAt && frame < backAt + 40 ? 1 : 0;
  const clever = ramp(frame, cleverAt, 15);

  return (
    <Backdrop>
      {phase1 > 0 ? (
        <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: phase1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 40, width: 1000 }}>
            <Appear at={fmAt}>
              <TermCard term="Foundation model" definition="A large, general AI model trained by a lab and used by many apps." />
            </Appear>
            <Appear at={modelsAt} style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
              <div style={{ fontSize: type.label, color: colors.muted, marginRight: 8 }}>For example</div>
              {['Claude', 'GPT', 'Gemini'].map((m) => (
                <Chip key={m} color={colors.ai}>
                  {m}
                </Chip>
              ))}
            </Appear>
            <Appear at={trainAt} style={{ fontSize: type.subtitle, color: colors.human, fontWeight: 600 }}>
              You don't train them yourself.
            </Appear>
          </div>
          <div style={{ ...enterStyle(enter(frame, fps, 0, 18)), marginRight: 120 }}>
            <MiniCore size={260} label="The engine" />
          </div>
        </AbsoluteFill>
      ) : null}
      {frame >= apiAt - 2 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'space-around' }}>
          <Appear at={apiTermAt}>
            <TermCard term="API" tone="human" definition="A doorway one program uses to talk to another." />
          </Appear>
          <div style={{ position: 'relative', width: 1340, height: 300, ...enterStyle(enter(frame, fps, apiAt)) }}>
            {/* connecting line */}
            <div style={{ position: 'absolute', left: appX, right: 1340 - modelX, top: 148, height: 4, background: colors.line }} />
            <div
              style={{
                position: 'absolute',
                left: appX - 150,
                top: 70,
                width: 300,
                height: 160,
                borderRadius: 20,
                border: `3px solid ${colors.human}`,
                background: `rgba(255,181,71,${0.12 + 0.18 * clever})`,
                boxShadow: `0 0 ${50 * clever}px ${colors.human}88`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: type.subtitle,
                fontWeight: 700,
              }}
            >
              Your app
            </div>
            <div
              style={{
                position: 'absolute',
                left: 670 - 80,
                top: 40,
                width: 160,
                height: 220,
                borderRadius: '80px 80px 12px 12px',
                border: `3px solid ${colors.text}`,
                background: colors.bgRaised,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: type.subtitle,
                fontWeight: 700,
              }}
            >
              API
            </div>
            <div style={{ position: 'absolute', left: modelX - 85, top: 40 }}>
              <MiniCore size={170} label="Model" />
            </div>
            {[
              { x: goOut, vis: outVis, label: 'text in', c: colors.human },
              { x: goBack, vis: backVis, label: 'text back', c: colors.ai },
            ].map((pk) => (
              <div
                key={pk.label}
                style={{
                  position: 'absolute',
                  left: pk.x,
                  top: 150,
                  translate: '-50% -50%',
                  opacity: pk.vis,
                  padding: '10px 22px',
                  borderRadius: 999,
                  background: pk.c,
                  color: colors.bg,
                  fontFamily: fonts.mono,
                  fontSize: 26,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                {pk.label}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 30, opacity: clever, translate: `0px ${(1 - clever) * 10}px` }}>
            <Chip color={colors.human}>What you send</Chip>
            <Chip color={colors.human}>What you do with the answer</Chip>
          </div>
        </AbsoluteFill>
      ) : null}
    </Backdrop>
  );
};

const steps = [
  { you: 'Type the question', app: 'Takes the question', at: 'You type the question' },
  { you: 'Paste in the info', app: 'Adds the right info', at: 'you paste in' },
  { you: 'Read the answer', app: 'Reads the answer', at: 'you read the answer' },
  { you: "Decide if it's right", app: 'Checks it', at: 'you decide' },
];

/** Scene 5 · Chatting vs building: you are the system, then the app is the system. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const youAt = beat(scene, 'you are the system');
  const productAt = beat(scene, 'When you build a product');
  const usersAt = beat(scene, 'for every user');
  const shiftAt = beat(scene, "That's the shift");
  const right = enter(frame, fps, productAt);

  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'stretch' }}>
        {/* Left: chatting by hand. */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
          <Appear at={0} style={{ fontSize: type.label, color: colors.muted, fontWeight: 600, letterSpacing: '0.12em' }}>
            CHATTING
          </Appear>
          <Appear at={4} style={{ display: 'flex', alignItems: 'flex-end', gap: 26 }}>
            <Figure size={80} color={colors.human} />
            <div style={{ width: 360, height: 120, borderRadius: 20, border: `2px solid ${colors.line}`, background: colors.bgRaised, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ height: 12, width: '70%', borderRadius: 6, background: colors.human, opacity: 0.6 }} />
              <div style={{ height: 12, width: '85%', borderRadius: 6, background: colors.ai, opacity: 0.6, alignSelf: 'flex-end' }} />
              <div style={{ height: 12, width: '50%', borderRadius: 6, background: colors.ai, opacity: 0.6, alignSelf: 'flex-end' }} />
            </div>
          </Appear>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'stretch', width: 470 }}>
            {steps.map((s, i) => (
              <Appear key={s.you} at={12 + i * 4}>
                <StepRow n={i + 1} label={s.you} lit={ramp(frame, beat(scene, s.at), 8)} />
              </Appear>
            ))}
          </div>
          <Appear at={youAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
            You are the system
          </Appear>
        </div>
        <div style={{ width: 3, background: colors.line, opacity: right, margin: '40px 0' }} />
        {/* Right: the app does the same steps for everyone. */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, opacity: right }}>
          <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600, letterSpacing: '0.12em' }}>BUILDING</div>
          <div style={{ display: 'grid', gridTemplateColumns: '250px 200px 250px', gridTemplateRows: 'auto auto', alignItems: 'center', justifyItems: 'center', rowGap: 26 }}>
            {steps.slice(0, 2).map((s, i) => (
              <AppBox key={s.app} label={s.app} at={productAt + 6 + i * 6} style={{ gridColumn: i === 0 ? 1 : 3, gridRow: 1 }} />
            ))}
            <div style={{ gridColumn: 2, gridRow: '1 / span 2' }}>
              <MiniCore size={130} label="Model" />
            </div>
            {steps.slice(2).map((s, i) => (
              <AppBox key={s.app} label={s.app} at={productAt + 18 + i * 6} style={{ gridColumn: i === 0 ? 1 : 3, gridRow: 2 }} />
            ))}
          </div>
          <Appear at={usersAt} style={{ display: 'flex', gap: 14 }}>
            {Array.from({ length: 12 }, (_, i) => (
              <Figure key={i} size={34} color={colors.muted} />
            ))}
          </Appear>
          <Appear at={shiftAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
            The app is the system
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const StepRow: React.FC<{ n: number; label: string; lit: number }> = ({ n, label, lit }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      padding: '14px 22px',
      borderRadius: 14,
      border: `2px solid ${lit > 0.5 ? colors.human : colors.line}`,
      background: `rgba(255,181,71,${0.18 * lit})`,
      fontSize: type.label,
      fontWeight: 600,
      color: lit > 0.5 ? colors.text : colors.muted,
    }}
  >
    <span style={{ color: colors.human }}>{n}</span>
    {label}
  </div>
);

const AppBox: React.FC<{ label: string; at: number; style?: React.CSSProperties }> = ({ label, at, style }) => (
  <div style={style}>
    <Appear at={at}>
      <div
        style={{
          width: 230,
          padding: '18px 16px',
          borderRadius: 14,
          border: `3px solid ${colors.human}`,
          background: 'rgba(255,181,71,0.16)',
          textAlign: 'center',
          fontSize: 28,
          fontWeight: 600,
        }}
      >
        {label}
      </div>
    </Appear>
  </div>
);

const gaps = [
  { label: "Doesn't know your data", at: "It doesn't know your data" },
  { label: 'Can be confidently wrong', at: 'It can be confidently wrong' },
  { label: "Can't take actions alone", at: "It can't take actions" },
  { label: 'Costs money and time', at: 'And every call costs' },
];

/** Scene 6 · The model's four gaps, which become the engineer's job. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const jobAt = beat(scene, "An AI engineer's job");
  const fill = ramp(frame, jobAt, 15);
  const spots: React.CSSProperties[] = [
    { left: 0, top: 40 },
    { right: 0, top: 40 },
    { left: 0, bottom: 40 },
    { right: 0, bottom: 40 },
  ];
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', translate: '0px -70px' }}>
        <MiniCore size={220} label="The model" />
      </AbsoluteFill>
      {gaps.map((g, i) => (
        <div key={g.label} style={{ position: 'absolute', ...spots[i] }}>
          <Appear at={beat(scene, g.at)}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                width: 600,
                padding: '30px 34px',
                borderRadius: 20,
                border: `3px ${fill > 0.5 ? 'dashed' : 'solid'} ${fill > 0.5 ? colors.human : colors.warning}`,
                background: colors.bgRaised,
                fontSize: type.body,
                fontWeight: 600,
              }}
            >
              <AlertIcon size={56} color={fill > 0.5 ? colors.human : colors.warning} />
              {g.label}
            </div>
          </Appear>
        </div>
      ))}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-start', paddingTop: 610 }}>
        <Appear at={jobAt + 6} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          The AI engineer fills the gaps
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · Six empty slots around the core. */
export const S07: SceneComponent = ({ scene }) => {
  const sixAt = beat(scene, "I'll go through six");
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <CoreSystem slots={SIX_PARTS} delay={0} fillAt={[]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'flex-start', justifyContent: 'flex-start' }}>
        <Appear at={sixAt} style={{ fontSize: type.title, fontWeight: 700 }}>
          Six <span style={{ color: colors.human }}>parts</span>
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};
