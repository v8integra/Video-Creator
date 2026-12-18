import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { AppShot, DiffStat, NoteCard, PromptCard, SliceStrip, TestCounter } from '../../components/BuildRecap';
import { Callout } from '../../components/Callout';
import { CheckMark } from '../../components/Icons';
import { LowerThird } from '../../components/LowerThird';
import { Outro } from '../../components/Outro';
import { PlanPeek } from '../../components/PlanPeek';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, fonts, type } from '../../theme';
import { Chip } from '../b00/ScenesA';
import { slice, SLICE_TITLES, SLICES, TIP_PLAN } from './tipPlan';

const B = 'build/build-test';
const PLAN = 'tip-calculator-plan.md';
// Boxes in the app's CSS pixels (480 × 900), measured from the captured screenshots.
const SHARE_LINE_4 = { x: 16, y: 540, w: 448, h: 72 };
const SHARE_LINE_5 = { x: 16, y: 582, w: 448, h: 72 };
const SHARE_EVEN_6 = { x: 16, y: 584, w: 448, h: 42 };
const FOCUS_18 = { x: 196, y: 216, w: 88, h: 58 };

const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 60, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, flex: 1, ...style }}>{children}</div>
);

/** Slices lit so far, with the current one in amber. */
const strip = (upTo: number, at: (n: number) => number = () => 0) => <SliceStrip titles={SLICE_TITLES} lit={SLICES.slice(0, upTo).map((s) => ({ n: s.n, at: at(s.n) }))} current={upTo} />;

/** Scene 1 · The finished app, and the build in three numbers. */
export const S01: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 110 }}>
      <AppShot height={860} shots={[{ src: `${B}/slice-6/clip.mp4`, at: 0, clipFrames: 194, holdSrc: `${B}/slice-6/keep-even.png` }]} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, width: 820 }}>
        <Appear at={0} style={{ fontSize: type.headline, fontWeight: 700, lineHeight: 1.05 }}>Tip Calculator</Appear>
        <Appear at={beat(scene, 'I built it')} style={{ fontSize: type.subtitle, color: colors.muted }}>
          Built with Claude Code, from a plan
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start' }}>
          <Appear at={beat(scene, 'six small slices')}><Chip size={36}>6 slices</Chip></Appear>
          <Appear at={beat(scene, 'about thirty-seven minutes')}><Chip size={36} color={colors.ai}>37 minutes</Chip></Appear>
          <Appear at={beat(scene, 'three words long')}><Chip size={36} color={colors.success}><span style={{ fontFamily: fonts.mono }}>"Build slice 2"</span></Chip></Appear>
        </div>
      </div>
    </AbsoluteFill>
  </Backdrop>
);

/** Scene 2 · Same plan as Build-Along #0, now built. Everything shown is real. */
export const S02: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 90 }}>
      <PlanPeek file={PLAN} sections={TIP_PLAN} width={960} height={780} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-start' }}>
        <Appear at={beat(scene, 'Same plan')} style={{ fontSize: type.subtitle, fontWeight: 700 }}>Same plan, now built.</Appear>
        <Appear at={beat(scene, 'my real prompts')}><Chip size={36}>Real prompts</Chip></Appear>
        <Appear at={beat(scene, 'the real commits')}><Chip size={36} color={colors.ai}>Real commits</Chip></Appear>
        <Appear at={beat(scene, 'the notes I wrote')}><Chip size={36} color={colors.success}>My notes per slice</Chip></Appear>
      </div>
    </AbsoluteFill>
    <LowerThird label="Build-Along · Tip Calculator" delay={10} />
  </Backdrop>
);

/** Scene 3 · Goal, must-haves, not in this version. */
export const S03: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <PlanPeek
        file={PLAN}
        sections={TIP_PLAN}
        width={1300}
        height={840}
        focus={[
          { section: 'Goal', at: beat(scene, 'The goal') },
          { section: 'Must have', at: beat(scene, 'Five must-haves') },
          { section: 'Not in this version', at: beat(scene, "what's not in this version") },
        ]}
        glow={[{ line: "it shows each person's share with tip in a few taps.", at: beat(scene, 'for people splitting') }]}
      />
    </AbsoluteFill>
    <LowerThird label="The plan" delay={8} />
  </Backdrop>
);

/** Scene 4 · The money rules, and the test case that proves them. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const sumAt = beat(scene, 'some people pay one cent more');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <PlanPeek
          file={PLAN}
          sections={TIP_PLAN}
          from="Not in this version"
          width={1000}
          height={800}
          focus={[{ section: 'Tricky rules: money', at: 0 }]}
          glow={[
            { line: '- All math in whole cents, never decimal dollars', at: beat(scene, 'All the math happens') },
            { line: '- $100.00 at 15% split 3 ways → $38.34, $38.33, $38.33', at: beat(scene, 'The plan lists') },
          ]}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 34, width: 600 }}>
          <Appear at={beat(scene, 'whole cents')} style={{ fontFamily: fonts.mono, fontSize: 44 }}>
            $115.00 → <span style={{ color: colors.success }}>11500</span> cents
          </Appear>
          <Appear at={sumAt} style={{ fontFamily: fonts.mono, fontSize: 40, lineHeight: 1.5 }}>
            {['$38.34', '$38.33', '$38.33'].map((v, i) => (
              <div key={i} style={{ opacity: ramp(frame, sumAt + i * 8, 8) }}>{i ? '+ ' : '  '}{v}</div>
            ))}
            <div style={{ borderTop: `3px solid ${colors.line}`, marginTop: 8, paddingTop: 8, display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(frame, sumAt + 30, 10) }}>
              = $115.00 <CheckMark size={44} />
            </div>
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 5 · Slice 1: the kickoff prompt and a blank page. */
export const S05: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'column', gap: 50 }}>
      {strip(1)}
      <Row gap={80} style={{ justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <PromptCard from="me" label="My first prompt" width={1000} size={32} delay={beat(scene, 'My first prompt')} text={'Read the whole plan in tip-calculator-plan.md and the rules in CLAUDE.md. Then build slice 1 only, and stop for my review.'} highlight="build slice 1 only, and stop" highlightAt={beat(scene, 'build slice one only')} />
          <Appear at={beat(scene, 'It set up')} style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {['Vite', 'React', 'TypeScript', 'Vitest'].map((t) => <Chip key={t} color={colors.ai}>{t}</Chip>)}
          </Appear>
        </div>
        <AppShot height={700} delay={beat(scene, 'a blank page')} shots={[{ src: `${B}/slice-1/blank.png`, at: 0 }]} />
      </Row>
    </AbsoluteFill>
    <LowerThird label="Six slices" delay={8} />
  </Backdrop>
);

/** Scene 6 · The /checkpoint command: tests, note, commit, tag. */
export const S06: SceneComponent = ({ scene }) => {
  const steps = [
    { text: 'Run the tests', at: beat(scene, 'it runs the tests') },
    { text: 'Write my note to build-log.md', at: beat(scene, 'writes my note') },
    { text: 'Commit the slice', at: beat(scene, 'commits the slice') },
    { text: 'Tag it slice-1', at: beat(scene, 'and tags it') },
  ];
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'column', gap: 50 }}>
        {strip(1)}
        <Row gap={70} style={{ justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: 760 }}>
            <PromptCard from="me" label="My command" width={760} size={30} text={`/checkpoint 1 "${slice(1).note}"`} />
            {steps.map((s, i) => (
              <Appear key={i} at={s.at} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 36, fontWeight: 600 }}>
                <span style={{ fontFamily: fonts.mono, color: colors.human, width: 40 }}>{i + 1}</span> {s.text}
              </Appear>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-start' }}>
            <NoteCard slice={1} title={slice(1).title} note={slice(1).note} width={860} delay={steps[1].at + 6} />
            <Appear at={steps[3].at + 4} style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: fonts.mono, fontSize: 30 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: colors.success }} />
              {slice(1).commit} <Chip color={colors.success}>tag: slice-1</Chip>
            </Appear>
            <Appear at={beat(scene, 'That log is how')}><Chip size={34}>The build log → this episode</Chip></Appear>
          </div>
        </Row>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · Slice 2: three-word prompt, money functions, 19 tests. */
export const S07: SceneComponent = ({ scene }) => {
  const files = slice(2).files.filter((f) => f.file.startsWith('src/')).map((f) => ({ file: f.file.replace('src/lib/', ''), add: f.add }));
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'column', gap: 60 }}>
        {strip(2)}
        <Row gap={90} style={{ justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 50 }}>
            <PromptCard from="me" width={640} size={48} typed delay={beat(scene, 'My whole prompt')} text="Build slice 2" />
            <Appear at={beat(scene, 'The plan already said')} style={{ fontSize: 34, color: colors.muted }}>The plan already says what to build.</Appear>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 50, alignItems: 'flex-start' }}>
            <DiffStat files={files} delay={beat(scene, 'Claude wrote')} width={820} />
            <TestCounter delay={beat(scene, 'nineteen tests')} steps={[{ value: 0, at: 0 }, { value: slice(2).testsPassed, at: beat(scene, 'All nineteen passed') }]} />
          </div>
        </Row>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 8 · Slices 3 and 4: the form, then the result card with the uneven split. */
export const S08: SceneComponent = ({ scene }) => {
  const resultAt = beat(scene, 'and then the result card');
  const addsAt = beat(scene, 'That adds up');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'column', gap: 40 }}>
        {strip(4, (n) => (n === 4 ? resultAt : 0))}
        <Row gap={100} style={{ justifyContent: 'center' }}>
          <AppShot
            height={740}
            shots={[
              { src: `${B}/slice-3/filled.png`, at: 0 },
              { src: `${B}/slice-4/clip.mp4`, at: resultAt, clipFrames: 146, holdSrc: `${B}/slice-4/uneven.png` },
            ]}
            glow={[{ ...SHARE_LINE_4, at: beat(scene, 'one person paying') }]}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 44, alignItems: 'flex-start' }}>
            <TestCounter steps={[{ value: 19, at: 0 }, { value: slice(3).testsPassed, at: beat(scene, 'the people stepper') }, { value: slice(4).testsPassed, at: resultAt + 10 }]} />
            <Appear at={beat(scene, 'A hundred dollars')} style={{ fontFamily: fonts.mono, fontSize: 40, lineHeight: 1.6 }}>
              $100.00 + 15% = $115.00
              <br />
              <span style={{ color: colors.success }}>$38.34</span> + $38.33 + $38.33
            </Appear>
            <Appear at={addsAt} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 700 }}>
              <CheckMark size={50} /> Adds up to exactly $115.00
            </Appear>
          </div>
        </Row>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 9 · Slice 5: Claude finds a case the plan didn't cover, and asks. */
export const S09: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'column', gap: 40 }}>
      {strip(5)}
      <Row gap={80} style={{ justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <Appear at={beat(scene, 'ask instead of guessing')} style={{ fontSize: 34, color: colors.muted }}>
            The plan: <span style={{ color: colors.text, fontWeight: 700 }}>"ask instead of guessing"</span>
          </Appear>
          <PromptCard
            from="claude"
            label="Claude · end of slice 5"
            width={1000}
            size={30}
            delay={beat(scene, 'It found a case')}
            text={'One thing to decide: with rounding on, the shares can still differ. For example, $40.01 split 2 ways becomes "1 person pays $21.00, 1 pays $20.00", because the extra cent pushes one share into the next dollar. The plan doesn\'t cover this case, so I kept the shares exact.'}
            highlight="The plan doesn't cover this case"
            highlightAt={beat(scene, 'It kept the exact math')}
          />
        </div>
        <AppShot height={720} delay={beat(scene, 'two people can end up')} shots={[{ src: `${B}/slice-5/dollar-gap.png`, at: 0 }]} glow={[{ ...SHARE_LINE_5, at: beat(scene, 'one extra cent') }]} />
      </Row>
    </AbsoluteFill>
    <LowerThird label="Where it got interesting" delay={8} />
  </Backdrop>
);

/** Scene 10 · My checkpoint note turns into a product decision. */
export const S10: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'column', gap: 40 }}>
      {strip(5)}
      <Row gap={80} style={{ justifyContent: 'center' }}>
        <AppShot height={720} shots={[{ src: `${B}/slice-5/dollar-gap.png`, at: 0 }]} glow={[{ ...SHARE_LINE_5, at: 0, until: beat(scene, 'my checkpoint note') }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'flex-start' }}>
          <NoteCard slice={5} title={slice(5).title} width={980} delay={beat(scene, 'my checkpoint note')} note="When rounding up, we are seeing that there is a full dollar change. … Add an option for the user to keep all amounts even." />
          <Appear at={beat(scene, 'mine to make')}><Chip size={40} solid>My decision, not the AI's</Chip></Appear>
        </div>
      </Row>
    </AbsoluteFill>
  </Backdrop>
);

/** Scene 11 · One short prompt: "Keep all shares even", with four new tests. */
export const S11: SceneComponent = ({ scene }) => {
  const onAt = beat(scene, 'Turn it on');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'column', gap: 40 }}>
        {strip(5)}
        <Row gap={80} style={{ justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 44, alignItems: 'flex-start' }}>
            <PromptCard from="me" width={900} size={34} typed delay={0} text="Add the keep-all-amounts-even option from my note" />
            <TestCounter delay={beat(scene, 'four new tests')} steps={[{ value: slice(5).testsPassed, at: 0 }, { value: 38, at: beat(scene, 'four new tests') + 6 }]} />
            <Appear at={beat(scene, 'The extra tip goes')} style={{ fontFamily: fonts.mono, fontSize: 40 }}>
              Extra tip: $0.99 → <span style={{ color: colors.human }}>$1.99</span>
            </Appear>
          </div>
          <AppShot
            height={720}
            shots={[
              { src: `${B}/slice-6/keep-off.png`, at: 0 },
              { src: `${B}/slice-6/keep-even.png`, at: onAt },
            ]}
            glow={[{ ...SHARE_EVEN_6, at: beat(scene, 'everyone pays') }]}
          />
        </Row>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · What I'd do differently: update the plan first. */
export const S12: SceneComponent = ({ scene }) => {
  const ghostAt = beat(scene, 'the plan never got updated');
  const GHOST = '+ Keep all shares even   ← never added';
  const sections = TIP_PLAN.map((sec) => (sec.title === 'Must have' ? { ...sec, lines: [...sec.lines, GHOST] } : sec));
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <div style={{ opacity: 1 }}>
          <PlanPeek file={PLAN} sections={sections} from="Goal" width={940} height={800} focus={[{ section: 'Must have', at: 0 }]} glow={[{ line: GHOST, at: ghostAt }]} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 36, alignItems: 'flex-start', width: 700 }}>
          <Appear at={beat(scene, "here's what I'd do differently")} style={{ fontSize: type.subtitle, fontWeight: 700 }}>What I'd do differently</Appear>
          <Appear at={beat(scene, 'It also landed')}><Chip color={colors.warning}>Landed in the slice 6 commit</Chip></Appear>
          <Appear at={beat(scene, 'the shared memory')}><Chip color={colors.ai}>The plan = shared memory</Chip></Appear>
          <Callout text="Update the plan first, then build it." delay={beat(scene, 'So when a decision')} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Slice 6: polish, and the Enter-key check that wasn't a bug. */
export const S13: SceneComponent = ({ scene }) => {
  const askAt = beat(scene, 'I found that pressing Enter');
  const replyAt = beat(scene, 'It explained');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'column', gap: 40 }}>
        {strip(6)}
        <Row gap={80} style={{ justifyContent: 'center' }}>
          <AppShot height={720} shots={[{ src: `${B}/slice-6/focus.png`, at: 0 }]} glow={[{ ...FOCUS_18, at: beat(scene, 'focus rings'), until: askAt }]} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30, paddingTop: 10 }}>
            <PromptCard from="me" width={1000} size={28} delay={askAt} text="One issue I found in manual testing. When tabbing to the checkbox, hitting enter does not check the box. It must be checked by clicking. Lets check this." />
            <PromptCard from="claude" width={1000} size={28} delay={replyAt} text="On a checkbox, Space toggles it and Enter doesn't. That's the standard behavior in every browser, and screen-reader users expect it." highlight="Space toggles it and Enter doesn't" highlightAt={replyAt + 20} />
            <Appear at={beat(scene, 'Not every surprise')}><Chip size={36} color={colors.success}>Not every surprise is a bug</Chip></Appear>
          </div>
        </Row>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 14 · Shipped: six tagged slices, 38 tests, about 37 minutes. */
export const S14: SceneComponent = ({ scene }) => {
  const logAt = beat(scene, 'every slice committed');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'column', gap: 50 }}>
        {strip(6)}
        <Row gap={90} style={{ justifyContent: 'center', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
            <Appear at={beat(scene, 'Six slices')}><Chip size={40}>6 slices</Chip></Appear>
            <Appear at={beat(scene, 'thirty-eight passing tests')}><Chip size={40} color={colors.success}>38 tests passing</Chip></Appear>
            <Appear at={beat(scene, 'about thirty-seven minutes')}><Chip size={40} color={colors.ai}>About 37 minutes</Chip></Appear>
            <Appear at={beat(scene, 'My job was')} style={{ fontSize: 36, color: colors.muted, maxWidth: 620, lineHeight: 1.4, marginTop: 20 }}>
              My job: <span style={{ color: colors.human, fontWeight: 700 }}>review, test by hand, decide.</span>
            </Appear>
          </div>
          <div style={{ width: 880, borderRadius: 18, background: colors.bgRaised, border: `3px solid ${colors.line}`, padding: '24px 30px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 24, color: colors.muted }}>git log --oneline</div>
            {[...SLICES].reverse().map((s, i) => (
              <Appear key={s.n} at={logAt + i * 5} style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: fonts.mono, fontSize: 28 }}>
                <span style={{ color: colors.human }}>{s.commit}</span>
                <span style={{ color: colors.success }}>(slice-{s.n})</span>
                <span>{s.subject}</span>
              </Appear>
            ))}
          </div>
        </Row>
      </AbsoluteFill>
      <LowerThird label="Shipped" delay={8} />
    </Backdrop>
  );
};

/** Scene 15 · Up next. */
export const S15: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro heading="Up next" cards={[{ title: 'Build-Along #1 · Habit Tracker With Streaks', comingSoon: true }]} subscribeLine="Subscribe so you don't miss it" />
    </AbsoluteFill>
  </Backdrop>
);
