import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CarSystem } from '../../components/CarSystem';
import type { SceneComponent } from '../../components/SceneTimeline';
import { BarChart, LineChart, SourceTag, StatCard, type Point } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors, type } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Fade } from '../v07/Roadmap';
import { AI_C, Headline, Merge, SplitBar, SRC, SW_C } from './Parts';

/** Scene 1 · Two opposite headlines collide; a question mark; "AI jobs vs software jobs". */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const aAt = beat(scene, 'AI jobs are booming');
  const bAt = beat(scene, 'And software jobs');
  const hitAt = beat(scene, "They can't both");
  const titleAt = beat(scene, 'The short answer');
  const inA = interpolate(frame, [aAt, aAt + 18], [-1300, -390], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const inB = interpolate(frame, [bAt, bAt + 18], [1300, 390], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const hit = interpolate(frame, [hitAt, hitAt + 10], [0, 1], clamp);
  const fade = 1 - ramp(frame, titleAt - 12, 14);
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: fade }}>
        <div style={{ position: 'absolute', translate: `${inA + hit * 70}px ${-70 + hit * 20}px`, rotate: `${-3 + hit * 4}deg` }}>
          <Headline text="AI jobs are booming" color={AI_C} />
        </div>
        <div style={{ position: 'absolute', translate: `${inB - hit * 70}px ${70 - hit * 20}px`, rotate: `${3 - hit * 4}deg` }}>
          <Headline text="Software jobs are disappearing" color={colors.warning} />
        </div>
        <div style={{ position: 'absolute', top: 40, fontSize: 200, fontWeight: 800, color: colors.text, opacity: hit, scale: `${0.6 + hit * 0.4}`, textShadow: '0 10px 40px rgba(0,0,0,0.8)' }}>?</div>
      </AbsoluteFill>
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40 }}>
          <TitleCard title="AI jobs vs software jobs" align="center" size={110} highlights={[{ word: 'AI jobs', tone: 'human' }, { word: 'software jobs', tone: 'ai' }]} />
          <Appear at={14}>
            <SourceTag text="This month's data · November 2026" style={{ fontSize: 28 }} />
          </Appear>
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

/** Indeed software development postings, Feb 2020 = 100. Only Feb 2020 and Nov 2026 are plotted data;
 *  the boom and the dip between them are a simplified shape, drawn dashed and labelled as such. */
const POINTS: Point[] = [
  { x: 0, value: 100, label: 'Feb 2020 · 100', labelBelow: true },
  { x: 0.3, value: 150, dashed: true, noDot: true, color: colors.muted },
  { x: 0.82, value: 64, dashed: true, noDot: true, color: colors.muted },
  { x: 1, value: 82, dashed: true, color: SW_C, label: 'Nov 2026 · 82', labelBelow: true },
];
const CW = 1080;
const CH = 560;
const MIN = 40;
const MAX = 165;
const cy = (v: number) => 30 + (1 - (v - MIN) / (MAX - MIN)) * (CH - 90);

/** Scene 2 · Software postings +23% year over year, but the index is still ~82 (Feb 2020 = 100). */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const statAt = beat(scene, 'On Indeed,');
  const chartAt = beat(scene, 'That sounds like');
  const indexAt = beat(scene, 'The postings index');
  const gapAt = beat(scene, 'still about eighteen');
  const gx = 40 + (CW - 80) + 36;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Software postings, right now
      </Appear>
      <AbsoluteFill style={{ top: 150, flexDirection: 'row', alignItems: 'flex-start', gap: 60 }}>
        <div style={{ width: 520, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <StatCard value="+23%" label="Software dev postings, year over year" source={SRC.indeedNov} color={SW_C} delay={statAt} size={110} width={520} />
        </div>
        <div style={{ position: 'relative', opacity: ramp(frame, chartAt, 10) }}>
          <LineChart
            points={POINTS}
            width={CW}
            height={CH}
            min={MIN}
            max={MAX}
            drawAt={chartAt + 6}
            drawFrames={Math.max(40, indexAt - chartAt)}
            baseline={{ value: 100, label: 'Feb 2020 = 100' }}
            xLabels={[
              { x: 0, text: '2020' },
              { x: 0.3, text: '2022' },
              { x: 0.65, text: '2024' },
              { x: 1, text: '2026' },
            ]}
          />
          {/* The gap between today's index and the Feb 2020 baseline. */}
          <div style={{ position: 'absolute', left: gx, top: cy(100), height: cy(82) - cy(100), width: 18, borderTop: `3px solid ${colors.warning}`, borderBottom: `3px solid ${colors.warning}`, borderRight: `3px solid ${colors.warning}`, opacity: ramp(frame, gapAt, 10) }} />
          <div style={{ position: 'absolute', left: gx + 30, top: (cy(100) + cy(82)) / 2 - 30, fontSize: 48, fontWeight: 800, color: colors.warning, opacity: ramp(frame, gapAt, 10) }}>−18%</div>
          <div style={{ marginTop: 14, display: 'flex', gap: 16, opacity: ramp(frame, indexAt, 10) }}>
            <SourceTag text={SRC.fred} />
            <Tag text="Simplified shape" />
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 3 · Share of all postings that mention AI: 3.3% at the 2022 peak, 7.8% in Nov 2026. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const growAt = beat(scene, 'Indeed also tracks');
  const novAt = beat(scene, 'In November,');
  const dblAt = beat(scene, 'more than double');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Postings that mention <span style={{ color: AI_C }}>AI</span>
      </Appear>
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 80 }}>
        <div>
          <BarChart
            width={760}
            height={600}
            max={8.4}
            growAt={growAt}
            highlight={frame >= novAt ? [1] : undefined}
            bars={[
              { label: '2022 peak', value: 3.3, text: '3.3%' },
              { label: 'Nov 2026', value: 7.8, text: '7.8%', color: AI_C },
            ]}
          />
          <SourceTag text={SRC.indeedNov} style={{ marginTop: 18 }} />
        </div>
        <Fade at={dblAt}>
          <div style={{ padding: '24px 40px', borderRadius: 22, border: `4px solid ${AI_C}`, background: `${AI_C}22`, textAlign: 'center' }}>
            <div style={{ fontSize: 110, fontWeight: 800, color: AI_C, lineHeight: 1 }}>2.4×</div>
            <div style={{ fontSize: 34, fontWeight: 700, marginTop: 10 }}>the old record</div>
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 4 · CompTIA, October: tech postings and AI-skill postings. */
export const S04: SceneComponent = ({ scene }) => {
  const aAt = beat(scene, 'CompTIA counted');
  const bAt = beat(scene, 'And about three');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        A second source agrees
      </Appear>
      <AbsoluteFill style={{ top: 200, flexDirection: 'column', alignItems: 'center', gap: 40 }}>
        <div style={{ display: 'flex', gap: 50 }}>
          <StatCard value="629,876" label="Active tech postings in October · +18.5% year over year" color={SW_C} delay={aAt} size={100} width={760} />
          <StatCard value="366,322" label="Postings asking for AI skills · +6.2% in a month" color={AI_C} delay={bAt} size={100} width={760} />
        </div>
        <Appear at={aAt + 10}>
          <SourceTag text={SRC.comptia} />
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 5 · 37% of software posting growth came from AI-titled jobs; then the two circles merge. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const barAt = beat(scene, 'Indeed looked at');
  const splitAt = beat(scene, 'Thirty-seven percent');
  const circAt = beat(scene, "It's not AI");
  const mergeAt = beat(scene, 'More and more,');
  const move = ramp(frame, circAt - 6, 14);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Where the software growth came from
      </Appear>
      <AbsoluteFill style={{ top: 170, flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ scale: `${1 - move * 0.3}`, translate: `0px ${-move * 60}px`, transformOrigin: 'top center' }}>
          <SplitBar
            title="Growth in software postings · May 2025 → May 2026"
            width={1500}
            at={barAt}
            splitAt={splitAt}
            segments={[
              { pct: 37, color: AI_C, label: 'AI in the title' },
              { pct: 63, color: SW_C, label: 'Everything else' },
            ]}
          />
          <SourceTag text={SRC.indeedJul} style={{ marginTop: 6 }} />
        </div>
        <div style={{ marginTop: -40 }}>
          <Merge at={circAt} mergeAt={mergeAt} size={340} gap={160} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 6 · Most of these are engineers building products with models: the car from Video 1. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const resAt = beat(scene, 'research jobs');
  const carAt = beat(scene, "They're engineers");
  const parts = [
    { label: 'API', at: beat(scene, 'calling a') },
    { label: 'Search over documents', at: beat(scene, 'adding search') },
    { label: 'Evals', at: beat(scene, 'writing evals,') },
    { label: 'Normal app', at: beat(scene, 'inside a normal') },
  ];
  const nameAt = beat(scene, "That's AI engineering,");
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        What an AI job actually is
      </Appear>
      <AbsoluteFill style={{ top: 150, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <Fade at={carAt}>
            <CarSystem parts={parts} outlineAt={carAt} delay={carAt} scale={0.85} />
          </Fade>
          <div style={{ fontSize: 50, fontWeight: 800, opacity: ramp(frame, nameAt, 10) }}>
            = <span style={{ color: colors.human }}>AI engineering</span>
          </div>
        </div>
        <Fade at={resAt}>
          <div style={{ position: 'relative', width: 420, padding: '28px 30px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.line}`, opacity: 0.85 }}>
            <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.15, color: colors.muted }}>Training new models</div>
            <div style={{ fontSize: 30, color: colors.muted, marginTop: 6 }}>(research)</div>
            <svg width={420} height={160} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} viewBox="0 0 420 160" preserveAspectRatio="none">
              <line x1={20} y1={20} x2={400} y2={140} stroke={colors.warning} strokeWidth={6} strokeLinecap="round" strokeDasharray={500} strokeDashoffset={500 * (1 - ramp(frame, resAt + 10, 10))} />
            </svg>
            <div style={{ position: 'absolute', left: 30, bottom: -56, fontSize: 30, fontWeight: 700, color: colors.warning, opacity: ramp(frame, resAt + 18, 8) }}>a different job</div>
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · 71% of software posting growth was senior roles; developers aged 22–25 down ~20%. */
export const S07: SceneComponent = ({ scene }) => {
  const barAt = beat(scene, 'In that same');
  const splitAt = beat(scene, 'seventy-one percent');
  const youngAt = beat(scene, "And Stanford's");
  const doorAt = beat(scene, 'Entry level');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Seniors first
      </Appear>
      <AbsoluteFill style={{ top: 180, flexDirection: 'column', gap: 50 }}>
        <div>
          <SplitBar
            title="Growth in software postings · May 2025 → May 2026"
            width={1500}
            at={barAt}
            splitAt={splitAt}
            dimOthers
            segments={[
              { pct: 71, color: SW_C, label: 'Senior roles' },
              { pct: 29, color: colors.muted, label: 'Everyone else' },
            ]}
          />
          <SourceTag text={SRC.indeedJul} style={{ marginTop: 6 }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <Fade at={youngAt}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 30, padding: '26px 36px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.line}`, borderLeft: `8px solid ${colors.warning}` }}>
              <div style={{ fontSize: 110, lineHeight: 1, color: colors.warning, fontWeight: 800 }}>↓</div>
              <div>
                <div style={{ fontSize: 40, fontWeight: 700 }}>Developers aged 22–25</div>
                <div style={{ fontSize: 56, fontWeight: 800, color: colors.warning }}>about −20% since 2024</div>
                <SourceTag text={SRC.stanford} style={{ marginTop: 10 }} />
              </div>
            </div>
          </Fade>
          <Fade at={doorAt}>
            <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.2, width: 520 }}>
              Entry level is still the <span style={{ color: colors.warning }}>hardest door</span>
            </div>
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
