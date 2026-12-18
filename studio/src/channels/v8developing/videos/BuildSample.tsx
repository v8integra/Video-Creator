import { Video } from '@remotion/media';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../components/Appear';
import { Backdrop } from '../components/Backdrop';
import { beat } from '../components/beats';
import { TestCounter } from '../components/BuildRecap';
import { CheckMark } from '../components/Icons';
import { SceneTimeline, type ChannelProps, type SceneComponent } from '../components/SceneTimeline';
import { TitleCard } from '../components/TitleCard';
import { colors, fonts } from '../theme';
import { SLICE_TITLES } from './bt/tipPlan';

const DIR = 'build/build-sample';
// How fast each scene's footage plays: real seconds covered ÷ scene length (the clips are cut to this).
const SPEED: Record<number, number> = { 2: 1.11, 3: 5.57, 4: 1.61, 5: 1.36, 6: 5.45 };

type Who = 'me' | 'claude';

/** The recorded footage in a window, plus a side column: slice list, what's happening, speed, one fact. */
const Footage: React.FC<{ n: number; kind: 'chat' | 'app'; who: Who; label: string; children?: React.ReactNode; currentDone?: boolean }> = ({ n, kind, who, label, children, currentDone = false }) => {
  const frame = useCurrentFrame();
  const color = who === 'me' ? colors.human : colors.ai;
  const h = 888;
  const w = kind === 'chat' ? Math.round((884 / 1004) * h) : Math.round((1120 / 848) * 700);
  const speed = SPEED[n] ?? 1;
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', gap: 56, alignItems: 'center' }}>
        <div style={{ width: w, height: kind === 'chat' ? h : 700, borderRadius: 22, overflow: 'hidden', border: `4px solid ${color}`, boxShadow: `0 0 50px ${color}33`, flexShrink: 0 }}>
          <Video src={staticFile(`${DIR}/s0${n}.mp4`)} muted style={{ width: '100%', height: '100%' }} />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 28 }}>
          <SliceList current={4} done={currentDone} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ padding: '8px 18px', borderRadius: 10, background: `${color}26`, border: `2px solid ${color}`, fontSize: 28, fontWeight: 700, color }}>{who === 'me' ? 'Me' : 'Claude'}</div>
            <div style={{ fontSize: 44, fontWeight: 700 }}>{label}</div>
          </div>
          {speed > 1.2 ? (
            <div style={{ alignSelf: 'flex-start', padding: '8px 20px', borderRadius: 12, background: colors.bgRaised, border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 32, opacity: ramp(frame, 6, 8) }}>
              ⏩ ×{speed.toFixed(1)}
            </div>
          ) : null}
          {children}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const SliceList: React.FC<{ current: number; done: boolean }> = ({ current, done }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
    {SLICE_TITLES.map((t, i) => {
      const n = i + 1;
      const state = n < current || (n === current && done) ? 'done' : n === current ? 'now' : 'todo';
      const c = state === 'done' ? colors.success : state === 'now' ? colors.human : colors.line;
      return (
        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px', borderRadius: 10, border: `2px solid ${c}`, background: state === 'todo' ? 'transparent' : `${c}1F`, opacity: state === 'todo' ? 0.5 : 1, fontSize: 24, fontWeight: 700 }}>
          <span style={{ fontFamily: fonts.mono, color: colors.muted, fontSize: 20 }}>{n}</span>
          {t}
          {state === 'done' ? <span style={{ marginLeft: 'auto' }}><CheckMark size={24} /></span> : null}
        </div>
      );
    })}
  </div>
);

const Fact: React.FC<{ at: number; children: React.ReactNode; color?: string }> = ({ at, children, color = colors.human }) => (
  <Appear at={at}>
    <div style={{ padding: '18px 24px', borderRadius: 16, borderLeft: `6px solid ${color}`, background: colors.bgRaised, fontSize: 32, lineHeight: 1.35 }}>{children}</div>
  </Appear>
);

const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  return (
    <Backdrop padded={false}>
      <Img src={staticFile(`${DIR}/s01.png`)} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, objectFit: 'cover', opacity: 0.18, filter: 'blur(3px)' }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 30 }}>
        <TitleCard title="Build-along format test" subtitle="Tip Calculator · slice 4 · real recording" align="center" size={96} highlights={[{ word: 'test', tone: 'human' }]} />
        <div style={{ fontSize: 30, color: colors.muted, opacity: ramp(frame, beat(scene, 'Everything'), 10) }}>Recorded as it happened · sped up only where nothing changes</div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const S02: SceneComponent = ({ scene }) => (
  <Footage n={2} kind="chat" who="me" label="The prompt">
    <Fact at={beat(scene, 'The plan already')}>The plan says what slice 4 needs, so the prompt stays short.</Fact>
  </Footage>
);

const S03: SceneComponent = ({ scene }) => (
  <Footage n={3} kind="chat" who="claude" label="Claude builds it">
    <Fact at={beat(scene, 'Claude writes')} color={colors.ai}>
      Result card, uneven-split logic, tests
    </Fact>
    <Fact at={beat(scene, 'Then it opens')} color={colors.ai}>
      Then it checks its own work in a browser
    </Fact>
  </Footage>
);

const S04: SceneComponent = ({ scene }) => (
  <Footage n={4} kind="chat" who="claude" label="Claude's summary">
    <Fact at={beat(scene, 'It even caught')} color={colors.success}>
      <b>Caught on its own:</b> at phone width, a label wrapped onto two lines. Fixed before handing over.
    </Fact>
  </Footage>
);

const S05: SceneComponent = ({ scene }) => (
  <Footage n={5} kind="app" who="me" label="My test">
    <Fact at={beat(scene, 'A hundred dollars')}>$100 · 15% · 2 people → <b>$57.50</b> each</Fact>
    <Fact at={beat(scene, 'With three people')}>3 people → <b>1 × $38.34, 2 × $38.33</b></Fact>
    <Fact at={beat(scene, 'Then ten percent')}>10%, then $20.01 → still splits to the cent</Fact>
    <Fact at={beat(scene, 'Every time')} color={colors.success}>
      Shares add up to the total, to the cent
    </Fact>
  </Footage>
);

const S06: SceneComponent = ({ scene }) => (
  <Footage n={6} kind="chat" who="me" label="Checkpoint" currentDone>
    <Appear at={beat(scene, 'That runs the tests')}>
      <div style={{ alignSelf: 'flex-start', display: 'inline-flex' }}>
        <TestCounter steps={[{ value: 22, at: 0 }, { value: 29, at: beat(scene, 'That runs the tests') }]} />
      </div>
    </Appear>
    <Fact at={beat(scene, 'and commits')} color={colors.success}>
      <span style={{ fontFamily: fonts.mono }}>352d79e · slice-4</span>
    </Fact>
  </Footage>
);

/** A short sample of the real-recording build-along format, from the Tip Calculator test build. */
export const BuildSample: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline id="build-sample" channelName={channelName} timingKey={timingKey} scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06 }} music="audio/music/build-sample.wav" />
);
