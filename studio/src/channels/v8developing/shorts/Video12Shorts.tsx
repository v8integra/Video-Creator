import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import type { TimedScene } from '../script/load';
import words28 from '../script/words/short-28.json';
import words29 from '../script/words/short-29.json';
import words30 from '../script/words/short-30.json';
import { colors } from '../theme';
import { Tag } from '../videos/v05/ScenesA';
import { Chip } from '../videos/v07/Roadmap';
import { ModelCore } from '../videos/v09/Parts';
import { Box, Code, Pop, Tick } from '../videos/v11/Parts';
import { LIST, MONEY, VBar } from '../videos/v12/Parts';
import { MonthBar } from '../videos/v12/ScenesB';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 28 · Output costs 5× input; ask for short answers and set max_tokens. */
const V28: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const second = beat(scene, 'The second one');
  const page = beat(scene, "On Anthropic's pricing");
  const five = beat(scene, "That's five times");
  const so = beat(scene, 'So ask for');
  const max = beat(scene, 'and set max');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: 60, alignItems: 'flex-end' }}>
        <VBar label="In" h={60} at={second - 20} color={colors.human} width={180} top={<Pop at={page}><div style={{ fontSize: 48, fontWeight: 800 }}>$2</div></Pop>} />
        <VBar label="Out" h={300} at={second} color={colors.ai} width={180} top={<Pop at={page + 10}><div style={{ fontSize: 48, fontWeight: 800 }}>$10</div></Pop>} />
        <div style={{ padding: '10px 24px', borderRadius: 16, background: `${MONEY}26`, border: `4px solid ${MONEY}`, fontSize: 72, fontWeight: 800, color: MONEY, opacity: ramp(frame, five, 8), marginBottom: 200 }}>5×</div>
      </div>
      <Pop at={page}><Tag text={`Claude Sonnet 5.5 · per 1M tokens · ${LIST}`} style={{ fontSize: 20 }} /></Pop>
      <Pop at={so}><Code lines={['{ "summary": "Charged twice" }']} color={MONEY} size={34} width={756} /></Pop>
      <Pop at={max}><Code lines={['max_tokens: 300']} color={colors.human} size={38} /></Pop>
    </div>
  );
};

/** Short 29 · Same feature on a smaller model: ≈ $210 → ≈ $10 a month, if the evals hold. */
const V29: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const ticket = beat(scene, 'A ticket summary');
  const same = beat(scene, 'The same job');
  const evals = beat(scene, 'So run your');
  const sw = beat(scene, 'If the scores');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <Pop at={ticket} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Box text="Ticket" color={colors.human} size={34} />
        <span style={{ fontSize: 40, color: colors.muted }}>→</span>
        <ModelCore size={110} />
        <span style={{ fontSize: 40, color: colors.muted }}>→</span>
        <Box text="Summary" color={colors.ai} size={34} fill />
      </Pop>
      <MonthBar label="Sonnet 5.5" value="≈ $210 / mo" frac={1} at={ticket + 20} color={colors.ai} width={756} />
      <MonthBar label="Haiku 5.5" value="≈ $10 / mo" frac={0.05} at={same} color={MONEY} width={756} />
      <Tag text={`1,000 tickets a day · ${LIST}`} style={{ fontSize: 20 }} />
      <Pop at={evals} style={{ padding: '16px 22px', borderRadius: 16, border: `3px solid ${colors.line}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 32 }}>
        <div style={{ fontWeight: 800 }}>Eval set on Haiku 5.5</div>
        {['Short ticket', 'Angry customer', 'Edge case'].map((r, i) => (
          <div key={r} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{r}</span>
            <Tick at={evals + 10 + i * 8} size={36} />
          </div>
        ))}
        <Tag text="Mock-up" style={{ alignSelf: 'flex-start', fontSize: 18 }} />
      </Pop>
      <div style={{ fontSize: 60, fontWeight: 800, color: MONEY, textAlign: 'center', opacity: ramp(frame, sw, 8) }}>Test first. Then switch.</div>
    </div>
  );
};

/** Short 30 · Teaser for Video 13: a first AI app in one afternoon. */
const V30: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const one = beat(scene, 'One afternoon is');
  const steps = [
    { t: 'API key', at: beat(scene, 'Get an API') },
    { t: 'One request', at: beat(scene, 'Send one request') },
    { t: 'Show the answer', at: beat(scene, 'Read the answer,') },
  ];
  const useful = beat(scene, 'Then make it');
  const next = beat(scene, "We'll build one,");
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Pop at={one}><div style={{ fontSize: 56, fontWeight: 800, color: colors.human }}>1 PM → 5 PM · one afternoon</div></Pop>
      {steps.map((s, i) => (
        <Pop key={s.t} at={s.at} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Box text={`${i + 1} · ${s.t}`} color={colors.human} size={40} width={560} style={{ textAlign: 'left' }} />
          {i === 1 ? <ModelCore size={100} /> : null}
        </Pop>
      ))}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {['Clear prompt', 'Short answer', 'Test examples'].map((t, i) => (
          <Pop key={t} at={useful + 10 + i * 10}><Chip text={t} color={MONEY} size={34} /></Pop>
        ))}
      </div>
      <div style={{ fontSize: 52, fontWeight: 800, color: colors.ai, marginTop: 10, opacity: ramp(frame, next, 8) }}>Your First AI App · tomorrow</div>
    </div>
  );
};

export const Short28: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-28" words={words28 as Caption[]} channelName={channelName} Visual={V28} visualTop={640} hookSize={84} />;
export const Short29: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-29" words={words29 as Caption[]} channelName={channelName} Visual={V29} visualTop={640} hookSize={84} />;
export const Short30: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-30" words={words30 as Caption[]} channelName={channelName} Visual={V30} visualTop={640} hookSize={84} />;
