import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CrossMark } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words31 from '../script/words/short-31.json';
import words32 from '../script/words/short-32.json';
import { colors } from '../theme';
import { Tag } from '../videos/v05/ScenesA';
import { Chip } from '../videos/v07/Roadmap';
import { ModelCore } from '../videos/v09/Parts';
import { Arrow, Box, Code, Pop } from '../videos/v11/Parts';
import { CHECK_OUT, VPS } from '../videos/v13/code';
import { EXAMPLE, KeyCard, Padlock, Terminal, VIOLET } from '../videos/v13/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 31 · Your API key is a password: env var or .env + .gitignore, never front-end code. */
const V31: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const anyone = beat(scene, 'Anyone who has');
  const never = beat(scene, 'So never paste');
  const env = beat(scene, 'Put it in');
  const front = beat(scene, 'And never put');
  const page = beat(scene, 'Your page calls');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 756 }}>
        <KeyCard size={40} />
        <div style={{ height: 22, borderRadius: 11, background: colors.bgRaised, border: `2px solid ${colors.line}`, overflow: 'hidden', opacity: ramp(frame, anyone, 6) }}>
          <div style={{ height: '100%', width: `${100 - 80 * ramp(frame, anyone + 6, 30)}%`, background: `${colors.human}AA` }} />
        </div>
        <Pop at={anyone}><div style={{ fontSize: 26, fontWeight: 700, color: colors.muted }}>your credits</div></Pop>
      </div>
      <Pop at={never}><Code lines={['api_key="sk-ant-…"']} color={colors.warning} size={34} width={756} struck /></Pop>
      <Pop at={env} style={{ display: 'flex', gap: 14 }}>
        <Code lines={['.env', 'ANTHROPIC_API_KEY=sk-ant-…']} color={colors.success} size={24} width={470} />
        <Code lines={['.gitignore', '.env']} color={colors.success} size={24} width={272} />
      </Pop>
      <Pop at={front} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Box text="Front-end code: key" color={colors.warning} size={32} />
        <CrossMark size={56} />
      </Pop>
      <Pop at={page} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Box text="Page" color={colors.human} size={32} />
        <Arrow size={36} />
        <Box text={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>Server <Padlock size={30} /></span>} color={colors.success} size={32} />
        <Arrow size={36} />
        <ModelCore size={90} />
      </Pop>
    </div>
  );
};

/** Short 32 · Three tests before you trust it: known answers, pass/fail, rerun after changes. */
const V32: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const write = beat(scene, 'Write three inputs');
  const cases = ['a double charge', 'a crash is', 'a password reset'].map((p) => beat(scene, p));
  const script = beat(scene, 'A tiny script');
  const every = beat(scene, 'Run it every');
  const few = beat(scene, 'And run it');
  const rows = [
    { t: 'Double charge', c: 'billing' },
    { t: 'App crashes', c: 'bug' },
    { t: 'Password reset', c: 'account' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <Pop at={write}><div style={{ fontSize: 40, fontWeight: 800, color: VIOLET }}>3 inputs · known answers</div></Pop>
      {rows.map((r, i) => (
        <Pop key={r.t} at={cases[i]} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 756 }}>
          <Box text={r.t} color={colors.human} size={34} width={420} />
          <Arrow size={36} />
          <Chip text={r.c} color={VIOLET} size={34} mono />
        </Pop>
      ))}
      <Pop at={script}>
        <Terminal width={756} size={15} lines={[{ t: `${VPS.replace('C:\\Users\\sam\\', '…\\')} python check.py`, at: script + 4 }, ...CHECK_OUT.map((t, i) => ({ t, at: script + 16 + i * 10, color: colors.success }))]} />
      </Pop>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <Pop at={script + 16}><Tag text={EXAMPLE} style={{ fontSize: 18 }} /></Pop>
        <Pop at={every}><Chip text="Change → run again" color={colors.human} size={32} /></Pop>
        <Pop at={few}><Chip text="× 3" color={colors.ai} size={32} /></Pop>
      </div>
      <div style={{ fontSize: 56, fontWeight: 800, color: VIOLET, textAlign: 'center', opacity: ramp(frame, few + 20, 8) }}>Test first. Then trust it.</div>
    </div>
  );
};

export const Short31: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-31" words={words31 as Caption[]} channelName={channelName} Visual={V31} visualTop={640} hookSize={84} />;
export const Short32: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-32" words={words32 as Caption[]} channelName={channelName} Visual={V32} visualTop={640} hookSize={84} />;
