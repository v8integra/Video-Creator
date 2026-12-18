import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, fonts } from '../../theme';
import { Box, Phase, Pop } from '../v11/Parts';
import { Crossed, Label, Pane } from '../vMCP/Parts';
import { AGENT_PY, ERR_CMD, ERR_MANY, ERR_NONE, ERR_PATH } from './code';
import { CARD_FRAMES, CC_ORANGE, ChapterCard, Header, LoopRing, MID, REAL_FILE, VIO, mk, span } from './Parts';

const OFFLINE = 'Real output · offline check';

/** A code pane of agent.py, filling the width. */
const Code: React.FC<{ from: number; to: number; marks?: ReturnType<typeof mk>[]; size?: number; width?: number; at?: number }> = ({ from, to, marks = [], size = 24, width = 1780, at = 0 }) => (
  <Pane file="agent.py" lines={AGENT_PY} from={from} to={to} size={size} width={width} tag={REAL_FILE} color={VIO} marks={marks} at={at} />
);

/** A real error string, as a red chip. */
const ErrChip: React.FC<{ text: string; at: number; tag?: string }> = ({ text, at, tag = OFFLINE }) => (
  <Pop at={at} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
    <span style={{ fontFamily: fonts.mono, fontSize: 30, padding: '10px 18px', borderRadius: 12, border: `3px solid ${colors.warning}`, background: `${colors.warning}14`, fontVariantLigatures: 'none' }}>{text}</span>
    <span style={{ fontSize: 18, color: colors.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{tag}</span>
  </Pop>
);

/** Scene 16 · Chapter 3. The whole agent, zoomed out. */
export const S16: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const start = Math.max(CARD_FRAMES, b("Here's the whole"));
  const one = b('One file, about');
  const sdk = b('using the standard');
  const noFw = b('No framework.');
  const top = b("We'll go through");
  const scroll = Math.max(0, Math.min(AGENT_PY.length - 30, Math.floor((frame - one) / 2.2)));
  const back = frame >= top ? Math.max(0, scroll - Math.floor((frame - top) * 3)) : scroll;
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={3} title="Building it: the 100 lines" />
      </Phase>
      <Phase from={start} style={{ top: 30, flexDirection: 'row', gap: 40, alignItems: 'flex-start' }}>
        <Pane file="agent.py" lines={AGENT_PY} from={back} to={back + 30} size={17} width={1150} tag={`${AGENT_PY.length} lines`} color={VIO} at={start} marks={[mk([7], sdk), mk([2, 3, 4, 5], sdk)]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 40 }}>
          <Label text="One file" at={one} color={VIO} size={34} />
          <Label text={`${AGENT_PY.length} lines`} at={one + 10} color={VIO} size={34} />
          <Label text="Standard library" at={sdk} color={colors.muted} size={32} />
          <Label text="+ the Anthropic SDK" at={sdk + 12} color={colors.ai} size={32} />
          <Pop at={noFw}><Crossed at={noFw + 6}><Box text="framework" size={32} /></Crossed></Pop>
          <Label text="Top to bottom" at={top} color={colors.human} size={32} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 17 · Setup: client, model, root, turn limit, allowlist. */
export const S17: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const client = b('A client, which');
  const model = b('The model');
  const root = b('A root folder,');
  const only = b('That folder is');
  const limit = b('A turn limit');
  const allow = b('And an allowlist');
  return (
    <Backdrop>
      <Header kicker="1 · SETUP" title="Five lines of setup" />
      <Phase from={0} style={{ ...MID, gap: 34 }}>
        <Code from={7} to={14} size={26} marks={[mk([9], client), mk([10], model), mk([11], root, colors.human), mk([12], limit, colors.warning), mk([13], allow, colors.human)]} />
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center', width: 1700 }}>
          <Label text="Key from the environment" at={client + 10} color={VIO} size={28} />
          <Label text="The only folder it may touch" at={only} color={colors.human} size={28} />
          <Label text="Hard stop: 25 turns" at={limit} color={colors.warning} size={28} />
          <Label text="Only: the tests · the formatter" at={allow + 10} color={colors.human} size={28} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 18 · A three-sentence system prompt. */
export const S18: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const sys = b('Then a short');
  const rules = [b('Read before you'), b('Make the smallest'), b('Run the tests'), b('Finish with a')];
  const three = b('Three sentences, because');
  const lecture = b('It needs your');
  return (
    <Backdrop>
      <Header kicker="2 · SYSTEM PROMPT" title="Rules, not a lecture" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <Code from={14} to={17} size={27} at={sys} marks={[mk([15], rules[0]), mk([16], rules[2])]} />
        <div style={{ display: 'flex', gap: 16 }}>
          {['Read before you change', 'Smallest change', 'Run the tests', 'Summarize'].map((t, i) => <Label key={t} text={t} at={rules[i]} color={VIO} size={30} />)}
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Three sentences" at={three} color={colors.human} size={32} />
          <Label text="Same idea as a short CLAUDE.md" at={lecture} color={CC_ORANGE} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 19 · Four tools, flying onto the loop ring. */
export const S19: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const t = [b('List files.'), b('Read a file.'), b('Edit a file,'), b('And run a')];
  const small = b("That's a deliberately");
  const enough = b("It's enough for");
  const every = b('Every tool you');
  return (
    <Backdrop>
      <Header kicker="3 · TOOLS" title="Four, on purpose" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 20 }}>
        <LoopRing size={560} tools={[{ name: 'list_files', at: t[0] }, { name: 'read_file', at: t[1] }, { name: 'edit_file', at: t[2] }, { name: 'run_command', at: t[3] }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 520, marginLeft: 200 }}>
          <Label text="A deliberately small set" at={small} color={VIO} size={30} />
          <Label text="Explore · change · check" at={enough} color={colors.success} size={30} />
          <Label text="+1 tool = more it can do" at={every} color={colors.human} size={30} />
          <Label text="…and more that can go wrong" at={every + 30} color={colors.warning} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 20 · safe_path: model output is untrusted input. */
export const S20: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const plain = b('The tool functions');
  const loop = b('The model never');
  const safe = b('The first helper,');
  const refuses = b('and refuses anything');
  const untrusted = b('Treat model output');
  const dots = b('So a path');
  return (
    <Backdrop>
      <Header kicker="4 · SAFE PATH" title="Never trust a path" />
      <Phase from={0} style={{ ...MID, gap: 34 }}>
        <Code from={35} to={40} size={30} at={plain} marks={[mk([36], safe), mk([37, 38], refuses, colors.warning)]} />
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Called by our loop, not the model" at={loop} color={colors.human} size={30} />
          <Label text="Model output = untrusted input" at={untrusted} color={colors.warning} size={30} />
        </div>
        <ErrChip text={`read_file("../secret")  →  ${ERR_PATH}`} at={dots} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 21 · edit_file: exactly once, or an error. */
export const S21: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const sr = b('Edit file works');
  const once = b('It only replaces');
  const missing = b('If the text');
  const wrong = b('That keeps a');
  const cheaper = b("It's also cheaper");
  return (
    <Backdrop>
      <Header kicker="5 · EDIT FILE" title="Search and replace, exactly once" />
      <Phase from={0} style={{ ...MID, gap: 28 }}>
        <Code from={53} to={66} size={23} at={sr} marks={[mk([61, 62], once), mk([55, 56, 57, 58, 59], sr + 20, colors.human)]} />
        <ErrChip text={ERR_NONE} at={missing} />
        <ErrChip text={ERR_MANY} at={missing + 20} />
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="No edits in the wrong place" at={wrong} color={colors.success} size={30} />
          <Label text="A few lines, not a few hundred" at={cheaper} color={VIO} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 22 · run_command: allowlist, a human yes, a time limit; only the tail goes back. */
export const S22: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const gates = [b('Is it on'), b('Do you, the'), b('And does it')];
  const runs = b('Only then does');
  const tail = b('And only the');
  return (
    <Backdrop>
      <Header kicker="6 · RUN COMMAND" title="Three checks" />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <Code from={68} to={76} size={23} marks={[mk([69, 70, 71], gates[0]), mk([72, 73], gates[1], colors.human), mk([74], gates[2], colors.warning), mk([75], tail, colors.ai)]} />
        <div style={{ display: 'flex', gap: 18 }}>
          {['1 · On the allowlist?', '2 · You type y?', '3 · Done in 2 minutes?'].map((t, i) => <Label key={t} text={t} at={gates[i]} color={i === 1 ? colors.human : VIO} size={32} />)}
        </div>
        <ErrChip text={`run_command("git push")  →  ${ERR_CMD}`} at={gates[0] + 20} />
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Only then: run" at={runs} color={colors.success} size={30} />
          <Label text="Last 4,000 characters back (chapter 6)" at={tail} color={colors.ai} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 23 · run_tool: errors become results. */
export const S23: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const disp = b('Run tool is');
  const looks = b('It looks up');
  const crash = b('A crash becomes');
  const reads = b('The model reads');
  const recover = b("That's one of");
  return (
    <Backdrop>
      <Header kicker="7 · RUN TOOL" title="A crash becomes a result" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <Code from={78} to={85} size={28} at={disp} marks={[mk([79, 80, 81], looks), mk([83, 84], crash, colors.warning)]} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Label text="Exception" at={crash} color={colors.warning} size={32} />
          <span style={{ fontSize: 40, color: colors.muted }}>→</span>
          <Label text={'("Error: …", True)'} at={crash + 10} color={colors.warning} size={32} mono />
          <span style={{ fontSize: 40, color: colors.muted }}>→</span>
          <Label text="The model tries something else" at={reads} color={VIO} size={32} />
        </div>
        <Label text="The model can recover from its own mistakes" at={recover} color={colors.success} size={34} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 24 · The loop itself, line by line, lighting the ring. */
export const S24: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const send = b('Send the system');
  const append = b("Append the model's");
  const declined = b('If it declined,');
  const done = b('If the stop');
  const run = b('Otherwise, run every');
  const again = b('and go around');
  const thats = b("That's it.");
  return (
    <Backdrop>
      <Header kicker="8 · THE LOOP" title="That's the agent" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 20, alignItems: 'flex-start' }}>
        <Code
          from={87}
          to={110}
          size={19}
          width={1180}
          marks={[mk(span(90, 94), send), mk([95], append), mk([96, 97], declined, colors.warning), mk([98, 99], done, colors.success), mk(span(101, 108), run, colors.human), mk([89, 109], again)]}
        />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 558, height: 470 }}>
            <div style={{ scale: '0.75', transformOrigin: 'top left' }}>
              <LoopRing size={480} spin={{ from: run, period: 40 }} turns={[send, run, again, again + 25, again + 50]} stopAt={done} stopLabels={['refusal', 'done (no tool use)', 'turn limit']} />
            </div>
          </div>
          <Label text="That's it. That's the agent." at={thats} color={VIO} size={34} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 25 · What's not here. */
export const S25: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const not = [b('No memory system,'), b('no planner,'), b('no task list,'), b('no framework.')];
  const plans = b('The model does');
  const feeds = b('The loop just');
  const twenty = b('Everything that makes');
  return (
    <Backdrop>
      <Header kicker="NOTICE" title="What's not here" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {['Memory system', 'Planner', 'Task list', 'Framework'].map((t, i) => (
            <Pop key={t} at={not[i]}><Crossed at={not[i] + 8}><Box text={t} size={40} width={420} /></Crossed></Pop>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: ramp(frame, plans, 10) }}>
          <LoopRing size={520} spin={{ from: feeds, period: 40 }} center="plans" />
          <div style={{ display: 'flex', gap: 16 }}>
            <Label text="The model plans" at={plans} color={colors.ai} size={30} />
            <Label text="The loop feeds it results" at={feeds} color={colors.human} size={30} />
          </div>
          <Label text="The agent part: lines 88–110" at={twenty} color={VIO} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};
