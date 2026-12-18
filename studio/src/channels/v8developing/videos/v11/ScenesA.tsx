import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Callout } from '../../components/Callout';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors } from '../../theme';
import { Bubble, Tag } from '../v05/ScenesA';
import { Card, Chip, Fade } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { WindowBox } from '../v10/Parts';
import { Arrow, Board, Box, Code, OLD_C, Phase, Pop, SideHeader, SRC, Tick } from './Parts';

const NONE = [1e9, 1e9, 1e9, 1e9, 1e9, 1e9];

/** Scene 1 · Title; you walk toward the model (Video 3); the empty two-column board. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const v3 = beat(scene, 'In Video 3');
  const most = beat(scene, 'So most of');
  const few = beat(scene, 'But a few');
  const board = beat(scene, "Let's go through");
  const bridge = beat(scene, 'one simple way');
  const walk = ramp(frame, v3 + 10, 40);
  return (
    <Backdrop>
      <Phase from={0} to={v3} style={{ top: 0 }}>
        <TitleCard title="Software engineer → AI engineer" subtitle="What transfers, and what's new" align="center" size={100} highlights={[{ word: 'AI', tone: 'ai' }, { word: 'engineer', tone: 'ai' }]} />
      </Phase>
      <Phase from={v3} to={board} style={{ top: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, width: 1300, justifyContent: 'space-between' }}>
          <div style={{ translate: `${walk * 420}px 0px` }}>
            <Box text="You" color={colors.human} fill size={48} />
          </div>
          <ModelCore size={240} />
        </div>
        <div style={{ width: 1000, height: 6, borderRadius: 3, background: colors.line, marginTop: -20 }} />
        <Tag text="Video 3 · build with models, not train them" />
        <div style={{ display: 'flex', gap: 30, marginTop: 10 }}>
          <Pop at={most}><Chip text="Most of it carries over" color={OLD_C} size={36} /></Pop>
          <Pop at={few}><Chip text="A few things are new" color={colors.ai} size={36} /></Pop>
        </div>
      </Phase>
      <Phase from={board} style={{ top: 0 }}>
        <Board tAt={NONE} nAt={NONE} size={34} width={520} />
        <Pop at={bridge}><Chip text="+ one way to bridge the gap" color={colors.human} size={34} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · Calling a model is calling an API. */
export const S02: SceneComponent = ({ scene }) => {
  const call = beat(scene, 'Calling a model');
  const send = beat(scene, 'You send');
  const handle = beat(scene, 'and you handle');
  const ever = beat(scene, "If you've ever");
  const know = beat(scene, 'you already know');
  const v7 = beat(scene, 'In Video 7');
  return (
    <Backdrop>
      <SideHeader kind="old" title="APIs" />
      <AbsoluteFill style={{ top: 170, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
        <Fade at={call} style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Box text="Your code" color={colors.human} />
          <Arrow />
          <Pop at={send}><Box text="Request" /></Pop>
          <Arrow />
          <Box text="API" color={OLD_C} fill />
          <Arrow />
          <Pop at={send + 8}><Box text="Response" /></Pop>
        </Fade>
        <div style={{ display: 'flex', gap: 24 }}>
          {['Errors', 'Timeouts', 'Retries'].map((t, i) => (
            <Pop key={t} at={handle + i * 5}><Chip text={t} color={colors.human} size={34} /></Pop>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Pop at={ever}><Box text="Payments API" color={OLD_C} /></Pop>
          <Pop at={ever + 8}><Box text="Weather API" color={OLD_C} /></Pop>
          <Pop at={know}><Arrow color={colors.ai} /></Pop>
          <Pop at={know}><Box text="Model API · same shape" color={colors.ai} fill /></Pop>
        </div>
        <Pop at={v7}><Tag text="Video 7 · Step 4 · Call a model" style={{ color: colors.text, borderColor: colors.text }} /></Pop>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 3 · Debugging and testing; most of an AI feature is normal code with normal tests. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const logs = beat(scene, 'You still read');
  const most = beat(scene, 'And most of');
  const part = beat(scene, 'the part that');
  const tests = beat(scene, 'That code gets');
  const boxes = ['Build prompt', 'Read answer', 'Save result'];
  return (
    <Backdrop>
      <SideHeader kind="old" title="Testing and debugging" />
      <Phase from={logs} to={most}>
        <Code width={1100} size={30} lines={['12:04:51  POST /tickets   200', '12:04:52  POST /tickets   500  timeout', '12:04:53  retry 1/3 …        200']} />
        <div style={{ display: 'flex', gap: 24 }}>
          {['Read logs', 'Reproduce', 'Narrow it down'].map((t, i) => (
            <Pop key={t} at={logs + 10 + i * 12}><Chip text={t} color={OLD_C} size={34} /></Pop>
          ))}
        </div>
        <Tag text="Mock-up" />
      </Phase>
      <Phase from={most}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {[0, 'core', 1, 2].map((b, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              {i > 0 ? <Arrow /> : null}
              {b === 'core' ? (
                <Pop at={part}><ModelCore size={170} /></Pop>
              ) : (
                <Pop at={part + (b as number) * 10} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <Box text={boxes[b as number]} color={colors.human} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, color: colors.success, fontWeight: 700 }}>
                    <Tick at={tests + (b as number) * 6} size={40} />
                    <span style={{ opacity: ramp(frame, tests + (b as number) * 6, 6) }}>unit test</span>
                  </div>
                </Pop>
              )}
            </div>
          ))}
        </div>
        <Pop at={most}><div style={{ fontSize: 48, fontWeight: 800, color: colors.human }}>Most of it is normal code</div></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 4 · System design, reading code, shipping; still software engineering. */
export const S04: SceneComponent = ({ scene }) => {
  const q = [beat(scene, 'Where does'), beat(scene, 'What happens when'), beat(scene, 'What gets cached')];
  const read = beat(scene, 'Reading other');
  const ship = beat(scene, 'version control');
  const still = beat(scene, 'AI engineering is still');
  const qs = ['Where does the data come from?', 'What if a service is slow?', 'What gets cached? What gets logged?'];
  return (
    <Backdrop>
      <SideHeader kind="old" title="System design, reading code, shipping" />
      <Phase from={q[0]} to={still}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
          {qs.map((t, i) => (
            <Pop key={t} at={q[i]}><Box text={t} color={OLD_C} size={38} width={900} /></Pop>
          ))}
        </div>
        <Pop at={read}><Chip text="Reading other people's code" color={OLD_C} size={34} /></Pop>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {['Version control', 'Code review', 'Small releases', 'Production'].map((t, i) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {i > 0 ? <Pop at={ship + i * 10}><Arrow /></Pop> : null}
              <Pop at={ship + i * 10}><Box text={t} color={colors.human} size={32} /></Pop>
            </div>
          ))}
        </div>
      </Phase>
      <Phase from={still}>
        <Board tAt={[0, 0, 0, 0, 0, 0].map((_, i) => still + i * 3)} nAt={[1e9, 1e9, 1e9, 1e9, 1e9, 1e9]} tickAt={[0, 1, 2, 3, 4, 5].map((i) => still + 10 + i * 4)} size={30} width={500} />
        <Callout text="Still software engineering. There's just a model inside." delay={still + 30} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 5 · New 1: prompts and context. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const code = beat(scene, 'With normal code');
  const model = beat(scene, 'With a model');
  const choose = beat(scene, 'and you choose');
  const win = beat(scene, 'As we saw');
  const out = beat(scene, 'Deciding what');
  return (
    <Backdrop>
      <SideHeader kind={1} title="Prompts and context" />
      <Phase from={code} to={win}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
          <Pop at={code} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: colors.muted }}>You write the logic</div>
            <Code width={720} lines={['if (text.includes("refund"))', '  category = "Billing";', 'else if (text.includes("late"))', '  category = "Shipping";']} />
          </Pop>
          <Pop at={model} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: colors.ai }}>You describe it</div>
            <Card color={colors.ai} width={720} style={{ fontSize: 36, lineHeight: 1.4 }}>
              Sort this support ticket into Billing, Shipping or Other.
              <div style={{ opacity: ramp(frame, choose, 8), marginTop: 14, padding: '10px 16px', borderRadius: 12, border: `2px solid ${colors.human}`, fontSize: 30, color: colors.human }}>+ the ticket · + our categories</div>
            </Card>
          </Pop>
        </div>
        <Tag text="Mock-ups" />
      </Phase>
      <Phase from={win}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <WindowBox width={520} height={520} size={30} strips={[{ t: 'Instructions', c: colors.human, at: win + 4 }, { t: 'The ticket', c: colors.text, at: win + 12 }, { t: 'Categories', c: colors.text, at: win + 20 }]} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <Pop at={out}><Box text="Goes in ✓" color={colors.success} /></Pop>
            <Pop at={out + 12}><Box text="Old chat history ✕" color={colors.warning} style={{ opacity: 0.8 }} /></Pop>
            <Pop at={out + 20}><Box text="Unrelated docs ✕" color={colors.warning} style={{ opacity: 0.8 }} /></Pop>
            <Pop at={out + 28}><div style={{ fontSize: 34, fontWeight: 800, color: colors.human }}>Stays out</div></Pop>
          </div>
        </div>
        <Tag text="Video 10 · context window" />
      </Phase>
    </Backdrop>
  );
};

/** Scene 6 · New 2: tokens and cost. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const server = beat(scene, 'A request to');
  const model = beat(scene, 'A model is priced');
  const page = beat(scene, "Anthropic's pricing");
  const outp = beat(scene, 'and output costs');
  const longer = beat(scene, 'So a longer');
  const next = beat(scene, 'My next video');
  const bar = (label: string, h: number, at: number) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 130, height: 300, display: 'flex', alignItems: 'flex-end' }}>
        <div style={{ width: '100%', height: h * ramp(frame, at, 14), borderRadius: 14, background: `${colors.ai}55`, border: `3px solid ${colors.ai}` }} />
      </div>
      <div style={{ fontSize: 32, fontWeight: 700 }}>{label}</div>
    </div>
  );
  const coins = (n: number, at: number) => (
    <div style={{ display: 'flex', gap: 8 }}>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} style={{ width: 40, height: 40, borderRadius: '50%', background: `${colors.human}55`, border: `3px solid ${colors.human}`, opacity: ramp(frame, at + i * 4, 4) }} />
      ))}
    </div>
  );
  return (
    <Backdrop>
      <SideHeader kind={2} title="Tokens and cost" />
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 120 }}>
        <Fade at={server} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ fontSize: 38, fontWeight: 800, color: colors.muted }}>Normal server</div>
          <Box text="short request" color={OLD_C} size={32} />
          <Box text="long request ……………" color={OLD_C} size={32} />
          <div style={{ fontSize: 36, fontWeight: 800 }}>≈ about the same</div>
        </Fade>
        <Fade at={model} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div style={{ fontSize: 38, fontWeight: 800, color: colors.ai }}>Priced by the token</div>
          <div style={{ display: 'flex', gap: 50, alignItems: 'flex-end' }}>
            {bar('Input', 120, page)}
            {bar('Output', 280, outp)}
          </div>
          <Pop at={page}><div style={{ fontSize: 30, color: colors.muted, fontWeight: 700 }}>Price per million tokens · input and output priced separately</div></Pop>
          <Pop at={page}><SourceTag text={SRC.pricing} /></Pop>
        </Fade>
        <Fade at={longer} style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><Box text="Short prompt" size={30} color={colors.human} />{coins(2, longer + 6)}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><Box text="Long prompt" size={30} color={colors.human} />{coins(6, longer + 14)}</div>
          <Pop at={next}><Tag text="Next video · how cost works" style={{ color: colors.text, borderColor: colors.text }} /></Pop>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · New 3: answers that vary. */
export const S07: SceneComponent = ({ scene }) => {
  const code = beat(scene, 'Your code gives');
  const model = beat(scene, 'A model often');
  const quote = beat(scene, "OpenAI's guide");
  const v5 = beat(scene, 'That was the');
  const answers = ['“You have 14 days to return it.”', '“Returns are accepted within 14 days.”', '“Sure! Two weeks from delivery.”'];
  return (
    <Backdrop>
      <SideHeader kind={3} title="Answers that vary" />
      <AbsoluteFill style={{ top: 170, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <div style={{ display: 'flex', gap: 120, alignItems: 'center' }}>
          <Fade at={code} style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
            <Code lines={['add(2, 40)']} color={OLD_C} />
            {[0, 1, 2].map((i) => (
              <Pop key={i} at={code + 8 + i * 8}><Box text="42" color={OLD_C} size={34} /></Pop>
            ))}
          </Fade>
          <Fade at={model} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <ModelCore size={170} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {answers.map((a, i) => (
                <Pop key={a} at={model + 6 + i * 8}><Bubble text={a} from="ai" width={600} size={28} /></Pop>
              ))}
              <Tag text="Mock-ups" style={{ alignSelf: 'flex-start' }} />
            </div>
          </Fade>
        </div>
        <Pop at={quote} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <Card color={colors.ai} width={1300} style={{ fontSize: 36, fontStyle: 'italic', textAlign: 'center' }}>“Models sometimes produce different output from the same input.”</Card>
          <div style={{ display: 'flex', gap: 20 }}>
            <SourceTag text={SRC.openaiEvals} />
            <Pop at={v5}><Tag text="Video 5" /></Pop>
          </div>
        </Pop>
      </AbsoluteFill>
    </Backdrop>
  );
};

