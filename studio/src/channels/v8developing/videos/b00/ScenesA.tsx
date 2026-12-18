import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { ChatBubble } from '../../components/ChatBubble';
import { CheckMark, CrossMark, Figure, FileIcon, StopwatchIcon } from '../../components/Icons';
import { LowerThird } from '../../components/LowerThird';
import { PlanPeek } from '../../components/PlanPeek';
import type { SceneComponent } from '../../components/SceneTimeline';
import { TermCard } from '../../components/TermCard';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts, type } from '../../theme';
import { AppWindow } from '../v02/ScenesA';
import { MiniCore } from '../v01/ScenesA';
import { HABIT_PLAN } from './habitPlan';

export const Chip: React.FC<{ children: React.ReactNode; color?: string; solid?: boolean; size?: number }> = ({ children, color = colors.human, solid = false, size = 30 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 999, border: `3px solid ${color}`, background: solid ? color : `${color}22`, color: solid ? colors.bg : colors.text, fontSize: size, fontWeight: 700, whiteSpace: 'nowrap' }}>{children}</span>
);

/** A small paper document, used for "the plan". */
export const PlanDoc: React.FC<{ width?: number; lines?: number; title?: string }> = ({ width = 300, lines = 8, title = 'plan.md' }) => (
  <div style={{ width, padding: 20, borderRadius: 12, background: '#F8FAFC', boxShadow: '0 20px 40px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div style={{ fontFamily: fonts.mono, fontSize: 18, color: '#475569', fontWeight: 600 }}>{title}</div>
    {Array.from({ length: lines }, (_, i) => (
      <div key={i} style={{ height: 9, borderRadius: 5, width: `${[90, 70, 85, 60, 80, 55, 75, 65][i % 8]}%`, background: i % 4 === 0 ? '#F59E0B' : '#CBD5E1' }} />
    ))}
  </div>
);

const Bars: React.FC<{ rows: { w: string; c?: string }[] }> = ({ rows }) => (
  <>
    {rows.map((r, i) => (
      <div key={i} style={{ height: 14, width: r.w, borderRadius: 7, background: r.c ?? colors.line }} />
    ))}
  </>
);

/** Scene 1 · Same tool, same idea: one line vs a one-page plan. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const planAt = beat(scene, 'writing a one-page plan');
  const messyAt = beat(scene, 'An hour later');
  const cleanAt = beat(scene, 'The second person has something');
  const titleAt = beat(scene, 'The difference is the plan');
  const out = interpolate(frame, [titleAt - 8, titleAt], [1, 0.25], clamp);
  return (
    <Backdrop>
      {/* Columns are top-aligned so the "Person" labels stay put as content appears below them. */}
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingTop: 110, opacity: out }}>
        <div style={{ width: 780, display: 'flex', flexDirection: 'column', gap: 34, alignItems: 'center' }}>
          <Appear at={0} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 700, color: colors.muted }}>
            <Figure size={56} color={colors.human} /> Person 1
          </Appear>
          <div style={{ width: 640 }}>
            <ChatBubble from="user" text="Build me a habit tracker app." delay={beat(scene, 'The first person types')} />
          </div>
          <Appear at={messyAt} style={{ position: 'relative' }}>
            <div style={{ rotate: '-2deg' }}>
              <AppWindow title="Habit tracker?" width={560} height={300} border={colors.warning}>
                <Bars rows={[{ w: '40%', c: colors.warning }, { w: '95%' }, { w: '30%' }, { w: '70%', c: colors.warning }, { w: '55%' }]} />
              </AppWindow>
            </div>
            {[
              [20, -20],
              [480, 40],
              [300, 230],
            ].map(([x, y], i) => (
              <div key={i} style={{ position: 'absolute', left: x, top: y, opacity: ramp(frame, messyAt + 10 + i * 6, 6) }}>
                <CrossMark size={56} />
              </div>
            ))}
          </Appear>
        </div>
        <div style={{ width: 3, alignSelf: 'stretch', background: colors.line, margin: '40px 0' }} />
        <div style={{ width: 780, display: 'flex', flexDirection: 'column', gap: 34, alignItems: 'center' }}>
          <Appear at={0} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 700, color: colors.muted }}>
            <Figure size={56} color={colors.human} /> Person 2
          </Appear>
          <Appear at={planAt}>
            <PlanDoc width={300} title="habit-tracker-plan.md" />
          </Appear>
          <Appear at={cleanAt} style={{ position: 'relative' }}>
            <AppWindow title="Habit tracker" width={560} height={300} border={colors.success}>
              <Bars rows={[{ w: '60%', c: colors.human }, { w: '85%' }, { w: '85%' }, { w: '85%' }, { w: '50%', c: colors.success }]} />
            </AppWindow>
            <div style={{ position: 'absolute', right: -20, top: -24, opacity: ramp(frame, cleanAt + 10, 8) }}>
              <CheckMark size={64} />
            </div>
          </Appear>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-start', opacity: out }}>
        <Appear at={0}>
          <Chip color={colors.ai}>Same tool · same idea: a habit tracker</Chip>
        </Appear>
      </AbsoluteFill>
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <TitleCard title="The difference is the plan." align="center" size={110} highlights={[{ word: 'plan', tone: 'human' }]} />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

/** Scene 2 · Welcome: app on Tuesday, game on Saturday, each with a plan file. */
export const S02: SceneComponent = ({ scene }) => {
  const appAt = beat(scene, 'one useful app on Tuesday');
  const gameAt = beat(scene, 'one game on Saturday');
  const topicsAt = beat(scene, "In this video I'll show you");
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <div style={{ display: 'flex', gap: 18 }}>
          {days.map((d, i) => {
            const tag = i === 1 ? { t: 'App', at: appAt } : i === 5 ? { t: 'Game', at: gameAt } : null;
            return (
              <div key={d} style={{ width: 200, height: 250, borderRadius: 18, background: colors.bgRaised, border: `2px solid ${tag ? colors.human : colors.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 18, gap: 18 }}>
                <div style={{ fontSize: 30, fontWeight: 700, color: tag ? colors.text : colors.muted }}>{d}</div>
                {tag ? (
                  <Appear at={tag.at} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                    <Chip solid>{tag.t}</Chip>
                    <FileIcon size={70} color={colors.human} />
                  </Appear>
                ) : null}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          {['Why it matters', 'What goes in one', 'Writing one', 'Using it to build'].map((t, i) => (
            <Appear key={t} at={topicsAt + i * 10}>
              <Chip color={colors.ai}>{t}</Chip>
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
      <LowerThird label="Build-Along #0" delay={8} holdSeconds={5} />
    </Backdrop>
  );
};

/** Scene 3 · Your picture vs the AI's guesses. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const aiAt = beat(scene, "The AI doesn't have that picture");
  const qs = [
    { t: 'Daily or weekly?', at: beat(scene, 'Does a habit repeat') },
    { t: 'An account?', at: beat(scene, 'Does it need an account') },
    { t: 'Saved where?', at: beat(scene, 'Where is the data saved') },
  ];
  const bubble = (children: React.ReactNode, color: string) => (
    <div style={{ width: 560, height: 380, borderRadius: 40, border: `4px solid ${color}`, background: colors.bgRaised, padding: 34, display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
  );
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          {bubble(
            <>
              <div style={{ fontSize: 26, color: colors.human, fontWeight: 700 }}>YOUR PICTURE</div>
              <Bars rows={[{ w: '50%', c: colors.human }, { w: '90%' }, { w: '90%' }, { w: '90%' }]} />
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                {Array.from({ length: 14 }, (_, i) => (
                  <div key={i} style={{ width: 24, height: 24, borderRadius: 5, background: i % 3 ? colors.success : colors.line }} />
                ))}
              </div>
            </>,
            colors.human,
          )}
          <Figure size={90} color={colors.human} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: ramp(frame, aiAt, 12) }}>
          {bubble(
            <>
              <div style={{ fontSize: 26, color: colors.ai, fontWeight: 700 }}>THE AI'S PICTURE</div>
              <div style={{ flex: 1, border: `3px dashed ${colors.muted}`, borderRadius: 14, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 14 }}>
                {qs.map((q) => (
                  <Appear key={q.t} at={q.at}>
                    <Chip color={colors.warning}>{q.t}</Chip>
                  </Appear>
                ))}
              </div>
            </>,
            colors.ai,
          )}
          <MiniCore size={90} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 4 · Cost of a change: seconds in the plan vs hours after building. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const planAt = beat(scene, 'Changing one sentence');
  const codeAt = beat(scene, 'Changing the same decision');
  const grow = ramp(frame, codeAt, 30);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        The cheapest place to decide
      </Appear>
      <AbsoluteFill style={{ justifyContent: 'center', gap: 60, top: 80 }}>
        <Appear at={planAt} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: type.body, fontWeight: 600 }}>Change in the plan: <span style={{ color: colors.success }}>seconds</span></div>
          <div style={{ width: 120, height: 50, borderRadius: 12, background: colors.success }} />
        </Appear>
        <Appear at={codeAt} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: type.body, fontWeight: 600 }}>Change after building: <span style={{ color: colors.warning }}>hours</span></div>
          <div style={{ width: 120 + grow * 1450, height: 50, borderRadius: 12, background: colors.warning }} />
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 5 · Sessions forget; the plan file stays. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const forgetAt = beat(scene, 'Start a new session tomorrow');
  const stayAt = beat(scene, 'The plan file stays');
  const fade = 1 - ramp(frame, forgetAt + 10, 30) * 0.85;
  const session = (label: string, chat: number) => (
    <div style={{ width: 520, height: 460, borderRadius: 20, background: colors.bgRaised, border: `2px solid ${colors.line}`, padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 32, fontWeight: 700 }}>{label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, opacity: chat }}>
        {[70, 85, 60, 90, 75].map((w, i) => (
          <div key={i} style={{ height: 22, width: `${w}%`, borderRadius: 11, background: i % 2 ? `${colors.ai}88` : `${colors.human}88`, alignSelf: i % 2 ? 'flex-start' : 'flex-end' }} />
        ))}
      </div>
    </div>
  );
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {session('Monday', fade)}
        <Appear at={stayAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <PlanDoc width={300} title="the plan" />
          <div style={{ fontSize: 34, color: colors.human, fontWeight: 700 }}>→ read again</div>
        </Appear>
        {session('Tuesday', ramp(frame, stayAt + 20, 12))}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 6 · A plan tells you when you're done. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const listAt = beat(scene, 'With a plan, you have a list');
  const shipAt = beat(scene, 'you ship');
  const laterAt = beat(scene, 'Those go on a list');
  const items = ['Setup', 'Logic + tests', 'Storage', 'Today view', 'Streaks', 'Detail + heatmap', 'Edit', 'Settings', 'Polish', 'Ship'];
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }}>
        <Appear at={listAt} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 360px)', gap: 14 }}>
          {items.map((t, i) => {
            const done = frame >= listAt + 15 + i * 6;
            return (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderRadius: 12, background: colors.bgRaised, border: `2px solid ${done ? colors.success : colors.line}`, fontSize: 28, fontWeight: 600 }}>
                <span style={{ width: 34, height: 34 }}>{done ? <CheckMark size={34} /> : null}</span>
                {i + 1}. {t}
              </div>
            );
          })}
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
          <Appear at={shipAt}>
            <div style={{ padding: '24px 60px', borderRadius: 20, border: `6px solid ${colors.human}`, color: colors.human, fontSize: 90, fontWeight: 700, rotate: '-6deg' }}>Ship it</div>
          </Appear>
          <Appear at={laterAt}>
            <Chip color={colors.muted}>New ideas → later list</Chip>
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · Not new: requirements, definition of done, and Define in DMAIC. */
export const S07: SceneComponent = ({ scene }) => {
  const lssAt = beat(scene, 'when I taught Lean Six Sigma');
  const defineAt = beat(scene, 'the very first phase');
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 60 }}>
        <div style={{ display: 'flex', gap: 22 }}>
          {['D', 'M', 'A', 'I', 'C'].map((l, i) => (
            <Appear key={l} at={lssAt + i * 5}>
              <div style={{ width: 150, height: 150, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 700, background: i === 0 ? colors.human : colors.bgRaised, color: i === 0 ? colors.bg : colors.muted, border: `3px solid ${i === 0 ? colors.human : colors.line}` }}>{l}</div>
            </Appear>
          ))}
        </div>
        <Appear at={defineAt}>
          <TermCard term="Define" tone="human" definition="The first phase of a Lean Six Sigma project: the problem, who it's for, what success looks like." />
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 8 · A plan is not a giant document. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const pageAt = beat(scene, 'For most of the builds');
  const decideAt = beat(scene, 'make the important decisions');
  const stackOut = 1 - ramp(frame, pageAt - 6, 14);
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <div style={{ position: 'relative', height: 420, width: 900 }}>
          <div style={{ position: 'absolute', left: 120, top: 0, opacity: stackOut }}>
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} style={{ position: 'absolute', left: i * 8, top: i * 10, rotate: `${(i % 3) - 1}deg` }}>
                <PlanDoc width={300} lines={6} title="requirements.docx" />
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', right: 120, top: 40 }}>
            <Appear at={pageAt}>
              <PlanDoc width={320} lines={8} title="plan.md · 1–2 pages" />
            </Appear>
          </div>
        </div>
        <Appear at={decideAt}>
          <div style={{ padding: '22px 40px', borderRadius: 18, border: `3px solid ${colors.ai}`, background: `${colors.ai}1C`, fontSize: type.subtitle, fontWeight: 700 }}>Decide on purpose. Write it down.</div>
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

// ───────── Part 3: the real plan, one section at a time ─────────

const FILE = 'habit-tracker-plan.md';

/** Layout for the plan walk-through: PlanPeek on the left, a supporting visual on the right. */
const PeekLayout: React.FC<{ peek: React.ReactNode; children?: React.ReactNode }> = ({ peek, children }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      {peek}
      <div style={{ width: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>{children}</div>
    </AbsoluteFill>
  </Backdrop>
);

export const S09: SceneComponent = () => (
  <PeekLayout peek={<PlanPeek file={FILE} sections={HABIT_PLAN} width={1100} height={820} />}>
    <Appear at={10} style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 28, color: colors.muted, fontWeight: 700, letterSpacing: '0.1em' }}>THE REAL PLAN</div>
      <div style={{ fontSize: type.subtitle, fontWeight: 700, marginTop: 10 }}>Build-Along #1</div>
      <div style={{ fontSize: 34, color: colors.human, fontWeight: 600 }}>Habit Tracker With Streaks</div>
    </Appear>
  </PeekLayout>
);

export const S10: SceneComponent = ({ scene }) => {
  const at = beat(scene, 'For anyone building better habits');
  return (
    <PeekLayout
      peek={
        <PlanPeek
          file={FILE}
          sections={HABIT_PLAN}
          width={1100}
          height={820}
          focus={[{ section: 'Goal', at: 0 }]}
          glow={[
            { line: 'One sentence: For anyone building better habits,', at },
            { line: 'it shows at a glance what they did today', at },
            { line: 'and how long their streaks are.', at },
          ]}
        />
      }
    >
      <Appear at={beat(scene, "If I can't write that sentence")}>
        <div style={{ fontSize: 40, fontWeight: 700, textAlign: 'center', lineHeight: 1.3 }}>
          Can't write the sentence?
          <br />
          <span style={{ color: colors.human }}>Not ready to build.</span>
        </div>
      </Appear>
    </PeekLayout>
  );
};

export const S11: SceneComponent = ({ scene }) => (
  <PeekLayout peek={<PlanPeek file={FILE} sections={HABIT_PLAN} width={1100} height={820} from="Goal" focus={[{ section: 'How to work', at: 0 }]} glow={[{ line: '4. Ask instead of guessing.', at: beat(scene, 'and ask instead of guessing') }]} />}>
    <Appear at={beat(scene, 'An AI that asks a question')} style={{ display: 'flex', flexDirection: 'column', gap: 20, width: 540 }}>
      <ChatBubble from="ai" text="Should streaks count weekends?" />
      <Chip color={colors.success}>Asking is cheaper than guessing</Chip>
    </Appear>
  </PeekLayout>
);

export const S12: SceneComponent = ({ scene }) => {
  const notAt = beat(scene, 'not in this version');
  return (
    <PeekLayout
      peek={
        <PlanPeek
          file={FILE}
          sections={HABIT_PLAN}
          width={1100}
          height={820}
          from="How to work"
          focus={[
            { section: 'Must have', at: 0 },
            { section: 'Not in this version', at: notAt },
          ]}
          badge={[{ section: 'Not in this version', text: 'Protects your scope', at: beat(scene, 'This list protects you') }]}
        />
      }
    >
      <Appear at={beat(scene, 'None of these ideas are bad')}>
        <div style={{ fontSize: 40, fontWeight: 700, textAlign: 'center', lineHeight: 1.3 }}>
          Good ideas,
          <br />
          <span style={{ color: colors.human }}>for version two.</span>
        </div>
      </Appear>
    </PeekLayout>
  );
};

export const S13: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const pkgAt = beat(scene, 'AI tools love to add packages');
  return (
    <PeekLayout peek={<PlanPeek file={FILE} sections={HABIT_PLAN} width={1100} height={820} from="Not in this version" focus={[{ section: 'Tech stack', at: 0 }]} glow={[{ line: '- No other dependencies without asking me first', at: beat(scene, 'no new dependencies') }]} />}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: ramp(frame, pkgAt, 10) }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {['package-a', 'package-b', 'package-c'].map((p, i) => (
            <div key={p} style={{ padding: '10px 16px', borderRadius: 10, border: `2px solid ${colors.muted}`, fontFamily: fonts.mono, fontSize: 22, translate: `${interpolate(frame, [pkgAt + i * 6, pkgAt + 30 + i * 6], [-40, 0], clamp)}px 0px` }}>
              {p}
            </div>
          ))}
        </div>
        <div style={{ width: 16, height: 200, borderRadius: 8, background: colors.human }} />
        <Chip solid>Ask first</Chip>
      </div>
    </PeekLayout>
  );
};

export const S14: SceneComponent = ({ scene }) => {
  const at = beat(scene, 'dates are saved as plain calendar days');
  return (
    <PeekLayout
      peek={
        <PlanPeek
          file={FILE}
          sections={HABIT_PLAN}
          width={1100}
          height={820}
          from="Tech stack"
          focus={[{ section: 'Data model', at: 0 }]}
          glow={[
            { line: 'Dates are local "YYYY-MM-DD" strings,', at },
            { line: 'never timestamps.', at },
          ]}
        />
      }
    >
      <Appear at={beat(scene, 'For the habit tracker')} style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 520 }}>
        <Chip color={colors.ai}>Habit · name, color</Chip>
        <Chip color={colors.ai}>Completed days · list of dates</Chip>
      </Appear>
      <Appear at={at} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <StopwatchIcon size={80} color={colors.muted} />
        <CrossMark size={50} />
        <span style={{ fontSize: 30, fontWeight: 700 }}>Not exact times</span>
      </Appear>
    </PeekLayout>
  );
};

export const S15: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const yearAt = beat(scene, 'the end of a month or a year');
  const exAt = beat(scene, 'For example');
  return (
    <PeekLayout
      peek={<PlanPeek file={FILE} sections={HABIT_PLAN} width={1100} height={820} from="Data model" focus={[{ section: 'Streak rules', at: 0 }]} glow={[{ line: '- Today not done but yesterday done: still counts', at: exAt }]} />}
    >
      <Appear at={yearAt} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        {['Dec 30', 'Dec 31', 'Jan 1'].map((d) => (
          <div key={d} style={{ width: 140, height: 120, borderRadius: 16, background: colors.bgRaised, border: `3px solid ${colors.success}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 700 }}>
            {d}
          </div>
        ))}
      </Appear>
      <div style={{ height: 8, width: 480, borderRadius: 4, background: colors.human, opacity: ramp(frame, yearAt + 15, 10) }} />
      <Appear at={exAt} style={{ display: 'flex', flexDirection: 'column', gap: 12, width: 520 }}>
        <Chip color={colors.success}>Yesterday: done ✓</Chip>
        <Chip color={colors.muted}>Today: not yet</Chip>
        <Chip solid>Streak continues</Chip>
      </Appear>
    </PeekLayout>
  );
};

export const S16: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const slicesAt = beat(scene, 'Then the build slices');
  return (
    <PeekLayout
      peek={
        <PlanPeek
          file={FILE}
          sections={HABIT_PLAN}
          width={1100}
          height={820}
          from="Streak rules"
          focus={[
            { section: 'Screens', at: 0 },
            { section: 'Build slices', at: slicesAt },
          ]}
        />
      }
    >
      {frame < slicesAt ? (
        <Appear at={beat(scene, "that's three screens")} style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 520 }}>
          <Chip color={colors.ai}>1 · Today</Chip>
          <Chip color={colors.ai}>2 · Habit detail + heatmap</Chip>
          <Chip color={colors.ai}>3 · Settings</Chip>
        </Appear>
      ) : (
        <div style={{ position: 'relative', width: 540, height: 460 }}>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', left: i * 48, bottom: i * 42, width: 80, height: 34, borderRadius: 8, background: colors.human, opacity: ramp(frame, slicesAt + 8 + i * 5, 6), display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.bg, fontWeight: 700, fontSize: 22 }}>
              {i + 1}
            </div>
          ))}
        </div>
      )}
    </PeekLayout>
  );
};

export const S17: SceneComponent = ({ scene }) => (
  <PeekLayout
    peek={
      <PlanPeek
        file={FILE}
        sections={HABIT_PLAN}
        width={1100}
        height={820}
        from="Build slices"
        focus={[
          { section: 'Definition of done', at: 0 },
          { section: 'Suggested CLAUDE.md', at: beat(scene, 'Plus a starting') },
        ]}
      />
    }
  >
    <Appear at={beat(scene, 'Plus a starting')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <FileIcon size={110} color={colors.human} />
      <div style={{ fontFamily: fonts.mono, fontSize: 36 }}>CLAUDE.md</div>
      <div style={{ fontSize: 28, color: colors.muted, textAlign: 'center' }}>Read at the start of every session</div>
    </Appear>
  </PeekLayout>
);

const PARTS = ['Goal', 'How to work', 'Must have', 'Not in this version', 'Tech stack', 'Data model', 'Tricky rules', 'Screens', 'Build slices', 'Definition of done'];

/** Scene 18 · The ten parts, and no code. */
export const S18: SceneComponent = ({ scene }) => {
  const noCodeAt = beat(scene, "Notice what's not in it");
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 120 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 400px)', gap: 14 }}>
          {PARTS.map((p, i) => (
            <Appear key={p} at={4 + i * 8}>
              <div style={{ padding: '14px 22px', borderRadius: 14, background: colors.bgRaised, border: `3px solid ${colors.human}`, fontSize: 32, fontWeight: 700 }}>
                <span style={{ color: colors.human }}>{i + 1}</span> {p}
              </div>
            </Appear>
          ))}
        </div>
        <Appear at={noCodeAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ position: 'relative', fontFamily: fonts.mono, fontSize: 120, color: colors.muted }}>
            {'</>'}
            <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 10, background: colors.warning, rotate: '-20deg' }} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>
            What and why. <span style={{ color: colors.muted }}>Not code.</span>
          </div>
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};
