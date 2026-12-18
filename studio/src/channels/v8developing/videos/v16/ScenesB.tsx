import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { StopwatchIcon } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Phase, Pop, Tick } from '../v11/Parts';
import { Big } from '../v13/Parts';
import { ChangeRail, DAY_END, DAY_START, Header, LIME, MID, Person, RailBottom, WorkdayBar } from './Parts';

/** Scene 7 · Change 5: the bottleneck moves. PRs pile up at review; small changes flow through. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const around = beat(scene, 'the slow parts');
  const team = beat(scene, 'A team that');
  const small = beat(scene, 'So smaller changes');
  const clear = beat(scene, 'One clear change');
  const stages = ['Write', 'Review', 'Test', 'Build', 'Deploy'];
  const pile = Math.min(6, Math.max(0, Math.floor((frame - team) / 12)));
  return (
    <Backdrop>
      <Header kicker="CHANGE 5" title="The bottleneck moves" />
      <Phase from={0} to={small} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {stages.map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              {i > 0 ? <Arrow size={44} /> : null}
              <Box text={s} size={38} color={i === 0 ? LIME : frame >= around ? colors.human : colors.line} fill={i === 0 || frame >= around} />
            </div>
          ))}
        </div>
        <Pop at={4}><Chip text="Write: faster" color={LIME} size={32} /></Pop>
        <Pop at={team} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} style={{ opacity: i < pile ? 1 : 0.12, width: 110, height: 70, borderRadius: 10, border: `3px solid ${colors.human}`, background: `${colors.human}22`, fontFamily: fonts.mono, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>PR</div>
            ))}
            <span style={{ fontSize: 34, fontWeight: 800, color: colors.human, marginLeft: 16 }}>waiting for review</span>
          </div>
          <Tag text="Hypothetical: 2× changes, same review speed" style={{ fontSize: 18 }} />
        </Pop>
      </Phase>
      <Phase from={small} style={{ ...MID, flexDirection: 'row', gap: 90 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', opacity: 0.7 }}>
          <div style={{ width: 380, height: 380, borderRadius: 18, border: `4px solid ${colors.warning}`, background: `${colors.warning}18`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            <span style={{ fontSize: 34, fontWeight: 800 }}>One giant PR</span>
            <span style={{ fontSize: 56, fontFamily: fonts.mono, color: colors.success }}>+2,400</span>
          </div>
        </div>
        <Arrow size={60} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {['+80', '+60', '+40'].map((t, i) => (
            <Pop key={t} at={small + 10 + i * 8} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ width: 200, padding: '16px 0', textAlign: 'center', borderRadius: 14, border: `3px solid ${LIME}`, background: `${LIME}22`, fontSize: 40, fontFamily: fonts.mono, fontWeight: 700 }}>{t}</div>
              {['Review', 'Test', 'Roll back'].map((c, j) => (
                <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: ramp(frame, clear + j * 12, 8) }}>
                  <Tick at={clear + j * 12} size={34} />
                  <span style={{ fontSize: 28, fontWeight: 700 }}>{c}</span>
                </div>
              ))}
            </Pop>
          ))}
          <Tag text="Illustration" style={{ alignSelf: 'flex-start', fontSize: 16 }} />
        </div>
      </Phase>
      <RailBottom active={5} />
    </Backdrop>
  );
};

/** Scene 8 · What doesn't change: understand, design, own what ships. The 3 AM call. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const understand = beat(scene, 'You still have');
  const design = beat(scene, 'You still decide');
  const own = beat(scene, 'And you still');
  const night = beat(scene, 'When something breaks');
  const youDo = beat(scene, 'You do.');
  const closer = beat(scene, 'The closer you');
  const last = beat(scene, 'Like we said');
  const card = (title: string, at: number, children: React.ReactNode) => (
    <Pop at={at}>
      <Card color={colors.human} width={520} style={{ height: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 38, fontWeight: 800, color: colors.human, textAlign: 'center' }}>{title}</span>
        {children}
      </Card>
    </Pop>
  );
  return (
    <Backdrop>
      <Header kicker="STILL YOURS" title="What doesn't change" color={colors.human} />
      <Phase from={0} to={closer} style={{ ...MID, flexDirection: 'row', gap: 40, alignItems: 'center' }}>
        {card(
          'Understand the problem',
          understand,
          <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginTop: 30 }}>
            <Person size={120} />
            <span style={{ fontSize: 60, fontWeight: 800, color: colors.muted }}>⇄</span>
            <Person size={120} color={colors.muted} />
          </div>,
        )}
        {card(
          'Design the system',
          design,
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
            {['Where the data lives', 'A slow service', '1 year later'].map((t, i) => (
              <div key={t} style={{ opacity: ramp(frame, design + 12 + i * 14, 8) }}><Chip text={t} color={colors.line} size={30} /></div>
            ))}
          </div>,
        )}
        {card(
          'Own what ships',
          own,
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div style={{ opacity: ramp(frame, night, 8), fontSize: 44, fontFamily: fonts.mono, fontWeight: 800, color: colors.warning }}>3:00 AM · prod is down</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
              <div style={{ opacity: ramp(frame, night, 8) * 0.45 }}><ModelCore size={120} /></div>
              <div style={{ opacity: ramp(frame, youDo, 8) }}><Person size={130} /></div>
            </div>
          </div>,
        )}
      </Phase>
      <Phase from={closer} style={{ ...MID, gap: 50 }}>
        <WorkdayBar from={DAY_END} lime={['Review', 'Test']} amber={['Understand', 'Design', 'Ship']} width={1500} />
        <Big size={52} color={colors.human}>Closer to real consequences → more human</Big>
        <Pop at={last} style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <Chip text="Video 15" color={colors.ai} size={28} />
          <Chip text="AI suggests" color={colors.ai} size={40} />
          <Chip text="People decide" color={colors.human} size={40} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 9 · Early in your career: the trap, the tutor, and the merge rule. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const trap = beat(scene, "and that's a");
  const tutor = beat(scene, 'So use it');
  const yourself = beat(scene, 'and write some');
  const merge = beat(scene, 'And never merge');
  const canMerge = frame >= merge + 40;
  return (
    <Backdrop>
      <Header kicker="EARLY CAREER" title="Understand what you ship" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Person size={150} color={LIME} />
          <Pop at={6}><Chip text="Code faster than you could write it" color={colors.ai} size={34} /></Pop>
          <Pop at={trap}><Chip text="⚠ Shipped, not understood" color={colors.warning} size={34} /></Pop>
        </div>
        <div style={{ display: 'flex', gap: 30 }}>
          <Pop at={tutor}><Box text="Ask it to explain" color={colors.ai} fill size={38} /></Pop>
          <Pop at={yourself}><Box text="Write some yourself first" color={LIME} fill size={38} /></Pop>
        </div>
        <Pop at={merge} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ opacity: ramp(frame, merge + 20, 8), padding: '14px 24px', borderRadius: 18, background: colors.bgRaised, border: `3px solid ${colors.human}`, fontSize: 34, fontWeight: 700 }}>“Here's why each line is there…”</div>
          <div style={{ padding: '16px 34px', borderRadius: 12, border: `3px solid ${canMerge ? colors.success : colors.line}`, background: canMerge ? `${colors.success}33` : colors.bgRaised, fontSize: 38, fontWeight: 800, color: canMerge ? colors.text : colors.muted }}>Merge</div>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 10 · Three habits for this week. */
export const S10: SceneComponent = ({ scene }) => {
  const habits = [beat(scene, 'Before you ask'), beat(scene, 'When the code'), beat(scene, 'And time one')];
  const lines = ["Write “done looks like…” first", "Review it like a new teammate's PR", 'Time one task with AI, one without'];
  return (
    <Backdrop>
      <Header kicker="THIS WEEK" title="Three habits" />
      <Phase from={0} style={{ ...MID, gap: 50 }}>
        <Card color={LIME} width={1300} style={{ display: 'flex', flexDirection: 'column', gap: 30, padding: '34px 44px' }}>
          {lines.map((l, i) => (
            <Pop key={l} at={habits[i]} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <Tick at={habits[i] + 6} size={50} />
              <span style={{ fontSize: 48, fontWeight: 700 }}>{l}</span>
            </Pop>
          ))}
        </Card>
        <Pop at={habits[2] + 20} style={{ display: 'flex', gap: 80 }}>
          {['With AI', 'Without'].map((t) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <StopwatchIcon size={100} color={t === 'With AI' ? LIME : colors.muted} />
              <span style={{ fontSize: 40, fontWeight: 800 }}>{t}: ?</span>
            </div>
          ))}
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 11 · Recap: the change rail ticks, the final workday bar, then the outro. */
export const S11: SceneComponent = ({ scene }) => {
  const items = ['AI makes typing', "You'll read more", 'Checking becomes a', "Feeling fast isn't", 'The bottleneck moves', 'And the core'].map((p) => beat(scene, p));
  const next = beat(scene, 'Next,');
  const lines = ['Describe the work clearly', 'Read more than you write', 'Checking is a habit', "Measure, don't guess", 'Keep changes small', 'Problem, design, shipping: yours'];
  return (
    <Backdrop>
      <Phase from={0} to={next} style={{ top: 0, gap: 34 }}>
        <Big size={64}>What AI changes about the job</Big>
        <ChangeRail tickAt={items.slice(0, 5)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 60px' }}>
          {lines.map((l, i) => (
            <Pop key={l} at={items[i]} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Tick at={items[i] + 4} size={36} />
              <span style={{ fontSize: 36, fontWeight: 700, color: i === 5 ? colors.human : colors.text }}>{l}</span>
            </Pop>
          ))}
        </div>
        <Pop at={items[0]}><WorkdayBar from={DAY_START} to={DAY_END} at={items[0] + 10} lime={['Review', 'Test']} amber={['Understand', 'Design', 'Ship']} width={1500} height={80} size={26} /></Pop>
      </Phase>
      <Sequence from={next} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Outro
            heading="Watch next"
            cards={[
              { title: 'Colleges and Degrees That Teach AI Engineering', comingSoon: true },
              { title: 'Adding an AI Feature to an App You Already Have', image: 'thumbs/thumb-15.png' },
            ]}
            subscribeLine="Subscribe so you don't miss it"
          />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};
