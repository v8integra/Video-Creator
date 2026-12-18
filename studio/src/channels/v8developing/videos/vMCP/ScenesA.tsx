import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { LockIcon, ModelCore } from '../v09/Parts';
import { Arrow, Box, Phase, Pop, Tick } from '../v11/Parts';
import { META_LINE, RAW_REQUEST, RAW_RESPONSE } from './code';
import { CARD_FRAMES, ChapterCard, Crossed, Gear, Header, Host, JsonCard, Label, MID, Num, Person, PlugIcon, REAL, Roadmap, Server, SocketIcon, SRC, TEAL, ToolCall, UsbPlug, Wire } from './Parts';

/** Scene 1 · A model alone only reads and writes text; MCP connects it. Title and the four promises. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const cant = beat(scene, "It can't check");
  const mcp = beat(scene, 'MCP, the Model');
  const video = beat(scene, 'In this video,');
  const promises = ['what MCP is,', 'how it works', 'how to use', 'how to build'].map((p) => beat(scene, p));
  const need = beat(scene, "You don't need");
  const lit = frame >= mcp + 12;
  const things = ['Calendar', 'Customers', 'Your app'];
  return (
    <Backdrop>
      <Phase from={0} to={video} style={{ top: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          <Card color={colors.ai} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: 30 }}>
            <ModelCore size={220} />
            <div style={{ fontSize: 32, fontWeight: 800, color: colors.muted }}>Text in → text out</div>
          </Card>
          <Wire width={140} at={cant} color={lit ? TEAL : colors.line} dashed={!lit} />
          <Pop at={mcp} style={{ display: 'flex', alignItems: 'center' }}>
            <SocketIcon size={110} filled={lit} />
            <div style={{ marginLeft: -6, rotate: '-90deg', translate: `${(1 - ramp(frame, mcp, 12)) * 60}px 0` }}><PlugIcon size={110} /></div>
          </Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginLeft: 10 }}>
            {things.map((t, i) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center' }}>
                <Wire width={120} at={cant + i * 6} color={lit ? TEAL : colors.line} dashed={!lit} />
                <Pop at={cant + i * 6}>
                  <Box text={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>{lit ? null : <LockIcon size={40} color={colors.muted} />}{t}</span>} color={lit ? TEAL : colors.line} size={38} width={360} />
                </Pop>
              </div>
            ))}
          </div>
        </div>
        <Pop at={mcp}><div style={{ fontSize: 44, fontWeight: 800 }}><span style={{ color: TEAL }}>MCP</span> · the Model Context Protocol</div></Pop>
      </Phase>
      <Phase from={video} style={{ top: 0, gap: 56 }}>
        <TitleCard title="MCP From Zero" subtitle="What it is, how it works, and how to build one" align="center" size={120} highlights={[{ word: 'MCP', tone: 'ai' }]} />
        <div style={{ display: 'flex', gap: 22 }}>
          {['What it is', 'How it works', 'Use it', 'Build one'].map((t, i) => (
            <Label key={t} text={t} at={promises[i]} size={40} />
          ))}
        </div>
        <Pop at={need} style={{ display: 'flex', gap: 18 }}>
          <Chip text="No MCP knowledge needed" color={colors.human} size={32} />
          <Chip text="A little Python" color={colors.human} size={32} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · The plan: seven parts, each lit as it's named. */
export const S02: SceneComponent = ({ scene }) => {
  const lit = ['Why MCP exists.', 'How it works.', 'The three building', 'Using MCP servers', 'Building a server', 'Building your own', 'And how to'].map((p) => beat(scene, p));
  const desc = beat(scene, 'The chapters are');
  return (
    <Backdrop>
      <Header kicker="THE PLAN" title="Seven parts" />
      <Phase from={0} style={{ ...MID, gap: 60 }}>
        <Roadmap lit={lit} at={4} size={30} />
        <div style={{ display: 'flex', gap: 10, width: 1700 }}>
          {['The problem', 'On the wire', 'Tools · resources · prompts', 'In your tools', 'Step by step', '≈ 50 lines', 'And keep it safe'].map((t, i) => (
            <Pop key={t} at={lit[i] + 4} style={{ flex: 1, textAlign: 'center', fontSize: 24, fontWeight: 700, color: colors.muted }}>{t}</Pop>
          ))}
        </div>
        <Label text="Chapters in the description" at={desc} color={colors.human} size={34} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 3 · Chapter 1. Tool use in 30 seconds: the model asks, your code runs it. */
export const S03: SceneComponent = ({ scene }) => {
  const describe = beat(scene, 'You describe a');
  const decides = beat(scene, 'When the model decides');
  const replies = beat(scene, 'It replies with');
  const runs = beat(scene, 'Your code runs');
  const back = beat(scene, 'sends back the');
  const carries = beat(scene, 'and the model carries');
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={1} title="Why MCP exists" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 40, gap: 44 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <Box text="Your app" color={colors.human} size={44} />
            <Pop at={runs}><Gear size={90} /></Pop>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 760 }}>
            <Pop at={describe} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Card color={TEAL} style={{ flex: 1, fontSize: 28 }}>
                <div style={{ fontWeight: 800, color: TEAL, fontSize: 22, letterSpacing: '0.12em' }}>TOOL</div>
                <div>name · what it does · inputs</div>
              </Card>
              <Arrow size={56} color={TEAL} />
            </Pop>
            <Pop at={replies} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Arrow size={56} color={colors.ai} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <ToolCall name='call get_weather {city: "Paris"}' color={colors.ai} label="Request" />
                <Tag text="Illustrative" style={{ alignSelf: 'flex-start', fontSize: 16 }} />
              </div>
            </Pop>
            <Pop at={back} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Card color={colors.human} style={{ flex: 1, fontSize: 28 }}>Result: 18 °C, sunny</Card>
              <Arrow size={56} color={colors.human} />
            </Pop>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <ModelCore size={220} />
            <Pop at={decides}><Chip text="Runs nothing itself" color={colors.ai} size={26} /></Pop>
            <Pop at={carries}><Chip text="Writes the answer" color={colors.ai} size={26} /></Pop>
          </div>
        </div>
        <Pop at={runs}><div style={{ fontSize: 50, fontWeight: 800 }}>The model <span style={{ color: colors.ai }}>asks</span>. Your code <span style={{ color: colors.human }}>runs it</span>.</div></Pop>
      </Phase>
    </Backdrop>
  );
};

const APPS = 10;
/** Ten apps on the left, ten services on the right: every pair wired (`tangle`), or each wired once to an MCP bar (`hub`). */
const Grid: React.FC<{ mode: 'tangle' | 'hub'; drawAt: number; drawFrames?: number }> = ({ mode, drawAt, drawFrames = 90 }) => {
  const frame = useCurrentFrame();
  const W = 1000;
  const H = 560;
  const y = (i: number) => 28 + (i * (H - 56)) / (APPS - 1);
  const p = ramp(frame, drawAt, drawFrames);
  const pairs: [number, number][] = [];
  for (let a = 0; a < APPS; a++) for (let s = 0; s < APPS; s++) pairs.push([a, s]);
  const shown = Math.round(p * pairs.length);
  return (
    <div style={{ position: 'relative', width: W + 280, height: H }}>
      <svg width={W} height={H} style={{ position: 'absolute', left: 140, top: 0 }}>
        {mode === 'tangle'
          ? pairs.slice(0, shown).map(([a, s]) => <line key={`${a}-${s}`} x1={0} y1={y(a)} x2={W} y2={y(s)} stroke={colors.warning} strokeOpacity={0.45} strokeWidth={2} />)
          : Array.from({ length: APPS }, (_, i) => (
              <g key={i} opacity={p}>
                <line x1={0} y1={y(i)} x2={W / 2 - 40} y2={H / 2} stroke={TEAL} strokeWidth={3} />
                <line x1={W / 2 + 40} y1={H / 2} x2={W} y2={y(i)} stroke={TEAL} strokeWidth={3} />
              </g>
            ))}
      </svg>
      {mode === 'hub' ? (
        <div style={{ position: 'absolute', left: 140 + W / 2 - 40, top: 0, width: 80, height: H, borderRadius: 20, background: `${TEAL}55`, border: `4px solid ${TEAL}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p }}>
          <span style={{ rotate: '-90deg', fontSize: 40, fontWeight: 800, letterSpacing: '0.3em' }}>MCP</span>
        </div>
      ) : null}
      {Array.from({ length: APPS }, (_, i) => (
        <div key={`a${i}`} style={{ position: 'absolute', left: 0, top: y(i) - 22, width: 130, height: 44, borderRadius: 10, border: `2px solid ${colors.human}`, background: colors.bgRaised, fontSize: 20, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{`App ${i + 1}`}</div>
      ))}
      {Array.from({ length: APPS }, (_, i) => (
        <div key={`s${i}`} style={{ position: 'absolute', left: 150 + W, top: y(i) - 22, width: 130, height: 44, borderRadius: 10, border: `2px solid ${colors.muted}`, background: colors.bgRaised, fontSize: 20, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{`Service ${i + 1}`}</div>
      ))}
    </div>
  );
};

/** Scene 4 · Every app × every service = custom glue: 10 × 10 = 100. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const one = beat(scene, 'One chat app');
  const every = beat(scene, 'Every new app');
  const ten = beat(scene, 'Ten apps and');
  const count = Math.round(100 * ramp(frame, one, every - one + 60));
  return (
    <Backdrop>
      <Header kicker="THE PROBLEM" title="Glue code everywhere" color={colors.warning} />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <Grid mode="tangle" drawAt={one} drawFrames={every - one + 60} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: 340, alignItems: 'center' }}>
          <div style={{ fontSize: 120, fontWeight: 800, color: colors.warning, fontVariantNumeric: 'tabular-nums' }}>{count}</div>
          <div style={{ fontSize: 34, fontWeight: 700, color: colors.muted }}>integrations</div>
          <Pop at={ten}><div style={{ fontSize: 40, fontWeight: 800, textAlign: 'center' }}>10 × 10 = 100</div></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 5 · One shared standard: 10 + 10, one plug shape. */
export const S05: SceneComponent = ({ scene }) => {
  const writes = beat(scene, 'A service writes');
  const ten = beat(scene, 'Ten apps and');
  const usb = beat(scene, 'The official MCP');
  return (
    <Backdrop>
      <Header kicker="THE FIX" title="One shared standard" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <Grid mode="hub" drawAt={writes} drawFrames={30} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 360, alignItems: 'center' }}>
          <Pop at={ten}><div style={{ fontSize: 110, fontWeight: 800, color: TEAL }}>10 + 10</div></Pop>
          <Pop at={ten}><div style={{ fontSize: 30, fontWeight: 700, color: colors.muted, textAlign: 'center' }}>10 servers · 10 clients</div></Pop>
          <Pop at={usb} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginTop: 20 }}>
            <UsbPlug size={200} />
            <div style={{ fontSize: 36, fontWeight: 800 }}>One plug shape</div>
            <SourceTag text={SRC.site} />
          </Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 6 · When you need MCP: plain tool use for one app, MCP for many hosts or others' tools. */
export const S06: SceneComponent = ({ scene }) => {
  const plain = beat(scene, "If you're writing");
  const mcp = beat(scene, 'MCP earns its');
  const many = beat(scene, 'like a chat');
  const others = beat(scene, 'Or when you');
  const once = beat(scene, 'Build once, plug');
  return (
    <Backdrop>
      <Header kicker="WHEN?" title="Do you need MCP?" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60, alignItems: 'flex-start', paddingTop: 30 }}>
        <Pop at={plain}>
          <Card width={620} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, minHeight: 520 }}>
            <div style={{ fontSize: 40, fontWeight: 800 }}>Plain tool use</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <Host label="One app" size={30}>
                <Chip text="tool A" color={colors.human} size={26} mono />
                <Chip text="tool B" color={colors.human} size={26} mono />
              </Host>
              <Arrow size={50} />
              <ModelCore size={140} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 32, fontWeight: 700 }}><Tick at={plain + 20} size={40} /> One app, your tools</div>
          </Card>
        </Pop>
        <Pop at={mcp}>
          <Card width={860} color={TEAL} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, minHeight: 520 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: TEAL }}>MCP</div>
            <Pop at={many} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Server name="Your server" size={28} />
              <Arrow size={40} color={TEAL} />
              {['Chat app', 'Editor', 'Team assistant'].map((h) => <Box key={h} text={h} color={colors.human} size={24} />)}
            </Pop>
            <Pop at={others} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Box text="Your app" color={colors.human} size={28} />
              <Arrow size={40} color={TEAL} />
              {['Theirs 1', 'Theirs 2', 'Theirs 3'].map((s) => <Server key={s} name={s} size={22} />)}
            </Pop>
          </Card>
        </Pop>
      </Phase>
      <Pop at={once} style={{ position: 'absolute', bottom: 10, left: 0, right: 0, textAlign: 'center', fontSize: 50, fontWeight: 800 }}>
        Build once, <span style={{ color: TEAL }}>plug in anywhere.</span>
      </Pop>
    </Backdrop>
  );
};

/** Scene 7 · History: released Nov 2024, donated Dec 2025, spec 2026-07-28. */
export const S07: SceneComponent = ({ scene }) => {
  const released = beat(scene, 'Anthropic released MCP');
  const donated = beat(scene, 'In December 2025,');
  const today = beat(scene, 'Today, many AI');
  const thousands = beat(scene, 'there are thousands');
  const versioned = beat(scene, 'The spec is');
  const current = beat(scene, 'The current version');
  const stops = [
    { at: released, date: 'Nov 2024', text: 'Released as an open standard', src: SRC.anthropic },
    { at: donated, date: 'Dec 2025', text: 'Agentic AI Foundation (Linux Foundation)', src: SRC.aaif },
    { at: current, date: 'Jul 2026', text: 'Spec 2026-07-28', src: SRC.spec },
  ];
  return (
    <Backdrop>
      <Header kicker="WHERE IT CAME FROM" title="An open standard" />
      <Phase from={0} style={{ ...MID, gap: 50 }}>
        <div style={{ display: 'flex', gap: 30 }}>
          {stops.map((s, i) => (
            <Pop key={s.date} at={s.at} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
              <Card color={TEAL} width={470} style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 230 }}>
                <div style={{ fontSize: 44, fontWeight: 800, color: TEAL }}>{s.date}</div>
                <div style={{ fontSize: 32 }}>{s.text}</div>
                <SourceTag text={s.src} />
              </Card>
              {i < 2 ? <Arrow size={50} color={TEAL} /> : null}
            </Pop>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {['Chat app', 'Code editor', 'Coding agent', 'Desktop app', 'Team assistant'].map((t, i) => (
            <Label key={t} text={t} at={today + i * 5} color={colors.human} size={28} />
          ))}
          <Label text="Thousands of servers" at={thousands} size={30} />
        </div>
        <Pop at={versioned} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ fontSize: 32, fontWeight: 700, color: colors.muted }}>Versioned by date ·</span>
          <Chip text="2026-07-28" color={TEAL} size={40} mono />
          <span style={{ fontSize: 32, fontWeight: 700 }}>this video</span>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** The host with the model inside and three client sockets cabled to three servers. */
export const HostDiagram: React.FC<{ at: number; serversAt: number; names?: string[]; clientsLabelAt?: number; size?: number }> = ({ at, serversAt, names = ['Matters', 'Files', 'Calendar'], clientsLabelAt = 1e9, size = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', scale: String(size) }}>
      <Pop at={at}>
        <Host label="Host · the AI app" width={480} height={520} size={34}>
          <ModelCore size={200} />
        </Host>
      </Pop>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, marginLeft: -40 }}>
        {names.map((n, i) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', opacity: ramp(frame, serversAt + i * 8, 8) }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <SocketIcon size={80} filled />
              <span style={{ fontSize: 22, fontWeight: 800, color: TEAL, opacity: ramp(frame, clientsLabelAt, 8) }}>Client</span>
            </div>
            <Wire width={150} at={serversAt + i * 8} />
            <Server name={n} size={34} />
          </div>
        ))}
      </div>
    </div>
  );
};

/** Scene 8 · Chapter 2. Three roles: host, client (one per server), server. */
export const S08: SceneComponent = ({ scene }) => {
  const host = beat(scene, 'The host is');
  const server = beat(scene, 'The server is');
  const client = beat(scene, 'And the client');
  const exactly = beat(scene, 'each client talks');
  const three = beat(scene, 'So a host');
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={2} title="How it works" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 0, flexDirection: 'row', gap: 60 }}>
        <HostDiagram at={CARD_FRAMES} serversAt={server} clientsLabelAt={client} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 520 }}>
          <Label text="Host = the AI app" at={host} color={colors.human} size={34} />
          <Label text="Server = offers capabilities" at={server} size={34} />
          <Label text="Client = one per server" at={client} size={34} />
          <Pop at={exactly}>
            <Card style={{ fontSize: 28, fontStyle: 'italic' }}>
              “communicates with exactly one server”
              <div style={{ marginTop: 10 }}><SourceTag text={SRC.arch} /></div>
            </Card>
          </Pop>
          <Pop at={three}><div style={{ fontSize: 40, fontWeight: 800 }}>3 servers → <span style={{ color: TEAL }}>3 clients</span></div></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/**
 * The model never talks to a server: the host is in the middle. Shared with Short MCP-1.
 * `vertical` stacks the path for a 756-wide Short.
 */
export const MiddlePath: React.FC<{ never: number; host: number; asks: number; call: number; back: number; permission: number; vertical?: boolean }> = ({ never, host, asks, call, back, permission, vertical }) => {
  const frame = useCurrentFrame();
  const s = 1;
  const chain = [
    { el: <ModelCore size={vertical ? 120 : 150} />, at: 0 },
    { el: <Box text="Host" color={colors.human} size={40 * s} />, at: host },
    { el: <Box text="Client" color={TEAL} size={36 * s} />, at: host + 8 },
    { el: <Server name="Server" size={34 * s} />, at: 0 },
  ];
  const arrows = [
    { at: asks, label: 'tools' },
    { at: call, label: 'call' },
    { at: call + 8, label: 'call' },
  ];
  const direct = 1 - ramp(frame, host - 8, 8);
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: vertical ? 24 : 36 }}>
      {direct > 0 ? (
        <div style={{ opacity: direct, display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: 30 }}>
          <ModelCore size={170 * s} />
          <Crossed at={never + 12}>
            <Wire width={vertical ? 160 : 360} at={never} color={colors.warning} dashed vertical={vertical} />
          </Crossed>
          <Server name="Server" size={36 * s} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: vertical ? 10 : 20, opacity: ramp(frame, host, 10) }}>
          {chain.map((c, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: 20 * s }}>
              <Pop at={c.at}>{c.el}</Pop>
              {i < 3 ? (
                <div style={{ display: 'flex', flexDirection: vertical ? 'row' : 'column', alignItems: 'center', gap: 8, opacity: ramp(frame, arrows[i].at, 8) }}>
                  <span style={{ fontSize: 44 * s, fontWeight: 800, color: TEAL }}>{vertical ? '⇅' : '⇄'}</span>
                  <span style={{ fontSize: 22 * s, fontWeight: 700, color: colors.muted }}>{arrows[i].label}</span>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
      {vertical ? null : <Pop at={back}><Chip text="Result goes back through the host" color={colors.human} size={30} /></Pop>}
      <Pop at={permission} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px', borderRadius: 18, border: `3px solid ${colors.human}`, background: '#1A1A2E' }}>
        <Person size={60 * s} />
        <span style={{ fontSize: 40 * s, fontWeight: 800 }}>Allow <span style={{ fontFamily: fonts.mono, color: colors.human }}>log_time</span>?</span>
      </Pop>
    </div>
  );
};

/** Scene 9 · The model never talks to a server directly; the host does, and can ask permission. */
export const S09: SceneComponent = ({ scene }) => {
  const never = beat(scene, 'The model never');
  const host = beat(scene, 'The host does.');
  const asks = beat(scene, 'The host asks');
  const call = beat(scene, 'the host makes');
  const back = beat(scene, 'gets the result,');
  const permission = beat(scene, 'Because the host');
  return (
    <Backdrop>
      <Header kicker="THE KEY IDEA" title="The host is in the middle" />
      <Phase from={0} style={{ ...MID }}>
        <div style={{ scale: '1.3' }}>
          <MiddlePath never={never} host={host} asks={asks} call={call} back={back} permission={permission} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 10 · Tracing one request: seven steps, model ×2, server ×1. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = ['You type:', 'so it sends', 'The model replies:', 'The host sends', 'The server runs', 'The host adds', 'and the model writes'].map((p) => beat(scene, p));
  const total = beat(scene, "That's one question,");
  const steps: { from: string; to: string; what: string; c: string }[] = [
    { from: 'You', to: 'Host', what: '“Find the Rivera Bakery matter”', c: colors.human },
    { from: 'Host', to: 'Model', what: 'message + tool list', c: colors.ai },
    { from: 'Model', to: 'Host', what: 'search_matters {text: "rivera"}', c: colors.ai },
    { from: 'Host', to: 'Server', what: 'tools/call', c: TEAL },
    { from: 'Server', to: 'Host', what: 'M-1042 · Rivera Bakery Ltd', c: TEAL },
    { from: 'Host', to: 'Model', what: 'result added', c: colors.ai },
    { from: 'Model', to: 'You', what: 'the answer', c: colors.ai },
  ];
  const model = frame >= at[5] ? 2 : frame >= at[1] ? 1 : 0;
  const srv = frame >= at[3] ? 1 : 0;
  return (
    <Backdrop>
      <Header kicker="TRACE" title="One request, step by step" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 1150 }}>
          {steps.map((s, i) => (
            <Pop key={i} at={at[i]} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Num n={i + 1} color={s.c} />
              <span style={{ width: 300, fontSize: 30, fontWeight: 800 }}>{`${s.from} → ${s.to}`}</span>
              <span style={{ fontSize: 30, fontFamily: s.what.includes('{') || s.what.includes('/') ? fonts.mono : undefined, fontVariantLigatures: 'none' }}>{s.what}</span>
            </Pop>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <Card color={colors.ai} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>Model ×{model}</Card>
          <Card color={TEAL} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>Server ×{srv}</Card>
          <Pop at={total}><div style={{ fontSize: 30, fontWeight: 700, color: colors.muted, textAlign: 'center' }}>one question</div></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 11 · Two transports: stdio (local) and Streamable HTTP (remote). */
export const S11: SceneComponent = ({ scene }) => {
  const stdio = beat(scene, 'Standard I/O, or');
  const pipes = beat(scene, 'and they talk');
  const http = beat(scene, 'Streamable HTTP is');
  const post = beat(scene, 'each message is');
  const local = beat(scene, 'Local is the');
  const remote = beat(scene, 'Remote is how');
  return (
    <Backdrop>
      <Header kicker="TRANSPORTS" title="How messages travel" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50, alignItems: 'stretch', paddingTop: 20, paddingBottom: 20 }}>
        <Pop at={stdio}>
          <Card width={800} color={TEAL} style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center', height: 600 }}>
            <div style={{ fontSize: 44, fontWeight: 800 }}>stdio · <span style={{ color: TEAL }}>local</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <Box text="Host" color={colors.human} size={36} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 70, paddingTop: 30 }}>
                <Wire width={160} at={pipes} label="stdin →" />
                <Wire width={160} at={pipes + 6} label="← stdout" />
              </div>
              <Box text="python matters_server.py" color={TEAL} size={24} mono />
            </div>
            <Chip text="Your computer · the host starts it" color={colors.line} size={26} />
            <Label text="Easiest to build" at={local} size={32} />
          </Card>
        </Pop>
        <Pop at={http}>
          <Card width={800} color={colors.ai} style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center', height: 600 }}>
            <div style={{ fontSize: 44, fontWeight: 800 }}>Streamable HTTP · <span style={{ color: colors.ai }}>remote</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <Box text="Host" color={colors.human} size={36} />
              <Wire width={150} at={post} color={colors.ai} label="POST" />
              <Box text="☁ server" color={colors.ai} size={36} />
            </div>
            <Chip text="https://mcp.matters.example/mcp" color={colors.ai} size={26} mono />
            <Label text="Share with a team" at={remote} color={colors.ai} size={32} />
            <Pop at={post + 20}><Chip text="HTTP+SSE: deprecated" color={colors.muted} size={22} /></Pop>
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 12 · JSON-RPC 2.0 on the wire: a real request and the real reply from our server. */
export const S12: SceneComponent = ({ scene }) => {
  const shape = beat(scene, 'A request has');
  const real = beat(scene, "Here's a real");
  const name = beat(scene, 'the tool name');
  const reply = beat(scene, "And here's the");
  const content = beat(scene, 'the content, a');
  const flag = beat(scene, 'a flag saying');
  const same = beat(scene, 'and the same');
  const sdk = beat(scene, "You'll almost never");
  return (
    <Backdrop>
      <Header kicker="ON THE WIRE" title="JSON-RPC 2.0" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40, alignItems: 'flex-start', paddingTop: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <JsonCard title="Request · tools/call" lines={RAW_REQUEST} size={25} width={820} at={real - 10} tag={REAL} glow={[{ lines: [0], at: shape }, { lines: [1], at: real }, { lines: [2, 3], at: name }]} />
          <JsonCard title="Response" lines={RAW_RESPONSE} size={21} width={1000} at={reply} tag={REAL} glow={[{ lines: [2, 3], at: content }, { lines: [4], at: flag, color: colors.success }, { lines: [0], at: same, color: colors.human }]} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 560 }}>
          <Label text="id · method · params" at={shape} size={30} mono />
          <Label text='"isError": false' at={flag} color={colors.success} size={30} mono />
          <Label text='Same "id": 2 → matches the request' at={same} color={colors.human} size={28} />
          <Pop at={sdk}><Card style={{ fontSize: 30 }}>The SDK writes these for you.<br /><span style={{ color: TEAL }}>Knowing them helps you debug.</span></Card></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 13 · What changed in 2026-07-28: no initialize handshake, no sessions; _meta on every request; server/discover. */
export const S13: SceneComponent = ({ scene }) => {
  const earlier = beat(scene, 'Earlier versions started');
  const stateless = beat(scene, 'The new version');
  const carries = beat(scene, 'Every request carries');
  const discover = beat(scene, 'and servers answer');
  const scale = beat(scene, 'That makes remote');
  const tutorial = beat(scene, 'If a tutorial');
  return (
    <Backdrop>
      <Header kicker="NEW IN 2026-07-28" title="Stateless" />
      <Phase from={0} style={{ ...MID, gap: 34 }}>
        <div style={{ display: 'flex', gap: 50 }}>
          <Pop at={earlier}>
            <Card width={700} style={{ display: 'flex', flexDirection: 'column', gap: 16, opacity: 0.6, minHeight: 380 }}>
              <div style={{ fontSize: 36, fontWeight: 800 }}>Before (2025)</div>
              {['initialize (handshake)', 'session ID', 'request · request · request'].map((t, i) => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Num n={i + 1} color={colors.muted} size={36} />
                  <span style={{ fontFamily: fonts.mono, fontSize: 28 }}>{t}</span>
                </div>
              ))}
              <Pop at={tutorial}><Tag text="Older tutorials" /></Pop>
            </Card>
          </Pop>
          <Pop at={stateless}>
            <Card width={820} color={TEAL} style={{ display: 'flex', flexDirection: 'column', gap: 16, minHeight: 380 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: TEAL }}>2026-07-28</div>
              {[0, 1, 2].map((i) => (
                <Pop key={i} at={stateless + 8 + i * 6} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontFamily: fonts.mono, fontSize: 28 }}>request</span>
                  <Pop at={carries}><Chip text="_meta: protocolVersion · clientCapabilities" color={TEAL} size={22} mono /></Pop>
                </Pop>
              ))}
              <Label text="server/discover" at={discover} size={30} mono />
            </Card>
          </Pop>
        </div>
        <Pop at={carries}><JsonCard title="From the real request in scene 12" lines={[META_LINE]} size={22} width={1500} tag={REAL} /></Pop>
        <Pop at={scale} style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <Chip text="Remote servers: simpler to run and scale" color={colors.success} size={30} />
          <SourceTag text={SRC.changelog} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 14 · Notifications over subscriptions/listen. */
export const S14: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const listen = beat(scene, 'A client can');
  const notes = ['the tool list', 'the prompt list', 'or a resource'].map((p) => beat(scene, p));
  const adds = beat(scene, 'So if your');
  const labels = ['tools list changed', 'prompts list changed', 'resource updated'];
  return (
    <Backdrop>
      <Header kicker="NOTIFICATIONS" title="When something changes" />
      <Phase from={0} style={{ ...MID, gap: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          <Host label="Host" width={420} height={380} size={32}>
            <div style={{ fontSize: 24, fontWeight: 800, color: colors.muted }}>Tool list</div>
            {['search_matters', 'log_time'].map((t) => <Chip key={t} text={t} color={TEAL} size={24} mono />)}
            <Pop at={adds}><Chip text="new_tool ✦" color={colors.success} size={24} mono /></Pop>
          </Host>
          <div style={{ position: 'relative', width: 700, height: 200, display: 'flex', alignItems: 'center' }}>
            <Wire width={700} at={listen} label="subscriptions/listen" />
            {labels.map((l, i) => {
              const p = ramp(frame, notes[i], 40);
              return (
                <div key={l} style={{ position: 'absolute', top: 120, left: `${(1 - p) * 70}%`, opacity: frame >= notes[i] ? 1 - ramp(frame, notes[i] + 45, 8) : 0 }}>
                  <Chip text={`← ${l}`} color={TEAL} size={24} />
                </div>
              );
            })}
          </div>
          <Server name="Matters" size={36} />
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          {labels.map((l, i) => <Label key={l} text={l} at={notes[i]} size={28} />)}
        </div>
        <Pop at={adds} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Chip text="No restart needed" color={colors.success} size={32} />
          <SourceTag text={SRC.changelog} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};
