import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, ShieldIcon } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { Arrow, Box, Phase, Pop, Tick } from '../v11/Parts';
import {
  ADD_LOCAL,
  ADD_REMOTE,
  DEV_CMD,
  ERR_TOOL,
  ERR_TYPE,
  ERR_VALUE,
  FASTMCP_ERR,
  HTTP_RUN,
  LOG_OK,
  MATTERS,
  MATTERS_JSON,
  PARSE_ERR,
  PRINT_LINE,
  PROMPT_TEXT,
  PS,
  PYTEST_OUT,
  RESOURCE_OUT,
  SERVER,
  SETUP_TERM,
  TEST,
  TOOLS_LIST,
  UVICORN,
  VALUE_ERROR_LINE,
  VPS,
} from './code';
import { CARD_FRAMES, ChapterCard, Crossed, EXAMPLE, Header, Host, JsonCard, Label, MID, MOCK, Num, Pane, Permission, PlugIcon, REAL, Server, SocketIcon, SRC, TEAL, Term, ToolCall } from './Parts';
import { BLOCKS } from './ScenesB';

const FILE = 'matters_server.py';
const GOALS = ['Find matters', 'Log time', 'Read details', 'Draft an update'] as const;

/** Scene 26 · Chapter 5. The app: a made-up law firm's matter tracker, and four goals. */
export const S26: SceneComponent = ({ scene }) => {
  const app = beat(scene, 'Our app is');
  const each = beat(scene, 'Each matter has');
  const goal = beat(scene, 'The goal is');
  const made = beat(scene, 'All the data');
  const later = beat(scene, 'A full build,');
  const goalAt = ['find matters,', 'log time,', "read a matter's", 'and draft a'].map((p) => beat(scene, p));
  const start = Math.min(CARD_FRAMES, app - 10);
  return (
    <Backdrop>
      <Phase from={0} to={start} style={{ top: 0 }}>
        <ChapterCard n={5} title="Building a server" />
      </Phase>
      <Phase from={start} style={{ top: 0, gap: 34 }}>
        <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          <Pop at={app}>
            <div style={{ width: 640, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}` }}>
              <div style={{ padding: '12px 20px', background: '#1B2340', fontSize: 30, fontWeight: 800 }}>Matter Tracker</div>
              <div style={{ background: colors.bgRaised, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {MATTERS.map((m) => (
                  <div key={m.id} style={{ display: 'flex', gap: 16, fontSize: 26, padding: '8px 12px', borderRadius: 10, border: `2px solid ${colors.line}` }}>
                    <span style={{ fontFamily: fonts.mono, color: TEAL }}>{m.id}</span>
                    <span style={{ fontWeight: 700 }}>{m.client}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', gap: 10 }}>
                  <Tag text={MOCK} style={{ fontSize: 16 }} />
                  <Pop at={made}><Tag text="Made-up data" style={{ fontSize: 16, color: colors.human, borderColor: colors.human }} /></Pop>
                </div>
              </div>
            </div>
          </Pop>
          <Pop at={each}><JsonCard title="matters.json" lines={MATTERS_JSON} size={16} width={1000} /></Pop>
        </div>
        <Pop at={goal} style={{ display: 'flex', gap: 18 }}>
          {GOALS.map((g, i) => <Label key={g} text={g} at={goalAt[i]} size={36} />)}
        </Pop>
        <Pop at={later}><Chip text="Coming later: the full build from an empty folder, in real time" color={colors.human} size={28} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 27 · Plan first: sort each goal into a building block. 2 tools · 1 resource · 1 prompt. */
export const S27: SceneComponent = ({ scene }) => {
  const sort = beat(scene, 'Then sort each');
  const tools = beat(scene, 'Finding matters and');
  const res = beat(scene, "A matter's full");
  const prompt = beat(scene, 'And a client');
  const tally = beat(scene, 'Two tools, one');
  const into = [[0, 1], [2], [3]];
  const at = [tools, res, prompt];
  return (
    <Backdrop>
      <Header kicker="PLAN FIRST" title="Goals → building blocks" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', gap: 36 }}>
          {BLOCKS.map((b, i) => (
            <Pop key={b.name} at={sort}>
              <div style={{ width: 480, minHeight: 320, padding: 24, borderRadius: 22, border: `4px solid ${TEAL}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
                {b.icon(80)}
                <div style={{ fontSize: 44, fontWeight: 800 }}>{b.name}</div>
                {into[i].map((g) => <Label key={g} text={GOALS[g]} at={at[i] + (g === 1 ? 12 : 0)} color={colors.human} size={32} />)}
              </div>
            </Pop>
          ))}
        </div>
        <Pop at={tally}><div style={{ fontSize: 60, fontWeight: 800 }}>2 tools · 1 resource · 1 prompt</div></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 28 · Setup: Python 3.11+, a venv, pip install "mcp[cli]". */
export const S28: SceneComponent = ({ scene }) => {
  const py = beat(scene, 'You need Python');
  const folder = beat(scene, 'Make a folder,');
  const install = beat(scene, 'and install the');
  const extra = beat(scene, 'That extra adds');
  const uv = beat(scene, 'If you use');
  const v2 = beat(scene, 'This video uses');
  return (
    <Backdrop>
      <Header kicker="SETUP" title="One minute" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <Term width={1500} size={30} tag={MOCK} lines={[{ t: SETUP_TERM[0], at: folder }, { t: SETUP_TERM[1], at: folder + 20 }, { t: SETUP_TERM[2], at: install }]} />
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center', width: 1500 }}>
          <Label text="Python 3.11+" at={py} color={colors.human} size={32} />
          <Label text="Mac/Linux: source .venv/bin/activate" at={folder + 20} color={colors.line} size={28} mono />
          <Label text='[cli] adds the "mcp" command' at={extra} size={30} />
          <Label text='uv add "mcp[cli]" also works' at={uv} size={30} mono />
          <Label text="mcp 2.x" at={v2} size={32} mono />
        </div>
        <Pop at={install}><SourceTag text={SRC.sdk} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 29 · Top of the file: MCPServer (FastMCP was renamed), load/save helpers. */
export const S29: SceneComponent = ({ scene }) => {
  const imp = beat(scene, 'Import MCPServer, create');
  const heads = beat(scene, 'A heads-up if');
  const helpers = beat(scene, 'Below it, two');
  return (
    <Backdrop>
      <Header kicker="THE CODE" title="Top of the file" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40 }}>
        <Pane file={FILE} lines={SERVER} from={0} to={18} size={23} width={1120} marks={[{ lines: [4, 9], at: imp }, { lines: [12, 13, 16, 17], at: helpers, color: colors.human }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 560 }}>
          <Label text='One server, one name: "Matter Tracker"' at={imp + 20} size={24} />
          <Pop at={heads}>
            <Term width={560} size={19} title="Older examples" lines={[{ t: 'from mcp.server.fastmcp import FastMCP', at: heads }, { t: FASTMCP_ERR, at: heads + 25, color: colors.warning }]} />
          </Pop>
          <Label text="FastMCP → MCPServer (SDK v2)" at={heads + 30} color={colors.human} size={28} />
          <Label text="load() · save() → matters.json" at={helpers} color={colors.human} size={28} mono />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 30 · The first tool: @mcp.tool(); name, docstring and type hints become the tool. */
export const S30: SceneComponent = ({ scene }) => {
  const deco = beat(scene, "It's a normal");
  const name = beat(scene, 'The function name');
  const doc = beat(scene, 'The docstring becomes');
  const hints = beat(scene, 'And the type');
  const ret = beat(scene, 'Search matters takes');
  return (
    <Backdrop>
      <Header kicker="TOOL 1" title="search_matters" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40 }}>
        <Pane file={FILE} lines={SERVER} from={20} to={29} size={24} width={1180} dim={{ lines: [20], until: 1e9 }} marks={[{ lines: [20], at: deco }, { lines: [21], at: name, color: colors.human }, { lines: [22], at: doc, color: colors.ai }, { lines: [21], at: hints, color: colors.success }, { lines: [24, 25, 26, 27, 28], at: ret }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 480 }}>
          <Label text="@mcp.tool() → an MCP tool" at={deco} size={28} mono />
          <Label text="function name → tool name" at={name} color={colors.human} size={28} />
          <Label text="docstring → description" at={doc} color={colors.ai} size={28} />
          <Label text="text: str → input schema" at={hints} color={colors.success} size={28} mono />
          <Label text="returns id · client · title" at={ret} size={28} />
          <Pop at={deco + 20}><Chip text="annotations: in a minute" color={colors.muted} size={22} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 31 · What the client receives: the real tools/list entry, generated from the function. */
export const S31: SceneComponent = ({ scene }) => {
  const name = beat(scene, 'The name.');
  const desc = beat(scene, 'The description from');
  const input = beat(scene, 'And an input');
  const out = beat(scene, 'The SDK even');
  const didnt = beat(scene, "We didn't write");
  const why = beat(scene, "That's why clear");
  return (
    <Backdrop>
      <Header kicker="WHAT THE CLIENT SEES" title="tools/list" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 30 }}>
        <Pane file={FILE} lines={SERVER} from={20} to={29} size={19} width={840} marks={[{ lines: [21], at: name, color: colors.human }, { lines: [22], at: desc, color: colors.ai }, { lines: [21], at: input, color: colors.success }, { lines: [21], at: out, color: colors.warning }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <JsonCard title="tools/list · search_matters" lines={TOOLS_LIST} size={22} width={820} tag={REAL} glow={[{ lines: [0], at: name, color: colors.human }, { lines: [1, 2], at: desc, color: colors.ai }, { lines: [3, 4, 5, 6], at: input, color: colors.success }, { lines: [7, 8, 9], at: out, color: colors.warning }]} />
          <Label text="We wrote none of this JSON" at={didnt} size={30} />
          <Label text="Names · docstrings · types = what the model sees" at={why} color={colors.human} size={26} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 32 · log_time, and why ToolError beats a plain ValueError. */
export const S32: SceneComponent = ({ scene }) => {
  const takes = beat(scene, 'It takes a');
  const finds = beat(scene, 'It finds the');
  const returns = beat(scene, 'and returns the');
  const raises = beat(scene, "If the id doesn't");
  const first = beat(scene, 'When we first');
  const tool = beat(scene, 'ToolError sends your');
  const fix = beat(scene, 'Now the model');
  return (
    <Backdrop>
      <Header kicker="TOOL 2" title="log_time" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 36 }}>
        <Pane
          file={FILE}
          lines={SERVER}
          from={31}
          to={44}
          size={20}
          width={1200}
          swap={{ line: 43, text: VALUE_ERROR_LINE, until: tool, strike: true }}
          marks={[{ lines: [32], at: takes }, { lines: [34, 35, 36, 37, 38, 39, 40], at: finds, color: colors.human }, { lines: [41, 42], at: returns, color: colors.success }, { lines: [43], at: raises, color: colors.warning }, { lines: [43], at: tool, color: colors.success }]}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 480 }}>
          <Label text="minutes: int" at={takes + 10} size={30} mono />
          <Pop at={first}>
            <Card color={colors.warning} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: colors.warning, letterSpacing: '0.1em' }}>VALUEERROR · REAL RESULT</span>
              <span style={{ fontFamily: fonts.mono, fontSize: 24 }}>{ERR_VALUE}</span>
              <span style={{ fontSize: 26, fontWeight: 800, color: colors.warning }}>No reason</span>
            </Card>
          </Pop>
          <Pop at={tool}>
            <Card color={colors.success} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: colors.success, letterSpacing: '0.1em' }}>TOOLERROR · REAL RESULT</span>
              <span style={{ fontFamily: fonts.mono, fontSize: 22 }}>{ERR_TOOL}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, fontWeight: 800, color: colors.success }}><Tick at={fix} size={34} /> Model can fix it</span>
            </Card>
          </Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 33 · Types are checked before your code runs. */
export const S33: SceneComponent = ({ scene }) => {
  const sends = beat(scene, 'If the model sends');
  const rejected = beat(scene, 'the call is rejected');
  const never = beat(scene, 'and your function');
  return (
    <Backdrop>
      <Header kicker="FREE VALIDATION" title="minutes: int" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Pop at={sends}><ToolCall name="log_time" input={'{"matter_id": "M-1042",\n "minutes": "half an hour", …}'} color={colors.ai} label="From the model" size={28} /></Pop>
          <Pop at={sends + 10}><Arrow size={60} /></Pop>
          <Pop at={rejected}><ShieldIcon size={140} color={colors.success} /></Pop>
          <Pop at={rejected}><Arrow size={60} color={colors.line} /></Pop>
          <Pop at={never} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <Card style={{ fontFamily: fonts.mono, fontSize: 26, opacity: 0.6 }}>def log_time(…):<br />    …</Card>
            <Chip text="Never runs" color={colors.success} size={28} />
          </Pop>
        </div>
        <Pop at={rejected}><Term width={1500} size={24} title="Result · isError: true" tag={REAL} lines={ERR_TYPE.map((t) => ({ t, at: rejected, color: colors.warning }))} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 34 · Annotations: read-only and not destructive. Hints, not guarantees. */
export const S34: SceneComponent = ({ scene }) => {
  const ro = beat(scene, 'Search matters is');
  const nd = beat(scene, 'Log time is');
  const host = beat(scene, 'A host can');
  const hints = beat(scene, "They're hints, not");
  return (
    <Backdrop>
      <Header kicker="ANNOTATIONS" title="Hints about behaviour" />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <JsonCard title={FILE} lines={[SERVER[20], SERVER[21], '', SERVER[31], SERVER[32]]} size={27} width={1500} glow={[{ lines: [0], at: ro }, { lines: [3], at: nd, color: colors.human }]} />
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <JsonCard title="tools/list (excerpt)" lines={['search_matters  "readOnlyHint": true', 'log_time        "destructiveHint": false']} size={26} width={760} tag={REAL} at={ro + 10} glow={[{ lines: [0], at: ro + 10 }, { lines: [1], at: nd + 10, color: colors.human }]} />
          <Pop at={host}>
            <Host label="A host" width={560} size={28}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 28 }}><span style={{ fontFamily: fonts.mono }}>search_matters</span><Chip text="runs" color={colors.success} size={24} /></div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 28 }}><span style={{ fontFamily: fonts.mono }}>log_time</span><Chip text="asks first" color={colors.human} size={24} /></div>
            </Host>
          </Pop>
        </div>
        <Label text="Hints, not guarantees · trust them only from trusted servers" at={hints} color={colors.warning} size={30} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 35 · The resource: a URI template; the real read of matter://M-1042. */
export const S35: SceneComponent = ({ scene }) => {
  const deco = beat(scene, 'Its decorator takes');
  const ph = beat(scene, 'The placeholder becomes');
  const read = beat(scene, 'Read matter colon');
  const inc = beat(scene, 'including the time');
  return (
    <Backdrop>
      <Header kicker="THE RESOURCE" title="matter://{matter_id}" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 36 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Pane file={FILE} lines={SERVER} from={46} to={53} size={22} width={1000} marks={[{ lines: [46], at: deco }, { lines: [47], at: ph, color: colors.human }]} />
          <Label text="{matter_id} → matter_id: str" at={ph} color={colors.human} size={30} mono />
        </div>
        <Pop at={read}><JsonCard title="resources/read · matter://M-1042" lines={RESOURCE_OUT} size={18} width={720} tag={REAL} glow={[{ lines: [14, 15, 16, 17, 18], at: inc, color: colors.success }]} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 36 · The prompt: instructions plus the matter's record, returned as one user message. */
export const S36: SceneComponent = ({ scene }) => {
  const returns = beat(scene, 'It returns the');
  const adds = beat(scene, 'It adds the');
  const msg = beat(scene, 'The returned string');
  return (
    <Backdrop>
      <Header kicker="THE PROMPT" title="client_update" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 36 }}>
        <Pane file={FILE} lines={SERVER} from={55} to={63} size={21} width={1100} marks={[{ lines: [55], at: 0 }, { lines: [59, 60], at: returns, color: colors.human }, { lines: [61], at: adds, color: colors.success }]} />
        <Pop at={msg}>
          <Card color={TEAL} width={560} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: TEAL, letterSpacing: '0.12em' }}>PROMPTS/GET · REAL</span>
            <Chip text='role: "user"' color={colors.human} size={22} mono />
            <span style={{ fontSize: 22, lineHeight: 1.35 }}>{PROMPT_TEXT}</span>
            <span style={{ fontFamily: fonts.mono, fontSize: 18, color: colors.muted, whiteSpace: 'pre' }}>{RESOURCE_OUT.slice(0, 4).join('\n') + '\n  …'}</span>
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** The stdout pipe: JSON messages flow; a stray print() lands between them. Shared with Short MCP-2. */
export const StdoutPipe: React.FC<{ strayAt: number; width?: number; size?: number }> = ({ strayAt, width = 1100, size = 1 }) => {
  const frame = useCurrentFrame();
  const blocks = ['{"jsonrpc": …}', 'searching for rivera', '{"jsonrpc": …}'];
  return (
    <div style={{ width, display: 'flex', flexDirection: 'column', gap: 10 * size }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24 * size, fontWeight: 800, color: colors.muted }}>
        <span>Server</span>
        <span style={{ fontFamily: fonts.mono }}>stdout →</span>
        <span>Host</span>
      </div>
      <div style={{ height: 90 * size, borderRadius: 45 * size, border: `4px solid ${TEAL}`, background: `${TEAL}12`, display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: `0 ${20 * size}px` }}>
        {blocks.map((b, i) => {
          const stray = i === 1;
          return (
            <span key={i} style={{ padding: `${6 * size}px ${12 * size}px`, borderRadius: 10, fontFamily: fonts.mono, fontSize: 22 * size, fontVariantLigatures: 'none', border: `3px solid ${stray ? colors.warning : TEAL}`, background: stray ? `${colors.warning}30` : colors.bgRaised, color: stray ? colors.warning : colors.text, opacity: stray ? ramp(frame, strayAt, 8) : 1, translate: stray ? `0 ${(1 - ramp(frame, strayAt, 10)) * -50}px` : undefined }}>
              {b}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Scene 37 · mcp.run() is stdio; never print to stdout; log to stderr. */
export const S37: SceneComponent = ({ scene }) => {
  const run = beat(scene, 'if this file');
  const noargs = beat(scene, 'With no arguments,');
  const rule = beat(scene, 'And one rule');
  const added = beat(scene, 'When we added');
  const logged = beat(scene, 'the client logged');
  const skipped = beat(scene, 'Our test client');
  const warn = beat(scene, 'but the docs');
  const stderr = beat(scene, 'Send logs to');
  return (
    <Backdrop>
      <Header kicker="THE STDOUT RULE" title="Never print()" color={colors.warning} />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <div style={{ display: 'flex', gap: 30, alignItems: 'flex-start' }}>
          <Pane file={FILE} lines={SERVER} from={64} to={67} size={24} width={700} marks={[{ lines: [65, 66], at: run }]} />
          <Pop at={added}>
            <Crossed at={added + 15}>
              <Pane file={`${FILE} (test change)`} lines={SERVER} from={21} to={24} size={22} width={820} insert={{ after: 21, text: PRINT_LINE, at: added }} />
            </Crossed>
          </Pop>
        </div>
        <Label text="mcp.run() with no arguments = stdio" at={noargs} size={28} mono />
        <Pop at={rule}><StdoutPipe strayAt={added + 10} width={1300} /></Pop>
        <Pop at={logged}><Term width={1300} size={24} title="Client log" tag={REAL} lines={[{ t: PARSE_ERR, at: logged, color: colors.warning }]} /></Pop>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Label text="Our client skipped the line" at={skipped} color={colors.muted} size={26} />
          <Label text="Docs: it can break the connection" at={warn} color={colors.warning} size={26} />
          <Pop at={stderr} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Chip text="logging" color={colors.success} size={28} mono />
            <Arrow size={36} color={colors.success} />
            <Chip text="stderr ✓" color={colors.success} size={28} mono />
          </Pop>
          <Pop at={stderr}><SourceTag text={SRC.stdout} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 38 · mcp dev opens the MCP Inspector (needs Node.js). */
export const S38: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const run = beat(scene, 'Run mcp dev');
  const node = beat(scene, 'It uses Node.js');
  const list = beat(scene, 'You can list');
  const wrong = beat(scene, "If something's wrong,");
  const ran = frame >= list + 30;
  return (
    <Backdrop>
      <Header kicker="TEST IT ALONE" title="The MCP Inspector" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <Term width={1400} size={26} tag={MOCK} lines={[{ t: DEV_CMD, at: run }]} />
        <Pop at={run + 25}>
          <div style={{ width: 1400, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}`, background: colors.bgRaised }}>
            <div style={{ display: 'flex', gap: 30, padding: '12px 22px', background: '#1B2340', fontSize: 26, fontWeight: 800 }}>
              <span>Inspector</span>
              {['Tools', 'Resources', 'Prompts'].map((t, i) => <span key={t} style={{ color: i === 0 ? TEAL : colors.muted }}>{t}</span>)}
              <Tag text={MOCK} style={{ marginLeft: 'auto', fontSize: 16 }} />
            </div>
            <div style={{ display: 'flex', gap: 30, padding: 22 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 300, fontFamily: fonts.mono, fontSize: 26 }}>
                <span>search_matters</span>
                <span style={{ color: TEAL, fontWeight: 800 }}>▸ log_time</span>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[['matter_id', 'M-1042'], ['minutes', '30'], ['note', 'Called landlord about rent review clause']].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 24 }}>
                    <span style={{ width: 160, fontFamily: fonts.mono, color: colors.muted }}>{k}</span>
                    <span style={{ flex: 1, padding: '6px 12px', borderRadius: 8, border: `2px solid ${colors.line}`, fontFamily: fonts.mono }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <span style={{ padding: '8px 22px', borderRadius: 10, background: TEAL, color: colors.bg, fontSize: 24, fontWeight: 800 }}>Run</span>
                  <span style={{ fontFamily: fonts.mono, fontSize: 24, color: colors.success, opacity: ran ? 1 : 0 }}>{LOG_OK}</span>
                  {ran ? <Tag text="Real result" style={{ fontSize: 14 }} /> : null}
                </div>
              </div>
            </div>
          </div>
        </Pop>
        <div style={{ display: 'flex', gap: 16 }}>
          <Label text="Needs Node.js" at={node} color={colors.human} size={28} />
          <Label text="No model involved" at={list} size={28} />
          <Label text="See the exact request and response" at={wrong} size={28} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 39 · Test from code: the in-memory Client and pytest. */
export const S39: SceneComponent = ({ scene }) => {
  const hand = beat(scene, 'and you can hand');
  const rivera = beat(scene, 'searching for Rivera');
  const err = beat(scene, 'and logging time');
  const run = beat(scene, 'Run pytest, and');
  const after = beat(scene, 'Run them after');
  return (
    <Backdrop>
      <Header kicker="TEST FROM CODE" title="pytest" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 30, alignItems: 'flex-start' }}>
        <Pane file="test_server.py" lines={TEST} from={12} to={35} size={19} width={1050} marks={[{ lines: [14, 27], at: hand }, { lines: [18], at: rivera, color: colors.success }, { lines: [33, 34], at: err, color: colors.success }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 620 }}>
          <Label text="In memory · no process to start" at={hand} size={28} />
          <Label text='"rivera" → ["M-1042"]' at={rivera} color={colors.success} size={28} mono />
          <Label text="M-9999 → a useful error" at={err} color={colors.success} size={28} />
          <Pop at={run}><Term width={620} size={24} tag={REAL} lines={[{ t: `${VPS.replace('C:\\Users\\sam\\', '…\\')} pytest -q`, at: run }, { t: PYTEST_OUT, at: run + 20, color: colors.success }]} /></Pop>
          <Label text="Change → test → then connect" at={after} color={colors.human} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** The /mcp panel in a Claude Code-style session (real names from the capture). */
const McpPanel: React.FC<{ width?: number }> = ({ width = 720 }) => (
  <Card width={width} style={{ fontFamily: fonts.mono, fontSize: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
    <span style={{ color: colors.muted }}>/mcp</span>
    <span>matters · <span style={{ color: colors.success }}>connected</span></span>
    <span style={{ color: colors.muted, fontSize: 22 }}>tools</span>
    <span>  search_matters · log_time</span>
    <span style={{ color: colors.muted, fontSize: 22 }}>prompts</span>
    <span>  client_update</span>
  </Card>
);

/** Scene 40 · Connect it to Claude Code with full paths; /mcp shows connected. */
export const S40: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const add = beat(scene, 'In Claude Code,');
  const full = beat(scene, 'Use full paths,');
  const open = beat(scene, 'Open a session,');
  const slide = ramp(frame, open, 14);
  return (
    <Backdrop>
      <Header kicker="CONNECT" title="Plug it in" />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <Term width={1700} size={24} tag={MOCK} lines={[{ t: `${PS} ${ADD_LOCAL}`, at: add }]} />
        <div style={{ display: 'flex', gap: 16 }}>
          <Label text="venv Python" at={full} color={colors.human} size={28} />
          <Label text="full path to the server" at={full + 10} color={colors.human} size={28} />
          <Label text="The host may start it from another folder" at={full + 20} color={colors.line} size={26} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <Pop at={open} style={{ display: 'flex', alignItems: 'center' }}>
            <Host label="Claude Code" width={300} height={220} size={28}><SocketIcon size={90} filled={slide >= 1} /></Host>
            <div style={{ rotate: '-90deg', translate: `${(1 - slide) * 80}px 0`, marginLeft: -10 }}><PlugIcon size={100} /></div>
            <Server name="Matters" size={32} />
          </Pop>
          <Pop at={open + 20}><McpPanel /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** A Claude Code-style terminal session (original mock-up, no logo). */
const Session: React.FC<{ children: React.ReactNode; width?: number }> = ({ children, width = 1500 }) => (
  <div style={{ width, borderRadius: 16, background: '#05070F', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
    <div style={{ display: 'flex', padding: '8px 18px', background: '#141A2E', fontSize: 22, fontWeight: 700, color: colors.muted }}>
      <span>Coding agent session</span>
      <Tag text={EXAMPLE} style={{ marginLeft: 'auto', fontSize: 16, padding: '2px 10px', color: colors.human, borderColor: colors.human }} />
    </div>
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, fontSize: 26 }}>{children}</div>
  </div>
);

const LOG_INPUT = '{"matter_id": "M-1042", "minutes": 30, "note": "Called landlord about rent review clause"}';

/** Scene 41 · One sentence, two tool calls: search_matters, then log_time with permission. Example output. */
export const S41: SceneComponent = ({ scene }) => {
  const ask = beat(scene, "Let's ask: log");
  const search = beat(scene, 'so it calls');
  const back = beat(scene, 'It gets back');
  const perm = beat(scene, 'then asks permission');
  const approve = beat(scene, 'Approve it, and');
  const two = beat(scene, "That's two tool");
  return (
    <Backdrop>
      <Header kicker="TRY IT" title="One sentence, two tools" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 30, alignItems: 'flex-start' }}>
        <Session width={1150}>
          <Pop at={ask}><span style={{ color: colors.human }}>{'> '}Log 30 minutes on the Rivera Bakery lease: I called the landlord about the rent review clause.</span></Pop>
          <Pop at={search}><ToolCall name="matters · search_matters" input='{"text": "Rivera"}' size={22} /></Pop>
          <Pop at={back}><span style={{ fontFamily: fonts.mono, fontSize: 22, color: colors.muted }}>{'  ⎿ '}M-1042 · Rivera Bakery Ltd · Commercial lease renewal</span></Pop>
          <Pop at={perm}><ToolCall name="matters · log_time" input={LOG_INPUT} size={22} /></Pop>
          <Pop at={approve + 20}><span style={{ fontFamily: fonts.mono, fontSize: 22, color: colors.success }}>{`  ⎿ ${LOG_OK}`}</span></Pop>
          <Pop at={approve + 40}><span>Done: 30 minutes logged on M-1042. The matter now has 75 minutes in total.</span></Pop>
        </Session>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Pop at={perm}><Permission tool="log_time" width={520} size={22} allowAt={approve} /></Pop>
          <Label text="Real server result" at={approve + 20} color={colors.success} size={26} />
          <Pop at={two} style={{ fontSize: 40, fontWeight: 800 }}>2 tool calls · <span style={{ color: colors.ai }}>model chose both</span></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 42 · The prompt as a slash command. Example output. */
export const S42: SceneComponent = ({ scene }) => {
  const slash = beat(scene, 'Type a slash,');
  const arg = beat(scene, 'and give it');
  const fetches = beat(scene, 'The host fetches');
  const writes = beat(scene, 'and the model writes');
  const same = beat(scene, 'You get the');
  return (
    <Backdrop>
      <Header kicker="TRY IT" title="The prompt, as a slash command" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <Session width={1500}>
          <Pop at={slash}><span style={{ fontFamily: fonts.mono, color: TEAL }}>{'> /mcp__matters__client_update'}</span></Pop>
          <Pop at={arg}><span style={{ fontFamily: fonts.mono }}>{'  matter_id: '}<span style={{ color: colors.human }}>M-1042</span></span></Pop>
          <Pop at={fetches}><span style={{ fontFamily: fonts.mono, fontSize: 22, color: colors.muted }}>{'  ⎿ prompts/get → instructions + M-1042 record'}</span></Pop>
          <Pop at={writes}>
            <span style={{ lineHeight: 1.4 }}>
              Hi Rivera Bakery team, this week we reviewed the landlord's draft lease and spoke with the landlord about the rent review clause. Next, we'll send you a comparison of local rents so you can see where the proposed figure sits. …
            </span>
          </Pop>
        </Session>
        <div style={{ display: 'flex', gap: 16 }}>
          <Label text="Placeholder text until the real run" at={writes} color={colors.human} size={24} />
          <Label text="Same well-written request, every time" at={same} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 43 · Going remote: streamable-http, port 8000, /mcp; stateless servers scale. */
export const S43: SceneComponent = ({ scene }) => {
  const change = beat(scene, 'Change one line:');
  const listens = beat(scene, 'Now the server');
  const cc = beat(scene, 'In Claude Code,');
  const because = beat(scene, 'And because the');
  const shared = beat(scene, 'As long as');
  const http = [...SERVER];
  http[66] = HTTP_RUN;
  return (
    <Backdrop>
      <Header kicker="GO REMOTE" title="Streamable HTTP" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Pane file={FILE} lines={http} from={65} to={67} size={26} width={900} swap={{ line: 66, text: SERVER[66], until: change + 15 }} />
          <Pop at={listens}><Term width={900} size={24} tag={REAL} lines={[{ t: UVICORN, at: listens, color: colors.success }]} /></Pop>
          <Label text="http://127.0.0.1:8000/mcp" at={listens + 20} size={30} mono />
          <Pop at={cc}><Term width={900} size={20} tag={MOCK} lines={[{ t: `> ${ADD_REMOTE}`, at: cc }]} /></Pop>
        </div>
        <Pop at={because} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <Box text="Load balancer" color={colors.ai} size={32} />
          <div style={{ display: 'flex', gap: 16 }}>
            {[1, 2, 3].map((n) => <Server key={n} name={`Copy ${n}`} size={24} />)}
          </div>
          <Pop at={shared} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <svg width={160} height={130} viewBox="0 0 160 130" fill={`${colors.human}22`} stroke={colors.human} strokeWidth={6}>
              <ellipse cx="80" cy="22" rx="70" ry="18" />
              <path d="M10 22 V108 C10 128 150 128 150 108 V22" />
            </svg>
            <span style={{ fontSize: 28, fontWeight: 800 }}>One shared database</span>
          </Pop>
          <Label text="Stateless = easy to scale" at={because + 20} color={colors.success} size={30} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 44 · OAuth for remote servers: 401, sign in, token on every request. stdio uses env vars. */
export const S44: SceneComponent = ({ scene }) => {
  const steps = ['The host connects', 'and your server answers:', 'The host opens', 'and the host gets', 'From then on,'].map((p) => beat(scene, p));
  const local = beat(scene, 'Local stdio servers');
  const rows: { t: React.ReactNode; c: string }[] = [
    { t: 'Host → server · no token', c: colors.human },
    { t: <span>Server → host · <span style={{ fontFamily: fonts.mono }}>401 Unauthorized</span> · sign in here</span>, c: colors.warning },
    { t: <span>Sign-in page at <span style={{ fontFamily: fonts.mono }}>auth.matters.example</span> · you click Allow</span>, c: colors.human },
    { t: 'Host gets an access token', c: colors.success },
    { t: <span>Every request: <span style={{ fontFamily: fonts.mono }}>Authorization: Bearer …</span> · server checks it</span>, c: TEAL },
  ];
  return (
    <Backdrop>
      <Header kicker="AUTHENTICATION" title="OAuth for remote servers" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: 1150 }}>
          {rows.map((r, i) => (
            <Pop key={i} at={steps[i]} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, fontWeight: 600 }}>
              <Num n={i + 1} color={r.c} size={52} />
              <span style={{ flex: 1 }}>{r.t}</span>
              {i === 4 ? <CheckMark size={44} /> : null}
            </Pop>
          ))}
          <Pop at={steps[0]}><SourceTag text={SRC.auth} /></Pop>
        </div>
        <Pop at={local}>
          <Card width={460} color={TEAL} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span style={{ fontSize: 34, fontWeight: 800 }}>stdio servers</span>
            <span style={{ fontSize: 28 }}>No OAuth. Keys come from environment variables.</span>
            <Chip text="MATTERS_API_KEY=…" color={colors.human} size={24} mono />
            <Tag text="Illustrative" style={{ alignSelf: 'flex-start', fontSize: 16 }} />
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};
