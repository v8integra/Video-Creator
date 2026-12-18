import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import type { SceneComponent } from '../../components/SceneTimeline';
import { ChatIcon } from '../../components/Icons';
import { SourceTag } from '../../components/Stats';
import { TermCard } from '../../components/TermCard';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts, type } from '../../theme';
import { Bubble, ProbBars, Tag } from '../v05/ScenesA';
import { TestCard } from '../v06/ScenesA';
import { Card, Chip, Fade } from '../v07/Roadmap';
import { BUG_C, BugIcon, CartRun, HAL_C, InfoCard, ModelCore, PolicyCard, SRC, Verdict } from './Parts';

const Stamp: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 8], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', top: -62, right: -30, rotate: '-10deg', scale: `${1.6 - p * 0.6}`, opacity: p, padding: '6px 22px', borderRadius: 10, border: `4px solid ${colors.warning}`, color: colors.warning, fontSize: 40, fontWeight: 900, letterSpacing: '0.12em', background: colors.bg }}>WRONG</div>
  );
};

/** Scene 1 · A bug card and a hallucination card, both stamped "Wrong", then they pull apart into the title. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const bugAt = beat(scene, 'One is a bug:');
  const halAt = beat(scene, 'The other is');
  const stampAt = beat(scene, 'From the outside');
  const apartAt = beat(scene, 'But you find');
  const titleAt = beat(scene, "Let's go through");
  const apart = interpolate(frame, [apartAt, apartAt + 20], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const fade = 1 - ramp(frame, titleAt - 10, 12);
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 60 + apart * 120, opacity: fade }}>
        <Fade at={bugAt} style={{ position: 'relative' }}>
          <InfoCard title="Bug" body="wrong code" color={BUG_C} width={620} icon={<BugIcon size={110} />} size={64} />
          <Stamp at={stampAt} />
        </Fade>
        <Fade at={halAt} style={{ position: 'relative' }}>
          <InfoCard title="Hallucination" body="confident, and false" color={HAL_C} width={620} icon={<ChatIcon size={110} />} size={64} />
          <Stamp at={stampAt + 6} />
        </Fade>
      </AbsoluteFill>
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <TitleCard title="Two kinds of wrong" align="center" size={120} highlights={[{ word: 'wrong', tone: 'human' }]} />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

/** Scene 2 · A bug is a mistake in the code: the same wrong total, three runs in a row. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const termAt = beat(scene, 'A bug is');
  const r1 = beat(scene, 'Put in a');
  const r2 = beat(scene, 'Put it in');
  const r3 = beat(scene, 'every time.');
  const tagAt = beat(scene, 'Normal code gives');
  const out = 1 - ramp(frame, r1 - 10, 10);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        What a <span style={{ color: BUG_C }}>bug</span> is
      </Appear>
      <AbsoluteFill style={{ top: 170, alignItems: 'center', justifyContent: 'center', opacity: out }}>
        <TermCard term="Bug" definition="A mistake in the code." tone="human" delay={termAt} />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 190, flexDirection: 'column', alignItems: 'center', gap: 44 }}>
        <Fade at={r1} style={{ fontSize: 34, color: colors.muted, fontWeight: 600 }}>Bug: the cart adds the tax twice</Fade>
        <CartRun at={r1 + 8} />
        <CartRun at={r2} />
        <CartRun at={r3} />
        <Fade at={tagAt}>
          <Card color={BUG_C} style={{ fontSize: 40 }}>Same input → same wrong output</Card>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 3 · Reproduce → narrow down → fix the line → add a test. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const steps = [
    { t: 'Reproduce', at: beat(scene, 'You reproduce it.') },
    { t: 'Narrow down', at: beat(scene, 'Then you narrow') },
    { t: 'Fix the line', at: beat(scene, 'You fix that') },
    { t: 'Add a test', at: beat(scene, 'Then you write') },
  ];
  const codeAt = beat(scene, 'until you find');
  const strikeAt = steps[2].at;
  const testAt = steps[3].at + 10;
  const passAt = beat(scene, 'If the bug');
  const stayAt = beat(scene, 'The fix lives');
  const strike = interpolate(frame, [strikeAt, strikeAt + 12], [0, 1], clamp);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        How you fix a bug
      </Appear>
      <AbsoluteFill style={{ top: 120, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {steps.map((s, i) => (
            <Fade key={s.t} at={s.at} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {i > 0 ? <span style={{ fontSize: 40, color: colors.muted }}>→</span> : null}
              <Chip text={s.t} color={BUG_C} size={38} />
            </Fade>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 50, alignItems: 'flex-start' }}>
          <Fade at={codeAt}>
            <div style={{ width: 760, padding: '26px 32px', borderRadius: 22, background: '#0E1530', border: `3px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 34, lineHeight: 1.6 }}>
              <div style={{ color: colors.muted }}>// cart.ts</div>
              <div>
                total = price + tax
                <span style={{ position: 'relative', color: interpolate(strike, [0, 1], [0, 1]) > 0.5 ? colors.muted : colors.warning }}>
                  {' + tax'}
                  <span style={{ position: 'absolute', left: 14, right: 0, top: '52%', height: 4, background: colors.warning, transformOrigin: 'left', scale: `${strike} 1` }} />
                </span>
              </div>
            </div>
          </Fade>
          <Fade at={testAt}>
            <TestCard width={760} size={32} lines={['test("tax added once")', 'expect(total(10)).toBe(10.80)']} state={frame >= passAt ? 'pass' : null} verdict={frame >= stayAt ? 'Stays fixed' : 'Pass'} />
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 4 · A hallucination: the assistant invents a 30-day policy; the real one is 14 days, store credit. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const termAt = beat(scene, "It's when");
  const chatAt = beat(scene, "Ask a shop's");
  const ansAt = beat(scene, 'it might invent');
  const realAt = beat(scene, "doesn't exist.");
  const srcAt = beat(scene, 'OpenAI describes');
  const out = 1 - ramp(frame, chatAt - 10, 10);
  const link = ramp(frame, realAt + 8, 12);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        What a <span style={{ color: HAL_C }}>hallucination</span> is
      </Appear>
      <AbsoluteFill style={{ top: 170, alignItems: 'center', justifyContent: 'center', opacity: out }}>
        <TermCard term="Hallucination" definition="A confident answer that isn't true." tone="ai" delay={termAt} />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <div style={{ width: 720, display: 'flex', flexDirection: 'column', gap: 26 }}>
          <Fade at={chatAt} style={{ alignSelf: 'flex-end' }}>
            <Bubble from="me" text="Can I return this?" width={420} size={38} />
          </Fade>
          <Fade at={ansAt}>
            <Bubble from="ai" text="Yes! You have 30 days for a full refund." width={600} size={38} style={{ border: `3px solid ${link > 0.5 ? colors.warning : HAL_C}` }} />
          </Fade>
          <Fade at={ansAt}>
            <Tag text="Mock-up" />
          </Fade>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 70, height: 6, background: colors.warning, opacity: link }} />
          <Fade at={realAt}>
            <PolicyCard />
          </Fade>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 'auto', bottom: 0, height: 'auto', alignItems: 'center', opacity: ramp(frame, srcAt, 10) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ fontSize: 44, fontWeight: 700 }}>
            “<span style={{ color: HAL_C }}>Plausible</span> but false”
          </div>
          <SourceTag text={SRC.openai} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 5 · Why: token by token, likely words; a guess can score, a blank never does. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const tokAt = beat(scene, 'A model writes');
  const pickAt = beat(scene, "It's built to");
  const testAt = beat(scene, "OpenAI's research");
  const guessAt = beat(scene, 'a guess can');
  const blankAt = beat(scene, 'and a blank');
  const learnAt = beat(scene, 'So models learn');
  const picked = frame >= pickAt;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Why models make things up
      </Appear>
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 90 }}>
        <Fade at={tokAt} style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          <div style={{ fontSize: 56, fontWeight: 700 }}>
            You have <span style={{ display: 'inline-block', minWidth: 120, borderBottom: `4px solid ${HAL_C}`, textAlign: 'center', color: colors.human }}>{picked ? '30' : '___'}</span> days
          </div>
          <ProbBars probs={[{ w: '30', p: 0.46 }, { w: '14', p: 0.31 }, { w: '60', p: 0.12 }]} picked={picked ? '30' : undefined} width={680} size={40} />
          <div style={{ display: 'flex', gap: 16 }}>
            <Tag text="Illustrative" />
            <Fade at={pickAt}>
              <Tag text="Fluent ≠ checked" style={{ color: colors.text, borderColor: colors.text }} />
            </Fade>
          </div>
        </Fade>
        <Fade at={testAt} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 34, color: colors.muted, fontWeight: 700 }}>How models get scored</div>
          <Fade at={guessAt}>
            <Card color={frame >= learnAt ? colors.human : colors.line} width={640} style={{ fontSize: 40 }}>Guess → maybe a point</Card>
          </Fade>
          <Fade at={blankAt}>
            <Card width={640} style={{ fontSize: 40, color: colors.muted }}>Leave blank → zero, for sure</Card>
          </Fade>
          <Fade at={learnAt}>
            <div style={{ fontSize: 40, fontWeight: 800, color: colors.human }}>So models learn to guess</div>
          </Fade>
          <Fade at={testAt + 10}>
            <SourceTag text={SRC.openai} />
          </Fade>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 6 · Answers vary (Video 5): right, right, made up. Save the prompt, answer and model version. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const askAt = beat(scene, 'Ask the same');
  const a2 = beat(scene, 'right twice');
  const a3 = beat(scene, 'made up once.');
  const logAt = beat(scene, "That's why saving");
  const fields = [
    { t: 'prompt', at: beat(scene, 'the prompt,') },
    { t: 'answer', at: beat(scene, 'the answer and') },
    { t: 'model version', at: beat(scene, 'the model version') },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 24 }}>
        It doesn't always repeat <Tag text="Video 5" style={{ fontSize: 26 }} />
      </Appear>
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 90 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Fade at={askAt}>
            <Bubble from="me" text="How long do I have to return this?" width={620} size={34} />
          </Fade>
          <Fade at={askAt + 12}><Verdict ok text="Run 1 · 14 days" /></Fade>
          <Fade at={a2}><Verdict ok text="Run 2 · 14 days" /></Fade>
          <Fade at={a3}><Verdict ok={false} text="Run 3 · 30 days" /></Fade>
          <Fade at={askAt + 12}><Tag text="Mock-up" /></Fade>
        </div>
        <Fade at={logAt}>
          <div style={{ width: 560, padding: '30px 36px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.human}`, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ fontSize: 38, fontWeight: 800, color: colors.human }}>Save what happened</div>
            {fields.map((f) => (
              <div key={f.t} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 38, fontFamily: fonts.mono, opacity: ramp(frame, f.at, 8) }}>
                <span style={{ color: colors.success }}>✓</span> {f.t}
              </div>
            ))}
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · Bug: fix the line. Hallucination: no line to fix; an amber ring draws around the core. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const bugAt = beat(scene, 'With a bug,');
  const halAt = beat(scene, 'With a hallucination,');
  const ringAt = beat(scene, 'You manage them');
  const ring = interpolate(frame, [ringAt, ringAt + 30], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 2 });
  const R = 220;
  const C = 2 * Math.PI * R;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        The biggest difference
      </Appear>
      <AbsoluteFill style={{ top: 160, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 140 }}>
        <Fade at={bugAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
          <div style={{ width: 620, padding: '26px 32px', borderRadius: 22, background: '#0E1530', border: `3px solid ${colors.success}`, fontFamily: fonts.mono, fontSize: 34, lineHeight: 1.6 }}>
            <div style={{ color: colors.muted }}>// cart.ts</div>
            <div style={{ background: `${colors.success}22`, borderRadius: 8, padding: '0 8px' }}>total = price + tax</div>
          </div>
          <div style={{ fontSize: 46, fontWeight: 800, color: colors.success }}>Bug: fix the line</div>
        </Fade>
        <Fade at={halAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ position: 'relative', width: 2 * R + 20, height: 2 * R + 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ModelCore size={250} locked />
            <svg width={2 * R + 20} height={2 * R + 20} style={{ position: 'absolute', inset: 0 }}>
              <circle cx={R + 10} cy={R + 10} r={R} fill="none" stroke={colors.human} strokeWidth={8} strokeDasharray={C} strokeDashoffset={C * (1 - ring)} transform={`rotate(-90 ${R + 10} ${R + 10})`} />
            </svg>
          </div>
          <div style={{ fontSize: 46, fontWeight: 800, color: HAL_C }}>No line to fix</div>
          <div style={{ fontSize: 38, fontWeight: 700, color: colors.human, opacity: ramp(frame, ringAt + 20, 10) }}>Manage the system around it</div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};
