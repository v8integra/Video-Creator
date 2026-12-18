import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { ChatBubble } from '../../components/ChatBubble';
import { CodePanel } from '../../components/CodePanel';
import { FlowDiagram } from '../../components/FlowDiagram';
import { CheckMark, FileIcon, ShieldIcon, StopwatchIcon } from '../../components/Icons';
import { LowerThird } from '../../components/LowerThird';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { TermCard } from '../../components/TermCard';
import { colors, fonts, type } from '../../theme';
import { Chip, PlanDoc } from './ScenesA';

/** Scene 19 · A blank tip-calculator plan; the one sentence types in. */
export const S19: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = beat(scene, 'Step one');
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        {frame >= at - 30 ? <CodePanel title="tip-calculator-plan.md" width={1300} delay={at - 30} charsPerSecond={28} lines={['# Tip Calculator: Build Plan', '', '**One sentence:** For people splitting a restaurant', "bill, it shows each person's share with tip", 'in a few taps.']} /> : null}
      </AbsoluteFill>
      <LowerThird label="Writing a plan from scratch" delay={6} holdSeconds={5} />
    </Backdrop>
  );
};

const FEATURES = [
  { t: 'Bill amount', at: 'Bill amount', must: true, x: 80, y: 60 },
  { t: 'Tip percentage', at: 'Tip percentage', must: true, x: 700, y: 20 },
  { t: 'Number of people', at: 'Number of people', must: true, x: 1180, y: 110 },
  { t: 'Rounding up', at: 'Rounding up', must: true, x: 300, y: 260 },
  { t: 'Custom tip', at: 'Custom tip', must: false, x: 980, y: 300 },
  { t: 'Saved favorite tips', at: 'Saving favorite', must: false, x: 60, y: 470 },
  { t: 'Split by item', at: 'Splitting by item', must: false, x: 640, y: 520 },
  { t: 'Currency', at: 'Currency', must: false, x: 1250, y: 470 },
  { t: 'Dark mode', at: 'Dark mode', must: false, x: 420, y: 700 },
  { t: 'Sharing the result', at: 'Sharing the result', must: false, x: 1000, y: 690 },
];

/** Scene 20 · Brain-dump: ten feature chips scatter across the screen. */
export const S20: SceneComponent = ({ scene }) => (
  <Backdrop>
    <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
      Step two: <span style={{ color: colors.human }}>brain-dump</span>
    </Appear>
    <AbsoluteFill style={{ top: 120 }}>
      {FEATURES.map((f, i) => (
        <div key={f.t} style={{ position: 'absolute', left: f.x, top: f.y, rotate: `${(i % 3) - 1}deg` }}>
          <Appear at={beat(scene, f.at)}>
            <Chip color={colors.muted}>{f.t}</Chip>
          </Appear>
        </div>
      ))}
    </AbsoluteFill>
  </Backdrop>
);

/** Scene 21 · Cut: chips sort into Must have and Not in this version. */
export const S21: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const sortAt = beat(scene, 'Bill, tip percentage');
  const notAt = beat(scene, 'Everything else moves');
  const sort = ramp(frame, sortAt, 24);
  const must = [...FEATURES.filter((f) => f.must), { t: 'Clear result', at: '', must: true, x: 700, y: 400 }];
  const not = FEATURES.filter((f) => !f.must);
  const col = (title: string, items: typeof FEATURES, color: string, shown: number, icon?: React.ReactNode) => (
    <div style={{ width: 640, padding: 30, borderRadius: 22, border: `3px solid ${color}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', gap: 14, opacity: shown }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 700, color }}>
        {icon}
        {title}
      </div>
      {items.map((f) => (
        <div key={f.t} style={{ fontSize: 32, fontWeight: 600 }}>
          {f.t}
        </div>
      ))}
    </div>
  );
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Step three: <span style={{ color: colors.human }}>cut</span>
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', top: 60 }}>
        {col('Must have', must, colors.success, sort)}
        {col('Not in this version', not, colors.human, ramp(frame, notAt, 14), <ShieldIcon size={56} />)}
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 120, opacity: 1 - sort }}>
        {FEATURES.map((f, i) => (
          <div key={f.t} style={{ position: 'absolute', left: f.x, top: f.y, rotate: `${(i % 3) - 1}deg` }}>
            <Chip color={colors.muted}>{f.t}</Chip>
          </div>
        ))}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 22 · Stack and money rules, with the classic cents bug. */
export const S22: SceneComponent = ({ scene }) => {
  const bugAt = beat(scene, 'Rounding errors with cents');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <CodePanel title="tip-calculator-plan.md" width={1000} charsPerSecond={34} delay={beat(scene, 'Step four')} lines={['## Tech stack', 'React + TypeScript. No backend.', 'No new dependencies.', '', '## Money rules', '- Do the math in whole cents', '- Show two decimal places', '- Test: $100.00 ÷ 3']} />
        <Appear at={bugAt}>
          <div style={{ width: 600, padding: '30px 34px', borderRadius: 20, border: `3px solid ${colors.warning}`, background: `${colors.warning}1C` }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: colors.warning, letterSpacing: '0.1em' }}>CLASSIC BUG</div>
            <div style={{ fontSize: 40, fontWeight: 700, marginTop: 8 }}>Rounding with cents</div>
          </div>
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 23 · Data and definition of done. */
export const S23: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <CodePanel title="tip-calculator-plan.md" width={1200} charsPerSecond={30} delay={beat(scene, 'Step five')} lines={['## Data', 'bill, tip %, people (nothing is saved)', '', '## Definition of done', '- Tests pass', '- Right to the cent', '- Works on a phone']} />
    </AbsoluteFill>
  </Backdrop>
);

/** Scene 24 · Six slices. */
export const S24: SceneComponent = ({ scene }) => {
  const slices = [
    { t: 'Setup', at: 'Setup' },
    { t: 'Math + tests', at: 'The math functions' },
    { t: 'Input form', at: 'The input form' },
    { t: 'Results view', at: 'The results view' },
    { t: 'Rounding up', at: 'Rounding up' },
    { t: 'Polish + ship', at: 'Polish and ship' },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Step six: <span style={{ color: colors.human }}>slices</span>
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, top: 60 }}>
        {slices.map((s, i) => (
          <Appear key={s.t} at={beat(scene, s.at)}>
            <div style={{ width: 250, height: 220, borderRadius: 20, background: colors.bgRaised, border: `3px solid ${colors.human}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              <div style={{ fontSize: 64, fontWeight: 700, color: colors.human }}>{i + 1}</div>
              <div style={{ fontSize: 30, fontWeight: 700, textAlign: 'center' }}>{s.t}</div>
            </div>
          </Appear>
        ))}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 25 · Ten minutes; ask the AI to help draft, and to read it back. */
export const S25: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Appear at={0} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, width: 420 }}>
        <StopwatchIcon size={200} color={colors.human} />
        <div style={{ fontSize: 64, fontWeight: 700 }}>10 min</div>
      </Appear>
      <div style={{ width: 1100, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <ChatBubble from="user" text="Help me draft a plan for this idea." delay={beat(scene, 'you can ask the AI')} />
        <Appear at={beat(scene, 'Just make sure')} style={{ alignSelf: 'flex-end' }}>
          <Chip solid>You make the decisions</Chip>
        </Appear>
        <ChatBubble from="user" text="Read my plan back and list anything missing or unclear." delay={beat(scene, "Here's one more tip")} />
      </div>
    </AbsoluteFill>
  </Backdrop>
);

/** Scene 26 · The loop the plan drives. */
export const S26: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 50 }}>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        The plan drives the loop
      </Appear>
      <FlowDiagram
        delay={beat(scene, 'I give it to Claude Code')}
        stepEvery={40}
        boxWidth={250}
        loop={[1, 4]}
        steps={[
          { label: 'Plan', tone: 'human' },
          { label: 'Build slice', tone: 'ai' },
          { label: 'Review', tone: 'human' },
          { label: 'Test', tone: 'human' },
          { label: 'Save', tone: 'success' },
        ]}
      />
    </AbsoluteFill>
  </Backdrop>
);

/** Scene 27 · Short prompts, because everything is written down. */
export const S27: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const compareAt = beat(scene, 'Compare that to the first person');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Appear at={beat(scene, 'Everything the AI needs')}>
          <PlanDoc width={340} title="habit-tracker-plan.md" />
        </Appear>
        <div style={{ width: 1100, display: 'flex', flexDirection: 'column', gap: 30 }}>
          <ChatBubble from="user" text="Read the plan and build slice two." delay={beat(scene, 'Read the plan and build')} />
          <Appear at={beat(scene, 'Everything the AI needs')} style={{ fontSize: 32, color: colors.human, fontWeight: 700 }}>
            ← Everything else is already written down
          </Appear>
          {frame >= compareAt ? (
            <div style={{ opacity: 0.45 * ramp(frame, compareAt, 12) }}>
              <ChatBubble from="user" text="Okay so again, it's a habit tracker, with streaks, daily habits, saved in the browser, and the heatmap should…" delay={compareAt} />
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 28 · The AI pushes back; the plan gets fixed. */
export const S28: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const swapAt = beat(scene, "I decide what's right");
  const s = ramp(frame, swapAt, 20);
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <div style={{ width: 1100 }}>
          <ChatBubble from="ai" text="Slice 4 needs something that slice 6 builds. Move it earlier?" delay={beat(scene, 'It might point out')} />
        </div>
        <div style={{ position: 'relative', width: 900, height: 160 }}>
          {[
            { n: 4, x0: 0, x1: 520 },
            { n: 6, x0: 520, x1: 0 },
          ].map((c) => (
            <div key={c.n} style={{ position: 'absolute', left: interpolate(s, [0, 1], [c.x0, c.x1]), top: 0, width: 380, height: 150, borderRadius: 20, border: `3px solid ${colors.human}`, background: colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 700 }}>
              Slice {c.n}
            </div>
          ))}
        </div>
        <Appear at={swapAt + 20} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 36, fontWeight: 700, color: colors.human }}>
          <CheckMark size={44} color={colors.human} /> Fixed in the plan, while it's still just words
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 29 · A living document: update the plan first. */
export const S29: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const editAt = beat(scene, 'I update the plan first');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 80 }}>
        <div style={{ width: 760, padding: 34, borderRadius: 20, background: '#0E1530', border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.7 }}>
          <div style={{ color: colors.muted, fontSize: 22 }}>habit-tracker-plan.md</div>
          <div>## Must have</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 12 }}>
            <div style={{ height: 16, width: '80%', borderRadius: 8, background: colors.line }} />
            <div style={{ position: 'relative', height: 16, width: '65%', borderRadius: 8, background: colors.line, opacity: 1 - ramp(frame, editAt, 10) * 0.6 }}>
              <div style={{ position: 'absolute', left: 0, top: 5, height: 6, width: `${ramp(frame, editAt, 10) * 100}%`, background: colors.warning }} />
            </div>
            <div style={{ height: 16, width: '72%', borderRadius: 8, background: colors.human, opacity: ramp(frame, editAt + 14, 10) }} />
            <div style={{ height: 16, width: '58%', borderRadius: 8, background: colors.line }} />
          </div>
          <div style={{ marginTop: 18, fontFamily: fonts.sans, fontSize: 28, color: colors.human, fontWeight: 700, opacity: ramp(frame, editAt + 14, 10) }}>Plan updated first</div>
        </div>
        <Appear at={beat(scene, 'then ask for the change')} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 40, fontWeight: 700 }}>
          → <Chip color={colors.ai}>Build loop</Chip>
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 30 · Four common mistakes, each flipping to its fix. */
export const S30: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const cards = [
    { bad: 'Too vague', fix: 'Be specific', at: beat(scene, 'One: too vague') },
    { bad: 'Too detailed', fix: 'What and why, not code', at: beat(scene, 'Two: too detailed') },
    { bad: 'No not-yet list', fix: 'Write the not-yet list', at: beat(scene, 'Three: no') },
    { bad: 'Slices too big', fix: 'Small slices', at: beat(scene, 'And four:') },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700, marginBottom: 40 }}>
        Four common mistakes
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', top: 60 }}>
        {cards.map((c) => {
          const flipAt = c.at + 75;
          const f = interpolate(frame, [flipAt, flipAt + 7, flipAt + 14], [1, 0, 1], clamp);
          const fixed = frame >= flipAt + 7;
          const col = fixed ? colors.human : colors.warning;
          return (
            <Appear key={c.bad} at={c.at}>
              <div style={{ width: 400, height: 300, borderRadius: 22, border: `4px solid ${col}`, background: `${col}1A`, scale: `${f} 1`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 20, textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '0.1em', color: col }}>{fixed ? 'INSTEAD' : 'MISTAKE'}</div>
                <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.15 }}>{fixed ? c.fix : c.bad}</div>
              </div>
            </Appear>
          );
        })}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 31 · Context engineering. */
export const S31: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Appear at={beat(scene, "what's called context engineering")}>
        <TermCard term="Context engineering" definition="Giving AI the right information, in the right form, at the right time." />
      </Appear>
    </AbsoluteFill>
  </Backdrop>
);

/** Scene 32 · How every build video will go. */
export const S32: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const steps = [
    { t: 'Plan peek', at: "a quick look at that project's plan" },
    { t: 'Slice by slice', at: 'Then we build it slice by slice' },
    { t: 'Reviews and tests', at: "You'll see the reviews" },
    { t: 'Mistakes caught', at: 'the moments where the AI gets' },
    { t: 'Finished app + challenge', at: 'And we finish with the working app' },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Every build video
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, top: 60 }}>
        {steps.map((s, i) => {
          const lit = ramp(frame, beat(scene, s.at), 10);
          return (
            <div key={s.t} style={{ width: 310, height: 220, borderRadius: 20, border: `3px solid ${lit > 0.5 ? colors.human : colors.line}`, background: lit > 0.5 ? `${colors.human}22` : colors.bgRaised, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 16, textAlign: 'center', opacity: 0.4 + 0.6 * lit }}>
              <div style={{ fontSize: 50, fontWeight: 700, color: colors.human }}>{i + 1}</div>
              <div style={{ fontSize: 32, fontWeight: 700 }}>{s.t}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 33 · Each build's own public repo, with the plan at the top; the challenge. */
export const S33: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Appear at={0}>
        <div style={{ width: 1000, borderRadius: 20, overflow: 'hidden', background: '#F8FAFC', color: '#0F172A', boxShadow: '0 30px 80px rgba(0,0,0,0.5)' }}>
          <div style={{ padding: '22px 30px', borderBottom: '2px solid #E2E8F0', fontSize: 36, fontWeight: 700 }}>Habit-Tracker-With-Streaks</div>
          <div style={{ padding: '10px 30px 24px' }}>
            {[
              { f: 'habit-tracker-plan.md', hi: true },
              { f: 'plan-template.md', hi: false },
              { f: 'src/  (as we build it)', hi: false },
            ].map((r) => (
              <div key={r.f} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 12px', borderBottom: '1px solid #E2E8F0', fontFamily: fonts.mono, fontSize: 30, background: r.hi ? '#FEF3C7' : 'transparent', borderRadius: 8 }}>
                <FileIcon size={36} color={r.hi ? '#D97706' : '#64748B'} />
                {r.f}
              </div>
            ))}
          </div>
        </div>
      </Appear>
      <div style={{ width: 600, display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Appear at={beat(scene, 'My challenge to you')}>
          <div style={{ padding: '30px 36px', borderRadius: 22, border: `4px solid ${colors.human}`, background: `${colors.human}1C` }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: colors.human, letterSpacing: '0.12em' }}>YOUR CHALLENGE</div>
            <div style={{ fontSize: 44, fontWeight: 700, marginTop: 10 }}>Add one not-yet feature.</div>
          </div>
        </Appear>
        <Appear at={beat(scene, 'you can compare yours to mine')}>
          <Chip color={colors.ai}>Compare your plan with mine</Chip>
        </Appear>
      </div>
    </AbsoluteFill>
  </Backdrop>
);

/** Scene 34 · Outro: Build-Along #1 next Tuesday. */
export const S34: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro heading="Next Tuesday" cards={[{ title: 'Build-Along #1 · Habit Tracker With Streaks', comingSoon: true }]} subscribeLine="Subscribe so you don't miss it" />
    </AbsoluteFill>
  </Backdrop>
);
