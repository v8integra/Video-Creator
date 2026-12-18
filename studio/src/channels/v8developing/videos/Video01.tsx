import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { beat } from '../components/beats';
import { CarSystem } from '../components/CarSystem';
import { CodePanel } from '../components/CodePanel';
import { ChatIcon, CodeIcon, Figure, Laptop, ReceiptIcon } from '../components/Icons';
import { LowerThird } from '../components/LowerThird';
import { SceneTimeline, type ChannelProps, type SceneComponent } from '../components/SceneTimeline';
import { TitleCard } from '../components/TitleCard';
import { colors, enter, enterStyle, type } from '../theme';
import { S04, S05, S06, S07 } from './v01/ScenesA';
import { S08, S09, S10, S11, S12, S13 } from './v01/ScenesB';
import { S14, S15, S16, S17, S18 } from './v01/ScenesC';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Scene 1 · Hook: three apps, a research team that shrinks to one developer, "AI engineer". */
const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const icons = [
    { Icon: ReceiptIcon, label: 'Read a receipt', at: beat(scene, 'read a receipt') },
    { Icon: ChatIcon, label: 'Answer customers', at: beat(scene, 'answer customer') },
    { Icon: CodeIcon, label: 'Write code', at: beat(scene, 'write code') },
  ];
  const crowdAt = beat(scene, 'you needed a research team');
  const oneDevAt = beat(scene, 'in a weekend');
  const titleAt = beat(scene, 'AI engineer.');
  const noHypeAt = beat(scene, 'No hype');

  const crowd = enter(frame, fps, crowdAt, 15);
  const shrink = interpolate(frame, [oneDevAt, oneDevAt + 24], [0, 1], clamp);
  const laptop = enter(frame, fps, oneDevAt + 18);
  const toTitle = interpolate(frame, [titleAt - 6, titleAt + 10], [1, 0], clamp);

  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: toTitle }}>
        <div style={{ display: 'flex', gap: 120, translate: `0px ${interpolate(crowd, [0, 1], [0, -230])}px` }}>
          {icons.map(({ Icon, label, at }) => {
            // Empty tiles are on screen from the first frame; each icon fills in on its cue.
            const tile = enter(frame, fps, 0, 15);
            const p = enter(frame, fps, at);
            return (
              <div key={label} style={{ ...enterStyle(tile), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
                <div
                  style={{
                    padding: 28,
                    borderRadius: 28,
                    background: colors.bgRaised,
                    border: `2px ${p > 0.5 ? 'solid' : 'dashed'} ${p > 0.5 ? colors.line : colors.muted}`,
                  }}
                >
                  <div style={enterStyle(p)}>
                    <Icon size={130} />
                  </div>
                </div>
                <div style={{ ...enterStyle(p), fontSize: type.label, color: colors.muted, fontWeight: 600 }}>{label}</div>
              </div>
            );
          })}
        </div>
        {/* The research team: a grid of tiny figures that converges into one developer. */}
        <div style={{ position: 'absolute', top: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: crowd }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 44px)', gap: 14, opacity: 1 - shrink, scale: interpolate(shrink, [0, 1], [1, 0.2]) }}>
            {Array.from({ length: 24 }, (_, i) => (
              <Figure key={i} size={44} color={colors.muted} />
            ))}
          </div>
          <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600, opacity: 1 - shrink }}>Research team</div>
        </div>
        <div style={{ position: 'absolute', top: 560, display: 'flex', alignItems: 'flex-end', gap: 30, ...enterStyle(laptop) }}>
          <Figure size={90} color={colors.human} />
          <Laptop size={300}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[0.8, 0.55, 0.7, 0.4].map((w, i) => (
                <div key={i} style={{ height: 10, width: `${w * 100}%`, borderRadius: 5, background: i % 2 ? colors.ai : colors.muted, opacity: 0.7 }} />
              ))}
            </div>
          </Laptop>
        </div>
      </AbsoluteFill>
      {frame >= titleAt - 6 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <Sequence from={titleAt} layout="none">
            <TitleCard title="AI engineer" highlights={[{ word: 'AI', tone: 'ai' }]} size={150} align="center" />
          </Sequence>
          <div style={{ ...enterStyle(enter(frame, fps, noHypeAt)), marginTop: 40, fontSize: type.subtitle, color: colors.muted }}>
            No hype. No math.
          </div>
        </AbsoluteFill>
      ) : null}
    </Backdrop>
  );
};

/** Scene 2 · Intro: channel lower third, a laptop typing on its own, three app cards on a shelf. */
const S02: SceneComponent = ({ scene, channelName }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const shelfAt = beat(scene, 'A few of them');
    return (
      <Backdrop>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 70, flexDirection: 'row' }}>
          <div style={{ ...enterStyle(enter(frame, fps, 4)) }}>
            <CodePanel title="app.tsx" width={820} charsPerSecond={26} lines={['export function App() {', '  const receipts = useReceipts();', '  return <Table rows={receipts} />;', '}']} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
            <div style={{ display: 'flex', gap: 26, alignItems: 'flex-end' }}>
              {[colors.ai, colors.human, colors.success].map((c, i) => {
                const p = enter(frame, fps, shelfAt + i * 6);
                return (
                  <div
                    key={c}
                    style={{
                      ...enterStyle(p),
                      width: 150,
                      height: 190,
                      borderRadius: 20,
                      background: colors.bgRaised,
                      border: `3px solid ${c}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div style={{ width: 64, height: 64, borderRadius: 16, background: `${c}55`, border: `3px solid ${c}` }} />
                  </div>
                );
              })}
            </div>
            <div style={{ width: 560, height: 14, borderRadius: 7, background: colors.muted, opacity: enter(frame, fps, shelfAt) * 0.6, marginTop: 6 }} />
            <div style={{ fontSize: type.label, color: colors.muted, marginTop: 22, opacity: enter(frame, fps, shelfAt + 12) }}>Live on the Microsoft Store</div>
          </div>
        </AbsoluteFill>
        <LowerThird label={channelName} delay={8} holdSeconds={5} />
      </Backdrop>
    );
};

/** Scene 3 · Definition, then the engine-and-car metaphor. */
const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const carAt = beat(scene, 'Think of the model');
  const out = interpolate(frame, [carAt - 8, carAt], [1, 0], clamp);
  return (
    <Backdrop>
      {frame < carAt ? (
        <AbsoluteFill style={{ justifyContent: 'center', opacity: out }}>
          <TitleCard
            size={84}
            title="Building useful software on top of AI models someone else already trained."
            subtitle="AI engineering, in one sentence"
            highlights={[
              { word: 'useful software', tone: 'human' },
              { word: 'AI models', tone: 'ai' },
            ]}
            delay={4}
          />
        </AbsoluteFill>
      ) : null}
      {frame >= carAt - 4 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <CarSystem
            delay={carAt}
            outlineAt={beat(scene, 'The AI engineer builds')}
            coreLabel="The engine (the model)"
            parts={[
              { label: 'Steering', at: beat(scene, 'the steering,') },
              { label: 'Brakes', at: beat(scene, 'the brakes,') },
              { label: 'Seats', at: beat(scene, 'the seats,') },
              { label: 'Dashboard', at: beat(scene, 'the dashboard.') },
              { label: 'The product people use', at: beat(scene, 'That car is') },
            ]}
          />
        </AbsoluteFill>
      ) : null}
    </Backdrop>
  );
};

export const Video01: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline id="video-01" music="audio/music/video-01.wav" channelName={channelName} timingKey={timingKey} scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14, 15: S15, 16: S16, 17: S17, 18: S18 }} holdLastFrames={10 * 30} />
);
