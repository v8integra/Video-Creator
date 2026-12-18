import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, FileIcon } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { LockIcon } from '../v09/Parts';
import { Arrow, Box, Phase, Pop } from '../v11/Parts';
import { Label, Msg, Pane } from '../vMCP/Parts';
import { APP, APP_BEFORE, CASE_IDS, FIXED_LINES, GRADERS, NULL_JUDGE_LINE, WORKFLOW } from './code';
import { CARD_FRAMES, ChapterCard, type Dot, EVAL, Header, JUDGE, MID, mk, NoiseBand, REAL, Roadmap, Scoreboard, Shell } from './Parts';

/** Scene 35 · Chapter 6. The judge saw less than the agent: no tool descriptions. */
export const S35: SceneComponent = ({ scene }) => {
  const evidence = beat(scene, 'The judge grades');
  const half = beat(scene, 'but we only');
  const common = beat(scene, "That's a common");
  const item = (t: string, color: string, dashed = false) => (
    <div style={{ padding: '14px 20px', borderRadius: 14, border: `3px ${dashed ? 'dashed' : 'solid'} ${color}`, fontSize: 30, fontWeight: 700, color: dashed ? colors.muted : colors.text, background: dashed ? 'transparent' : `${color}14` }}>{t}</div>
  );
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={6} title="Fixing the eval, and proving it" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 20, gap: 40 }}>
        <Pop at={CARD_FRAMES}><Header kicker="FIX 1" title="Fix the eval, not the agent" /></Pop>
        <div style={{ display: 'flex', gap: 60 }}>
          <Pop at={evidence}>
            <Card width={620} color={colors.ai} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: colors.ai }}>What the agent saw</div>
              {item('Question', colors.ai)}
              {item('Tool descriptions', colors.human)}
              {item('Tool calls + results', colors.ai)}
            </Card>
          </Pop>
          <Pop at={half}>
            <Card width={620} color={JUDGE} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: JUDGE }}>What the judge saw</div>
              {item('Question', JUDGE)}
              {item('Tool descriptions: missing', colors.warning, true)}
              {item('Tool calls + results', JUDGE)}
              {item('Reply', JUDGE)}
            </Card>
          </Pop>
        </div>
        <Label text="The judge knew less than the model it graded" at={common} color={colors.warning} size={32} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 36 · The fix: app.py records the tool descriptions; the rubric gets them plus one sentence. */
export const S36: SceneComponent = ({ scene }) => {
  const app = beat(scene, 'In the app,');
  const rubric = beat(scene, 'In the rubric,');
  const sentence = beat(scene, 'plus one sentence:');
  const unchanged = beat(scene, 'Nothing about the');
  return (
    <Backdrop>
      <Header kicker="THE FIX" title="Two small changes" />
      <Phase from={0} to={app + 15} style={{ ...MID, gap: 24 }}>
        <Pane file="app.py · before" lines={APP_BEFORE} from={22} to={31} size={22} width={1500} />
      </Phase>
      <Phase from={app + 15} to={rubric} style={{ ...MID, gap: 24 }}>
        <Pane file="app.py · after" lines={APP} from={22} to={33} size={22} width={1500} marks={[mk([29, 30], app + 15, colors.success)]} />
        <Label text="The trace records the tool descriptions" at={app + 25} color={colors.success} size={30} />
      </Phase>
      <Phase from={rubric} style={{ ...MID, gap: 24 }}>
        <Pane file="evals/graders.py · RUBRIC, after" lines={GRADERS} from={46} to={65} size={20} width={1500} marks={[mk([51, 52], rubric + 10, colors.success), mk([63], sentence, colors.success)]} />
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="+ <tool_descriptions>" at={rubric + 10} color={colors.success} size={28} mono />
          <Label text="Repeating a tool description is supported" at={sentence} color={colors.success} size={28} />
          <Label text="Agent: unchanged" at={unchanged} color={colors.human} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** The real baseline as scoreboard rows; the two failing rows flip to green at `fixedAt`. */
const rows = (fixedAt: number) =>
  CASE_IDS.map((c) => {
    const bad = c.id === 'log-decimal' || c.id === 'unknown-client';
    return { label: c.id, bright: true, dots: [0, 1, 2].map((k) => ({ s: bad ? 'f' : 'p', to: bad ? 'p' : undefined, toAt: fixedAt + k * 5 })) as Dot[] };
  });

/** Scene 37 · Rerun: 100%, 10 of 10. Then the guard checks: null 0%, two fake replies caught. */
export const S37: SceneComponent = ({ scene }) => {
  const again = beat(scene, 'Run it again:');
  const worry = beat(scene, 'But a judge');
  const both = beat(scene, 'So we checked');
  const nul = beat(scene, 'The do-nothing agent,');
  const fake = beat(scene, 'one claiming time');
  const total = beat(scene, 'and one with');
  const caught = beat(scene, 'It caught both.');
  const guard = (t: string, at: number) => (
    <Pop at={at} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <CheckMark size={40} />
      <div style={{ fontSize: 30, fontWeight: 700 }}>{t}</div>
    </Pop>
  );
  return (
    <Backdrop>
      <Header kicker="PROVE IT" title="Run it again" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <Scoreboard rows={rows(again + 15)} size={32} labelWidth={300} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: 760, alignItems: 'flex-start' }}>
          <Shell width={760} size={22} tag={REAL} lines={FIXED_LINES.map((t, i) => ({ t, at: again + 10 + i * 6, color: EVAL }))} />
          <Pop at={again + 20} style={{ display: 'flex', gap: 14 }}>
            <Chip text="Before: 80% → After: 100%" color={colors.success} size={28} />
            <Chip text="Every run: 8 → 10" color={colors.success} size={28} />
          </Pop>
          <Label text="Did we just make it lenient?" at={worry} color={colors.warning} size={30} />
          <Pop at={both}><div style={{ fontSize: 28, fontWeight: 800, color: colors.muted, marginTop: 6 }}>Guard checks (real):</div></Pop>
          {guard('Null agent, judge on: 0%', nul)}
          <Pop at={nul + 10}><div style={{ fontFamily: fonts.mono, fontSize: 20, color: colors.muted, marginLeft: 54 }}>{NULL_JUDGE_LINE}</div></Pop>
          {guard('Fake "logged" with no tool call: caught', fake)}
          {guard('Wrong total ("2 hours"): caught', total)}
          <Pop at={caught}><Chip text="It caught both" color={JUDGE} size={30} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 38 · What 100% means: still ±18; saturated → add harder cases; the habit loop. */
export const S38: SceneComponent = ({ scene }) => {
  const noise = beat(scene, 'With thirty runs');
  const saturated = beat(scene, 'And an eval');
  const harder = beat(scene, "That's the signal");
  const habit = beat(scene, "That's the habit:");
  const loop = ['change one thing,', 'run the eval,', 'read the traces,', 'and keep the'].map((p) => beat(scene, p));
  return (
    <Backdrop>
      <Header kicker="BE HONEST" title="What 100% means" />
      <Phase from={0} to={habit} style={{ ...MID, gap: 50 }}>
        <Pop at={noise}><NoiseBand score={100} band={18} at={noise} label="100% ± 18 (30 runs)" width={1400} /></Pop>
        <Label text="These ten cases, handled well. Not perfect." at={noise + 30} color={colors.human} size={32} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Pop at={saturated}>
            <Scoreboard rows={CASE_IDS.slice(0, 4).map((c) => ({ label: c.id, dots: [{ s: 'p' }, { s: 'p' }, { s: 'p' }] as Dot[] }))} size={28} labelWidth={230} badge={{ text: 'Saturated', at: saturated + 10, color: colors.human }} />
          </Pop>
          <Pop at={harder} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Arrow size={60} color={colors.human} />
            <Chip text="Add harder cases" color={colors.human} size={36} />
          </Pop>
        </div>
      </Phase>
      <Phase from={habit} style={{ ...MID, gap: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {['Change one thing', 'Run the eval', 'Read the traces', 'Keep or revert'].map((t, i) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {i ? <Arrow size={50} color={EVAL} /> : null}
              <Pop at={loop[i]}><Box text={t} color={EVAL} size={36} fill /></Pop>
            </div>
          ))}
        </div>
        <Pop at={loop[3] + 10} style={{ fontSize: 36, fontWeight: 700, color: colors.muted }}>↺ only if the evidence backs it up</Pop>
      </Phase>
    </Backdrop>
  );
};

/** A generic pull request check (mock-up, no logo). */
const PrCheck: React.FC<{ at: number }> = ({ at }) => (
  <Pop at={at}>
    <div style={{ width: 600, borderRadius: 18, border: `3px solid ${colors.line}`, background: colors.bgRaised, overflow: 'hidden' }}>
      <div style={{ padding: '12px 20px', background: '#1B2340', fontSize: 24, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 12 }}>
        Pull request #12 · Reword the system prompt
        <Tag text="Example" style={{ marginLeft: 'auto', fontSize: 14, padding: '2px 8px' }} />
      </div>
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {[
          ['evals / pytest', true],
          ['evals / run_evals --min-pass 0.9', true],
        ].map(([t, ok]) => (
          <div key={t as string} style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: fonts.mono, fontSize: 22 }}>
            {ok ? <CheckMark size={28} /> : null}
            {t}
          </div>
        ))}
        <div style={{ fontSize: 20, color: colors.muted }}>Artifacts: eval-results</div>
      </div>
    </div>
  </Pop>
);

/** Scene 39 · Chapter 7. CI: the GitHub Actions workflow. */
export const S39: SceneComponent = ({ scene }) => {
  const every = beat(scene, 'Our GitHub Actions');
  const tests = beat(scene, 'It runs the');
  const then = beat(scene, 'then the eval');
  const fails = beat(scene, 'and fails the');
  const uploaded = beat(scene, 'The results are');
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={7} title="Keeping it running" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 20, flexDirection: 'row', gap: 40 }}>
        <Pane file=".github/workflows/evals.yml" lines={WORKFLOW} size={21} width={1000} at={CARD_FRAMES} marks={[mk([3, 4, 5, 6, 7], every), mk([18], tests, colors.success), mk([19], then, colors.human), mk([19], fails, colors.warning), mk([22, 23, 24, 25, 26], uploaded, JUDGE)]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 640, alignItems: 'flex-start' }}>
          <Label text="Every PR that touches the agent" at={every} color={EVAL} size={28} />
          <Label text="Grader tests first" at={tests} color={colors.success} size={28} />
          <Label text="3 runs per case · below 90% fails" at={fails} color={colors.warning} size={28} />
          <Label text="Results uploaded: read the traces" at={uploaded} color={JUDGE} size={28} />
          <PrCheck at={fails + 10} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 40 · The API key as a repository secret; run only when the agent changes, or less often. */
export const S40: SceneComponent = ({ scene }) => {
  const key = beat(scene, 'so it needs');
  const money = beat(scene, 'And it costs');
  const schedule = beat(scene, "If that's still");
  return (
    <Backdrop>
      <Header kicker="IN PRACTICE" title="Secrets and cost" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <Pane file=".github/workflows/evals.yml" lines={WORKFLOW} from={2} to={23} size={21} width={1040} marks={[mk([20, 21], key, colors.human), mk([3, 4, 5, 6, 7], money, EVAL)]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: 600, alignItems: 'flex-start' }}>
          <Pop at={key} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <LockIcon size={70} color={colors.human} />
            <div style={{ fontSize: 30, fontWeight: 800 }}>Repository secret,<br />never in the code</div>
          </Pop>
          <Label text="Only when the agent changes" at={money} color={EVAL} size={30} />
          <Pop at={schedule} style={{ display: 'flex', gap: 14 }}>
            <Chip text="Nightly" color={colors.muted} size={30} />
            <Chip text="Before a release" color={colors.muted} size={30} />
          </Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 41 · Keep the eval growing: a user report becomes case 11; a saturated case gets harder. */
export const S41: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const report = beat(scene, 'Every time someone');
  const turn = beat(scene, 'turn that request');
  const regression = beat(scene, "It's a regression");
  const harder = beat(scene, 'And when a');
  const count = frame >= turn + 15 ? 11 : 10;
  return (
    <Backdrop>
      <Header kicker="GROW IT" title="Every bug becomes a case" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <Pop at={report}><Msg from="you" text={'"It logged my time to the wrong Rivera matter."'} size={34} /></Pop>
        <Pop at={turn} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Arrow size={50} />
          <div style={{ borderRadius: 16, background: '#0A0F22', border: `3px solid ${colors.success}`, padding: '14px 20px', fontFamily: fonts.mono, fontSize: 22, fontVariantLigatures: 'none' }}>
            <span style={{ color: colors.muted }}>11 </span>
            {'{"id": "rivera-meeting", "tag": "log", "question": "…", "expect_logged": [["M-1045", 30]]}'}
          </div>
          <Tag text="Example" style={{ fontSize: 16 }} />
        </Pop>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <div style={{ fontSize: 60, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: count === 11 ? colors.success : colors.text, scale: String(1 + 0.15 * (count === 11 ? 1 - ramp(frame, turn + 15, 10) : 0)) }}>{`${count} cases`}</div>
          <Label text="A regression test for behavior" at={regression} color={EVAL} size={32} />
        </div>
        <Pop at={harder} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Scoreboard rows={[{ label: 'log-lease', dots: [{ s: 'p' }, { s: 'p' }, { s: 'p' }] }]} size={34} labelWidth={200} />
          <Arrow size={44} color={colors.human} />
          <Chip text="Green for months → make it harder" color={colors.human} size={30} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 42 · When to run it: four triggers; MODEL is one constant. */
export const S42: SceneComponent = ({ scene }) => {
  const triggers = ['a new prompt,', 'a new tool', 'a new model', 'or new settings.'].map((p) => beat(scene, p));
  const big = beat(scene, 'Switching models is');
  const constant = beat(scene, "The app's model");
  return (
    <Backdrop>
      <Header kicker="WHEN TO RUN IT" title="Whenever the AI side changes" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Label text="New prompt" at={triggers[0]} color={colors.human} size={34} />
            <Label text="New tool or description" at={triggers[1]} color={colors.human} size={34} />
          </div>
          <Scoreboard rows={CASE_IDS.slice(0, 5).map((c) => ({ dots: [{ s: 'p' }, { s: 'p' }, { s: 'p' }] as Dot[], label: c.id }))} size={28} labelWidth={220} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Label text="New model version" at={triggers[2]} color={colors.warning} size={34} />
            <Label text="New settings" at={triggers[3]} color={colors.human} size={34} />
          </div>
        </div>
        <Pop at={big}><Chip text="Switching models is the big one" color={colors.warning} size={30} /></Pop>
        <Pop at={constant} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Pane file="app.py" lines={APP} from={8} to={10} size={26} width={1120} marks={[mk([8], constant + 6, colors.warning)]} />
          <Chip text="Swap it, then run the eval" color={colors.warning} size={28} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 43 · Do you need a framework? Not to start: ≈130 lines of plain Python. Then the tools. */
export const S43: SceneComponent = ({ scene }) => {
  const lines = beat(scene, 'Our runner is');
  const grows = beat(scene, 'When the eval');
  const promptfoo = beat(scene, 'open-source tools like');
  const hosted = beat(scene, 'and hosted platforms');
  const console = beat(scene, "Anthropic's Claude Console");
  const same = beat(scene, 'The ideas in');
  return (
    <Backdrop>
      <Header kicker="FRAMEWORKS?" title="Not to start" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <Pop at={lines}>
          <Card width={460} color={EVAL} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: 36 }}>
            <FileIcon size={130} color={EVAL} />
            <div style={{ fontFamily: fonts.mono, fontSize: 32 }}>run_evals.py</div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>≈ 130 lines · plain Python</div>
          </Card>
        </Pop>
        <Pop at={same} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 200, height: 8, borderRadius: 4, background: EVAL }} />
          <div style={{ fontSize: 32, fontWeight: 800, color: EVAL }}>Same ideas</div>
        </Pop>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start' }}>
          <Pop at={grows}><div style={{ fontSize: 28, color: colors.muted, fontWeight: 700 }}>When you need dashboards and history:</div></Pop>
          <Pop at={promptfoo} style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Box text="promptfoo" size={36} /><span style={{ fontSize: 24, color: colors.muted }}>open source</span></Pop>
          <Pop at={hosted} style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Box text="Braintrust" size={36} /><Box text="LangSmith" size={36} /><span style={{ fontSize: 24, color: colors.muted }}>hosted</span></Pop>
          <Pop at={console} style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Box text="Claude Console" size={36} /><span style={{ fontSize: 24, color: colors.muted }}>evaluation tools</span></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 44 · Recap: the roadmap ticks, the full green scoreboard, one chip per line. */
export const S44: SceneComponent = ({ scene }) => {
  const steps: [string, string, number][] = [
    ['Decide what working', 'Define "working" first', 2],
    ['Grade the outcome,', 'Outcome, not path · end state', 2],
    ['Test both directions:', 'Both directions', 2],
    ['Give every run', 'Fresh data · save traces', 3],
    ['Use code graders', 'Code graders + a rubric judge', 3],
    ['Test the eval', 'Null fails · stand-in passes', 4],
    ['Run each case', 'Several runs · respect the noise', 5],
    ['Read failing traces', 'Read traces before scores', 5],
    ['Change one thing', 'One change · prove it', 6],
    ['And run it', 'Run it in CI', 7],
  ];
  const ats = steps.map(([p]) => beat(scene, p));
  const ticks = [1, 2, 3, 4, 5, 6, 7].map((ch) => (ch === 1 ? ats[0] : Math.max(...steps.map(([, , c], i) => (c === ch ? ats[i] : 0))) + 10));
  return (
    <Backdrop>
      <Header kicker="RECAP" title="Everything in one minute" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <Roadmap all ticks={ticks} size={24} width={1720} />
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <Scoreboard rows={CASE_IDS.map(() => ({ dots: [{ s: 'p' }, { s: 'p' }, { s: 'p' }] as Dot[] }))} size={30} gap={12} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 16 }}>
            {steps.map(([, t], i) => (
              <Pop key={t} at={ats[i]}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderRadius: 14, border: `3px solid ${EVAL}`, background: `${EVAL}14`, fontSize: 28, fontWeight: 700 }}>
                  <span style={{ color: EVAL, fontWeight: 800, width: 34 }}>{i + 1}</span>
                  {t}
                </div>
              </Pop>
            ))}
          </div>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 45 · Code in the description; outro: MCP From Zero (out) and Claude Code From Zero (next). */
export const S45: SceneComponent = ({ scene }) => {
  const next = beat(scene, 'Next in this');
  return (
    <Backdrop>
      <Phase from={0} to={next} style={{ top: 0, gap: 30 }}>
        <div style={{ fontSize: 50, fontWeight: 800 }}>All the code, linked in the description</div>
        <div style={{ display: 'flex', gap: 14 }}>
          {['app.py', 'matters_server.py', 'cases.jsonl', 'graders.py', 'run_evals.py'].map((f, i) => <Label key={f} text={f} at={8 + i * 5} color={EVAL} size={30} mono />)}
        </div>
        <Tag text="All data is made up" style={{ fontSize: 18 }} />
      </Phase>
      <Sequence from={next} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Outro
            heading="Watch next"
            cards={[
              { title: 'MCP From Zero', image: 'thumbs/thumb-mcp.png' },
              { title: 'Claude Code From Zero', comingSoon: true },
            ]}
            subscribeLine="Subscribe so you don't miss it"
          />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};
