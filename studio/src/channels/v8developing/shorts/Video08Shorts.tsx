import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { BarChart, SourceTag } from '../components/Stats';
import type { TimedScene } from '../script/load';
import words18 from '../script/words/short-18.json';
import words19 from '../script/words/short-19.json';
import { colors } from '../theme';
import { AI_C, Merge, SplitBar, SRC, SW_C } from '../videos/v08/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 18 · AI's share of postings: 3.3% (2022 peak) → 7.8% (Nov 2026); then the 37% slice of software growth. */
const V18: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const growAt = beat(scene, 'In twenty');
  const novAt = beat(scene, 'This November,');
  const dblAt = beat(scene, 'more than double');
  const barAt = beat(scene, 'And a lot');
  const splitAt = beat(scene, 'thirty-seven percent');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ position: 'relative' }}>
        <BarChart width={600} height={400} max={8.4} growAt={growAt} highlight={frame >= novAt ? [1] : undefined} bars={[{ label: '2022 peak', value: 3.3, text: '3.3%' }, { label: 'Nov 2026', value: 7.8, text: '7.8%', color: AI_C }]} />
        <div style={{ position: 'absolute', right: 0, top: 70, padding: '12px 22px', borderRadius: 16, border: `4px solid ${AI_C}`, background: `${AI_C}22`, fontSize: 64, fontWeight: 800, color: AI_C, opacity: ramp(frame, dblAt, 8) }}>2.4×</div>
      </div>
      <SourceTag text={SRC.indeedNov} style={{ alignSelf: 'flex-start', fontSize: 20 }} />
      <div style={{ marginTop: 12 }}>
        <SplitBar title="Software posting growth" width={756} height={90} at={barAt} splitAt={splitAt} labelSize={28} segments={[{ pct: 37, color: AI_C, label: 'AI in the title' }, { pct: 63, color: SW_C, label: 'Everything else' }]} />
        <SourceTag text={SRC.indeedJul} style={{ fontSize: 20, opacity: ramp(frame, barAt, 8) }} />
      </div>
    </div>
  );
};

/** Short 19 · The two circles merge; code-only roles shrink; what to do. */
const V19: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const inAt = beat(scene, 'People ask');
  const mergeAt = beat(scene, "they're merging.");
  const shrinkAt = beat(scene, "What's shrinking");
  const doAt = beat(scene, 'So learn software,');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <Merge at={inAt} mergeAt={mergeAt} size={340} gap={60} labelSize={44} />
      <Appear at={shrinkAt}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '18px 30px', borderRadius: 20, background: colors.bgRaised, border: `3px solid ${colors.warning}`, fontSize: 52, fontWeight: 800 }}>
          Code-only roles <span style={{ color: colors.warning }}>↓</span>
        </div>
      </Appear>
      <div style={{ textAlign: 'center', fontSize: 37, fontWeight: 800, lineHeight: 1.25, whiteSpace: 'nowrap', opacity: ramp(frame, doAt, 10) }}>
        <span style={{ color: SW_C }}>Software</span> <span style={{ color: colors.muted }}>→</span> <span style={{ color: AI_C }}>AI layer</span> <span style={{ color: colors.muted }}>→</span> <span style={{ color: colors.success }}>real projects</span>
      </div>
    </div>
  );
};

export const Short18: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-18" words={words18 as Caption[]} channelName={channelName} Visual={V18} visualTop={640} hookSize={80} />;
export const Short19: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-19" words={words19 as Caption[]} channelName={channelName} Visual={V19} visualTop={640} hookSize={80} />;
