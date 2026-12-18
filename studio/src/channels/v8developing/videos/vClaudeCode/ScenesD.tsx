import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, CrossMark } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Phase, Pop } from '../v11/Parts';
import { Gear, JsonCard, Label, Pane, PlugIcon, TEAL } from '../vMCP/Parts';
import { Shell } from '../vEvals/Parts';
import {
  CHECK,
  FORMAT,
  FORMAT_AFTER,
  FORMAT_BEFORE,
  LAST_EVAL,
  LAST_EVAL_OUT,
  MCP_ADD,
  MCP_GET,
  MCP_JSON,
  MCP_LIST,
  NOTIFY,
  PROTECT,
  REVIEW1,
  REVIEW2_COUNT,
  REVIEW2_EVIDENCE,
  REVIEW2_FIX,
  REVIEW2_TABLE,
  REVIEW_PROMPT,
  REVIEWER,
  REVIEWER_V1,
  SETTINGS,
  STOP_FAIL,
} from './code';
import { CARD_FRAMES, CC, CCTerm, ChapterCard, ContextBar, FileCard, Header, HookSlots, MID, mk, REAL, REAL_FILE, Roadmap, SetupTree, SRC, StopSign } from './Parts';

const ALL_TREE = [0, 0, 0, 0, 0, 0, 0];
const PRE = SETTINGS.findIndex((l) => l.includes('"PreToolUse"'));

/** Scene 29 · Chapter 5. A hook: a command Claude Code runs at a set moment, every time. */
export const S29: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const hook = b('A hook is');
  const evs: [string, number][] = [
    ['SessionStart', b('when a session')],
    ['PreToolUse', b('before or after')],
    ['PostToolUse', b('before or after') + 10],
    ['Notification', b('when Claude needs')],
    ['Stop', b("or when it's")],
  ];
  const notModel = b("It's not the");
  const tool = b("It's the tool");
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={5} title="Hooks" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 30, gap: 50 }}>
        <Pop at={CARD_FRAMES}><Header kicker="ENFORCEMENT" title="A hook runs at a set moment" /></Pop>
        <Pop at={Math.max(hook, CARD_FRAMES)} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {evs.map(([e, at], i) => (
            <div key={e} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {i === 2 ? (
                <>
                  <div style={{ padding: '10px 16px', borderRadius: 12, border: `2px dashed ${colors.muted}`, fontSize: 22, color: colors.muted, fontWeight: 700 }}>tool runs</div>
                  <Arrow size={30} />
                </>
              ) : null}
              <Pop at={at} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <Gear size={70} color={CC} />
                <div style={{ padding: '10px 18px', borderRadius: 12, border: `3px solid ${CC}`, background: `${CC}1C`, fontFamily: fonts.mono, fontSize: 26, fontWeight: 600 }}>{e}</div>
              </Pop>
              {i < evs.length - 1 ? <Arrow size={30} /> : null}
            </div>
          ))}
        </Pop>
        <div style={{ display: 'flex', gap: 20 }}>
          <Label text="Not the model deciding" at={notModel} color={colors.muted} size={32} />
          <Label text="The tool itself · every time" at={tool} color={CC} size={32} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 30 · Hooks live in settings.json: event, matcher, command; the command gets JSON on stdin. */
export const S30: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const go = b('Hooks go in');
  const ev = b('Each one names');
  const matcher = b('a matcher for');
  const cmd = b('and the command');
  const json = b('The command gets');
  const py = b('We wrote ours');
  const five = b('Here are five');
  return (
    <Backdrop>
      <Header kicker="HOOKS" title="Next to the permissions" />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          <Pane
            file=".claude/settings.json"
            tag={REAL_FILE}
            lines={SETTINGS}
            from={PRE}
            to={PRE + 8}
            size={23}
            width={1150}
            at={go}
            color={CC}
            marks={[mk([PRE], ev), mk([PRE + 2], matcher, colors.human), mk([PRE + 4], cmd, colors.ai)]}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <SetupTree shown={[0, 0, 0, go + 6, 0, 1e9, 1e9]} hot={[3]} width={520} size={22} />
            <Pop at={json}>
              <JsonCard title="stdin (JSON)" width={520} size={21} color={colors.ai} lines={['{"tool_name": "Edit",', ' "tool_input": {', '   "file_path": "…matters.json"}}']} />
            </Pop>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Python: same on Windows, Mac and Linux" at={py} color={CC} size={28} />
        </div>
        <Pop at={five}><HookSlots filled={[]} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 31 · Hook 1: protect files. Exit code 2 blocks, and the reason goes back to Claude. */
export const S31: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const one = b('One: protect files.');
  const before = b('Before any edit');
  const which = b("If it's matters");
  const prints = b('it prints a');
  const exit2 = b('Exit code two');
  const reason = b('and the reason');
  const cant = b("That's the enforcement");
  const exitLine = PROTECT.findIndex((l) => l.includes('sys.exit(2)'));
  return (
    <Backdrop>
      <Header kicker="HOOK 1" title="Protect files" />
      <Phase from={0} style={{ ...MID, gap: 24 }}>
        <HookSlots filled={[0]} active={1} />
        <div style={{ display: 'flex', gap: 36, alignItems: 'flex-start' }}>
          <Pane file=".claude/hooks/protect_files.py" tag={REAL_FILE} lines={PROTECT} from={5} size={21} width={1080} at={one} color={CC} marks={[mk([11], before), mk([6, 7, 8, 15, 16], which, colors.human), mk([exitLine - 1, exitLine], exit2, colors.warning)]} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center', width: 560 }}>
            <Pop at={prints} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ padding: '12px 18px', borderRadius: 14, border: `3px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 24 }}>Edit(matters.json)</div>
              <StopSign size={110} />
            </Pop>
            <Pop at={exit2}><Chip text="exit 2 = blocked" color={colors.warning} size={34} mono /></Pop>
            <Pop at={reason}>
              <Shell width={560} size={20} title="Back to Claude" tag={REAL} lines={[{ t: 'Blocked: matters.json is the', at: reason + 4, color: colors.warning }, { t: "firm's live data. Change", at: reason + 4, color: colors.warning }, { t: 'evals/fixture.json instead.', at: reason + 4, color: colors.warning }]} />
            </Pop>
            <Label text="It knows why · it does something else" at={reason + 16} color={colors.ai} size={24} />
          </div>
        </div>
        <Pop at={cant}><div style={{ fontSize: 40, fontWeight: 800 }}>The enforcement <span style={{ color: colors.ai }}>CLAUDE.md</span> can't give you</div></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 32 · Hook 2: format after every edit (ruff); real before/after. */
export const S32: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const two = b('Two: format after');
  const run = b('Run the formatter');
  const style = b('so its code');
  const ruff = b('We use ruff');
  const js = b("For JavaScript, you'd");
  return (
    <Backdrop>
      <Header kicker="HOOK 2" title="Format after edits" />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <HookSlots filled={[0, 0]} active={2} />
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <Pane file=".claude/hooks/format_python.py" tag={REAL_FILE} lines={FORMAT} size={23} width={900} at={two} color={CC} marks={[mk([9, 10], ruff)]} />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <Pop at={run}><Shell width={380} size={24} title="before" lines={FORMAT_BEFORE.map((t) => ({ t, at: run + 4, color: colors.warning }))} /></Pop>
            <Pop at={style}><Arrow size={50} /></Pop>
            <Pop at={style}><Shell width={380} size={24} title="after ruff" lines={FORMAT_AFTER.map((t) => ({ t, at: style + 6, color: colors.success }))} /></Pop>
          </div>
          <Pop at={run}><Tag text={REAL} style={{ fontSize: 16 }} /></Pop>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="No review comments on spacing" at={style + 10} color={colors.success} size={28} />
          <Label text="Python: ruff" at={ruff} color={CC} size={28} />
          <Label text="JavaScript: prettier" at={js} color={colors.muted} size={28} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 33 · Hook 3: check before stopping; stop_hook_active prevents an endless loop. */
export const S33: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const three = b('Three: check before');
  const about = b('When Claude is');
  const fail = b('If they fail,');
  const keeps = b('and Claude keeps');
  const detail = b('One detail: the');
  const ifis = b('If it is,');
  const loop = b('so a test');
  return (
    <Backdrop>
      <Header kicker="HOOK 3" title="Check before stopping" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <HookSlots filled={[0, 0, 0]} active={3} />
        <div style={{ display: 'flex', gap: 36, alignItems: 'flex-start' }}>
          <Pane file=".claude/hooks/check_tests.py" tag={REAL_FILE} lines={CHECK} from={5} size={22} width={1120} at={three} color={CC} marks={[mk([9, 10, 11, 12], about), mk([13, 14, 15, 16], fail, colors.warning), mk([6, 7], detail, colors.human)]} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center', width: 520 }}>
            <Pop at={fail}>
              <Shell width={520} size={20} title="test: one test broken" lines={[...STOP_FAIL.map((t, i) => ({ t, at: fail + 4 + i * 4, color: i === 2 ? colors.warning : colors.text })), { t: '→ exit 2', at: fail + 18, color: colors.warning }]} />
            </Pop>
            <Label text="Claude keeps working, with the output" at={keeps} color={CC} size={24} />
            <Pop at={ifis}>
              <Shell width={520} size={20} title="test: broken, already active" lines={[{ t: 'stop_hook_active: true → exit 0', at: ifis + 4, color: colors.success }]} />
            </Pop>
            <Pop at={fail}><Tag text={REAL} style={{ fontSize: 16 }} /></Pop>
            <Pop at={loop} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ fontSize: 60, color: CC, lineHeight: 1 }}>↻</div>
              <Chip text="Stop after one retry · no endless loop" color={colors.human} size={24} />
            </Pop>
          </div>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 34 · Hooks 4 and 5: a desktop notification, and context at session start. */
export const S34: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const four = b('Four: notify me.');
  const needs = b('When Claude needs');
  const away = b('Then you can');
  const five = b('Five: start with');
  const start = b('When a session');
  const ours = b('Ours reports the');
  const thirty = b('thirty of thirty');
  const winLine = NOTIFY.findIndex((l) => l.includes('"Windows"'));
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      <Header kicker="HOOKS 4 + 5" title={frame >= five ? 'Start with context' : 'Notify me'} />
      <Phase from={0} style={{ ...MID, justifyContent: 'flex-start', paddingTop: 30 }}>
        <HookSlots filled={[0, 0, 0, four, five]} active={frame >= five ? 5 : 4} />
      </Phase>
      <Phase from={0} to={five} style={{ top: 300, flexDirection: 'row', gap: 50 }}>
          <Pane file=".claude/hooks/notify.py" tag={REAL_FILE} lines={NOTIFY} from={8} to={16} size={22} width={1100} at={four} color={CC} marks={[mk([10, 11, 12, 13], needs + 10, colors.muted), mk([winLine], needs + 10)]} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
            <Pop at={needs}>
              <div style={{ width: 520, padding: '18px 22px', borderRadius: 12, background: '#1F2433', border: `2px solid ${colors.line}`, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Claude Code</div>
                <div style={{ fontSize: 24, color: colors.muted }}>Claude needs your permission</div>
              </div>
            </Pop>
            <Pop at={needs + 6}><Tag text="Windows toast · mock-up" style={{ fontSize: 16 }} /></Pop>
            <Label text="matcher: permission_prompt|idle_prompt" at={needs + 12} color={CC} size={22} mono />
            <Label text="Work on something else · come back when it calls" at={away} color={colors.human} size={24} />
          </div>
        </Phase>
      <Phase from={five} style={{ top: 300, flexDirection: 'row', gap: 50 }}>
          <Pane file=".claude/hooks/last_eval.py" tag={REAL_FILE} lines={LAST_EVAL} from={5} size={21} width={1180} color={CC} marks={[mk([14, 15], ours)]} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', width: 480 }}>
            <Pop at={start}><Chip text="stdout → Claude's context" color={colors.ai} size={28} /></Pop>
            <Pop at={ours}>
              <div style={{ padding: '18px 20px', borderRadius: 16, border: `3px solid ${colors.ai}`, background: `${colors.ai}14`, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: colors.muted, letterSpacing: '0.1em' }}>CONTEXT · SESSION START</div>
                <div style={{ fontFamily: fonts.mono, fontSize: 22, lineHeight: 1.4, fontVariantLigatures: 'none', color: frame >= thirty ? colors.success : colors.text }}>{LAST_EVAL_OUT}</div>
                <Tag text={REAL} style={{ fontSize: 14, alignSelf: 'flex-start' }} />
              </div>
            </Pop>
          </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 35 · Every hook tested with the JSON Claude Code would send; /hooks lists them. */
export const S35: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const tested = b('We tested every');
  const rows: [string, string, boolean, number][] = [
    ['matters.json', 'blocked', false, b('The protect hook')],
    ['.env', 'blocked', false, b('the secrets file,')],
    ['eval results', 'blocked', false, b('and the results')],
    ['matters_server.py', 'allowed', true, b('and let normal')],
    ['messy code', 'formatted', true, b('The formatter fixed')],
    ['broken test', 'Claude keeps working', false, b('And the stop')],
  ];
  const see = b('To see which');
  return (
    <Backdrop>
      <Header kicker="TESTED" title="Fed the JSON Claude Code would send" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 70 }}>
        <Pop at={tested}>
          <Card width={980} color={CC} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {rows.map(([what, res, ok, at]) => (
              <Pop key={what} at={at} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                {ok ? <CheckMark size={44} /> : <CrossMark size={44} color={colors.warning} />}
                <span style={{ fontFamily: fonts.mono, fontSize: 32, width: 380 }}>{what}</span>
                <Arrow size={32} />
                <span style={{ fontSize: 32, fontWeight: 800, color: ok ? colors.success : colors.warning }}>{res}</span>
              </Pop>
            ))}
            <Tag text={REAL} style={{ fontSize: 16, alignSelf: 'flex-start' }} />
          </Card>
        </Pop>
        <Pop at={see} style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <CCTerm width={560} size={30} hideStatus lines={[{ t: '/hooks', at: see + 2, kind: 'you' }, { t: '5 hooks active', at: see + 14, kind: 'out' }]} tag="Mock-up" />
          <SourceTag text={SRC.hooks} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 36 · Chapter 6. Long sessions fill the context with noise; the model gets less sharp. */
export const S36: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const stays = b('Every file Claude');
  const thousand = b('Read a thousand');
  const noise = b('and the main');
  const sharp = b('and the model');
  const t0 = Math.max(CARD_FRAMES, stays);
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={6} title="Subagents" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 30, gap: 50 }}>
        <Pop at={CARD_FRAMES}><Header kicker="THE COST" title="Everything read stays in context" /></Pop>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
          <div style={{ filter: `brightness(${1 - 0.5 * ramp(frame, sharp, 20)}) saturate(${1 - 0.6 * ramp(frame, sharp, 20)})` }}><ModelCore size={220} label="Claude" /></div>
          <ContextBar
            width={1200}
            height={90}
            title="Main conversation"
            segs={[
              { label: 'task', color: colors.human, size: 9, at: t0 },
              { label: 'plan', color: CC, size: 9, at: t0 },
              ...[0, 1, 2, 3, 4, 5].map((i) => ({ label: 'results', color: colors.muted, size: 13, at: thousand + i * 6 })),
            ]}
          />
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="1,000 lines to find 2 failures" at={thousand + 10} color={colors.muted} size={30} />
          <Label text="Noise" at={noise} color={colors.warning} size={30} />
          <Label text="Less sharp" at={sharp} color={colors.warning} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 37 · A subagent: its own context; only its short report comes back. Built-ins: Explore, Plan. */
export const S37: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const fixes = b('A subagent fixes');
  const sep = b("It's a separate");
  const hands = b('Claude hands it');
  const does = b('it does the');
  const report = b('and only its');
  const built = b('Claude Code has');
  const explore = b('Explore searches the');
  const plan = b('Plan does the');
  return (
    <Backdrop>
      <Header kicker="SUBAGENTS" title="A helper with its own context" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Pop at={fixes} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <ModelCore size={200} label="Claude" />
            <ContextBar width={420} height={50} title="Main context" segs={[{ label: 'task', color: colors.human, size: 20, at: fixes }, { label: 'plan', color: CC, size: 20, at: fixes }, { label: 'report', color: colors.success, size: 12, at: report + 10 }]} />
          </Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
            <Pop at={hands} style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Chip text="job" color={colors.human} size={28} /><Arrow size={44} /></Pop>
            <Pop at={report} style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Arrow size={44} color={colors.success} /><Chip text="short report" color={colors.success} size={28} /></Pop>
          </div>
          <Pop at={sep} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <ModelCore size={140} label="Helper" />
            <ContextBar width={420} height={50} title="Its own context" segs={[0, 1, 2, 3].map((i) => ({ label: 'files', color: colors.muted, size: 22, at: does + i * 6 }))} />
          </Pop>
        </div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Pop at={built}><span style={{ fontSize: 28, color: colors.muted, fontWeight: 700 }}>Built in:</span></Pop>
          <Label text="Explore: search, no edits" at={explore} color={CC} size={30} />
          <Label text="Plan: research in plan mode" at={plan} color={'#5EEAD4'} size={30} />
          <Pop at={plan + 8}><SourceTag text={SRC.agents} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 38 · Our own subagent: eval-reviewer (first version): read-only tools, Sonnet, a verdict per case. */
export const S38: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const own = b('You can define');
  const ours = b('Ours is the');
  const tools = b('The top limits');
  const model = b('and it runs');
  const body = b('The body is');
  const each = b('for each failing');
  const quote = b('quote the evidence,');
  const table = b('and end with');
  return (
    <Backdrop>
      <Header kicker="YOUR OWN" title=".claude/agents/eval-reviewer.md" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center' }}>
          <SetupTree shown={[0, 0, 0, 0, 0, own + 6, 1e9]} hot={[5]} width={500} size={22} />
          <Label text="read-only" at={tools + 6} color={colors.success} size={30} />
          <Label text="faster, cheaper" at={model + 6} color={colors.ai} size={30} />
          <Label text="Agent / Grader / Unclear" at={each} color={colors.human} size={30} />
        </div>
        <Pane
          file="eval-reviewer.md · first version"
          tag={REAL_FILE}
          lines={REVIEWER_V1}
          size={19}
          width={1260}
          at={ours}
          color={CC}
          marks={[mk([3], tools, colors.success), mk([4], model, colors.ai), mk([7, 9, 10, 11], body), mk([13, 14, 15], each, colors.human), mk([17], quote), mk([19], table)]}
        />
      </Phase>
    </Backdrop>
  );
};

/** Scene 39 · The reviewer on the Evals special's first run: half right (it never read the descriptions). */
export const S39: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const hand = b("That's the check");
  const tryIt = b('To try it,');
  const first = b('The first answer');
  const spotted = b('It spotted that');
  const blamed = b('but it blamed');
  const never = b('because it never');
  const nothing = b('Nothing in its');
  return (
    <Backdrop>
      <Header kicker="FIRST RUN" title="Half right" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <Label text="The Evals special's manual check, automated" at={hand} color="#38BDF8" size={28} />
        <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          <Pop at={tryIt}>
            <CCTerm
              width={1150}
              size={22}
              tag={REAL}
              lines={[
                { t: REVIEW_PROMPT, at: tryIt + 4, kind: 'you' },
                { t: 'eval-reviewer(Review eval results folder)', at: tryIt + 16, kind: 'tool' },
                { t: 'Read(…/20261205-124627/results.jsonl)', at: tryIt + 24, kind: 'out' },
                { t: '', at: first },
                { t: REVIEW1.logDecimal, at: first, kind: 'say', glow: { at: blamed, color: colors.warning } },
                { t: REVIEW1.unknown, at: first + 8, kind: 'plain', glow: { at: blamed + 10, color: colors.human } },
                { t: REVIEW1.inconsistent, at: first + 16, kind: 'plain', glow: { at: spotted, color: colors.success } },
              ]}
            />
          </Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center', width: 460 }}>
            <Pop at={tryIt + 16} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <ModelCore size={110} label="Helper" />
              <FileCard name="results.jsonl" size={22} />
            </Pop>
            <Pop at={tryIt + 16}><ContextBar width={440} height={44} title="Main context" segs={[{ label: 'task', color: colors.human, size: 15, at: tryIt + 16 }, { label: '', color: colors.success, size: 6, at: first }]} /></Pop>
            <Label text="All 6 failures were the judge's mistake" at={tryIt + 30} color={colors.muted} size={22} />
            <Pop at={never} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <FileCard name="matters_server.py" size={22} dim />
              <Chip text="never read" color={colors.warning} size={22} />
            </Pop>
            <Label text="Not in its instructions" at={nothing} color={colors.human} size={24} />
          </div>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 40 · Two lines added; second run: all the grader's fault, with evidence and the real fix. One slip. */
export const S40: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const added = b('So we added');
  const second = b('Second run: every');
  const quoted = b('It quoted the');
  const fix = b('and it suggested');
  const slip = b('One slip: it');
  const report = b("A helper's report");
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      <Header kicker="SECOND RUN" title="Two lines, a better answer" />
      <Phase from={0} to={second} style={{ ...MID, gap: 26 }}>
        <Pane file="eval-reviewer.md" tag={REAL_FILE} lines={REVIEWER} from={12} to={23} size={26} width={1500} at={added} color={CC} marks={[mk([17, 18], added + 10, colors.success)]} />
        <Label text="+2 lines: check the tool descriptions first" at={added + 14} color={colors.success} size={30} />
      </Phase>
      <Phase from={second} style={{ ...MID, gap: 22 }}>
        <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <ModelCore size={100} label="Helper" />
          <FileCard name="results.jsonl" size={24} />
          <FileCard name="matters_server.py" size={24} color={colors.success} glow />
        </div>
        <div style={{ position: 'relative', width: 1500, padding: '20px 28px', borderRadius: 18, background: '#07090F', border: `3px solid ${CC}88`, display: 'flex', flexDirection: 'column', gap: 14, fontFamily: fonts.mono, fontVariantLigatures: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: 22, color: colors.text }}>{REVIEW2_COUNT.replace(/`/g, '')}</span>
            <Tag text={REAL} style={{ marginLeft: 'auto', fontSize: 14, padding: '2px 8px', fontFamily: fonts.sans }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '380px 260px 260px', gap: '8px 0', fontSize: 26 }}>
            {REVIEW2_TABLE.flat().map((c, i) => (
              <div key={i} style={{ color: i < 3 ? colors.muted : c === 'grader' ? colors.success : colors.text, fontWeight: i < 3 ? 700 : 500, borderBottom: i < 3 ? `2px solid ${colors.line}` : undefined, paddingBottom: 4 }}>{c}</div>
            ))}
          </div>
          <Pop at={quoted}><div style={{ fontSize: 22, color: colors.human }}>{REVIEW2_EVIDENCE}</div></Pop>
          <Pop at={fix}><div style={{ fontSize: 24, color: colors.success, fontWeight: 600 }}>{REVIEW2_FIX}</div></Pop>
          {frame >= slip ? (
            <div style={{ position: 'absolute', left: 300, top: 6, width: 300, height: 46, borderRadius: 30, border: `5px solid ${colors.warning}`, opacity: ramp(frame, slip, 6), scale: String(1.3 - 0.3 * ramp(frame, slip, 6)) }} />
          ) : null}
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="= the fix from the Evals special" at={fix + 10} color="#38BDF8" size={26} />
          <Label text="It said 9 failed · its own table: 3 + 3 = 6" at={slip + 6} color={colors.warning} size={26} />
        </div>
        <Pop at={report}><div style={{ fontSize: 40, fontWeight: 800 }}>Worth reading. <span style={{ color: colors.warning }}>Not worth trusting blindly.</span></div></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 41 · Chapter 7 (teal). Share an MCP server with the team: .mcp.json in the project root. */
export const S41: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const basics = b('The MCP special');
  const share = b("Now let's share");
  const put = b('Put it in');
  const everyone = b('and everyone who');
  const t0 = Math.max(CARD_FRAMES, basics);
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={7} title="MCP servers + plugins" color={TEAL} />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 30, gap: 34 }}>
        <Pop at={CARD_FRAMES}><Header kicker="MCP" title="Share a server with the team" color={TEAL} /></Pop>
        <div style={{ display: 'flex', gap: 36, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
            <Pop at={CARD_FRAMES}><PlugIcon size={130} /></Pop>
            <Pop at={t0}><Shell width={600} size={19} title="The MCP special" lines={[{ t: `> ${MCP_ADD}`, at: t0 + 4 }]} /></Pop>
            <Label text="See: MCP From Zero" at={t0 + 10} color={TEAL} size={26} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
            <Pop at={put}><Pane file=".mcp.json" tag={REAL_FILE} lines={MCP_JSON} size={22} width={600} color={TEAL} marks={[mk([2, 3, 4, 5], put + 8, TEAL)]} /></Pop>
            <Label text="Everyone who opens the project gets it" at={everyone} color={TEAL} size={26} />
          </div>
          <Pop at={share}><SetupTree shown={[0, 0, 0, 0, 0, 0, put + 6]} hot={[6]} width={420} size={20} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 42 · Shared servers need approval; log_time is on the ask list. */
export const S42: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const wont = b("Claude Code won't");
  const list = b('Running claude mcp');
  const writes = b('And because the');
  const ask = b('our settings put');
  const search = b('Claude can search');
  const yes = b('but logging time');
  return (
    <Backdrop>
      <Header kicker="MCP" title="Approve before it starts" color={TEAL} />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <Pop at={wont}>
          <Shell
            width={1600}
            size={23}
            tag={REAL}
            lines={[
              { t: '> claude mcp list', at: list },
              { t: MCP_LIST, at: list + 10, color: colors.human, glow: { at: list + 16, color: colors.human } },
              { t: '> claude mcp get matters', at: list + 24 },
              ...MCP_GET.map((t, i) => ({ t, at: list + 32 + i * 3, color: i === 1 ? TEAL : colors.text })),
            ]}
          />
        </Pop>
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <Pop at={writes}><Pane file=".claude/settings.json" lines={SETTINGS} from={6} to={10} size={24} width={820} color={TEAL} marks={[mk([8], ask, colors.human)]} /></Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Pop at={search} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, fontWeight: 700, fontFamily: fonts.mono }}><CheckMark size={36} /> search_matters</Pop>
            <Pop at={yes} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, fontWeight: 700, fontFamily: fonts.mono, color: colors.human }}>? log_time → always a yes</Pop>
          </div>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 43 · A plugin bundles skills, subagents, hooks and MCP servers; read the hooks first. */
export const S43: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const second = b('And when a');
  const bundles = b('A plugin bundles');
  const browse = b('Type slash plugin');
  const check = b('Just check what');
  const run = b('because they run');
  const frame = useCurrentFrame();
  const items: [string, string][] = [['skill', CC], ['subagent', colors.ai], ['hook', CC], ['MCP server', TEAL]];
  const copy = ramp(frame, second + 40, 20);
  return (
    <Backdrop>
      <Header kicker="PLUGINS" title="Package the setup" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <Pop at={second}>
            <div style={{ width: 560, padding: 26, borderRadius: 24, border: `4px solid ${CC}`, background: `${CC}12`, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
              <div style={{ fontSize: 40, fontWeight: 800, color: CC }}>Plugin</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {items.map(([t, c], i) => (
                  <Pop key={t} at={bundles + i * 6}><Chip text={t} color={c} size={28} /></Pop>
                ))}
              </div>
            </div>
          </Pop>
          <Pop at={second + 30} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <Arrow size={60} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <FileCard name="project-two/" size={28} />
              <div style={{ opacity: copy, translate: `${(1 - copy) * -80}px 0px` }}><Chip text="same setup, one install" color={CC} size={26} /></div>
            </div>
          </Pop>
        </div>
        <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <Pop at={browse}><CCTerm width={620} size={28} hideStatus lines={[{ t: '/plugin', at: browse + 2, kind: 'you' }, { t: 'Browse the official marketplace', at: browse + 14, kind: 'out' }]} tag="Mock-up" /></Pop>
          <Pop at={check}><Chip text="⚠ Hooks run on your machine: read them first" color={colors.warning} size={30} /></Pop>
        </div>
        <Pop at={run}><SourceTag text={SRC.plugins} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 44 · Recap: the roadmap ticks while the .claude/ setup builds up. */
export const S44: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const steps: [string, string, number][] = [
    ['Install it, and', 'Install · start by asking', 1],
    ['Write a short', 'A short CLAUDE.md: commands + rules', 2],
    ['Use permissions to', 'Allow safe · ask costly · deny dangerous', 2],
    ['Plan before big', 'Plan first · review the plan like code', 3],
    ['Put occasional workflows', 'Occasional workflows → skills', 4],
    ['Enforce what must', 'Always / never → hooks', 5],
    ['Hand side jobs', 'Side jobs → subagents', 6],
    ['And connect your', 'Your systems → MCP', 7],
  ];
  const ats = steps.map(([p]) => b(p));
  const ticks = [1, 2, 3, 4, 5, 6, 7].map((ch) => Math.max(...steps.map(([, , c], i) => (c === ch ? ats[i] : 0))) + 10);
  const tree = [ats[1], ats[2], ats[2] + 6, ats[5], ats[4], ats[6], ats[7]];
  return (
    <Backdrop>
      <Header kicker="RECAP" title="The full setup in one minute" />
      <Phase from={0} style={{ ...MID, gap: 34 }}>
        <Roadmap all ticks={ticks} size={23} width={1740} />
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <SetupTree shown={tree} hot={[]} width={560} size={26} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 560px)', gap: 14 }}>
            {steps.map(([, t], i) => (
              <Pop key={t} at={ats[i]}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderRadius: 14, border: `3px solid ${i === 7 ? TEAL : CC}`, background: `${i === 7 ? TEAL : CC}14`, fontSize: 25, fontWeight: 700 }}>
                  <span style={{ color: i === 7 ? TEAL : CC, fontWeight: 800, width: 30 }}>{i + 1}</span>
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

/** Scene 45 · Everything is linked in the description: copy it, change the rules. */
export const S45: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const linked = b('Everything we set');
  const copy = b('Copy them, and');
  return (
    <Backdrop>
      <Phase from={0} style={{ top: 0, flexDirection: 'row', gap: 80 }}>
        <div style={{ position: 'relative' }}>
          <SetupTree shown={ALL_TREE} width={640} size={30} />
          <Pop at={copy} style={{ position: 'absolute', right: -60, top: -30 }}>
            <div style={{ padding: '12px 28px', background: CC, color: colors.bg, fontSize: 36, fontWeight: 800, rotate: '6deg', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>Copy this</div>
          </Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
          <Pop at={linked}><div style={{ fontSize: 54, fontWeight: 800 }}>🔗 Linked in the description</div></Pop>
          {['CLAUDE.md', 'settings.json', 'all five hooks', 'the skill', 'the subagent'].map((t, i) => <Label key={t} text={t} at={linked + 10 + i * 5} color={CC} size={30} mono={i < 2} />)}
          <Pop at={copy + 10}><div style={{ fontSize: 34, fontWeight: 700, color: colors.human }}>Change the rules to fit your project</div></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 46 · Outro: Evals From Zero (previous) and AI Agents From Zero (next Friday). */
export const S46: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro
        heading="Watch next"
        cards={[
          { title: 'Evals From Zero', image: 'thumbs/thumb-evals.png' },
          { title: 'AI Agents From Zero', comingSoon: true },
        ]}
        subscribeLine="Subscribe so you don't miss it"
      />
    </AbsoluteFill>
  </Backdrop>
);
