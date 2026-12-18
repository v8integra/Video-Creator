import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { LineChart, SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Card } from '../v07/Roadmap';
import { Arrow, Box, Phase, Pop } from '../v11/Parts';
import { JsonCard, Label, Pane, TEAL } from '../vMCP/Parts';
import { AGENT_PY, TASK } from './code';
import { CARD_FRAMES, CC_ORANGE, ChapterCard, HEAD, Header, LoopRing, MID, MOCK, REAL, REAL_FILE, SRC, TOKENS_IN, VIO, mk, span } from './Parts';

/** Scene 39 · Chapter 6. The messages list grows; every turn re-sends all of it. */
export const S39: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const start = Math.max(CARD_FRAMES, b("The API doesn't"));
  const every = b('Every turn, our');
  const items = [b('the task,'), b('every file it'), b('every edit,'), b('every test output.')];
  const nothing = b('Nothing ever leaves');
  const grows = b('So the context');
  const stack = [
    { t: 'user: the task', c: colors.human, at: items[0] },
    { t: 'assistant: list_files', c: VIO, at: items[0] + 10 },
    { t: 'user: file list', c: colors.muted, at: items[1] - 6 },
    { t: 'assistant: read_file × 2', c: VIO, at: items[1] },
    { t: 'user: matters_server.py, CLAUDE.md', c: colors.muted, at: items[1] + 6 },
    { t: 'assistant: read_file × 4', c: VIO, at: items[1] + 12 },
    { t: 'user: 4 more files', c: colors.muted, at: items[1] + 18 },
    { t: 'assistant: edit_file × 3', c: VIO, at: items[2] },
    { t: 'user: Edited, Created, Edited', c: colors.muted, at: items[2] + 6 },
    { t: 'assistant: run_command', c: VIO, at: items[3] },
    { t: 'user: test output', c: colors.muted, at: items[3] + 6 },
  ];
  const pulse = frame >= every && Math.floor((frame - every) / 20) % 2 === 0;
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={6} title="Context pollution" />
      </Phase>
      <Phase from={start} style={HEAD}>
        <Header kicker="THE CATCH" title="The API remembers nothing" />
      </Phase>
      <Phase from={start} style={{ ...MID, flexDirection: 'row', gap: 60, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 6, padding: 18, borderRadius: 18, border: `4px solid ${pulse ? VIO : colors.line}`, width: 760, minHeight: 760 }}>
          <span style={{ fontFamily: fonts.mono, fontSize: 22, color: colors.muted, order: 99 }}>messages = [</span>
          {stack.map((s) => (
            <div key={s.t} style={{ opacity: ramp(frame, s.at, 8), padding: '8px 14px', borderRadius: 10, borderLeft: `6px solid ${s.c}`, background: `${s.c}18`, fontFamily: fonts.mono, fontSize: 24, fontVariantLigatures: 'none' }}>{s.t}</div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, paddingTop: 30 }}>
          <Label text="Stateless: no memory between calls" at={start + 10} color={colors.ai} size={30} />
          <Label text="Every turn re-sends the whole list" at={every} color={VIO} size={30} />
          <Label text="Nothing ever leaves" at={nothing} color={colors.warning} size={30} />
          <Label text="The context grows every turn" at={grows} color={colors.human} size={32} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 40 · The real numbers: tokens sent per call. */
export const S40: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const look = b('Look at our');
  const first = b('The first call');
  const last = b('The last one');
  const ten = b('Ten times as');
  const jump = b('The big jump');
  const pay = b('And we pay');
  const pts = TOKENS_IN.map((v, i) => ({ x: i / 5, value: v, label: v.toLocaleString('en-US'), color: i === 3 ? colors.warning : VIO }));
  return (
    <Backdrop>
      <Header kicker="OUR RUN" title="Tokens sent per call" />
      <Phase from={0} style={{ ...MID, gap: 20 }}>
        <div style={{ position: 'relative' }}>
          <LineChart points={pts} width={1500} height={560} min={0} max={9500} drawAt={first} drawFrames={Math.max(40, last - first)} xLabels={TOKENS_IN.map((_, i) => ({ x: i / 5, text: `Call ${i + 1}` }))} />
          <div style={{ position: 'absolute', left: 40 + 0.5 * 1420 - 30, top: 210, opacity: ramp(frame, jump, 8) }}>
            <Label text="read 4 files" at={jump} color={colors.warning} size={26} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="×10 in six calls" at={ten} color={colors.warning} size={32} />
          <Label text="Every file rides along after it's read" at={jump + 30} color={colors.human} size={28} />
          <Label text="Paid: 27,125 in total, for a chat that ended at 8,216" at={pay} color={colors.ai} size={28} />
        </div>
        <Label text={REAL} at={look} color={colors.line} size={22} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 41 · Context pollution: sediment fills the ring and buries the task. */
export const S41: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const more = b('And more context');
  const old = b('Old file contents,');
  const around = b('The model has');
  const longRuns = b('Long runs get');
  const repeat = b('They repeat old');
  const name = b("That's context pollution.");
  const bury = ramp(frame, old, Math.max(30, name - old));
  return (
    <Backdrop>
      <Header kicker="CONTEXT POLLUTION" title="More isn't just more cost" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40, alignItems: 'flex-start' }}>
        <div style={{ position: 'relative' }}>
          <LoopRing size={600} fill={{ from: 0.05, to: 0.85, at: old, len: Math.max(30, name - old) }} spin={{ from: more, period: 40 + Math.round(bury * 40) }} />
          <div style={{ position: 'absolute', left: 300, top: 360, width: 330, padding: '10px 14px', borderRadius: 12, border: `3px solid ${colors.human}`, background: '#1A1A2E', fontSize: 20, fontWeight: 700, opacity: 1 - 0.75 * bury, filter: `blur(${bury * 3}px)` }}>
            {`Task: ${TASK}`}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 620 }}>
          {['Old file contents', 'Failed attempts', 'Stale test output'].map((t, i) => <Label key={t} text={t} at={old + i * 10} color={colors.muted} size={28} />)}
          <Label text="It has to work around all of it" at={around} color={colors.ai} size={28} />
          <Label text="Slower · pricier · less focused" at={longRuns} color={colors.warning} size={28} />
          <Label text="Repeats mistakes, forgets the task" at={repeat} color={colors.warning} size={28} />
          <Label text="= context pollution" at={name} color={VIO} size={36} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 42 · The cheapest fix: trim tool results ([-4000:]). */
export const S42: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const did = b('We already did');
  const tail = b('Run command only');
  const log = b('A full test');
  const end = b('is at the');
  const cheap = b('Trimming tool results');
  return (
    <Backdrop>
      <Header kicker="THE CHEAPEST FIX" title="Trim what comes back" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <Pane file="agent.py" lines={AGENT_PY} from={75} to={76} size={26} width={1780} tag={REAL_FILE} color={VIO} at={did} marks={[mk([75], tail)]} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Pop at={log}>
            <div style={{ width: 520, height: 300, borderRadius: 14, border: `3px solid ${colors.line}`, background: '#05070F', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 14, gap: 6 }}>
              {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ height: 12, borderRadius: 6, width: `${50 + ((i * 37) % 45)}%`, background: i >= 10 ? colors.success : `${colors.muted}55` }} />)}
            </div>
          </Pop>
          <Pop at={end}><Arrow size={70} color={VIO} /></Pop>
          <Pop at={end + 8}><Box text="last 4,000 chars: the pass/fail summary" size={32} color={colors.success} /></Pop>
        </div>
        <Label text="Trimming tool results: the cheapest fix there is" at={cheap} color={VIO} size={32} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 43 · Bigger tools for longer runs. */
export const S43: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const cache = b('Prompt caching makes');
  const edit = b('Context editing clears');
  const compact = b('Compaction replaces earlier');
  const sub = b('And sub-agents do');
  const cc = b('like the reviewer');
  const cards = [
    { t: 'Prompt caching', d: 'Re-sending the repeat part costs far less', c: colors.ai, at: cache },
    { t: 'Context editing', d: 'Clears old tool results', c: VIO, at: edit },
    { t: 'Compaction', d: 'Earlier turns → a summary', c: colors.human, at: compact },
    { t: 'Sub-agents', d: 'Read in their own context, return a short answer', c: colors.success, at: sub },
  ];
  return (
    <Backdrop>
      <Header kicker="LONGER RUNS" title="Bigger tools" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <div style={{ display: 'flex', gap: 24 }}>
          {cards.map((k) => (
            <Pop key={k.t} at={k.at}>
              <Card width={400} color={k.c} style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 300 }}>
                <span style={{ fontSize: 38, fontWeight: 800, color: k.c }}>{k.t}</span>
                <span style={{ fontSize: 28, fontWeight: 600, color: colors.muted }}>{k.d}</span>
              </Card>
            </Pop>
          ))}
        </div>
        <Label text="Like the eval-reviewer sub-agent (Claude Code special)" at={cc} color={CC_ORANGE} size={28} />
      </Phase>
      <SourceTag text={SRC.context} style={{ position: 'absolute', right: 60, bottom: 40 }} />
    </Backdrop>
  );
};

/** Scene 44 · The rule of thumb. */
export const S44: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const rule = b('put only what');
  const tips = [b('Short tool results.'), b('Focused tools.'), b('Fresh sessions for')];
  return (
    <Backdrop>
      <Phase from={0} style={{ top: 0, gap: 50 }}>
        <Pop at={rule}>
          <div style={{ maxWidth: 1500, textAlign: 'center', fontSize: 72, fontWeight: 800, lineHeight: 1.2 }}>
            Only what the model needs <span style={{ color: VIO }}>right now</span>. Everything else stays out.
          </div>
        </Pop>
        <div style={{ display: 'flex', gap: 22 }}>
          {['Short tool results', 'Focused tools', 'Fresh sessions for new tasks'].map((t, i) => <Label key={t} text={t} at={tips[i]} color={VIO} size={34} />)}
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 45 · Chapter 7. TODOs stack up next to the 100 lines. */
export const S45: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const start = Math.max(CARD_FRAMES, b('Start by listing'));
  const todo = [b('Retries when the'), b('Streaming, so you'), b('Saving and resuming'), b('Compaction.'), b('Logging.'), b('Hosting it somewhere')];
  const own = b('Every one of');
  const names = ['Retries when the API is busy', 'Streaming', 'Save + resume sessions', 'Compaction', 'Logging', 'Hosting'];
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={7} title="Do you need a framework?" />
      </Phase>
      <Phase from={start} style={HEAD}>
        <Header kicker="WHAT'S NEXT?" title="The list grows" />
      </Phase>
      <Phase from={start} style={{ ...MID, flexDirection: 'row', gap: 50, alignItems: 'flex-start' }}>
        <Pane file="agent.py" lines={AGENT_PY} from={87} to={110} size={18} width={900} tag={`${AGENT_PY.length} lines`} color={VIO} at={start} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {names.map((n, i) => (
            <Pop key={n} at={todo[i]} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ padding: '4px 10px', borderRadius: 8, background: colors.human, color: colors.bg, fontSize: 22, fontWeight: 800 }}>TODO</span>
              <span style={{ fontSize: 32, fontWeight: 700 }}>{n}</span>
            </Pop>
          ))}
          <Label text="Code you own and maintain" at={own} color={colors.warning} size={32} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 46 · Our loop vs the SDK's tool runner. */
export const S46: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const runner = b('The Anthropic SDK');
  const you = b('You write the');
  const inspect = b('It still lets');
  const hand = b('Hand-write the loop');
  const why = b("That's why ours");
  const snippet = [
    '@beta_tool',
    'def read_file(path: str) -> str:',
    '    """Read a file. Use a path from list_files."""',
    '    return safe_path(path).read_text()',
    '',
    'runner = claude.beta.messages.tool_runner(',
    '    model=MODEL, max_tokens=16000,',
    '    tools=[list_files, read_file, edit_file, run_command],',
    '    messages=[{"role": "user", "content": task}],',
    ')',
    'for message in runner:',
    '    print(message)',
  ];
  return (
    <Backdrop>
      <Header kicker="TOOL RUNNER" title="The same loop, run for you" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 30, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: VIO }}>Ours: hand-written</span>
          <Pane file="agent.py" lines={AGENT_PY} from={87} to={110} size={16} width={840} tag={REAL_FILE} color={VIO} marks={[mk(span(101, 107), hand, colors.human)]} />
        </div>
        <Pop at={runner} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: colors.ai }}>SDK tool runner</span>
          <JsonCard title="runner.py (sketch)" lines={snippet} size={22} width={880} tag={MOCK} color={colors.ai} glow={[mk([0, 1, 2, 3], you), mk([10, 11], inspect, colors.ai)]} />
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', width: 880 }}>
            <Label text="Approval step? Custom logging? Full control? → by hand" at={hand} color={colors.human} size={24} />
            <Label text="Ours: so you see it once" at={why} color={VIO} size={26} />
          </div>
        </Pop>
      </Phase>
      <SourceTag text={SRC.runner} style={{ position: 'absolute', right: 60, bottom: 40 }} />
    </Backdrop>
  );
};

/** Scene 47 · Three tiers: tool runner, Agent SDK, Managed Agents. */
export const S47: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const sdk = b('there\'s the Claude');
  const cc = b("It's Claude Code's");
  const managed = b('Managed Agents runs');
  const step = b('Each step up,');
  const tiers = [
    { t: 'Tool runner', d: 'The loop. Your tools.', host: 'You host', c: colors.ai, at: sdk - 30 },
    { t: 'Claude Agent SDK', d: 'Claude Code’s loop + built-in tools', host: 'You host', c: CC_ORANGE, at: sdk },
    { t: 'Managed Agents', d: 'The loop + a sandbox, run by Anthropic', host: 'They host', c: TEAL, at: managed },
  ];
  return (
    <Backdrop>
      <Header kicker="EACH STEP UP" title="Less code, less control" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <div style={{ display: 'flex', gap: 28, alignItems: 'flex-end' }}>
          {tiers.map((k, i) => (
            <Pop key={k.t} at={k.at}>
              <Card width={520} color={k.c} style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 260 + i * 80 }}>
                <span style={{ fontSize: 40, fontWeight: 800, color: k.c }}>{k.t}</span>
                <span style={{ fontSize: 28, fontWeight: 600, color: colors.muted }}>{k.d}</span>
                <span style={{ marginTop: 'auto', alignSelf: 'flex-start', padding: '4px 14px', borderRadius: 10, border: `2px solid ${k.c}`, fontSize: 24, fontWeight: 800 }}>{k.host}</span>
              </Card>
            </Pop>
          ))}
        </div>
        <Label text="Claude Code, packaged for your programs" at={cc} color={CC_ORANGE} size={28} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: ramp(frame, step, 10) }}>
          <span style={{ fontSize: 32, fontWeight: 800, color: colors.success }}>You write less</span>
          <span style={{ fontSize: 36, color: colors.muted }}>·</span>
          <span style={{ fontSize: 32, fontWeight: 800, color: colors.warning }}>You own less of what happens</span>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 48 · The ladder: by hand first, then the smallest tool that fits. */
export const S48: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const first = b('build one by');
  const wrong = b('When something goes');
  const under = b('because underneath, it\'s');
  const pick = b('Then pick the');
  const rungs = [
    { t: 'By hand (this video)', c: VIO },
    { t: 'Tool runner', c: colors.ai },
    { t: 'Agent SDK', c: CC_ORANGE },
    { t: 'Managed Agents', c: TEAL },
  ];
  return (
    <Backdrop>
      <Header kicker="OUR ADVICE" title="Build one by hand first" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 70 }}>
        <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 18 }}>
          {rungs.map((r, i) => (
            <Pop key={r.t} at={i === 0 ? first : pick + i * 8}>
              <div style={{ marginLeft: i * 70, width: 560, padding: '16px 24px', borderRadius: 14, border: `4px solid ${r.c}`, background: i === 0 ? `${r.c}33` : `${r.c}14`, fontSize: 36, fontWeight: 800 }}>{r.t}</div>
            </Pop>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <Label text="Something breaks in a framework?" at={wrong} color={colors.warning} size={28} />
          <Pop at={under}><div style={{ scale: '0.7', margin: '-80px 0' }}><LoopRing size={480} center="the loop" spin={{ from: under, period: 40 }} /></div></Pop>
          <Label text="Pick the smallest tool that covers it" at={pick} color={VIO} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 49 · Recap chips over the ring, then the end card. */
export const S49: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const chips = [
    { t: 'Model + tools + a loop', at: b('An agent is') },
    { t: 'Name · description · schema', at: b('Tools are a') },
    { t: 'The description is a prompt', at: b('and the description') },
    { t: 'Parallel results: one message', at: b('Send all parallel') },
    { t: 'Stop: end_turn · refusal · a limit', at: b('Stop on end') },
    { t: 'Safe tools, not a safe prompt', at: b('Make the tools') },
    { t: 'A human yes for anything that runs', at: b('and keep a') },
    { t: 'Keep the context clean', at: b('Keep the context') },
    { t: 'Frameworks when you’ve outgrown it', at: b('And reach for') },
  ];
  const linked = b('The agent and');
  const next = b('Next special: RAG');
  return (
    <Backdrop>
      <Phase from={0} to={next} style={HEAD}>
        <Header kicker="RECAP" title="It's just a loop" />
      </Phase>
      <Phase from={0} to={next} style={{ ...MID, flexDirection: 'row', gap: 30 }}>
        <div style={{ scale: '0.8' }}><LoopRing size={560} spin={{ from: 0, period: 48 }} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {chips.map((c, i) => <Label key={c.t} text={`${i + 1}. ${c.t}`} at={c.at} color={i % 2 ? colors.human : VIO} size={28} />)}
          <Label text="Code + the Matter Tracker: in the description" at={linked} color={colors.success} size={26} />
        </div>
      </Phase>
      <Phase from={next} style={{ top: 0 }}>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Outro
            heading="Watch next"
            cards={[
              { title: 'Claude Code From Zero', image: 'thumbs/thumb-claude-code.png' },
              { title: 'RAG From Zero', comingSoon: true },
            ]}
            subscribeLine="Subscribe so you don't miss it"
          />
        </AbsoluteFill>
      </Phase>
    </Backdrop>
  );
};
