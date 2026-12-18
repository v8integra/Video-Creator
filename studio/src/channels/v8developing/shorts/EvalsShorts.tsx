import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { beat } from '../components/beats';
import { CheckMark, CrossMark } from '../components/Icons';
import type { TimedScene } from '../script/load';
import wordsEvals1 from '../script/words/short-evals-1.json';
import wordsEvals2 from '../script/words/short-evals-2.json';
import { colors, fonts } from '../theme';
import { Card, Chip } from '../videos/v07/Roadmap';
import { Pop } from '../videos/v11/Parts';
import { BASE_TABLE, NULL_TABLE } from '../videos/vEvals/code';
import { CheckChip, EVAL, REAL, Scoreboard, Shell, tableColor } from '../videos/vEvals/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short Evals-1 · An agent that does nothing scored 40% (scene 25 audio, real null-baseline output). */
const V1: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const run = beat(scene, 'an agent that');
  const scores = beat(scene, 'it scores 40%.');
  const four = beat(scene, 'Four whole cases');
  const reason = beat(scene, "That's the reason");
  const empty = beat(scene, 'An empty reply');
  const passRows = NULL_TABLE.map((l, i) => (l.includes('2/2') ? i : -1)).filter((i) => i >= 0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center' }}>
      <Pop at={run}>
        <Shell
          width={756}
          size={21}
          tag={REAL}
          title="run_evals.py --agent null --no-judge"
          lines={NULL_TABLE.map((t, i) => ({
            t,
            at: run + 10 + i * 2,
            color: tableColor(t),
            glow: passRows.includes(i) ? { at: four, color: colors.success } : t.startsWith('Pass rate') ? { at: scores, color: colors.human } : undefined,
          }))}
        />
      </Pop>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
        <Pop at={scores}><div style={{ fontSize: 96, fontWeight: 800, color: colors.human, lineHeight: 1 }}>40%</div></Pop>
        <Pop at={four}><Chip text="Doing nothing = right for don't-act" color={colors.success} size={24} /></Pop>
      </div>
      <Pop at={reason} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <CheckChip name="answers_user" size={32} state={frame >= empty + 10 ? 'f' : 'idle'} />
        <Pop at={empty + 10}><Chip text="Empty reply → fails" color={colors.warning} size={28} /></Pop>
      </Pop>
    </div>
  );
};

/** Short Evals-2 · Passed 3 times ≠ works: pass@k vs pass^k, 0.75³ ≈ 0.42 (scene 31 audio). */
const V2: React.FC<VisualProps> = ({ scene }) => {
  const once = beat(scene, 'Did it pass at');
  const every = beat(scene, 'Or did it');
  const billable = beat(scene, 'For an agent that');
  const math = beat(scene, 'An agent that gets');
  const prints = beat(scene, 'So the runner');
  const card = (label: string, text: string, color: string, ok: boolean) => (
    <Card width={756} color={color} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 48, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 34, flex: 1 }}>{text}</div>
      {ok ? <CheckMark size={54} /> : <CrossMark size={54} />}
    </Card>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
      <Scoreboard rows={[{ label: '3 runs', dots: [{ s: 'p', at: 0 }, { s: 'p', at: 6 }, { s: 'f', at: 12 }] }]} size={80} labelWidth={200} mono={false} />
      <Pop at={once}>{card('pass@3', 'passed at least once', colors.success, true)}</Pop>
      <Pop at={every}>{card('pass^3', 'passed every time', colors.warning, false)}</Pop>
      <Pop at={billable}><Chip text="Billable time, nobody checking → every time" color={colors.human} size={30} /></Pop>
      <Pop at={math}><div style={{ fontFamily: fonts.mono, fontSize: 52, fontWeight: 700, color: EVAL, fontVariantLigatures: 'none' }}>0.75³ ≈ 0.42</div></Pop>
      <Pop at={prints}>
        <Shell width={756} size={26} tag={REAL} title="run_evals.py" lines={[{ t: BASE_TABLE[13], at: prints, color: EVAL, glow: { at: prints + 6, color: EVAL } }]} />
      </Pop>
    </div>
  );
};

export const ShortEvals1: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-evals-1" words={wordsEvals1 as Caption[]} channelName={channelName} Visual={V1} visualTop={640} hookSize={84} />;
export const ShortEvals2: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-evals-2" words={wordsEvals2 as Caption[]} channelName={channelName} Visual={V2} visualTop={640} hookSize={84} />;
