import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Phase, Pop, Tick } from '../v11/Parts';
import { Big } from '../v13/Parts';
import { APP_ADDED, CASES, CHECK_PY, CHECK_RUN, LOG_LINES, TEMPLATE_ADDED } from './code';
import { AppMap, Avatar, BookingForm, CodePane, EmailCard, EXAMPLE, Header, LIST, MID, RailBottom, ROSE, runColor, SRC, StepRail, Switch, Terminal } from './Parts';

/** Scene 8 · Step 5: wire it in. The app.py diff, the template block, the switch. Changed: 0 existing parts. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const route = beat(scene, 'One new route,');
  const button = beat(scene, 'one button,');
  const setting = beat(scene, 'and a setting');
  const whole = beat(scene, "That's the whole");
  const stay = beat(scene, 'The booking list,');
  const diff = ['… existing imports and routes unchanged …', ...APP_ADDED.slice(6)];
  return (
    <Backdrop>
      <Header kicker="STEP 5" title="Wire it in" />
      <Phase from={0} to={whole} style={{ ...MID, flexDirection: 'row', gap: 30, alignItems: 'center' }}>
        <CodePane file="app.py" lines={diff} plus width={1050} size={22} every={1} hl={[1, 4]} hlAt={[setting, route]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
          <Pop at={button}><CodePane file="templates/new_booking.html" lines={TEMPLATE_ADDED} plus width={620} size={18} every={1} at={button} /></Pop>
          <Pop at={setting}><Switch on={frame >= setting + 15} size={34} /></Pop>
        </div>
      </Phase>
      <Phase from={whole} style={{ ...MID, gap: 40 }}>
        <Big size={64}>That's the whole change</Big>
        <AppMap newAt={[whole, whole + 6, whole + 12, whole + 18]} pulseAt={stay} counterAt={stay + 10} scale={1.25} />
      </Phase>
      <RailBottom active={5} />
    </Backdrop>
  );
};

/** Scene 9 · Step 6: your history is the test set. Past emails + what staff typed → check.py → 20/20 (Example output). */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const adv = beat(scene, 'And here, an');
  const every = beat(scene, 'Every past booking');
  const script = beat(scene, 'A small script');
  const prints = beat(scene, 'It prints pass');
  const twenty = beat(scene, 'Start with twenty.');
  const v6 = beat(scene, "It's the eval");
  return (
    <Backdrop>
      <Header kicker="STEP 6" title="Check the answers with your own history" />
      <Phase from={0} to={script} style={{ ...MID, gap: 30 }}>
        <Pop at={adv}><Big size={54} color={ROSE}>You already have the right answers</Big></Pop>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {CASES.map((c, i) => (
            <div key={c.booking.name} style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: ramp(frame, every + i * 10, 8) }}>
              <EmailCard from={c.booking.name} when={c.today} body={c.email} width={760} size={22} />
              <Arrow size={40} />
              <div style={{ padding: '12px 18px', borderRadius: 12, border: `3px solid ${colors.human}`, background: `${colors.human}14`, fontFamily: fonts.mono, fontSize: 22, lineHeight: 1.4 }}>
                {`${c.booking.name} · ${c.booking.date}`}
                <br />
                {`${c.booking.time} · party of ${c.booking.party_size}`}
              </div>
              <Chip text="typed by staff" color={colors.human} size={20} />
            </div>
          ))}
        </div>
        <Pop at={every + 40}><Chip text="past_bookings.json · 3 of 20 shown" color={colors.line} size={26} mono /></Pop>
      </Phase>
      <Phase from={script} style={{ ...MID, flexDirection: 'row', gap: 40 }}>
        <CodePane file="check.py" lines={CHECK_PY} width={1090} size={18} every={1} at={script} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Terminal width={540} size={26} lines={CHECK_RUN.map((t, i) => ({ t, at: prints + i * 8, color: runColor(t) }))} />
          <Pop at={prints}><Tag text={EXAMPLE} /></Pop>
          <Pop at={twenty}><Chip text="Start with twenty" color={ROSE} size={30} /></Pop>
          <Pop at={v6}><Chip text="Video 6 · evals, with your own data" color={colors.ai} size={28} /></Pop>
        </div>
      </Phase>
      <RailBottom active={6} />
    </Backdrop>
  );
};

/** Scene 10 · Reading a failure: fix the prompt, or an honestly unclear email ("next Friday" sent on a Monday). */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const prompt = beat(scene, 'Sometimes the prompt');
  const unclear = beat(scene, 'Sometimes the email');
  const next = beat(scene, 'sent on a');
  const ask = beat(scene, 'and your staff');
  const show = beat(scene, 'Those cases show');
  const jordan = CASES[2];
  const day = (d: number, label: string) => (
    <div style={{ width: 170, borderRadius: 14, border: `3px solid ${ROSE}`, background: colors.bgRaised, overflow: 'hidden', textAlign: 'center' }}>
      <div style={{ background: ROSE, color: colors.bg, fontSize: 22, fontWeight: 800, padding: 4 }}>Fri · Nov</div>
      <div style={{ fontSize: 64, fontWeight: 800 }}>{d}</div>
      <div style={{ fontSize: 20, color: colors.muted, paddingBottom: 6 }}>{label}</div>
    </div>
  );
  return (
    <Backdrop>
      <Header kicker="STEP 6" title="When a case fails, read it" />
      <Phase from={0} style={{ ...MID, gap: 34 }}>
        <div style={{ display: 'flex', gap: 30 }}>
          <Pop at={prompt}><Chip text="Fix the prompt" color={colors.ai} size={34} /></Pop>
          <Pop at={unclear}><Chip text="Or: the email is unclear" color={colors.human} size={34} /></Pop>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, opacity: ramp(frame, unclear + 10, 8) }}>
          <EmailCard from={jordan.booking.name} when="Sent Mon 9 Nov" body={jordan.email} width={640} size={30} color={ROSE} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: ramp(frame, next, 8) }}>
            {day(13, 'this week?')}
            <span style={{ fontSize: 80, fontWeight: 900, color: ROSE }}>?</span>
            {day(20, 'next week?')}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <Pop at={ask}><Chip text="A person would ask the guest" color={colors.human} size={32} /></Pop>
          <Pop at={show}><Chip text="Show these to a person" color={ROSE} size={32} /></Pop>
        </div>
        <Tag text="Illustrative example" />
      </Phase>
      <RailBottom active={6} />
    </Backdrop>
  );
};

/** Scene 11 · Step 7: ship it small. One staff member, a log, an edit meter, and the off switch. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const one = beat(scene, 'Turn it on');
  const log = beat(scene, 'Log every call,');
  const fix = beat(scene, 'If they fix');
  const keep = beat(scene, 'And keep that');
  const off = beat(scene, 'switch it off,');
  return (
    <Backdrop>
      <Header kicker="STEP 7" title="Ship it small" />
      <Phase from={0} to={keep} style={{ ...MID, gap: 36 }}>
        <div style={{ display: 'flex', gap: 24 }}>
          {[0, 1, 2, 3, 4].map((i) => <Avatar key={i} lit={i === 0 && frame >= one} size={100} />)}
        </div>
        <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          <Pop at={log}>
            <Terminal title="app log (mock-up)" width={640} size={26} lines={LOG_LINES.map((t, i) => ({ t, at: log + i * 8, color: t.endsWith('False') ? colors.warning : colors.text }))} />
          </Pop>
          <Pop at={log + 30}>
            <Card color={ROSE} width={560} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span style={{ fontSize: 30, fontWeight: 800 }}>Did staff edit the fields?</span>
              <div style={{ height: 34, borderRadius: 10, background: colors.bg, border: `2px solid ${colors.line}`, overflow: 'hidden' }}>
                <div style={{ width: `${70 * ramp(frame, log + 40, 30)}%`, height: '100%', background: `${colors.success}88` }} />
              </div>
              <span style={{ fontSize: 24, color: colors.muted }}>Saved without edits (illustrative)</span>
            </Card>
          </Pop>
        </div>
        <Pop at={fix}><Chip text="Most fixed by hand? Not helping yet." color={colors.human} size={32} /></Pop>
      </Phase>
      <Phase from={keep} style={{ ...MID, gap: 36 }}>
        <Switch on={frame < off + 10} size={48} />
        <Pop at={off + 14}><BookingForm width={900} note="Back to typing · nothing lost" /></Pop>
      </Phase>
      <RailBottom active={7} />
    </Backdrop>
  );
};

/** Scene 12 · What it costs: ≈500 in, ≈50 out, Haiku 5.5 list price → under ten cents per 1,000 emails. */
export const S12: SceneComponent = ({ scene }) => {
  const out = beat(scene, 'and the answer');
  const price = beat(scene, "At Haiku's list");
  const cheap = beat(scene, "That's cheap enough");
  return (
    <Backdrop>
      <Header kicker="COST" title="What does it cost?" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Pop at={6}><Chip text="≈ 500 tokens in" color={colors.human} size={38} /></Pop>
          <Arrow size={50} />
          <ModelCore size={130} />
          <Arrow size={50} />
          <Pop at={out}><Chip text="≈ 50 tokens out" color={colors.ai} size={38} /></Pop>
        </div>
        <Pop at={price} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Card color={colors.ai} style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 36 }}>
            <span style={{ fontWeight: 800 }}>Claude Haiku 5.5</span>
            <span style={{ fontFamily: fonts.mono, fontSize: 30 }}>$0.10 / 1M in · $0.50 / 1M out</span>
            <Tag text={LIST} style={{ alignSelf: 'flex-start' }} />
          </Card>
          <Card color={ROSE} style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 36, alignItems: 'center' }}>
            <span style={{ fontWeight: 700 }}>1,000 emails</span>
            <span style={{ fontSize: 72, fontWeight: 800, color: ROSE }}>≈ $0.075</span>
            <Tag text="Mock-up receipt" />
          </Card>
          <Chip text="Video 12" color={colors.ai} size={26} />
        </Pop>
        <Pop at={cheap}><Big size={50} color={colors.success}>Cheap enough to test freely</Big></Pop>
        <SourceTag text={SRC.pricing} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 13 · Recap: the step rail ticks, the app map, then the outro. */
export const S13: SceneComponent = ({ scene }) => {
  const items = ['Pick one small', 'Let the AI', 'Call the model', 'Plan for failure,', 'Test it with', 'And ship it'].map((p) => beat(scene, p));
  const next = beat(scene, 'Next,');
  const ticks = [items[0], items[1], items[2], items[3], items[3] + 15, items[4], items[5]];
  const lines = ['Pick one small manual job', 'AI suggests, people decide', 'Call the model from your server', 'Plan for failure: never worse', 'Test with your own history', 'Ship it small'];
  return (
    <Backdrop>
      <Phase from={0} to={next} style={{ top: 0, gap: 34 }}>
        <Big size={68}>Add one AI feature, safely</Big>
        <StepRail tickAt={ticks} width={1640} size={24} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 60px' }}>
          {lines.map((l, i) => (
            <Pop key={l} at={items[i]} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Tick at={items[i] + 4} size={36} />
              <span style={{ fontSize: 36, fontWeight: 700 }}>{l}</span>
            </Pop>
          ))}
        </div>
        <Pop at={items[5] + 20}><AppMap newAt={[0, 0, 0, 0]} counterAt={items[5] + 30} scale={0.85} /></Pop>
      </Phase>
      <Sequence from={next} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Outro
            heading="Watch next"
            cards={[
              { title: "What AI Actually Changes About a Software Engineer's Job", comingSoon: true },
              { title: 'What Companies Actually Want From AI Engineers', image: 'thumbs/thumb-14.png' },
            ]}
            subscribeLine="Subscribe so you don't miss it"
          />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};
