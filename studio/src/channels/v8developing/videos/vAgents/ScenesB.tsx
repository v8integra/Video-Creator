import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Phase, Pop } from '../v11/Parts';
import { JsonCard, Label, Pane, TEAL } from '../vMCP/Parts';
import { AGENT_PY, CALLS, STRUCTURED_OUT, STRUCTURED_PY } from './code';
import { CARD_FRAMES, ChapterCard, HEAD, Header, MID, MOCK, REAL, REAL_FILE, SRC, VIO, mk } from './Parts';

/** Scene 9 · Chapter 2. A tool definition: name, description, input schema (the real read_file). */
export const S09: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const start = Math.max(CARD_FRAMES, b('Before we write'));
  const three = b('A tool definition');
  const name = b('A name.');
  const desc = b('A description, which');
  const schema = b('And an input');
  const req = b('which ones are');
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={2} title="Tools and structured output" />
      </Phase>
      <Phase from={start} style={HEAD}>
        <Header kicker="A TOOL DEFINITION" title="Three parts" />
      </Phase>
      <Phase from={start} style={{ ...MID, gap: 36 }}>
        <Pane
          file="agent.py · TOOLS"
          lines={AGENT_PY}
          from={18}
          to={23}
          size={22}
          width={1780}
          tag={REAL_FILE}
          color={VIO}
          marks={[mk([21], name), mk([21, 22], desc, colors.ai), mk([22], schema, colors.human)]}
        />
        <div style={{ display: 'flex', gap: 22 }}>
          <Pop at={three}><Box text="1 · name" size={38} mono color={VIO} fill={false} /></Pop>
          <Pop at={desc}><Box text="2 · description: what the model reads" size={38} color={colors.ai} /></Pop>
          <Pop at={schema}><Box text="3 · input_schema (JSON Schema)" size={38} color={colors.human} /></Pop>
        </div>
        <Label text={'"required": ["path"]'} at={req} color={colors.human} size={32} mono />
      </Phase>
    </Backdrop>
  );
};

/** Scene 10 · The description is a prompt: "Call this first." */
export const S10: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const when = b('So say when');
  const ours = b('Ours says: list');
  const order = b('That one line');
  const evals = b('As we saw');
  return (
    <Backdrop>
      <Header kicker="THE DESCRIPTION" title="It's a prompt" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <Pane file="agent.py" lines={AGENT_PY} from={19} to={21} size={24} width={1780} tag={REAL_FILE} color={VIO} marks={[mk([19], ours)]} />
        <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
          <Label text="Say when to use it, not just what it does" at={when} color={VIO} size={34} />
          <Label text="Call this first." at={ours + 10} color={colors.human} size={36} />
        </div>
        <Pop at={order} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>Our real run, call 1:</span>
          <span style={{ fontFamily: fonts.mono, fontSize: 32, padding: '8px 18px', borderRadius: 12, border: `3px solid ${VIO}`, background: `${VIO}1E` }}>{CALLS[0].lines[0]}</span>
          <span style={{ fontSize: 20, color: colors.muted, letterSpacing: '0.1em' }}>{REAL.toUpperCase()}</span>
        </Pop>
        <Label text="A description that isn’t true misleads it just as easily (Evals special)" at={evals} color={TEAL} size={28} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 11 · tool_use and tool_result, joined by the ID. */
export const S11: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const stop = b('The reply has');
  const each = b('Each one has');
  const id = b('and an ID.');
  const run = b('You run the');
  const fails = b('If the tool');
  const err = b('with is error');
  const use = [
    '{',
    '  "stop_reason": "tool_use",',
    '  "content": [{',
    '    "type": "tool_use",',
    '    "id": "toolu_01…",',
    '    "name": "read_file",',
    '    "input": {"path": "matters_server.py"}',
    '  }]',
    '}',
  ];
  const res = ['{', '  "type": "tool_result",', '  "tool_use_id": "toolu_01…",', frame >= err ? '  "content": "Error: …",' : '  "content": "import json\\nimport os…",', `  "is_error": ${frame >= err ? 'true' : 'false'}`, '}'];
  return (
    <Backdrop>
      <Header kicker="UNDER THE HOOD" title="A call, and its answer" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
          <ModelCore size={130} label="Model" />
          <JsonCard title="The model's reply" lines={use} size={27} width={800} tag={MOCK} color={VIO} at={stop} glow={[mk([1], stop), mk([5, 6], each), mk([4], id, colors.human)]} />
        </div>
        <Pop at={run} style={{ paddingTop: 300 }}><Arrow size={80} color={colors.human} /></Pop>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
          <div style={{ height: 130, display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 800, color: colors.human }}>Your code answers</div>
          <JsonCard title="Next message: the result" lines={res} size={27} width={800} tag={MOCK} color={colors.human} at={run} glow={[mk([2], run + 10, colors.human), mk([4], err, colors.warning)]} />
          <Label text="Same ID → the model knows which answer is which" at={run + 30} color={colors.human} size={28} />
          <Label text="Failed? Still answer, with a message" at={fails} color={colors.warning} size={28} />
        </div>
      </Phase>
      <SourceTag text={SRC.tools} style={{ position: 'absolute', right: 60, bottom: 40 }} />
    </Backdrop>
  );
};

/** Scene 12 · Parallel calls: all results back in one message (our real call 3 read four files at once). */
export const S12: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const several = b('The model can');
  const three = b('You get three');
  const all = b('Run them all,');
  const split = b('If you split');
  const keep = b('Parallel calls save');
  const reads = CALLS[2].lines;
  return (
    <Backdrop>
      <Header kicker="PARALLEL CALLS" title="All results, one message" />
      <Phase from={0} style={{ ...MID, gap: 24, justifyContent: 'flex-start', paddingTop: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Pop at={several}><ModelCore size={180} label="Model" /></Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {['matters_server.py', 'app.py', 'CLAUDE.md'].map((f, i) => (
              <Pop key={f} at={three + i * 6}><Box text={`tool_use · read_file ${f}`} size={28} mono color={VIO} /></Pop>
            ))}
          </div>
          <Pop at={all}><Arrow size={70} color={colors.human} /></Pop>
          <Pop at={all + 10}>
            <div style={{ padding: 20, borderRadius: 18, border: `4px solid ${colors.human}`, background: `${colors.human}14`, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ fontSize: 24, fontWeight: 800, color: colors.human, letterSpacing: '0.1em' }}>ONE USER MESSAGE</span>
              {[1, 2, 3].map((n) => <Box key={n} text={`tool_result ${n}`} size={26} mono color={colors.human} />)}
            </div>
          </Pop>
        </div>
        <Pop at={split} style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: 1 - 0.6 * ramp(frame, keep, 10) }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: colors.warning }}>✗ One result per message</span>
          <span style={{ fontSize: 28, color: colors.muted }}>teaches it to stop asking in parallel</span>
        </Pop>
        <Pop at={keep} style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 24, fontWeight: 800, color: colors.muted, letterSpacing: '0.1em' }}>OUR RUN, CALL 3 · FOUR READS AT ONCE</span>
          {reads.map((l) => <span key={l} style={{ fontFamily: fonts.mono, fontSize: 24, fontVariantLigatures: 'none' }}>{l}</span>)}
        </Pop>
      </Phase>
      <SourceTag text={SRC.parallel} style={{ position: 'absolute', right: 60, bottom: 40 }} />
    </Backdrop>
  );
};

/** Scene 13 · Structured output: the agent's summary becomes a checked report (real run). */
export const S13: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const data = b('You want data');
  const shape = b('You describe the');
  const here = b('Here we turn');
  const tests = b('and were the');
  const refuse = b('Now your code');
  const falseLine = STRUCTURED_OUT.findIndex((l) => l.includes('"tests_were_run": false'));
  const notMerging = STRUCTURED_OUT.length - 1;
  return (
    <Backdrop>
      <Header kicker="STRUCTURED OUTPUT" title="Data your code can check" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Pop at={data}>
            <Pane file="structured_demo.py · the shape" lines={STRUCTURED_PY} from={8} to={12} size={23} width={980} tag={REAL_FILE} color={VIO} marks={[mk([8, 9, 10, 11], shape)]} />
          </Pop>
          <Pop at={here}>
            <Pane file="structured_demo.py · the call" lines={STRUCTURED_PY} from={17} to={28} size={21} width={980} tag={REAL_FILE} color={VIO} marks={[mk([18, 22], here + 10, colors.ai), mk([26, 27], refuse, colors.human)]} />
          </Pop>
        </div>
        <Pop at={here + 20}>
          <JsonCard title="Real output · runs/structured-run-1.txt" lines={STRUCTURED_OUT.map((l) => (l.length > 64 ? `${l.slice(0, 62)}…` : l))} size={20} width={800} tag={REAL} color={VIO} glow={[mk([falseLine], tests, colors.warning), mk([notMerging], refuse, colors.warning)]} />
        </Pop>
      </Phase>
      <SourceTag text={SRC.structured} style={{ position: 'absolute', right: 60, bottom: 40 }} />
    </Backdrop>
  );
};

/** Scene 14 · strict: true. */
export const S14: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const usually = b('Normally, the');
  const strict = b('set strict to');
  const cant = [b('invent an argument'), b('use the wrong'), b('or skip a')];
  const def = ['{', '  "name": "read_file",', '  "strict": true,', '  "input_schema": {', '    "type": "object",', '    "properties": {"path": {"type": "string"}},', '    "required": ["path"],', '    "additionalProperties": false', '  }', '}'];
  const bad = ['{"file": "app.py"}', '{"path": 42}', '{}'];
  return (
    <Backdrop>
      <Header kicker="STRICT TOOLS" title="Arguments that always match" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <JsonCard title="A strict tool" lines={def} size={28} width={820} tag={MOCK} color={VIO} at={usually} glow={[mk([2], strict), mk([7], strict + 10)]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Label text="Usually matches → always matches" at={strict} color={VIO} size={32} />
          {bad.map((x, i) => (
            <Pop key={x} at={cant[i]} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontFamily: fonts.mono, fontSize: 30, padding: '8px 16px', borderRadius: 10, border: `3px solid ${colors.warning}`, textDecoration: 'line-through' }}>{x}</span>
              <span style={{ fontSize: 26, color: colors.muted, fontWeight: 700 }}>{['invented name', 'wrong type', 'missing required'][i]}</span>
            </Pop>
          ))}
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 15 · You can't force a tool call on the newest models. */
export const S15: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const older = b('because a lot');
  const newest = b('On the newest');
  const err = b('returns an error.');
  const auto = b('Leave it on');
  const json = b('and use structured');
  return (
    <Backdrop>
      <Header kicker="ONE CHANGE" title="No more forced tool calls" />
      <Phase from={0} style={{ ...MID, gap: 34 }}>
        <Label text="Older tutorials still show this" at={older} color={colors.muted} size={30} />
        <div style={{ display: 'flex', gap: 30 }}>
          {['{"type": "any"}', '{"type": "tool", "name": "read_file"}'].map((t, i) => (
            <Pop key={t} at={newest + i * 8} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px', borderRadius: 14, border: `3px solid ${colors.warning}`, background: `${colors.warning}14` }}>
              <span style={{ fontFamily: fonts.mono, fontSize: 30 }}>{`tool_choice: ${t}`}</span>
              <Pop at={err}><span style={{ fontSize: 30, fontWeight: 800, color: colors.warning }}>400</span></Pop>
            </Pop>
          ))}
        </div>
        <Pop at={auto} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px', borderRadius: 14, border: `3px solid ${colors.success}`, background: `${colors.success}14` }}>
          <span style={{ fontFamily: fonts.mono, fontSize: 32 }}>{'tool_choice: {"type": "auto"}'}</span>
          <span style={{ fontSize: 32, fontWeight: 800, color: colors.success }}>✓</span>
        </Pop>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="+ a description that says when" at={auto + 20} color={VIO} size={30} />
          <Label text="Wanted JSON? Structured output" at={json} color={colors.human} size={30} />
        </div>
        <Label text="Claude Opus 5.5 · Sonnet 5.5 · Fable 5.1 and later" at={newest + 20} color={colors.line} size={24} />
      </Phase>
    </Backdrop>
  );
};
