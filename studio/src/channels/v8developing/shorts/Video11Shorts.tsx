import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import type { TimedScene } from '../script/load';
import words25 from '../script/words/short-25.json';
import words26 from '../script/words/short-26.json';
import words27 from '../script/words/short-27.json';
import { colors } from '../theme';
import { Tag } from '../videos/v05/ScenesA';
import { Chip } from '../videos/v07/Roadmap';
import { ModelCore } from '../videos/v09/Parts';
import { Box, Code, OLD_C, Pop, Tick } from '../videos/v11/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 25 · Teaser: five skills that transfer tick in fast, then three new things land. */
const V25: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const old = ['APIs,', 'testing,', 'debugging,', 'system design,', 'shipping.'].map((p) => beat(scene, p));
  const labels = ['APIs', 'Testing', 'Debugging', 'System design', 'Shipping'];
  const fresh = [
    { t: 'Answers vary', at: beat(scene, 'Answers that change') },
    { t: 'Paid by the token', at: beat(scene, 'Paying by') },
    { t: 'Evals, not exact checks', at: beat(scene, 'And testing with') },
  ];
  const end = beat(scene, "I'll go through");
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '0.12em', color: colors.muted }}>TRANSFERS</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {labels.map((l, i) => (
          <Pop key={l} at={old[i]} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 14, border: `3px solid ${OLD_C}`, background: `${OLD_C}14`, fontSize: 36, fontWeight: 700 }}>
            {l} <Tick at={old[i] + 4} size={34} />
          </Pop>
        ))}
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '0.12em', color: colors.ai, marginTop: 20, opacity: ramp(frame, fresh[0].at - 10, 8) }}>NEW</div>
      {fresh.map((f) => (
        <Pop key={f.t} at={f.at}><Box text={f.t} color={colors.ai} fill size={44} width={756} style={{ textAlign: 'left' }} /></Pop>
      ))}
      <div style={{ fontSize: 52, fontWeight: 800, color: colors.human, marginTop: 16, opacity: ramp(frame, end, 8) }}>What transfers · tomorrow</div>
    </div>
  );
};

/** Short 26 · The pipeline: amber boxes get normal tests, the model gets evals. */
const V26: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const steps = [
    { t: 'Call the API', at: beat(scene, 'You call') },
    { t: 'Errors and retries', at: beat(scene, 'handle errors') },
    { t: 'Build the prompt', at: beat(scene, 'build the prompt') },
    { t: 'model', at: beat(scene, 'The model is') },
    { t: 'Read the answer', at: beat(scene, 'read the answer') },
    { t: 'Save the result', at: beat(scene, 'and save') },
  ];
  const tests = beat(scene, 'All of that');
  const grade = beat(scene, 'so you grade');
  const end = beat(scene, 'AI engineering is still');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: 1 - ramp(frame, end, 10) * 0.92 }}>
      {steps.map((s, i) =>
        s.t === 'model' ? (
          <Pop key={s.t} at={s.at} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <ModelCore size={130} />
            <div style={{ opacity: ramp(frame, grade, 8) }}><Chip text="Graded with evals" color={colors.ai} size={32} /></div>
          </Pop>
        ) : (
          <Pop key={s.t} at={s.at} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Box text={s.t} color={colors.human} size={36} width={520} />
            <Tick at={tests + i * 4} size={44} />
          </Pop>
        ),
      )}
      <div style={{ position: 'absolute', top: 260, left: 0, width: 756, textAlign: 'center', fontSize: 64, fontWeight: 800, lineHeight: 1.1, opacity: ramp(frame, end, 10) }}>
        Still software engineering.
        <div style={{ color: colors.ai }}>Just a model inside.</div>
      </div>
    </div>
  );
};

/** Short 27 · Add one small AI feature to an app you already have. */
const V27: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const dont = beat(scene, "Don't start");
  const app = beat(scene, 'Take an app');
  const sort = beat(scene, 'or sorting');
  const json = beat(scene, 'Ask for the');
  const twenty = beat(scene, 'Write twenty');
  const run = beat(scene, 'and run them');
  const learn = beat(scene, "You'll learn");
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <Pop at={dont} style={{ opacity: 1 - 0.7 * ramp(frame, app, 8) }}>
        <Box text="Brand new AI project" size={40} width={756} style={{ textDecoration: frame >= dont + 15 ? 'line-through' : undefined, textDecorationColor: colors.warning }} />
      </Pop>
      <Pop at={app} style={{ borderRadius: 20, border: `3px solid ${OLD_C}`, background: colors.bgRaised, padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 34, fontWeight: 800 }}>
          <span>Your app</span>
          <span style={{ padding: '6px 16px', borderRadius: 12, background: colors.ai, color: colors.bg, fontSize: 28 }}>Sort with AI</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 32 }}>
          <span>“I was charged twice”</span>
          <span style={{ opacity: ramp(frame, sort, 8) }}><Chip text="Billing" color={colors.ai} size={28} /></span>
        </div>
        <Tag text="Mock-up" style={{ alignSelf: 'flex-start', fontSize: 18 }} />
      </Pop>
      <Pop at={json}><Code lines={['{ "category": "Billing" }']} color={colors.ai} size={38} width={756} /></Pop>
      <Pop at={twenty} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <Box text="20 test examples" color={colors.human} size={36} />
        <Pop at={run}><Box text="↻ every change" color={colors.success} size={32} /></Pop>
      </Pop>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {['Prompts', 'Tokens', 'Evals', 'Errors'].map((t, i) => (
          <Pop key={t} at={learn + i * 8}><Chip text={t} color={colors.ai} size={34} /></Pop>
        ))}
      </div>
    </div>
  );
};

export const Short25: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-25" words={words25 as Caption[]} channelName={channelName} Visual={V25} visualTop={640} hookSize={84} />;
export const Short26: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-26" words={words26 as Caption[]} channelName={channelName} Visual={V26} visualTop={640} hookSize={84} />;
export const Short27: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-27" words={words27 as Caption[]} channelName={channelName} Visual={V27} visualTop={640} hookSize={84} />;
