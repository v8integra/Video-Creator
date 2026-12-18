import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip, Fade } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Code, Phase, Pop, Tick } from '../v11/Parts';
import { Big, Header, LEVERS, MONEY, PriceCard, ServerIcon, SRC } from './Parts';

/** A horizontal monthly-cost bar. */
export const MonthBar: React.FC<{ label: string; value: string; frac: number; at: number; color: string; width?: number }> = ({ label, value, frac, at, color, width = 760 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 32, fontWeight: 700 }}>
        <span>{label}</span>
        <span style={{ color, opacity: ramp(frame, at, 8) }}>{value}</span>
      </div>
      <div style={{ height: 44, borderRadius: 12, background: colors.bgRaised, border: `3px solid ${colors.line}` }}>
        <div style={{ height: '100%', width: `${Math.max(frac * ramp(frame, at, 16), 0.001) * 100}%`, minWidth: ramp(frame, at, 4) > 0 ? 10 : 0, borderRadius: 10, background: `${color}88` }} />
      </div>
    </div>
  );
};

/** Scene 8 · Lever 1: pick the model that fits. Haiku 5.5 takes the example from ≈ $210 to ≈ $10 a month, if the evals hold. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const first = beat(scene, 'First, pick');
  const haiku = beat(scene, 'Claude Haiku 5.5');
  const ours = beat(scene, 'Our ticket summary');
  const evals = beat(scene, 'Run your evals');
  const hold = beat(scene, 'If the scores');
  return (
    <Backdrop>
      <Phase from={0} to={first} style={{ top: 0 }}>
        <Big size={80}>How do you keep the bill down?</Big>
        <div style={{ display: 'flex', gap: 20 }}>
          {LEVERS.map((l, i) => (
            <Pop key={l} at={8 + i * 5}><Chip text={`${i + 1} · ${l}`} color={MONEY} size={32} /></Pop>
          ))}
        </div>
      </Phase>
      <Phase from={first} style={{ top: 0 }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
          <Header kicker="LEVER 1" title="Pick the model" lever={1} />
        </div>
        <div style={{ display: 'flex', gap: 90, alignItems: 'center', marginTop: 120 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <PriceCard model="Claude Sonnet 5.5" input="$2" output="$10" width={720} size={34} />
            <Pop at={haiku}><PriceCard model="Claude Haiku 5.5" input="$0.10" output="$0.50" note="For prompts up to 100,000 tokens" width={720} size={34} /></Pop>
            <Pop at={haiku}><SourceTag text={SRC.pricing} /></Pop>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            <Fade at={ours} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>Ticket summary · 1,000 a day</div>
              <MonthBar label="Sonnet 5.5" value="≈ $210 / month" frac={1} at={ours} color={colors.ai} />
              <MonthBar label="Haiku 5.5" value="≈ $10 / month" frac={0.05} at={ours + 20} color={MONEY} />
            </Fade>
            <Pop at={evals} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ padding: '16px 22px', borderRadius: 16, border: `3px solid ${colors.line}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 28 }}>
                <div style={{ fontWeight: 800 }}>Eval set · same examples, cheaper model</div>
                {['Short ticket', 'Angry customer', 'Two issues in one', 'Edge case'].map((r, i) => (
                  <div key={r} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 30 }}>
                    <span>{r}</span>
                    <Tick at={evals + 10 + i * 8} size={32} />
                  </div>
                ))}
                <Tag text="Mock-up · Video 6" style={{ alignSelf: 'flex-start' }} />
              </div>
              <div style={{ padding: '16px 30px', borderRadius: 18, background: `${MONEY}26`, border: `4px solid ${MONEY}`, fontSize: 56, fontWeight: 800, color: MONEY, opacity: ramp(frame, hold, 8) }}>20× cheaper</div>
            </Pop>
          </div>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 9 · Lever 2: send less. Retrieval instead of the whole doc; cache the repeated parts. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const retr = beat(scene, "That's retrieval:");
  const cache = beat(scene, 'And use prompt');
  const most = beat(scene, 'On most models,');
  const shrink = ramp(frame, retr + 20, 20);
  return (
    <Backdrop>
      <Header kicker="LEVER 2" title="Send less" lever={2} />
      <Phase from={0} to={cache}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
          <div style={{ width: 520, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 480 - shrink * 120, padding: 24, borderRadius: 18, border: `4px solid ${shrink > 0.5 ? MONEY : colors.warning}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 30, fontWeight: 800 }}>{shrink > 0.5 ? 'The right paragraph' : 'Help doc · 20 pages'}</div>
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} style={{ height: 16, borderRadius: 8, background: i === 5 ? `${MONEY}AA` : colors.line, opacity: i === 5 ? 1 : 1 - shrink, display: i === 5 || shrink < 0.95 ? 'block' : 'none', width: `${70 + ((i * 37) % 30)}%` }} />
              ))}
            </div>
          </div>
          <Fade at={retr} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <Box text="Search" color={colors.human} size={34} />
            <Arrow />
            <Box text="Pick the part" color={colors.human} size={34} />
            <Arrow />
            <Box text="Into the prompt" color={colors.ai} size={34} fill />
          </Fade>
        </div>
        <Pop at={retr}><Tag text="Retrieval (RAG) · Video 10" /></Pop>
      </Phase>
      <Phase from={cache}>
        <div style={{ display: 'flex', gap: 40 }}>
          {[0, 1, 2].map((i) => (
            <Pop key={i} at={cache + i * 10} style={{ display: 'flex', flexDirection: 'column', gap: 12, width: 420, padding: 20, borderRadius: 20, border: `3px solid ${colors.line}`, background: colors.bgRaised }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: colors.muted }}>Request {i + 1}</div>
              <div style={{ position: 'relative', padding: '18px 20px', borderRadius: 14, border: `3px solid ${colors.human}`, background: `${colors.human}22`, fontSize: 32, fontWeight: 700 }}>
                Instructions
                <span style={{ position: 'absolute', right: 12, top: 14, padding: '2px 12px', borderRadius: 10, background: MONEY, color: colors.bg, fontSize: 24, opacity: ramp(frame, cache + 30 + i * 6, 6) }}>Cached</span>
              </div>
              <div style={{ padding: '18px 20px', borderRadius: 14, border: `3px solid ${colors.text}`, fontSize: 32, fontWeight: 700 }}>Ticket #{4821 + i}</div>
            </Pop>
          ))}
        </div>
        <Pop at={most} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <Big size={60}>Cache read: <span style={{ color: MONEY }}>0.1×</span> the input price</Big>
          <div style={{ display: 'flex', gap: 20 }}>
            <Tag text="On most models" />
            <SourceTag text={SRC.pricing} />
          </div>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 10 · Lever 3: cap the output. Short answers, JSON, max_tokens. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const exp = beat(scene, 'because output is');
  const short = beat(scene, 'Ask for a');
  const json = beat(scene, 'or for JSON');
  const max = beat(scene, 'And set max');
  const stop = beat(scene, 'The model can');
  const grow = Math.min(ramp(frame, max + 10, 50), 1);
  return (
    <Backdrop>
      <Header kicker="LEVER 3" title="Cap the output" lever={3} />
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 120 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: 780 }}>
          <Pop at={exp}><Chip text="Output is the expensive side · 5×" color={colors.ai} size={34} /></Pop>
          <div style={{ position: 'relative', height: 340 }}>
            <div style={{ position: 'absolute', inset: 0, opacity: ramp(frame, short - 10, 8) * (1 - ramp(frame, json, 10)) }}>
              <Card color={colors.warning} width={760} style={{ fontSize: 30, lineHeight: 1.45 }}>
                “Thanks for reaching out! I've carefully read this ticket, and here is a detailed overview of the situation, the customer's history, some background on our billing system, and a few thoughts on …”
              </Card>
            </div>
            <div style={{ position: 'absolute', inset: 0, opacity: ramp(frame, json, 10) }}>
              <Code width={760} size={34} color={MONEY} lines={['{', '  "summary": "Charged twice",', '  "category": "Billing"', '}']} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Tag text="Mock-ups" />
            <Pop at={max}><SourceTag text={SRC.messages} /></Pop>
          </div>
        </div>
        <Fade at={max} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <Code lines={['max_tokens: 300']} size={38} color={colors.human} />
          <div style={{ position: 'relative', width: 200, height: 320, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', top: 50, left: -40, right: -40, borderTop: `5px dashed ${colors.warning}` }} />
            <div style={{ position: 'absolute', top: 12, left: -40, fontSize: 24, fontWeight: 700, color: colors.warning }}>limit</div>
            <div style={{ width: 120, height: 250 * grow, borderRadius: 12, background: `${colors.ai}55`, border: `3px solid ${colors.ai}` }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>Output tokens</div>
          <Pop at={stop}><div style={{ fontSize: 34, fontWeight: 800, color: MONEY, textAlign: 'center' }}>Can stop sooner.<br />Can't go over.</div></Pop>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 11 · Lever 4: batch what can wait, 50% off. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const api = beat(scene, "Anthropic's Batch API");
  const disc = beat(scene, 'at a fifty');
  const think = beat(scene, 'Think nightly');
  const nobody = beat(scene, 'Anything nobody');
  return (
    <Backdrop>
      <Header kicker="LEVER 4" title="Batch what can wait" lever={4} />
      <AbsoluteFill style={{ top: 170, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[0, 1, 2, 3, 4].map((i) => {
              const p = ramp(frame, api + i * 6, 14);
              return <div key={i} style={{ width: 300, padding: '10px 18px', borderRadius: 12, border: `3px solid ${colors.human}`, background: `${colors.human}1A`, fontSize: 26, fontWeight: 700, translate: `${p * 160}px 0px`, opacity: 1 - p * 0.6 }}>Request {i + 1}</div>;
            })}
          </div>
          <Arrow size={60} />
          <Fade at={api} style={{ width: 420, padding: 26, borderRadius: 22, border: `4px solid ${MONEY}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 44, fontWeight: 800 }}>Batch</div>
            <div style={{ fontSize: 28, color: colors.muted, fontWeight: 700 }}>runs in the background</div>
          </Fade>
          <Fade at={disc} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
            <div style={{ fontSize: 40, fontWeight: 700, color: colors.muted, textDecoration: 'line-through', textDecorationColor: colors.warning, textDecorationThickness: 4 }}>$2 in · $10 out</div>
            <div style={{ fontSize: 52, fontWeight: 800, color: MONEY }}>$1 in · $5 out</div>
            <div style={{ padding: '8px 22px', borderRadius: 14, background: MONEY, color: colors.bg, fontSize: 44, fontWeight: 800 }}>−50%</div>
            <Tag text="Sonnet 5.5 · list price, checked Dec 2026" />
          </Fade>
        </div>
        <Pop at={disc}><SourceTag text={SRC.pricing} /></Pop>
        <div style={{ display: 'flex', gap: 20 }}>
          {['Nightly reports', 'Tagging old tickets', 'Re-running your eval set'].map((t, i) => (
            <Pop key={t} at={think + i * 10}><Chip text={t} color={colors.human} size={34} /></Pop>
          ))}
        </div>
        <Pop at={nobody}><Big size={56}>Nobody waiting? <span style={{ color: MONEY }}>Batch it.</span></Big></Pop>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · Lever 5: measure every request; alert on jumps; tokens are a resource limit. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const log = beat(scene, 'Log that next');
  const free = beat(scene, 'Anthropic also has');
  const alert = beat(scene, 'Then set an');
  const treat = beat(scene, 'Treat tokens like');
  const rows = [
    ['Summarize', '2,000', '300', '$0.0070'],
    ['Sort ticket', '1,200', '20', '$0.0026'],
  ];
  const draw = ramp(frame, alert, 40);
  return (
    <Backdrop>
      <Header kicker="LEVER 5" title="Measure every request" lever={5} />
      <Phase from={0} to={alert}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 70 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Code size={34} color={colors.ai} lines={['"usage": {', '  "input_tokens": 2000,', '  "output_tokens": 300', '}']} />
            <SourceTag text={SRC.messages} />
          </div>
          <Fade at={log} style={{ borderRadius: 18, border: `3px solid ${colors.line}`, background: colors.bgRaised, padding: '16px 24px', fontSize: 32 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '240px 140px 110px 160px', gap: '12px 20px' }}>
              {['Feature', 'In', 'Out', 'Cost'].map((h) => <div key={h} style={{ fontWeight: 800, color: colors.muted }}>{h}</div>)}
              {rows.flatMap((r, i) => r.map((c, j) => <div key={`${i}${j}`} style={{ fontFamily: j ? fonts.mono : undefined, fontWeight: j === 3 ? 800 : 600, color: j === 3 ? MONEY : colors.text, opacity: ramp(frame, log + 10 + i * 12, 6) }}>{c}</div>))}
            </div>
            <Tag text="Mock-up · Sonnet 5.5 list prices" style={{ marginTop: 14 }} />
          </Fade>
        </div>
        <Pop at={free} style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <Chip text="Count tokens before you send · free" color={MONEY} size={36} />
          <SourceTag text={SRC.counting} />
        </Pop>
      </Phase>
      <Phase from={alert}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>Daily cost · Summarize</div>
            <svg width={900} height={300} viewBox="-10 -10 920 320">
              <path d="M0,230 L150,225 L300,232 L450,228 L520,228 L540,90 L700,95 L900,88" stroke={MONEY} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
              <line x1={530} y1={0} x2={530} y2={300} stroke={colors.muted} strokeWidth={3} strokeDasharray="8 8" opacity={ramp(frame, alert + 30, 6)} />
              <text x={545} y={290} fill={colors.muted} fontSize={28} fontWeight={700} opacity={ramp(frame, alert + 30, 6)}>prompt change</text>
            </svg>
          </div>
          <Pop at={alert + 36}><div style={{ padding: '18px 30px', borderRadius: 18, background: `${colors.warning}26`, border: `4px solid ${colors.warning}`, fontSize: 44, fontWeight: 800, color: colors.warning }}>Alert: cost 2× today</div></Pop>
        </div>
        <Tag text="Illustration" />
        <Pop at={treat} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <Big size={60}>Tokens are a <span style={{ color: MONEY }}>resource limit</span>, like memory</Big>
          <Tag text="Video 11" />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 13 · Recap: time vs size, the five levers, prices change; outro. */
export const S13: SceneComponent = ({ scene }) => {
  const servers = beat(scene, 'servers cost by');
  const tokens = beat(scene, 'and tokens cost');
  const levers = ['Pick the right', 'send less,', 'cap the output,', 'batch what can', 'and log every'].map((p) => beat(scene, p));
  const prices = beat(scene, 'Prices change often,');
  const next = beat(scene, 'Next,');
  return (
    <Backdrop>
      <Phase from={0} to={next} style={{ top: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 120 }}>
          <div style={{ display: 'flex', gap: 60 }}>
            <Pop at={servers} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <ServerIcon size={160} />
              <div style={{ fontSize: 48, fontWeight: 800, color: colors.human }}>Time</div>
            </Pop>
            <Pop at={tokens} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <ModelCore size={170} />
              <div style={{ fontSize: 48, fontWeight: 800, color: colors.ai }}>Size</div>
            </Pop>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {LEVERS.map((l, i) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 30, width: 620, padding: '14px 22px', borderRadius: 16, border: `3px solid ${MONEY}`, background: `${MONEY}14`, fontSize: 38, fontWeight: 700 }}>
                {`${i + 1} · ${l}`}
                <Tick at={levers[i]} size={40} />
              </div>
            ))}
          </div>
        </div>
        <Pop at={prices}><Chip text="Prices change · check the pricing page before you plan" color={colors.human} size={36} /></Pop>
      </Phase>
      <Sequence from={next} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Outro
            heading="Watch next"
            cards={[
              { title: 'Your First AI App in an Afternoon', comingSoon: true },
              { title: 'Software Engineer to AI Engineer', image: 'thumbs/thumb-11.png' },
            ]}
            subscribeLine="Subscribe so you don't miss it"
          />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};
