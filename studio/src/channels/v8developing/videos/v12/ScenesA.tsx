import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip, Fade } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { TOKEN_C } from '../v10/Parts';
import { Arrow, Box, Phase, Pop } from '../v11/Parts';
import { Big, Clock, Coins, CountUp, Header, Meter, MONEY, PriceCard, Receipt, ServerIcon, SRC, VBar } from './Parts';

/** Scene 1 · A server doesn't care how long a request is; a model does. Then the title. */
export const S01: SceneComponent = ({ scene }) => {
  const model = beat(scene, 'A model does.');
  const every = beat(scene, 'Every word you');
  const changes = beat(scene, 'That changes');
  const chips = [beat(scene, 'how server costs'), beat(scene, 'how token costs'), beat(scene, 'and what you'), beat(scene, 'with real prices')];
  const labels = ['How servers bill', 'How tokens bill', 'What to do about it', 'Real prices'];
  return (
    <Backdrop>
      <Phase from={0} to={changes} style={{ top: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 200 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
              <ServerIcon size={200} />
              <Clock size={110} at={0} />
            </div>
            <Pop at={8}><Box text="short request" color={colors.human} size={30} /></Pop>
            <Pop at={20}><Box text="long request …………………" color={colors.human} size={30} /></Pop>
            <Pop at={32}><div style={{ fontSize: 40, fontWeight: 800 }}>≈ same cost</div></Pop>
          </div>
          <Fade at={model} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
            <ModelCore size={220} />
            <Meter label="Short prompt" frac={0.18} at={model + 6} width={560} />
            <Meter label="Long prompt" frac={0.92} at={every} width={560} />
          </Fade>
        </div>
        <Pop at={every}><Big color={MONEY} size={64}>Every word is on the bill</Big></Pop>
      </Phase>
      <Phase from={changes} style={{ top: 0 }}>
        <TitleCard title="Servers vs Tokens" subtitle="How cost works differently" align="center" size={120} highlights={[{ word: 'Tokens', tone: 'ai' }, { word: 'Servers', tone: 'human' }]} />
        <div style={{ display: 'flex', gap: 24 }}>
          {labels.map((l, i) => (
            <Pop key={l} at={chips[i]}><Chip text={l} color={i === 3 ? MONEY : colors.text} size={36} /></Pop>
          ))}
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · A cloud server bills for time, whatever is inside each request. */
export const S02: SceneComponent = ({ scene }) => {
  const time = beat(scene, 'you pay for time.');
  const amazon = beat(scene, "Amazon's on-demand");
  const short = beat(scene, 'A short request');
  const busy = beat(scene, 'So do a');
  const cost = beat(scene, 'Your cost follows');
  return (
    <Backdrop>
      <Header kicker="SERVERS" title="You pay for time" color={colors.human} />
      <Phase from={0} to={short}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
          <ServerIcon size={240} />
          <Clock size={150} at={time} label="running" />
          <div style={{ width: 520 }}><Coins n={20} at={time} gap={14} size={44} color={colors.human} /></div>
        </div>
        <Pop at={amazon} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <Card color={colors.human} width={1300} style={{ fontSize: 38, fontStyle: 'italic', textAlign: 'center' }}>“Pay for compute capacity by the hour or second”</Card>
          <SourceTag text={SRC.aws} />
        </Pop>
      </Phase>
      <Phase from={short}>
        <div style={{ display: 'flex', gap: 120, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
            <Pop at={short}><Box text="short request" color={colors.human} size={34} /></Pop>
            <Pop at={short + 10}><Box text="long request ……………………" color={colors.human} size={34} /></Pop>
            <Pop at={short + 20}><div style={{ fontSize: 40, fontWeight: 800 }}>≈ about the same</div></Pop>
          </div>
          <Fade at={busy} style={{ display: 'flex', gap: 40 }}>
            {[{ t: 'Busy hour', u: 14 }, { t: 'Quiet hour', u: 2 }].map((h) => (
              <div key={h.t} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, width: 300, padding: 24, borderRadius: 20, border: `3px solid ${colors.line}`, background: colors.bgRaised }}>
                <div style={{ fontSize: 34, fontWeight: 800 }}>{h.t}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', minHeight: 70 }}>
                  {Array.from({ length: h.u }).map((_, i) => <div key={i} style={{ width: 26, height: 26, borderRadius: '50%', background: colors.text }} />)}
                </div>
                <Coins n={4} at={busy + 10} gap={6} size={36} color={colors.human} />
              </div>
            ))}
          </Fade>
        </div>
        <Pop at={cost}><Big size={64}>Cost = <span style={{ color: colors.human }}>servers × time</span></Big></Pop>
      </Phase>
    </Backdrop>
  );
};

const T1 = ['Sum', 'marize', ' this', ' support', ' ticket', ' in', ' two', ' lines', '.'];
const T2 = ['Sum', 'mar', 'ize', ' this', ' sup', 'port', ' tick', 'et', ' in', ' two', ' lines', '.'];

const TokenRow: React.FC<{ tokens: string[]; at: number }> = ({ tokens, at }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 8, fontSize: 44, fontWeight: 700 }}>
      {tokens.map((t, i) => (
        <span key={i} style={{ padding: '8px 10px', borderRadius: 10, whiteSpace: 'pre', background: `${TOKEN_C[i % 5]}2E`, border: `3px solid ${TOKEN_C[i % 5]}`, opacity: ramp(frame, at + i * 3, 5) }}>{t}</span>
      ))}
    </div>
  );
};

/** Scene 3 · A model API flips it: you pay per token. What a token is. */
export const S03: SceneComponent = ({ scene }) => {
  const per = beat(scene, 'You pay per');
  const piece = beat(scene, 'A token is');
  const rule = beat(scene, "OpenAI's rule");
  const est = beat(scene, "It's only an");
  const anth = beat(scene, 'Anthropic notes');
  return (
    <Backdrop>
      <Header kicker="TOKENS" title="You pay per token" color={colors.ai} />
      <Phase from={0} to={piece}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 160 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: 0.55 }}>
            <ServerIcon size={180} />
            <div style={{ fontSize: 44, fontWeight: 800, color: colors.human }}>Billed by time</div>
          </div>
          <Arrow size={80} />
          <Pop at={per} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <ModelCore size={200} />
            <div style={{ fontSize: 44, fontWeight: 800, color: colors.ai }}>Billed by size, every request</div>
          </Pop>
        </div>
      </Phase>
      <Phase from={piece}>
        <TokenRow tokens={T1} at={piece} />
        <Pop at={rule} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <Big size={64}>100 tokens <span style={{ color: colors.ai }}>≈ 75 words</span></Big>
          <div style={{ display: 'flex', gap: 20 }}>
            <SourceTag text={SRC.openai} />
            <Pop at={est}><Tag text="An estimate · depends on the model" /></Pop>
          </div>
        </Pop>
        <Pop at={anth} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <TokenRow tokens={T2} at={anth} />
          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: colors.human }}>Newer tokenizer: ≈ 30% more tokens</div>
            <SourceTag text={SRC.pricing} />
          </div>
        </Pop>
        <Tag text="Illustration · not a real tokenizer's split · Video 10" />
      </Phase>
    </Backdrop>
  );
};

/** Scene 4 · Input and output are priced separately; output costs 5× on Sonnet 5.5. */
export const S04: SceneComponent = ({ scene }) => {
  const inn = beat(scene, 'the tokens you send');
  const out = beat(scene, 'and the tokens the');
  const sep = beat(scene, "They're priced");
  const page = beat(scene, "On Anthropic's pricing");
  const five = beat(scene, "That's five times");
  return (
    <Backdrop>
      <Header kicker="TOKENS" title="Input vs output" color={colors.ai} />
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 90 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <Pop at={inn}><Box text="In · your prompt" color={colors.human} size={34} /></Pop>
          <Pop at={inn}><div style={{ fontSize: 44, color: colors.muted, rotate: '90deg' }}>→</div></Pop>
          <ModelCore size={150} />
          <Pop at={out}><div style={{ fontSize: 44, color: colors.muted, rotate: '90deg' }}>→</div></Pop>
          <Pop at={out}><Box text="Out · the answer" color={colors.ai} size={34} fill /></Pop>
        </div>
        <Fade at={sep} style={{ display: 'flex', gap: 50, alignItems: 'flex-end' }}>
          <VBar label="Input" h={60} at={page} color={colors.human} top={<Pop at={page + 8}><div style={{ fontSize: 44, fontWeight: 800 }}>$2</div></Pop>} />
          <VBar label="Output" h={300} at={page + 16} color={colors.ai} top={<Pop at={page + 24}><div style={{ fontSize: 44, fontWeight: 800 }}>$10</div></Pop>} />
        </Fade>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
          <Pop at={page}><PriceCard model="Claude Sonnet 5.5" input="$2" output="$10" width={640} /></Pop>
          <Pop at={page}><SourceTag text={SRC.pricing} /></Pop>
          <Pop at={five}><div style={{ padding: '14px 28px', borderRadius: 18, background: `${MONEY}26`, border: `4px solid ${MONEY}`, fontSize: 52, fontWeight: 800, color: MONEY }}>5× for every word it writes</div></Pop>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 5 · Worked example: the ticket summary costs $0.007 per ticket, ≈ $210 a month. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const say = beat(scene, 'Say each request');
  const sum = beat(scene, 'The summary comes');
  const less = beat(scene, "That's less than");
  const thousand = beat(scene, 'At a thousand');
  const month = beat(scene, 'or around two');
  return (
    <Backdrop>
      <Header kicker="WORKED EXAMPLE" title="Pricing a real feature" />
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 100 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
          <div style={{ width: 640, borderRadius: 20, border: `3px solid ${colors.text}`, background: colors.bgRaised, padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 34, fontWeight: 800 }}>
              <span>Your app</span>
              <span style={{ padding: '6px 16px', borderRadius: 12, background: colors.ai, color: colors.bg, fontSize: 28 }}>Summarize</span>
            </div>
            <div style={{ fontSize: 30 }}>Ticket #4821 · “I was charged twice …”</div>
            <div style={{ display: 'flex', gap: 12 }}><Tag text="Mock-up" /><Tag text="Video 11" /></div>
          </div>
          <Pop at={say}><Box text="Instructions + ticket · 2,000 tokens" color={colors.human} size={32} /></Pop>
          <Pop at={say + 6}><ModelCore size={120} /></Pop>
          <Pop at={sum}><Box text="Summary · 300 tokens" color={colors.ai} size={32} fill /></Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <Receipt
            title="PER TICKET · CLAUDE SONNET 5.5"
            width={700}
            lines={[
              { l: '2,000 in  × $2/1M', v: '$0.004', at: say + 14 },
              { l: '300 out   × $10/1M', v: '$0.003', at: sum + 10 },
            ]}
            total={{ l: 'Per ticket', v: '$0.007', at: less }}
          />
          <div style={{ fontSize: 44, fontWeight: 800, opacity: ramp(frame, thousand, 8) }}>× 1,000 tickets / day = <span style={{ color: MONEY }}>$7 / day</span></div>
          <div style={{ fontSize: 52, fontWeight: 800, opacity: ramp(frame, month, 8) }}>× 30 days ≈ <span style={{ color: MONEY }}>$210 / month</span></div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 6 · A 20-page doc in every prompt: $0.047 per ticket, ≈ $1,410 a month. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const adds = beat(scene, 'adds a twenty-page');
  const twenty = beat(scene, "That's about twenty");
  const same = beat(scene, 'The same feature');
  const month = beat(scene, "That's around fourteen");
  const chips = [beat(scene, 'Nothing broke.'), beat(scene, 'Nobody added'), beat(scene, 'The prompt just')];
  const docP = ramp(frame, adds, 12);
  return (
    <Backdrop>
      <Header kicker="WORKED EXAMPLE" title="Same feature, longer prompt" />
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 100 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', width: 640 }}>
          <div style={{ opacity: docP, translate: `0px ${(1 - docP) * -60}px`, width: 600, height: 300, borderRadius: 18, border: `4px solid ${colors.warning}`, background: `${colors.warning}1A`, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 10, fontSize: 38, fontWeight: 800 }}>
            Help doc · 20 pages
            <div style={{ fontSize: 30, color: colors.warning }}>+ about 20,000 tokens</div>
            <div style={{ fontSize: 26, color: colors.muted, fontWeight: 600 }}>“just in case”</div>
          </div>
          <Box text="Instructions + ticket · 2,000" color={colors.human} size={32} width={600} />
          <div style={{ fontSize: 44, fontWeight: 800, opacity: ramp(frame, twenty, 8) }}>= 22,000 tokens in, every request</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <Receipt
            title="PER TICKET · CLAUDE SONNET 5.5"
            width={700}
            lines={[
              { l: '22,000 in × $2/1M', v: '$0.044', at: twenty + 12 },
              { l: '300 out   × $10/1M', v: '$0.003', at: twenty + 20 },
            ]}
            total={{ l: 'Per ticket', v: '$0.047', at: same, color: '#BE123C' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, opacity: ramp(frame, month - 10, 8) }}>
            <span style={{ fontSize: 64, fontWeight: 800, color: colors.warning }}><CountUp from={210} to={1410} a={month} b={month + 40} /> / month</span>
            <span style={{ padding: '8px 20px', borderRadius: 14, border: `4px solid ${colors.warning}`, fontSize: 44, fontWeight: 800, opacity: ramp(frame, month + 40, 8) }}>≈ 7×</span>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            {['Nothing broke', 'No new server', 'Longer prompt'].map((t, i) => (
              <Pop key={t} at={chips[i]}><Chip text={t} color={colors.human} size={32} /></Pop>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · The upside: idle costs nothing. The flip side: a token bill is harder to predict. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const server = beat(scene, 'A server costs');
  const tokens = beat(scene, 'Tokens only cost');
  const small = beat(scene, 'So a small');
  const flip = beat(scene, 'The flip side');
  const token = beat(scene, 'A token bill');
  const draw = (at: number) => ramp(frame, at, 40);
  const W = 1300;
  const wobble = 'M0,150 C80,150 120,120 200,130 S330,60 420,90 S560,140 640,70 S780,20 860,110 S1000,40 1080,60 S1220,10 1300,30';
  return (
    <Backdrop>
      <Header kicker="THE UPSIDE" title="Idle costs nothing" />
      <Phase from={0} to={flip}>
        <Big size={48} color={colors.muted}>3:00 AM · zero visitors</Big>
        <div style={{ display: 'flex', gap: 200, alignItems: 'flex-start' }}>
          <Fade at={server} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: 460 }}>
            <ServerIcon size={180} />
            <Coins n={10} at={server + 4} gap={8} size={38} color={colors.human} />
            <div style={{ fontSize: 40, fontWeight: 800, color: colors.human }}>Still billing</div>
          </Fade>
          <Fade at={tokens} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: 460 }}>
            <ModelCore size={180} />
            <div style={{ fontSize: 64, fontWeight: 800, color: MONEY }}>$0.00</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: colors.ai }}>Nobody asked</div>
          </Fade>
        </div>
        <Pop at={small}><Big color={MONEY} size={60}>A few users · a tiny bill</Big></Pop>
      </Phase>
      <Phase from={flip}>
        <svg width={W} height={420} viewBox={`-10 -10 ${W + 20} 440`} style={{ overflow: 'visible' }}>
          <path d={`M0,260 L${W},260`} stroke={colors.human} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(flip)} />
          <path d={wobble} stroke={colors.ai} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(token)} />
          <line x1={420} y1={-10} x2={420} y2={300} stroke={colors.muted} strokeDasharray="8 8" strokeWidth={3} opacity={ramp(frame, token + 15, 6)} />
          <line x1={860} y1={-10} x2={860} y2={300} stroke={colors.muted} strokeDasharray="8 8" strokeWidth={3} opacity={ramp(frame, token + 30, 6)} />
          <text x={430} y={330} fill={colors.muted} fontSize={30} fontWeight={700} opacity={ramp(frame, token + 15, 6)}>New users</text>
          <text x={870} y={330} fill={colors.muted} fontSize={30} fontWeight={700} opacity={ramp(frame, token + 30, 6)}>Prompt edit</text>
        </svg>
        <div style={{ display: 'flex', gap: 60 }}>
          <Pop at={flip + 10}><Chip text="Server bill · predictable" color={colors.human} size={38} /></Pop>
          <Pop at={token}><Chip text="Token bill · moves with use" color={colors.ai} size={38} /></Pop>
        </div>
        <Tag text="Illustration" />
      </Phase>
    </Backdrop>
  );
};
