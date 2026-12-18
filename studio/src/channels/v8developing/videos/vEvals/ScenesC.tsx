import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { AlertIcon, CheckMark, CrossMark } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { Arrow, Phase, Pop } from '../v11/Parts';
import { JsonCard, Label, Msg, Pane, TEAL, ToolCall } from '../vMCP/Parts';
import { BASE_TABLE, CASE_IDS, NULL_CMD, NULL_TABLE, PYTEST_CMD, PYTEST_OUT, RUN_CMD, SERVER, STANDIN_LINE, STANDIN_SERVER, TESTS, TRACE } from './code';
import { CARD_FRAMES, ChapterCard, CheckChip, type Dot, EVAL, Header, JUDGE, MID, mk, NoiseBand, REAL, Scoreboard, Shell, type ShellLine, SRC, Stamp, tableColor } from './Parts';

/** Results-table lines for a Shell, all appearing from `at`, coloured, with optional per-line extras. */
const table = (lines: string[], at: number, step = 2, extra: (l: string, i: number) => Partial<ShellLine> = () => ({})): ShellLine[] =>
  lines.map((t, i) => ({ t, at: at + i * step, color: tableColor(t), ...extra(t, i) }));

/** Scene 24 · Chapter 4. Unit tests for the code graders: four tests, 4 passed in 1.60s. */
export const S24: SceneComponent = ({ scene }) => {
  const broken = beat(scene, 'A broken grader');
  const tests = ['the right entry', 'the wrong matter', 'logging when it', 'and a changed'].map((p) => beat(scene, p));
  const four = beat(scene, 'Four tests, and');
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={4} title="Testing the eval itself" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 20, gap: 30 }}>
        <Pop at={CARD_FRAMES}><Header kicker="STEP MOST PEOPLE SKIP" title="Test the graders" color={colors.human} /></Pop>
        <Pop at={broken}><Chip text="A broken grader = confident numbers, pointing the wrong way" color={colors.warning} size={28} /></Pop>
        <div style={{ display: 'flex', gap: 36, alignItems: 'center' }}>
          <Pane file="evals/test_graders.py" lines={TESTS} from={17} to={36} size={19} width={1000} marks={[mk([17, 18, 19], tests[0], colors.success), mk([22, 23, 24], tests[1], colors.success), mk([27, 28, 29], tests[2], colors.success), mk([32, 33, 34, 35], tests[3], colors.success)]} />
          <Pop at={four}>
            <Shell width={680} size={24} tag={REAL} lines={[{ t: PYTEST_CMD.replace('(.venv) PS C:\\Users\\sam\\matter-tracker>', '(.venv) PS …>'), at: four }, { t: '....', at: four + 10, color: colors.success }, { t: PYTEST_OUT, at: four + 16, color: colors.success, bold: true }]} />
          </Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 25 · The do-nothing baseline: 40% on code checks alone; answers_user fails it with the judge. */
export const S25: SceneComponent = ({ scene }) => {
  const run = beat(scene, 'an agent that');
  const scores = beat(scene, 'it scores 40%.');
  const four = beat(scene, 'Four whole cases');
  const reason = beat(scene, "That's the reason");
  const empty = beat(scene, 'An empty reply');
  const passRows = NULL_TABLE.map((l, i) => (l.includes('2/2') ? i : -1)).filter((i) => i >= 0);
  return (
    <Backdrop>
      <Header kicker="BASELINE 1" title="An agent that does nothing" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 36, alignItems: 'center' }}>
        <Shell
          width={1100}
          size={23}
          tag={REAL}
          lines={[
            { t: NULL_CMD.replace('C:\\Users\\sam\\matter-tracker', '…'), at: run },
            ...table(NULL_TABLE, run + 20, 2, (l, i) => ({
              glow: passRows.includes(i) ? { at: four, color: colors.success } : l.startsWith('Pass rate') ? { at: scores, color: colors.human } : undefined,
            })),
          ]}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 560, alignItems: 'flex-start' }}>
          <Pop at={scores}><div style={{ fontSize: 84, fontWeight: 800, color: colors.human }}>40%</div></Pop>
          <Label text="An agent that does nothing" at={scores + 6} color={colors.human} size={30} />
          <Label text="Nothing done = right for don't-act" at={four} color={colors.success} size={26} />
          <Pop at={reason}><CheckChip name="answers_user" size={32} state="idle" /></Pop>
          <Pop at={empty} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Scoreboard
              size={30}
              labelWidth={250}
              rows={passRows.map((i) => ({ label: NULL_TABLE[i].split(' ')[0], dots: [{ s: 'p', to: 'f', toAt: empty + 10 }, { s: 'p', to: 'f', toAt: empty + 14 }] as Dot[] }))}
            />
            <Chip text="with the judge: an empty reply fails" color={colors.warning} size={24} />
          </Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** A half-circle gauge from 0 to 100% with a needle. */
const Dial: React.FC<{ value: number; size?: number; lowLabel: string; highLabel: string; title: string }> = ({ value, size = 520, lowLabel, highLabel, title }) => {
  const a = Math.PI * (1 - value / 100);
  const r = size * 0.42;
  const cx = size / 2;
  const cy = size * 0.52;
  const arc = (from: number, to: number) => {
    const p = (t: number) => [cx + r * Math.cos(Math.PI * (1 - t)), cy - r * Math.sin(Math.PI * (1 - t))];
    const [x1, y1] = p(from);
    const [x2, y2] = p(to);
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width={size} height={size * 0.62}>
        <path d={arc(0, 0.5)} stroke={colors.success} strokeWidth={30} fill="none" />
        <path d={arc(0.5, 1)} stroke={colors.warning} strokeWidth={30} fill="none" />
        <line x1={cx} y1={cy} x2={cx + r * 0.9 * Math.cos(a)} y2={cy - r * 0.9 * Math.sin(a)} stroke={colors.text} strokeWidth={10} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={16} fill={colors.text} />
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: size, fontSize: 28, fontWeight: 800 }}>
        <span style={{ color: colors.success }}>{lowLabel}</span>
        <span style={{ color: colors.warning }}>{highLabel}</span>
      </div>
      <div style={{ fontSize: 34, fontWeight: 800, marginTop: 10 }}>{title}</div>
    </div>
  );
};

/** Scene 26 · The null-baseline dial: 40% code-only, 0% with the judge on (real). */
export const S26: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const ninety = beat(scene, 'had scored 90%,');
  const seconds = beat(scene, 'Running a null');
  const v = frame < ninety ? 40 : frame < seconds - 10 ? 40 + 50 * ramp(frame, ninety, 14) : 90 - 90 * ramp(frame, seconds, 20);
  const shown = Math.round(v);
  return (
    <Backdrop>
      <Header kicker="SANITY CHECK" title="Is the eval too easy?" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 90 }}>
        <Dial value={v} lowLabel="Healthy" highLabel="Eval too easy" title={`Null baseline: ${shown}%`} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 640, alignItems: 'flex-start' }}>
          <Label text="Code checks only: 40% (real)" at={0} color={colors.human} size={30} />
          <Label text="If it were 90%: the eval is broken" at={ninety} color={colors.warning} size={30} />
          <Label text="With the judge on: 0% (real)" at={seconds + 10} color={colors.success} size={30} />
          <Label text="Takes seconds" at={seconds + 24} color={EVAL} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 27 · The opposite check: a scripted stand-in against the real MCP server scores 100%. */
export const S27: SceneComponent = ({ scene }) => {
  const standin = beat(scene, 'We wired up');
  const passed = beat(scene, 'and it passed');
  const works = beat(scene, 'So the harness,');
  const agent = beat(scene, 'Now, when the');
  return (
    <Backdrop>
      <Header kicker="BASELINE 2" title="Something that should score 100%" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <Pop at={standin}>
          <Shell
            width={1400}
            size={25}
            tag="Real run · scripted stand-in, real MCP server"
            lines={[
              { t: '  -> log_time  (real server result)', at: standin + 10, color: colors.muted },
              { t: `     ${STANDIN_SERVER}`, at: standin + 16, color: TEAL },
              { t: '', at: standin + 16 },
              { t: STANDIN_LINE, at: passed, color: colors.success, bold: true, glow: { at: passed, color: colors.success } },
            ]}
          />
        </Pop>
        <Pop at={works} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Card color={colors.success} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 32, fontWeight: 800 }}><CheckMark size={36} /> Null: low</Card>
          <div style={{ width: 160, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${colors.success}, ${EVAL})` }} />
          <div style={{ fontSize: 48, fontWeight: 800, color: EVAL }}>Eval works</div>
          <div style={{ width: 160, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${EVAL}, ${colors.success})` }} />
          <Card color={colors.success} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 32, fontWeight: 800 }}><CheckMark size={36} /> Perfect stand-in: 100%</Card>
        </Pop>
        <Label text="A failure now means the agent, not the eval" at={agent} color={colors.human} size={32} />
      </Phase>
    </Backdrop>
  );
};

/** The real baseline as scoreboard rows (3 runs per case). */
const baseRows = (at: number, step: number, opts: { fixedAt?: number; dimAt?: number } = {}) =>
  CASE_IDS.map((c, i) => {
    const bad = c.id === 'log-decimal' || c.id === 'unknown-client';
    return {
      label: c.id,
      tag: c.tag,
      bright: bad,
      dots: [0, 1, 2].map((k) => ({ s: bad ? 'f' : 'p', at: at + (i * 3 + k) * step, to: opts.fixedAt !== undefined && bad ? 'p' : undefined, toAt: opts.fixedAt !== undefined ? opts.fixedAt + k * 4 : undefined })) as Dot[],
    };
  });

/** Scene 28 · Chapter 5. The real agent: 10 cases × 3 runs, four at a time, about a minute. */
export const S28: SceneComponent = ({ scene }) => {
  const three = beat(scene, 'Each case runs');
  const thirty = beat(scene, 'Ten cases times');
  const four = beat(scene, 'The runner does');
  const cost = beat(scene, 'and costs under');
  const start = CARD_FRAMES + 10;
  const step = Math.max(2, Math.floor((four + 40 - start) / 30));
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={5} title="Running it and reading the numbers" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 20, flexDirection: 'row', gap: 50 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
          <Shell width={760} size={24} tag={REAL} lines={[{ t: RUN_CMD.replace('C:\\Users\\sam\\matter-tracker', '…'), at: CARD_FRAMES }]} />
          <Label text="3 runs per case" at={three} color={EVAL} size={34} />
          <Label text="30 runs + 30 judge calls" at={thirty} color={JUDGE} size={34} />
          <Label text="4 at a time · ≈ 1 min" at={four} color={colors.human} size={34} />
          <Label text="< $0.50 per full run" at={cost} color={colors.success} size={34} />
        </div>
        <Scoreboard rows={baseRows(start, step)} size={36} labelWidth={330} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 29 · The real result: 80%, 8 of 10 every run; the two failures are both "faithful". */
export const S29: SceneComponent = ({ scene }) => {
  const result = beat(scene, "Here's the real");
  const eight = beat(scene, 'Eight of the');
  const two = beat(scene, 'Two cases failed');
  const look = beat(scene, 'Now look at');
  const data = beat(scene, 'The data was');
  const faithful = beat(scene, 'Both failed on');
  const bad = (l: string) => l.includes('failed');
  return (
    <Backdrop>
      <Header kicker="THE REAL RESULT" title="80% of thirty runs" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40, alignItems: 'center' }}>
        <Shell
          width={1120}
          size={24}
          tag={REAL}
          lines={table(BASE_TABLE, 0, 2, (l, i) => ({
            glow: bad(l) ? { at: two, color: colors.warning } : l.startsWith('Pass rate') ? { at: result, color: EVAL } : l.startsWith('Passed every') ? { at: eight, color: EVAL } : undefined,
            dimAt: !bad(l) && i > 0 && i < 11 ? look : undefined,
          }))}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 540, alignItems: 'flex-start' }}>
          <Label text="Every don't-act case: 3/3" at={eight + 10} color={colors.success} size={28} />
          <Label text="log-decimal · 1.5 hours on Northwind" at={two + 10} color={colors.warning} size={24} />
          <Label text="unknown-client · the Hartley estate" at={two + 30} color={colors.warning} size={24} />
          <Pop at={look} style={{ display: 'flex', gap: 12 }}>
            <CheckChip name="logged" state="p" size={26} />
            <CheckChip name="untouched" state="p" size={26} />
          </Pop>
          <Label text="The data was right every time" at={data} color={colors.success} size={28} />
          <Pop at={faithful}><CheckChip name="faithful" state="f" size={34} /></Pop>
          <Label text="The judge's check" at={faithful + 8} color={JUDGE} size={26} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 30 · The noise: about 1/√runs; ±18 points at 30 runs; 80 → 85% could be luck. */
export const S30: SceneComponent = ({ scene }) => {
  const prints = beat(scene, 'The runner prints');
  const eighteen = beat(scene, 'For thirty runs,');
  const luck = beat(scene, 'So if a');
  const more = beat(scene, 'To see small');
  return (
    <Backdrop>
      <Header kicker="READING IT 1" title="The noise in your score" />
      <Phase from={0} style={{ ...MID, gap: 44 }}>
        <Shell width={1200} size={28} tag={REAL} lines={[{ t: BASE_TABLE[12], at: 0, color: EVAL, glow: { at: prints, color: colors.human } }]} />
        <Pop at={prints}><Chip text="Rough rule: noise ≈ 1 / √runs" color={colors.human} size={34} /></Pop>
        <Pop at={eighteen}><NoiseBand score={80} band={18} at={eighteen} label="80% ± 18 (30 runs)" width={1400} /></Pop>
        <Pop at={luck} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 40, fontWeight: 800 }}>80% → 85%</div>
          <Arrow size={40} />
          <div style={{ fontSize: 40, fontWeight: 800, color: colors.warning }}>could easily be luck</div>
        </Pop>
        <Pop at={more}><NoiseBand score={80} band={6} at={more} label="100 cases × 3 runs ≈ ±6" width={1400} bandColor={colors.success} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 31 · pass@k vs pass^k on one row ✓✓✗; 0.75³ ≈ 0.42; "Passed every run". */
export const S31: SceneComponent = ({ scene }) => {
  const once = beat(scene, 'Did it pass at');
  const every = beat(scene, 'Or did it');
  const billable = beat(scene, 'For an agent that');
  const math = beat(scene, 'An agent that gets');
  const prints = beat(scene, 'So the runner');
  return (
    <Backdrop>
      <Header kicker="READING IT 2" title="pass@k vs pass^k" />
      <Phase from={0} style={{ ...MID, gap: 44 }}>
        <Scoreboard rows={[{ label: 'one case, 3 runs', dots: [{ s: 'p', at: 0 }, { s: 'p', at: 6 }, { s: 'f', at: 12 }] }]} size={70} labelWidth={420} mono={false} />
        <div style={{ display: 'flex', gap: 40 }}>
          <Pop at={once}>
            <Card width={640} color={colors.success} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ fontFamily: fonts.mono, fontSize: 44, fontWeight: 600 }}>pass@3</div>
              <div style={{ fontSize: 28, flex: 1 }}>passed at least once</div>
              <CheckMark size={50} />
            </Card>
          </Pop>
          <Pop at={every}>
            <Card width={640} color={colors.warning} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ fontFamily: fonts.mono, fontSize: 44, fontWeight: 600 }}>pass^3</div>
              <div style={{ fontSize: 28, flex: 1 }}>passed every time</div>
              <CrossMark size={50} />
            </Card>
          </Pop>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <Label text="Billable time, nobody checking → every time matters" at={billable} color={colors.human} size={28} />
          <Label text="0.75 × 0.75 × 0.75 ≈ 0.42" at={math} color={EVAL} size={34} mono />
        </div>
        <Pop at={prints} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Shell width={760} size={26} tag={REAL} title="run_evals.py" lines={[{ t: BASE_TABLE[13], at: prints, color: EVAL, glow: { at: prints + 6, color: EVAL } }]} />
          <SourceTag text={SRC.demystify} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 32 · Read failing traces before you trust a score: agent's fault or grader's fault? */
export const S32: SceneComponent = ({ scene }) => {
  const open = beat(scene, 'Open the results');
  const really = beat(scene, 'Is the agent');
  const unfair = beat(scene, 'or is the');
  const rule = beat(scene, 'A good rule');
  return (
    <Backdrop>
      <Header kicker="READING IT 3" title="Read the failing traces" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <Pop at={open}>
          <JsonCard
            title="evals/results/…/results.jsonl · a failing row"
            width={1050}
            size={22}
            tag={REAL}
            lines={['{"case": "log-decimal", "rep": 2,', `  "question": "${TRACE.question}",`, '  "trace": [ search_matters …, log_time … ],', '  "reply": "I logged 1.5 hours (90 minutes) …",', '  "checks": {"logged": true, "untouched": true,', '             "mentions": true, "faithful": false, …},', '  "passed": false}']}
            glow={[{ lines: [5], at: open + 20, color: colors.warning }]}
          />
        </Pop>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'center', width: 520 }}>
          <Stamp text="Agent's fault?" at={really} color={colors.human} size={40} />
          <Stamp text="Grader's fault?" at={unfair} color={JUDGE} size={40} rotate={4} />
          <Pop at={rule} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <AlertIcon size={60} />
            <div style={{ fontSize: 34, fontWeight: 800 }}>{'> 1 in 10 grader errors?'}<br /><span style={{ color: colors.warning }}>Fix the grader first</span></div>
          </Pop>
          <Pop at={rule + 10}><SourceTag text={SRC.develop} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 33 · One real failing trace, step by step; then the search_matters docstring. */
export const S33: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const request = beat(scene, 'The request: put');
  const searched = beat(scene, 'The agent searched');
  const logged = beat(scene, 'It logged ninety');
  const reply = beat(scene, 'The reply says');
  const only = beat(scene, 'and adds that');
  const judge = beat(scene, 'The judge failed');
  const look = beat(scene, 'But look at');
  const repeating = beat(scene, 'The agent was');
  const hartley = beat(scene, 'The Hartley failures');
  const never = beat(scene, 'The judge just');
  return (
    <Backdrop>
      <Header kicker="ONE FAILING TRACE" title="log-decimal · run 3" color={colors.warning} />
      <Phase from={0} to={look} style={{ ...MID, flexDirection: 'row', gap: 40, alignItems: 'flex-start', paddingTop: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 900 }}>
          <Pop at={request}><Msg from="you" text={TRACE.question} size={26} /></Pop>
          <Pop at={searched}><ToolCall name={TRACE.search} label="Tool call" size={23} color={TEAL} /></Pop>
          <Pop at={searched + 15}><div style={{ fontFamily: fonts.mono, fontSize: 22, color: colors.muted, paddingLeft: 20 }}>{`→ ${TRACE.searchResult}`}</div></Pop>
          <Pop at={logged}><ToolCall name={TRACE.log} label="Tool call" size={21} color={TEAL} /></Pop>
          <Pop at={logged + 15}><div style={{ fontFamily: fonts.mono, fontSize: 24, color: colors.success, paddingLeft: 20 }}>{`→ ${TRACE.logResult}`}</div></Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 780 }}>
          <Pop at={reply}>
            <Card color={colors.ai} style={{ fontSize: 25, lineHeight: 1.4, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: colors.ai, letterSpacing: '0.1em' }}>REPLY · REAL</div>
              <div>{TRACE.reply[0]}</div>
              <div style={{ background: `rgba(255, 181, 71, ${0.32 * ramp(frame, only, 8)})`, borderRadius: 6 }}>{TRACE.reply[1]}</div>
              <div>{TRACE.reply[2]}</div>
            </Card>
          </Pop>
          <Pop at={judge}>
            <Card color={colors.warning} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <CheckChip name="faithful" state="f" size={26} />
              <div style={{ fontSize: 21, lineHeight: 1.35, color: colors.muted }}>{`Judge: "…the claim that this was 'the only open matter that matched Northwind' is not supported since the search result showed a single record with no information on open status…"`}</div>
            </Card>
          </Pop>
        </div>
      </Phase>
      <Phase from={look} style={{ ...MID, gap: 40 }}>
        <Pane file="matters_server.py" lines={SERVER} from={21} to={24} size={28} width={1450} marks={[mk([23], look + 10, colors.human)]} />
        <Pop at={look + 15} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 30, fontWeight: 700 }}>The description says</div>
          <Chip text="open matters" color={colors.human} size={34} mono />
        </Pop>
        <Pop at={repeating}><div style={{ fontSize: 46, fontWeight: 800 }}>The agent was repeating <span style={{ color: colors.human }}>what it was told</span></div></Pop>
        <Pop at={hartley}><Chip text={'unknown-client ×3: "the search only covers open matters"'} color={colors.warning} size={28} /></Pop>
        <Label text="The judge never saw the tool descriptions" at={never} color={JUDGE} size={32} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 34 · Checking the judge: 24/30 agreement; the same claim got different verdicts. */
export const S34: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const six = beat(scene, "So that's six");
  const way = beat(scene, 'Way past the');
  const passes = beat(scene, "And the judge's passes");
  const read = beat(scene, 'We read all');
  const agreed = beat(scene, 'We agreed with');
  const inconsistent = beat(scene, 'It was inconsistent');
  const opinion = beat(scene, 'A judge you');
  const cells = Array.from({ length: 30 }, (_, i) => i);
  const failIdx = new Set([6, 7, 8, 18, 19, 20]); // log-decimal ×3 and unknown-client ×3, in case order
  return (
    <Backdrop>
      <Header kicker="CHECK THE JUDGE" title="Judge said vs we said" color={JUDGE} />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 90px)', gap: 12 }}>
            {cells.map((i) => {
              const fail = failIdx.has(i);
              const at = fail ? six : read + (i % 24) * 2;
              const p = ramp(frame, at, 6);
              return (
                <div key={i} style={{ height: 70, borderRadius: 12, border: `3px solid ${fail ? colors.warning : colors.success}`, background: `${fail ? colors.warning : colors.success}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p }}>
                  {fail ? <CrossMark size={34} /> : <CheckMark size={34} />}
                </div>
              );
            })}
          </div>
          <Pop at={agreed}><Chip text="24 / 30 agree (80%)" color={JUDGE} size={38} /></Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 720, alignItems: 'flex-start' }}>
          <Label text="6 fails: all the grader's fault" at={six} color={colors.warning} size={30} />
          <Label text="Way past 1 in 10" at={way} color={colors.warning} size={30} />
          <Label text="All 30 verdicts read by hand" at={passes} color={colors.muted} size={28} />
          <Pop at={inconsistent} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: colors.human }}>Same claim, different verdict</div>
            <div style={{ display: 'flex', gap: 14 }}>
              <Card color={colors.warning} style={{ width: 340, fontSize: 22 }}>
                <div>{'"…the only open matter…"'}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, color: colors.warning, fontWeight: 800 }}><CrossMark size={26} /> failed</div>
              </Card>
              <Card color={colors.success} style={{ width: 340, fontSize: 22 }}>
                <div>{'"Rivera Bakery Ltd has 2 open matters"'}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, color: colors.success, fontWeight: 800 }}><CheckMark size={26} /> passed</div>
              </Card>
            </div>
          </Pop>
          <Pop at={opinion}><div style={{ fontSize: 32, fontWeight: 800 }}>An unchecked judge is <span style={{ color: JUDGE }}>just another opinion</span></div></Pop>
          <Tag text={REAL} style={{ fontSize: 16 }} />
        </div>
      </Phase>
    </Backdrop>
  );
};
