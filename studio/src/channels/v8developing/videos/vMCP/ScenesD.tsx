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
import { Arrow, Box, Code, Phase, Pop } from '../v11/Parts';
import { APP, APP_CMD, ERR_TOOL, ERR_VALUE } from './code';
import { CARD_FRAMES, ChapterCard, EXAMPLE, Gear, Header, Host, Label, MID, Pane, PlugIcon, Roadmap, Server, SocketIcon, SRC, TEAL, Term } from './Parts';
import { HostDiagram } from './ScenesA';
import { BlockCards } from './ScenesB';

/** Scene 45 · Chapter 6. A host is just a program: connect, show tools, run tools. Build one in ~50 lines. */
export const S45: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const magic = beat(scene, "A host isn't");
  const gears = ['it connects to', 'shows their tools', 'and runs the'].map((p) => beat(scene, p));
  const build = beat(scene, "Let's build a");
  const same = beat(scene, "It's the same");
  const start = Math.min(CARD_FRAMES, magic - 10);
  const plugged = ramp(frame, build + 20, 14);
  return (
    <Backdrop>
      <Phase from={0} to={start} style={{ top: 0 }}>
        <ChapterCard n={6} title="Your own AI app" />
      </Phase>
      <Phase from={start} style={{ top: 0, gap: 50 }}>
        <Pop at={magic}>
          <Host label="A host = a program" width={1300} height={300} size={34} style={{ flexDirection: 'row', gap: 60 }}>
            {['Connect', 'Show tools', 'Run tools'].map((g, i) => (
              <Pop key={g} at={gears[i]} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <Gear size={100} />
                <span style={{ fontSize: 36, fontWeight: 800 }}>{g}</span>
              </Pop>
            ))}
          </Host>
        </Pop>
        <Pop at={build} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Card color={colors.human} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontFamily: fonts.mono, fontSize: 40, fontWeight: 700 }}>app.py</span>
            <span style={{ fontSize: 30, color: colors.muted }}>≈ 50 lines</span>
          </Card>
          <SocketIcon size={100} filled={plugged >= 1} />
          <div style={{ rotate: '-90deg', translate: `${(1 - plugged) * 80}px 0`, marginLeft: -20 }}><PlugIcon size={100} /></div>
          <Server name="Matters" size={34} />
        </Pop>
        <Label text="Same idea as Claude Code, much smaller" at={same} color={colors.human} size={32} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 46 · app.py setup: two libraries, connect over stdio, list tools, convert to the API's shape. */
export const S46: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const two = beat(scene, 'It uses two');
  const anth = beat(scene, "and Anthropic's Python");
  const money = beat(scene, 'Calling the API');
  const connect = beat(scene, 'First, connect to');
  const convert = beat(scene, 'Then convert each');
  const same = beat(scene, 'MCP and the');
  const fields = [
    ['t.name', '"name"'],
    ['t.description', '"description"'],
    ['t.input_schema', '"input_schema"'],
  ];
  return (
    <Backdrop>
      <Header kicker="APP.PY" title="Connect and list tools" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 30 }}>
        <Pane file="app.py" lines={APP} from={0} to={18} size={20} width={1200} marks={[{ lines: [3, 4], at: two }, { lines: [6], at: anth, color: colors.ai }, { lines: [7, 11, 12], at: connect }, { lines: [13, 14, 15, 16], at: convert, color: colors.human }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: 500 }}>
          <Label text="mcp · the client" at={two} size={28} mono />
          <Label text="anthropic · calls Claude" at={anth} color={colors.ai} size={28} mono />
          <Label text="Paid API · credits needed" at={money} color={colors.human} size={28} />
          <Pop at={convert}>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 800, color: colors.muted }}><span style={{ color: TEAL }}>MCP tool</span><span style={{ color: colors.ai }}>Claude API tool</span></div>
              {fields.map(([a, b], i) => (
                <div key={a} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: fonts.mono, fontSize: 22, opacity: ramp(frame, convert + i * 8, 8) }}>
                  <span>{a}</span>
                  <Arrow size={28} color={colors.human} />
                  <span>{b}</span>
                </div>
              ))}
            </Card>
          </Pop>
          <Label text="Almost the same shape: one line per field" at={same} size={24} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** The tool loop as a circle of four steps. */
const LoopCircle: React.FC<{ at: number[]; size?: number }> = ({ at, size = 1 }) => {
  const frame = useCurrentFrame();
  const steps = ['Ask the model', 'Tool request?', 'Call MCP server', 'Send results'];
  const R = 190 * size;
  return (
    <div style={{ position: 'relative', width: 2 * R + 220 * size, height: 2 * R + 120 * size }}>
      <svg width={2 * R + 220 * size} height={2 * R + 120 * size} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={R + 110 * size} cy={R + 60 * size} r={R} fill="none" stroke={TEAL} strokeWidth={5} strokeDasharray="14 12" opacity={0.6} />
      </svg>
      {steps.map((s, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 2;
        const lit = frame >= (at[i] ?? 1e9);
        return (
          <div key={s} style={{ position: 'absolute', left: R + 110 * size + R * Math.cos(a), top: R + 60 * size + R * Math.sin(a), translate: '-50% -50%', padding: `${10 * size}px ${16 * size}px`, borderRadius: 14, border: `3px solid ${lit ? TEAL : colors.line}`, background: lit ? '#0F2E2E' : colors.bgRaised, fontSize: 26 * size, fontWeight: 800, whiteSpace: 'nowrap', opacity: 0.4 + 0.6 * ramp(frame, at[i] ?? 1e9, 8) }}>
            {s}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: R + 110 * size, top: R + 60 * size, translate: '-50% -50%' }}><ModelCore size={130 * size} label="Loop" /></div>
    </div>
  );
};

/** Scene 47 · The loop: ask, run tool requests on the MCP server, send results back, repeat. */
export const S47: SceneComponent = ({ scene }) => {
  const send = beat(scene, 'Send the question');
  const take = beat(scene, 'take each tool');
  const call = beat(scene, 'call that tool');
  const matched = beat(scene, 'each one matched');
  const again = beat(scene, 'Then ask the');
  const until = beat(scene, 'Keep going until');
  const heart = beat(scene, 'That loop is');
  return (
    <Backdrop>
      <Header kicker="APP.PY" title="The loop" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 20, alignItems: 'flex-start' }}>
        <Pane file="app.py" lines={APP} from={19} to={44} size={18} width={1140} marks={[{ lines: [20, 21, 25, 26], at: send }, { lines: [33, 34], at: take, color: colors.human }, { lines: [36], at: call }, { lines: [39], at: matched, color: colors.human }, { lines: [43], at: again }, { lines: [29, 30], at: until, color: colors.success }]} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <LoopCircle at={[send, take, call, matched]} size={0.72} />
          <div style={{ display: 'flex', gap: 12 }}>
            <Label text="model: claude-opus-5-5" at={send + 10} color={colors.ai} size={22} mono />
            <Label text="fallbacks: default" at={send + 20} color={colors.ai} size={22} mono />
          </div>
          <Pop at={send + 20}><span style={{ fontSize: 22, color: colors.muted }}>If the model declines, the API retries on a fallback model</span></Pop>
          <Pop at={heart}><div style={{ fontSize: 36, fontWeight: 800, textAlign: 'center' }}>The heart of every agent.<br /><span style={{ color: TEAL }}>MCP plugs in the tools.</span></div></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 48 · Running app.py. Example output until the real run with credentials. */
export const S48: SceneComponent = ({ scene }) => {
  const run = beat(scene, 'Run it with');
  const search = beat(scene, 'First search matters,');
  const log = beat(scene, 'Then log time,');
  const reply = beat(scene, 'And the model replies');
  const own = beat(scene, 'Our own AI');
  return (
    <Backdrop>
      <Header kicker="RUN IT" title="Our app, our server" />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <Term
          width={1700}
          size={25}
          tag={EXAMPLE}
          lines={[
            { t: `(.venv) PS …\\matter-tracker> ${APP_CMD}`, at: run },
            { t: "  -> search_matters {'text': 'Rivera'}", at: search, color: TEAL },
            { t: "  -> log_time {'matter_id': 'M-1042', 'minutes': 30, 'note': 'Called landlord about rent review clause'}", at: log, color: TEAL },
            { t: 'Done. I logged 30 minutes on M-1042 (Rivera Bakery Ltd, Commercial lease renewal). The matter now has 75 minutes in total.', at: reply, color: colors.text },
          ]}
        />
        <div style={{ display: 'flex', gap: 16 }}>
          <Label text="Tool results come from the real server" at={log + 10} color={colors.success} size={26} />
          <Label text="Model wording: placeholder until the real run" at={reply} color={colors.human} size={26} />
        </div>
        <Pop at={own}><div style={{ fontSize: 50, fontWeight: 800 }}>Our own AI app, using <span style={{ color: TEAL }}>our own MCP server</span></div></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 49 · Two shortcuts: SDK helpers (beta) and the MCP connector (beta, remote only). */
export const S49: SceneComponent = ({ scene }) => {
  const helpers = beat(scene, "Anthropic's Python library");
  const remote = beat(scene, 'And if your');
  const beta = beat(scene, 'That connector is');
  const local = beat(scene, 'So for a');
  return (
    <Backdrop>
      <Header kicker="SHORTCUTS" title="Two you should know" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40, alignItems: 'flex-start', paddingTop: 20 }}>
        <Pop at={helpers}>
          <Card width={780} color={colors.ai} style={{ display: 'flex', flexDirection: 'column', gap: 18, minHeight: 520 }}>
            <div style={{ fontSize: 38, fontWeight: 800 }}>1 · SDK helpers <span style={{ color: colors.muted, fontSize: 28 }}>(beta)</span></div>
            <Code lines={APP.slice(13, 17).map((l) => l.trim())} size={13} struck />
            <Arrow size={40} color={colors.ai} />
            <Code lines={['tools = [async_mcp_tool(t, mcp) for t in listed.tools]']} size={19} color={colors.ai} />
            <Chip text='pip install "anthropic[mcp]"' color={colors.ai} size={24} mono />
            <SourceTag text="Anthropic Python SDK · MCP helpers" />
          </Card>
        </Pop>
        <Pop at={remote}>
          <Card width={820} color={TEAL} style={{ display: 'flex', flexDirection: 'column', gap: 20, minHeight: 520 }}>
            <div style={{ fontSize: 38, fontWeight: 800 }}>2 · MCP connector <span style={{ color: colors.muted, fontSize: 28 }}>(beta)</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Box text="Your app" color={colors.human} size={26} />
              <Arrow size={36} />
              <Box text="☁ Claude API" color={colors.ai} size={26} />
              <Arrow size={36} color={TEAL} />
              <Server name="Remote" size={24} />
            </div>
            <Chip text="https://mcp.matters.example/mcp" color={TEAL} size={22} mono />
            <Label text="Remote only" at={beta} color={colors.warning} size={28} />
            <Pop at={local} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Server name="Local (ours)" size={24} dim />
              <Arrow size={36} color={colors.human} />
              <Chip text="Write the loop" color={colors.human} size={28} />
            </Pop>
            <SourceTag text={SRC.api} />
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 50 · Chapter 7. Design tools around tasks, not endpoints. */
export const S50: SceneComponent = ({ scene }) => {
  const first = beat(scene, 'First, design tools');
  const turning = beat(scene, 'Turning every endpoint');
  const few = beat(scene, 'A few tools');
  const start = Math.min(CARD_FRAMES, first - 10);
  return (
    <Backdrop>
      <Phase from={0} to={start} style={{ top: 0 }}>
        <ChapterCard n={7} title="Designing a good server" />
      </Phase>
      <Phase from={start} style={{ top: 0, gap: 40 }}>
        <Label text="1 · Tasks, not endpoints" at={first} size={44} />
        <div style={{ display: 'flex', gap: 80, alignItems: 'center' }}>
          <Pop at={turning} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 64px)', gap: 8 }}>
              {Array.from({ length: 50 }, (_, i) => <div key={i} style={{ height: 30, borderRadius: 6, border: `2px solid ${colors.warning}88`, background: `${colors.warning}18` }} />)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><ModelCore size={140} label="?" /><span style={{ fontSize: 32, fontWeight: 800, color: colors.warning }}>50 choices</span></div>
          </Pop>
          <Pop at={few} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <Chip text="search_matters" color={TEAL} size={40} mono />
            <Chip text="log_time" color={TEAL} size={40} mono />
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><ModelCore size={140} label="✓" /><span style={{ fontSize: 32, fontWeight: 800, color: colors.success }}>What people do</span></div>
          </Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 51 · Write for the model; return only what's needed; make errors useful. */
export const S51: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const second = beat(scene, 'Second, write for');
  const third = beat(scene, 'Third, return only');
  const ours = beat(scene, 'Our search returns');
  const fourth = beat(scene, 'Fourth, make errors');
  return (
    <Backdrop>
      <Header kicker="DESIGN" title="Tips 2 to 4" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 36, alignItems: 'flex-start', paddingTop: 20 }}>
        <Pop at={second}>
          <Card width={500} color={TEAL} style={{ display: 'flex', flexDirection: 'column', gap: 16, minHeight: 500 }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: TEAL }}>2 · Write for the model</div>
            {['Clear names', 'When to use it, in one line', 'Specific types'].map((t, i) => <Label key={t} text={t} at={second + 10 + i * 8} color={colors.line} size={26} />)}
          </Card>
        </Pop>
        <Pop at={third}>
          <Card width={560} color={TEAL} style={{ display: 'flex', flexDirection: 'column', gap: 18, minHeight: 500 }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: TEAL }}>3 · Return only what's needed</div>
            <span style={{ fontSize: 24, color: colors.muted }}>Context window</span>
            {[{ t: 'id · client · title', w: 0.15, c: colors.success }, { t: 'every time entry, every field', w: 0.9, c: colors.warning }].map((r, i) => (
              <div key={r.t} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 24, fontWeight: 700, textDecoration: i === 1 && frame >= ours + 30 ? 'line-through' : undefined }}>{r.t}</span>
                <div style={{ height: 26, borderRadius: 13, background: colors.bg, border: `2px solid ${colors.line}`, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${100 * r.w * ramp(frame, ours + i * 10, 30)}%`, background: r.c }} />
                </div>
              </div>
            ))}
          </Card>
        </Pop>
        <Pop at={fourth}>
          <Card width={560} color={TEAL} style={{ display: 'flex', flexDirection: 'column', gap: 16, minHeight: 500 }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: TEAL }}>4 · Useful errors</div>
            <Card color={colors.warning} style={{ fontFamily: fonts.mono, fontSize: 20 }}>{ERR_VALUE}</Card>
            <Arrow size={36} />
            <Card color={colors.success} style={{ fontFamily: fonts.mono, fontSize: 20 }}>{ERR_TOOL}</Card>
            <span style={{ fontSize: 24, color: colors.muted }}>What went wrong · how to fix it</span>
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 52 · Be careful with actions: separate read and write, check inputs, least access, secrets in env vars. */
export const S52: SceneComponent = ({ scene }) => {
  const fifth = beat(scene, 'Fifth, be careful');
  const keep = beat(scene, 'Keep reading and');
  const check = beat(scene, 'Check every input');
  const access = beat(scene, 'And give the');
  const keys = beat(scene, 'Keys and passwords');
  return (
    <Backdrop>
      <Header kicker="DESIGN" title="5 · Careful with actions" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <div style={{ display: 'flex', gap: 30 }}>
          <Pop at={keep} style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Chip text="search_matters" color={TEAL} size={34} mono /><Chip text="read · auto-allow" color={colors.success} size={28} /></Pop>
          <Pop at={keep + 10} style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Chip text="log_time" color={TEAL} size={34} mono /><Chip text="write · ask first" color={colors.human} size={28} /></Pop>
        </div>
        <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <Label text="Check every input on the server" at={check} size={32} />
          <Label text="Only the access it needs" at={access} size={32} />
        </div>
        <Pop at={keys} style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <Card color={colors.success} style={{ fontFamily: fonts.mono, fontSize: 28 }}>env var · MATTERS_API_KEY=…</Card>
          <Card color={colors.warning} style={{ fontFamily: fonts.mono, fontSize: 28, textDecoration: 'line-through', textDecorationColor: colors.warning }}>api_key = "sk-…" in code</Card>
          <Card color={colors.warning} style={{ fontFamily: fonts.mono, fontSize: 28, textDecoration: 'line-through', textDecorationColor: colors.warning }}>key in a tool result</Card>
        </Pop>
        <Pop at={fifth}><Tag text="Illustrative key names" /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 53 · Extensions (opt-in): MCP Apps, Tasks, Skills over MCP. */
export const S53: SceneComponent = ({ scene }) => {
  const ext = beat(scene, 'MCP has an');
  const apps = beat(scene, 'MCP Apps let');
  const tasks = beat(scene, 'Tasks are for');
  const skills = beat(scene, 'And Skills over');
  const need = beat(scene, "You don't need");
  const frame = useCurrentFrame();
  const cards = [
    { at: apps, title: 'MCP Apps', body: 'An interactive chart or form inside the conversation', vis: <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 70 }}>{[30, 55, 40, 70].map((h, i) => <div key={i} style={{ width: 26, height: h, background: TEAL, borderRadius: 4 }} />)}</div> },
    { at: tasks, title: 'Tasks', body: 'Long-running work · check back later', vis: <div style={{ width: 260, height: 26, borderRadius: 13, border: `2px solid ${colors.line}`, overflow: 'hidden' }}><div style={{ height: '100%', width: `${20 + 60 * ramp(frame, tasks, 90)}%`, background: TEAL }} /></div> },
    { at: skills, title: 'Skills over MCP', body: 'Step-by-step instructions for agents', vis: <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 22 }}>{['☑ Step 1', '☑ Step 2', '☐ Step 3'].map((s) => <span key={s}>{s}</span>)}</div> },
  ];
  return (
    <Backdrop>
      <Header kicker="WHAT'S NEXT" title="Extensions" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <Label text="Extensions · opt-in" at={ext} size={40} />
        <div style={{ display: 'flex', gap: 30 }}>
          {cards.map((c) => (
            <Pop key={c.title} at={c.at}>
              <Card width={520} color={TEAL} style={{ display: 'flex', flexDirection: 'column', gap: 18, minHeight: 300 }}>
                <div style={{ fontSize: 40, fontWeight: 800 }}>{c.title}</div>
                {c.vis}
                <div style={{ fontSize: 28 }}>{c.body}</div>
              </Card>
            </Pop>
          ))}
        </div>
        <Pop at={need} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Chip text="Not needed to start" color={colors.human} size={30} />
          <SourceTag text={SRC.release} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** A build strip: steps joined by arrows. */
const Strip: React.FC<{ label: string; steps: string[]; at: number }> = ({ label, steps, at }) => (
  <Pop at={at} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
    <span style={{ width: 160, fontSize: 36, fontWeight: 800, color: colors.human }}>{label}</span>
    {steps.map((s, i) => (
      <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Chip text={s} color={TEAL} size={34} />
        {i < steps.length - 1 ? <Arrow size={36} color={TEAL} /> : null}
      </div>
    ))}
  </Pop>
);

/** Scene 54 · Everything in one minute: the roadmap ticks as each idea returns. */
export const S54: SceneComponent = ({ scene }) => {
  const open = beat(scene, 'MCP is an');
  const host = beat(scene, 'A host runs');
  const msgs = beat(scene, 'The messages are');
  const blocks = beat(scene, 'Servers offer tools');
  const server = beat(scene, 'To build a');
  const app = beat(scene, 'To build your');
  const keep = beat(scene, 'Then keep it');
  const use = beat(scene, 'and connect them');
  return (
    <Backdrop>
      <Header kicker="RECAP" title="Everything in one minute" />
      <div style={{ position: 'absolute', top: 130, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <Roadmap ticks={[open, host, blocks, use, server, app, keep]} lit={[open, host, blocks, use, server, app, keep]} width={1700} size={23} />
      </div>
      <Phase from={open} to={host} style={{ top: 260 }}>
        <div style={{ fontSize: 60, fontWeight: 800, textAlign: 'center' }}>An open standard<br /><span style={{ color: TEAL }}>AI apps ↔ tools and data</span></div>
      </Phase>
      <Phase from={host} to={msgs} style={{ top: 260 }}>
        <HostDiagram at={host} serversAt={host} clientsLabelAt={host} size={0.8} />
      </Phase>
      <Phase from={msgs} to={blocks} style={{ top: 260, flexDirection: 'row', gap: 20 }}>
        {['JSON-RPC', 'stdio · local', 'Streamable HTTP · remote', 'OAuth'].map((t, i) => <Label key={t} text={t} at={msgs + i * 12} size={36} />)}
      </Phase>
      <Phase from={blocks} to={server} style={{ top: 260 }}>
        <BlockCards at={[blocks, blocks, blocks]} whoAt={[blocks + 10, blocks + 30, blocks + 50]} slotAt={blocks} size={0.85} />
      </Phase>
      <Phase from={server} to={keep} style={{ top: 260, gap: 50 }}>
        <Strip label="Server" steps={['Plan', 'Decorate', 'Test', 'Connect']} at={server} />
        <Strip label="App" steps={['Connect', 'List tools', 'Loop']} at={app} />
      </Phase>
      <Phase from={keep} style={{ top: 260 }}>
        <div style={{ fontSize: 80, fontWeight: 800 }}>Small · clear · <span style={{ color: TEAL }}>safe</span></div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 55 · Code is linked; next up: the 20-minute build. Outro. */
export const S55: SceneComponent = ({ scene }) => {
  const app = beat(scene, 'the app is');
  const next = beat(scene, 'Coming up in');
  return (
    <Backdrop>
      <Phase from={0} to={next} style={{ top: 0, flexDirection: 'row', gap: 50 }}>
        <Card color={TEAL} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>Server<br /><span style={{ color: TEAL }}>&lt; 70 lines</span></Card>
        <Pop at={app}><Card color={colors.human} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>App<br /><span style={{ color: colors.human }}>≈ 50 lines</span></Card></Pop>
        <Pop at={app + 15}><Chip text="All the code: link in the description" color={colors.line} size={32} /></Pop>
      </Phase>
      <Sequence from={next} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Outro
            heading="Watch next"
            cards={[
              { title: 'Build an MCP Server for Your Own App in 20 Minutes', comingSoon: true },
              { title: "What AI Actually Changes About a Software Engineer's Job", image: 'thumbs/thumb-16.png' },
            ]}
            subscribeLine="Subscribe so you don't miss it"
          />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};
