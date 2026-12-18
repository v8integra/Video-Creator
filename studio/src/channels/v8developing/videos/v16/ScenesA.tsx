import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { StopwatchIcon } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { HBars } from '../v14/Parts';
import { Arrow, Phase, Pop } from '../v11/Parts';
import { Big } from '../v13/Parts';
import { AVG_CODE, AVG_FAIL, AVG_TEST, CodePane, DAY_DESCRIBE, DAY_REVIEW, DAY_START, DAY_TEST, EXAMPLE, EXAMPLE_OUT, Header, LIME, MID, Person, PullRequest, RailBottom, SO, SRC, VBar, WorkdayBar } from './Parts';

/** Scene 1 · The headline, the survey's usage numbers, the workday bar, then the title. */
export const S01: SceneComponent = ({ scene }) => {
  const left = beat(scene, "So what's left");
  const survey = beat(scene, 'In Stack');
  const half = beat(scene, 'And more than');
  const look = beat(scene, "So let's look");
  return (
    <Backdrop>
      <Phase from={0} to={survey} style={{ top: 0, gap: 50 }}>
        <Pop at={4}>
          <Card color={colors.line} width={1100} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Tag text="Headline" style={{ alignSelf: 'flex-start', fontSize: 16 }} />
            <div style={{ fontSize: 76, fontWeight: 800 }}>“AI writes the code now”</div>
          </Card>
        </Pop>
        <Pop at={left} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Person size={150} />
          <span style={{ fontSize: 120, fontWeight: 800, color: colors.human }}>?</span>
          <span style={{ fontSize: 48, fontWeight: 700 }}>What's left for the engineer?</span>
        </Pop>
      </Phase>
      <Phase from={survey} to={look} style={{ top: 0, gap: 50 }}>
        <div style={{ display: 'flex', gap: 60 }}>
          <Pop at={survey + 10}>
            <Card color={LIME} width={640} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 140, fontWeight: 800, color: LIME }}>{SO.useAtWork}%</span>
              <span style={{ fontSize: 38, fontWeight: 700 }}>use AI tools at work</span>
            </Card>
          </Pop>
          <Pop at={half}>
            <Card color={LIME} width={640} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 140, fontWeight: 800, color: LIME }}>{SO.twoHoursPlus}%</span>
              <span style={{ fontSize: 38, fontWeight: 700 }}>use them 2+ hours a day</span>
              <span style={{ fontSize: 24, color: colors.muted }}>of those who answered</span>
            </Card>
          </Pop>
        </div>
        <SourceTag text={SRC.so} />
      </Phase>
      <Phase from={look} style={{ top: 0, gap: 60 }}>
        <TitleCard title="What AI Actually Changes About a Software Engineer's Job" subtitle="What changes, what doesn't, what to do" align="center" size={80} highlights={[{ word: 'Actually Changes', tone: 'human' }]} />
        <Pop at={look + 20}><WorkdayBar from={DAY_START} width={1500} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · Where AI shows up: the workflow bars, fast at the top, slow at the bottom. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const write = beat(scene, 'about seven in');
  const six = beat(scene, 'Around six in');
  const review = beat(scene, 'But only four');
  const prod = beat(scene, 'And just one');
  const noPlan = beat(scene, 'while over a');
  const sweep = beat(scene, 'So AI has');
  const rows = [
    { label: 'Write code (familiar area)', value: SO.writeFamiliar, text: `${SO.writeFamiliar}%`, color: LIME, at: write },
    { label: 'Debug / refactor', value: SO.debug, text: `${SO.debug}%`, color: LIME, at: six },
    { label: 'Write tests', value: SO.tests, text: `${SO.tests}%`, color: LIME, at: six + 8 },
    { label: 'Review code', value: SO.review, text: `${SO.review}%`, color: colors.ai, at: review },
    { label: 'Deploy / run production', value: SO.production, text: `${SO.production}%`, color: colors.human, at: prod },
  ];
  return (
    <Backdrop>
      <Header kicker="THE DATA" title="Where developers use AI" />
      <Phase from={0} style={{ ...MID, top: 120, gap: 26 }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted, alignSelf: 'center' }}>Currently use AI for…</div>
        <HBars rows={rows} max={100} width={1560} labelWidth={520} size={32} barH={52} />
        <div style={{ opacity: ramp(frame, noPlan, 8) }}>
          <HBars rows={[{ label: "Don't plan to (production)", value: SO.productionNoPlan, text: `${SO.productionNoPlan.toFixed(1)}%`, color: colors.muted, at: noPlan }]} max={100} width={1560} labelWidth={520} size={28} barH={36} />
        </div>
        <Pop at={sweep} style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <Chip text="Fast into writing code" color={LIME} size={34} />
          <Arrow size={50} />
          <Chip text="Slow into the parts with consequences" color={colors.human} size={34} />
        </Pop>
        <SourceTag text={SRC.so} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 3 · Change 1: describing beats typing. A clear task card vs a vague request. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const slow = beat(scene, 'the slow part');
  const q = [beat(scene, 'What goes in?'), beat(scene, 'What counts as'), beat(scene, 'Which files should')];
  const vague = beat(scene, 'A vague request');
  const clear = beat(scene, 'A clear one');
  const lines = ['Input: a list of orders', 'Done when: export.csv has one row per order', "Don't touch: billing/"];
  return (
    <Backdrop>
      <Header kicker="CHANGE 1" title="Typing gets cheap, describing gets valuable" />
      <Phase from={0} to={vague} style={{ ...MID, gap: 40 }}>
        <WorkdayBar from={DAY_START} to={DAY_DESCRIBE} at={10} lime={['Understand']} width={1500} />
        <Pop at={slow}>
          <Card color={LIME} width={1100} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: LIME, letterSpacing: '0.1em' }}>THE TASK, WRITTEN DOWN</div>
            {lines.map((l, i) => (
              <div key={l} style={{ opacity: ramp(frame, q[i], 8), fontSize: 36, fontFamily: fonts.mono }}>{l}</div>
            ))}
            <Tag text={EXAMPLE} style={{ alignSelf: 'flex-start', fontSize: 16 }} />
          </Card>
        </Pop>
      </Phase>
      <Phase from={vague} style={{ ...MID, flexDirection: 'row', gap: 80 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
          <Chip text="“make checkout better”" color={colors.line} size={38} />
          <Arrow size={50} />
          <Box3 text="Plausible code" sub="for the wrong problem" color={colors.muted} />
        </div>
        <Pop at={clear} style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
          <Chip text="Input · Done when · Don't touch" color={LIME} size={38} />
          <Arrow size={50} color={LIME} />
          <Box3 text="Code worth reviewing" sub="for the right problem" color={LIME} />
        </Pop>
      </Phase>
      <RailBottom active={1} />
    </Backdrop>
  );
};

const Box3: React.FC<{ text: string; sub: string; color: string }> = ({ text, sub, color }) => (
  <div style={{ width: 560, padding: '22px 26px', borderRadius: 18, border: `3px solid ${color}`, background: `${color}18`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
    <span style={{ fontSize: 42, fontWeight: 800 }}>{text}</span>
    <span style={{ fontSize: 28, color: colors.muted, fontWeight: 600 }}>{sub}</span>
  </div>
);

/** Scene 4 · Change 2: you read more code than you write. Trust bars and a PR under review. */
export const S04: SceneComponent = ({ scene }) => {
  const someone = beat(scene, 'Someone still has');
  const trust = beat(scene, 'In the survey,');
  const only = beat(scene, 'Only about 7%');
  const side = beat(scene, "So reviewing isn't");
  return (
    <Backdrop>
      <Header kicker="CHANGE 2" title="You read more code than you write" />
      <Phase from={0} to={trust} style={{ ...MID, gap: 40 }}>
        <WorkdayBar from={DAY_DESCRIBE} to={DAY_REVIEW} at={10} lime={['Understand', 'Review']} width={1500} />
        <Pop at={someone}><PullRequest width={1000} comments={[{ t: 'Why is this retry here?', at: someone + 20 }, { t: 'What if the list is empty?', at: someone + 45 }]} /></Pop>
      </Phase>
      <Phase from={trust} style={{ ...MID, gap: 30 }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>How much do you trust the output from AI tools?</div>
        <HBars
          rows={[
            { label: '“I trust it when I can easily verify the output”', value: SO.trustVerify, text: `${SO.trustVerify.toFixed(1)}%`, color: LIME, at: trust + 15 },
            { label: '“…including important work decisions”', value: SO.trustImportant, text: `${SO.trustImportant}%`, color: colors.human, at: only },
          ]}
          max={60}
          width={1640}
          labelWidth={720}
          size={32}
          barH={60}
        />
        <Pop at={side}><Big size={58} color={LIME}>Reviewing is a big part of the job</Big></Pop>
        <SourceTag text={SRC.so} />
      </Phase>
      <RailBottom active={2} />
    </Backdrop>
  );
};

/** Scene 5 · Change 3: checking is a habit. Validation bars, then a real edge-case bug caught by a unit test. */
export const S05: SceneComponent = ({ scene }) => {
  const local = beat(scene, 'about three in');
  const half = beat(scene, 'About half look');
  const almost = beat(scene, 'because AI code');
  const edge = beat(scene, "and it's wrong");
  const tests = beat(scene, 'Tests catch that');
  return (
    <Backdrop>
      <Header kicker="CHANGE 3" title="Checking becomes a habit, not a phase" />
      <Phase from={0} to={almost} style={{ ...MID, gap: 30 }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>After an AI answer, developers…</div>
        <HBars
          rows={[
            { label: 'Run it locally', value: SO.runLocally, text: `${SO.runLocally}%`, color: LIME, at: local },
            { label: 'Inspect tests / security', value: SO.inspectTests, text: `${SO.inspectTests}%`, color: LIME, at: half },
          ]}
          max={100}
          width={1560}
          labelWidth={460}
          size={34}
          barH={60}
        />
        <SourceTag text={SRC.so} />
      </Phase>
      <Phase from={almost} style={{ ...MID, gap: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <CodePane file="orders.py" lines={AVG_CODE} width={1300} size={32} hl={[1]} hlAt={edge} tag={EXAMPLE.toUpperCase()} at={almost} />
        </div>
        <Pop at={edge}><Chip text="Edge case: no orders" color={colors.warning} size={34} /></Pop>
        <Pop at={tests} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <CodePane file="test_orders.py" lines={AVG_TEST} width={760} size={28} at={tests} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ padding: '12px 20px', borderRadius: 12, background: '#05070F', border: `3px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 26, color: colors.warning }}>{AVG_FAIL}</div>
            <Tag text={EXAMPLE_OUT} style={{ alignSelf: 'flex-start', fontSize: 16 }} />
            <Chip text="Video 6 · unit tests vs evals" color={colors.ai} size={26} />
          </div>
        </Pop>
        <div style={{ opacity: 1 }}>
          <WorkdayBar from={DAY_REVIEW} to={DAY_TEST} at={tests} lime={['Understand', 'Review', 'Test']} width={1300} height={60} size={22} />
        </div>
      </Phase>
      <RailBottom active={3} />
    </Backdrop>
  );
};

/** Scene 6 · Change 4: felt vs measured (METR 2025), the 2026 update, measure don't guess. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const sixteen = beat(scene, 'Sixteen experienced open');
  const random = beat(scene, 'Each issue was');
  const longer = beat(scene, 'With AI, the');
  const felt = beat(scene, 'But afterwards, the');
  const follow = beat(scene, 'A follow-up in');
  const lesson = beat(scene, "The lesson isn't");
  return (
    <Backdrop>
      <Header kicker="CHANGE 4" title="Feeling fast isn't being fast" />
      <Phase from={0} to={longer} style={{ ...MID, gap: 40 }}>
        <Pop at={sixteen} style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 18 }}>
          {Array.from({ length: 16 }, (_, i) => (
            <div key={i} style={{ opacity: ramp(frame, sixteen + i * 2, 6) }}><Person size={80} color={colors.muted} /></div>
          ))}
        </Pop>
        <Pop at={random} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Chip text="Real issue" color={colors.line} size={34} />
          <Arrow size={50} />
          <Chip text="Random: AI allowed" color={LIME} size={34} />
          <Chip text="or no AI" color={colors.muted} size={34} />
        </Pop>
        <SourceTag text={SRC.metr} />
      </Phase>
      <Phase from={longer} to={follow} style={{ ...MID, gap: 30 }}>
        <div style={{ display: 'flex', gap: 140, alignItems: 'flex-end' }}>
          <VBar value={20} max={24} text="20% faster" label="Felt, afterwards" color={colors.human} at={felt} height={380} width={240} size={48} />
          <VBar value={19} max={24} text="19% longer" label="Measured, with AI" color={LIME} at={longer + 6} height={380} width={240} size={48} />
        </div>
        <SourceTag text={SRC.metr} />
      </Phase>
      <Phase from={follow} style={{ ...MID, gap: 44 }}>
        <Card color={colors.line} width={1200} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span style={{ fontSize: 26, color: colors.muted, fontWeight: 700, letterSpacing: '0.1em' }}>{SRC.metr26.toUpperCase()}</span>
          <span style={{ fontSize: 44, fontWeight: 800 }}>Newer tools: points to a speedup</span>
          <span style={{ fontSize: 44, fontWeight: 800, color: colors.warning }}>METR: “an unreliable signal”</span>
          <div style={{ alignSelf: 'flex-start' }}><Chip text="Many wouldn't work without AI, even for a study" color={colors.human} size={28} /></div>
        </Card>
        <Pop at={lesson} style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <StopwatchIcon size={110} color={LIME} />
          <Big size={64} color={LIME}>Measure, don't guess</Big>
        </Pop>
      </Phase>
      <RailBottom active={4} />
    </Backdrop>
  );
};
