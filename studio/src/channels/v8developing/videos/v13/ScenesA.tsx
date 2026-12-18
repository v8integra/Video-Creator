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
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Code, Phase, Pop } from '../v11/Parts';
import { FIRST_REQUEST, HELLO_OUT, INDEX_HTML, PROMPT_FIRST, ROUTE, RUN_TERM, SETUP_TERM, SUMMARIZE, VPS } from './code';
import { Big, ClockStrip, CodePane, EXAMPLE, Header, KeyCard, SRC, Terminal, VIOLET } from './Parts';

/** The clock strip pinned to the bottom of the frame. */
export const Strip: React.FC<{ active: number; filled: number; fillAt?: number }> = (p) => (
  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center' }}>
    <ClockStrip {...p} width={1500} />
  </div>
);

/** Content area between the header and the clock strip. */
const MID = { top: 120, bottom: 110 } as const;

/** Scene 1 · A real AI app in one afternoon: your code → model → your page. Then the title. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const notChat = beat(scene, 'Not a chat');
  const own = beat(scene, 'Your own code,');
  const page = beat(scene, 'showing the answer');
  const build = beat(scene, "We'll build a");
  const feature = beat(scene, "It's the feature");
  return (
    <Backdrop>
      <Phase from={0} to={build} style={{ top: 0 }}>
        <div style={{ position: 'relative' }}>
          <Pop at={notChat}>
            <Card width={560} style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 30 }}>
              <div style={{ fontWeight: 800, color: colors.muted }}>Chat window</div>
              <div style={{ alignSelf: 'flex-end', padding: '8px 16px', borderRadius: 14, background: `${colors.human}33` }}>Sort this ticket?</div>
              <div style={{ padding: '8px 16px', borderRadius: 14, background: `${colors.ai}33` }}>Sure! It looks like…</div>
            </Card>
          </Pop>
          <div style={{ position: 'absolute', left: -20, right: -20, top: '50%', height: 8, borderRadius: 4, background: colors.warning, rotate: '-8deg', opacity: ramp(frame, notChat + 15, 6) }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Pop at={own}><Box text="Your code" color={colors.human} size={44} /></Pop>
          <Pop at={own + 10}><Arrow size={60} /></Pop>
          <Pop at={own + 16}><ModelCore size={170} /></Pop>
          <Pop at={page - 6}><Arrow size={60} /></Pop>
          <Pop at={page}><Box text="Your page" color={colors.human} size={44} /></Pop>
        </div>
      </Phase>
      <Phase from={build} style={{ top: 0 }}>
        <TitleCard title="Your First AI App in an Afternoon" subtitle="From an API key to a working page" align="center" size={100} highlights={[{ word: 'AI App', tone: 'ai' }]} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Pop at={build + 15}><Box text="Support ticket sorter" color={VIOLET} size={40} fill /></Pop>
          <Pop at={feature} style={{ display: 'flex', gap: 14 }}>
            <Tag text="Video 11" />
            <Tag text="Video 12" />
          </Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · The plan: four hours, and the stack. */
export const S02: SceneComponent = ({ scene }) => {
  const hours = ['Hour one:', 'Hour two:', 'Hour three:', 'Hour four:'].map((p) => beat(scene, p));
  const use = beat(scene, "We'll use Python,");
  const same = beat(scene, 'The same steps');
  const notes = ['Get a key · set up', 'One request from code', 'Put it on a page', 'Prompt · short answer · tests'];
  return (
    <Backdrop>
      <Header kicker="THE PLAN" title="One afternoon, four hours" />
      <Phase from={0} style={{ ...MID, gap: 50 }}>
        <ClockStrip width={1500} at={6} />
        <div style={{ display: 'flex', gap: 10, width: 1500 }}>
          {notes.map((n, i) => (
            <Pop key={n} at={hours[i]} style={{ flex: 1, textAlign: 'center', fontSize: 30, fontWeight: 700, color: i === 3 ? VIOLET : colors.text }}>{n}</Pop>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          {['Python', 'anthropic', 'Flask'].map((t, i) => (
            <Pop key={t} at={use + i * 8}><Chip text={t} color={colors.human} size={40} mono={i === 1} /></Pop>
          ))}
          <Pop at={same}><Chip text="Any language works" color={colors.line} size={34} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 3 · Create a key in the Claude Console; no free tier, $5 minimum. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const create = beat(scene, 'Click Create key,');
  const copy = beat(scene, 'and copy it');
  const know = beat(scene, 'One thing to');
  const buy = beat(scene, 'You buy credits');
  const long = beat(scene, 'For an app');
  const pressed = frame >= create && frame < create + 8;
  return (
    <Backdrop>
      <Header kicker="HOUR 1" title="Get an API key" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <div style={{ width: 960, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}`, background: colors.bgRaised, display: 'flex' }}>
          <div style={{ width: 230, padding: 20, background: '#0E1530', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 24, fontWeight: 700, color: colors.muted }}>
            <span style={{ color: colors.text }}>Console</span>
            <span>Workspaces</span>
            <span style={{ color: VIOLET }}>API keys</span>
            <span>Billing</span>
          </div>
          <div style={{ flex: 1, padding: 28, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 36, fontWeight: 800 }}>API keys</span>
              <span style={{ padding: '10px 20px', borderRadius: 10, background: pressed ? `${VIOLET}AA` : VIOLET, color: colors.bg, fontSize: 26, fontWeight: 800 }}>Create key</span>
            </div>
            <Pop at={create + 10} style={{ padding: 18, borderRadius: 12, border: `3px solid ${VIOLET}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ fontSize: 22, color: colors.muted, fontWeight: 700 }}>Your new key</span>
              <span style={{ fontFamily: fonts.mono, fontSize: 30 }}>sk-ant-…</span>
            </Pop>
            <Pop at={copy}><Chip text="Shown once · copy it now" color={colors.human} size={30} /></Pop>
            <Tag text="Mock-up" style={{ alignSelf: 'flex-start' }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 560 }}>
          <Pop at={know}><Card color={colors.warning} style={{ fontSize: 40, fontWeight: 800, textAlign: 'center' }}>No free tier</Card></Pop>
          <Pop at={buy}><Card color={colors.human} style={{ fontSize: 40, fontWeight: 800, textAlign: 'center' }}>Buy credits first<br /><span style={{ color: colors.human }}>$5 minimum</span></Card></Pop>
          <Pop at={long}><Big size={40} color={VIOLET}>$5 goes a long way</Big></Pop>
          <Pop at={know} style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
            <SourceTag text={SRC.key} />
            <SourceTag text={SRC.pricing} />
          </Pop>
        </div>
      </Phase>
      <Strip active={1} filled={0} />
    </Backdrop>
  );
};

/** Scene 4 · Keep the key out of your code; set up the project. */
export const S04: SceneComponent = ({ scene }) => {
  const paste = beat(scene, "Don't paste it");
  const env = beat(scene, 'Put it in');
  const make = beat(scene, 'Then make a');
  const install = beat(scene, 'and install two');
  const py = beat(scene, 'The library needs');
  return (
    <Backdrop>
      <Header kicker="HOUR 1" title="Keep it secret, then set up" />
      <Phase from={0} to={make} style={MID}>
        <KeyCard size={44} />
        <Pop at={paste}><Code lines={['client = anthropic.Anthropic(api_key="sk-ant-…")']} color={colors.warning} size={34} struck /></Pop>
        <Pop at={env} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <Code lines={['ANTHROPIC_API_KEY = sk-ant-…   ← environment variable']} color={colors.success} size={34} />
          <Chip text="The library finds it on its own" color={colors.success} size={30} />
        </Pop>
      </Phase>
      <Phase from={make} style={{ ...MID, gap: 30 }}>
        <Terminal
          width={1500}
          size={30}
          lines={[
            { t: SETUP_TERM[0], at: make + 8 },
            { t: SETUP_TERM[1], at: make + 22 },
            { t: SETUP_TERM[2], at: install },
            { t: SETUP_TERM[3], at: install + 30 },
          ]}
        />
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <Pop at={make + 30}><Chip text="Mac/Linux: python3 -m venv .venv · source .venv/bin/activate · export ANTHROPIC_API_KEY=…" color={colors.line} size={24} /></Pop>
        </div>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <Pop at={py}><Chip text="Python 3.10+" color={VIOLET} size={36} /></Pop>
          <Pop at={py}><SourceTag text={SRC.sdk} /></Pop>
          <Tag text="Mock-up" />
        </div>
      </Phase>
      <Strip active={1} filled={0} fillAt={py + 20} />
    </Backdrop>
  );
};

/** Scene 5 · The first request: model, max_tokens, messages; read the text blocks. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const create = beat(scene, 'Create a client,');
  const model = beat(scene, 'the model,');
  const max = beat(scene, 'a max tokens');
  const msg = beat(scene, 'and your message.');
  const haiku = beat(scene, "We'll use Claude");
  const blocks = beat(scene, 'The answer comes');
  const read = beat(scene, 'and you read');
  const run = beat(scene, 'Run it,');
  const core = beat(scene, "That's the core");
  const hl = frame >= msg ? [4, 5, 6, 7] : frame >= max ? [4, 6] : frame >= model ? [4, 5] : [4];
  return (
    <Backdrop>
      <Header kicker="HOUR 2" title="Send one request" />
      <Phase from={0} to={run} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <CodePane file="first_request.py" lines={FIRST_REQUEST} at={create - 10} every={2} hl={hl} hlAt={create} size={25} width={1080} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, width: 520 }}>
          <Pop at={haiku} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Chip text="claude-haiku-5-5" color={colors.ai} size={30} mono />
            <Tag text="Video 12" />
          </Pop>
          <Pop at={model}><ModelCore size={150} /></Pop>
          <Pop at={blocks} style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 420 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: colors.muted, textAlign: 'center' }}>message.content</div>
            {['text block', 'text block'].map((b, i) => (
              <div key={i} style={{ padding: '10px 18px', borderRadius: 12, fontSize: 28, fontFamily: fonts.mono, border: `3px solid ${frame >= read ? VIOLET : colors.line}`, background: frame >= read ? `${VIOLET}26` : colors.bgRaised }}>{b}</div>
            ))}
          </Pop>
        </div>
      </Phase>
      <Phase from={run} style={{ ...MID, gap: 36 }}>
        <Terminal width={1300} size={32} lines={[{ t: `${VPS} python first_request.py`, at: run + 6 }, { t: HELLO_OUT, at: run + 24, color: VIOLET }]} />
        <Pop at={run + 24}><Tag text={EXAMPLE} /></Pop>
        <Pop at={core}><Big size={60}>The core of <span style={{ color: VIOLET }}>every AI app</span></Big></Pop>
      </Phase>
      <Strip active={2} filled={1} fillAt={core} />
    </Backdrop>
  );
};

/** Scene 6 · A summarize() function: system prompt vs user message, three categories. */
export const S06: SceneComponent = ({ scene }) => {
  const takes = beat(scene, 'It takes a');
  const sys = beat(scene, 'The instructions go');
  const say = beat(scene, 'They say:');
  const one = beat(scene, 'Reply with one');
  const dash = beat(scene, 'Then a dash,');
  return (
    <Backdrop>
      <Header kicker="HOUR 2" title="Make it a function" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <CodePane file="app.py" lines={[...PROMPT_FIRST, '', ...SUMMARIZE]} at={4} every={2} hl={[0, 1, 7]} hlAt={sys} size={24} width={1080} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 540 }}>
          <Pop at={takes} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Box text="ticket" color={colors.human} size={32} mono />
            <Arrow size={40} />
            <Box text="short answer" color={colors.ai} size={32} fill />
          </Pop>
          <Pop at={sys}><Card color={colors.human} style={{ fontSize: 30 }}><b>System prompt</b><br /><span style={{ color: colors.muted }}>your instructions</span></Card></Pop>
          <Pop at={sys + 12}><Card style={{ fontSize: 30 }}><b>User message</b><br /><span style={{ color: colors.muted }}>the ticket</span></Card></Pop>
          <Pop at={one} style={{ display: 'flex', gap: 12 }}>
            {['billing', 'bug', 'account'].map((c) => <Chip key={c} text={c} color={VIOLET} size={32} mono />)}
          </Pop>
          <Pop at={dash}><Chip text="category - one sentence" color={colors.line} size={30} mono /></Pop>
          <Pop at={say}><Tag text="Mock-up" /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 7 · The Flask page: one route for GET and POST, a template, flask run. */
export const S07: SceneComponent = ({ scene }) => {
  const route = beat(scene, 'Flask needs one');
  const get = beat(scene, 'On GET,');
  const post = beat(scene, 'On POST,');
  const tmpl = beat(scene, 'Use a template,');
  const start = beat(scene, 'Start it with');
  const open = beat(scene, 'open localhost port');
  return (
    <Backdrop>
      <Header kicker="HOUR 3" title="Put it on a page" />
      <Phase from={0} to={tmpl} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <CodePane file="app.py" lines={ROUTE} at={4} every={2} hl={[0]} hlAt={route} size={24} width={1060} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, width: 560 }}>
          <Pop at={get} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Box text="GET" color={colors.human} size={32} mono />
            <Arrow size={40} />
            <Box text="form" size={32} />
          </Pop>
          <Pop at={post} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Box text="POST" color={colors.human} size={32} mono />
            <Arrow size={40} />
            <Box text="summarize" color={colors.ai} size={32} mono />
            <Arrow size={40} />
            <Box text="answer" size={32} />
          </Pop>
        </div>
      </Phase>
      <Phase from={tmpl} style={{ ...MID, gap: 26 }}>
        <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <CodePane file="templates/index.html" lines={INDEX_HTML} at={tmpl} every={2} hl={[7]} hlAt={tmpl + 20} size={24} width={1000} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Pop at={tmpl + 20}><Chip text="{{ answer }} escapes HTML" color={VIOLET} size={30} /></Pop>
            <Pop at={tmpl + 20}><SourceTag text={SRC.flask} /></Pop>
          </div>
        </div>
        <Terminal width={1300} size={28} lines={[{ t: RUN_TERM[0], at: start }, { t: RUN_TERM[1], at: open, color: colors.success }]} />
      </Phase>
      <Strip active={3} filled={2} />
    </Backdrop>
  );
};
