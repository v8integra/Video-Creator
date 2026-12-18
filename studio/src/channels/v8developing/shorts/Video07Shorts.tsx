import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CheckMark } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words15 from '../script/words/short-15.json';
import words16 from '../script/words/short-16.json';
import words17 from '../script/words/short-17.json';
import { colors } from '../theme';
import { Roadmap } from '../videos/v07/Roadmap';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 15 · Teaser: the nine stops fill in, code first, then the AI parts. */
const V15: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const code = beat(scene, 'plain code first');
  const apps = beat(scene, 'how apps fit');
  const call = beat(scene, 'call a model');
  const nine = beat(scene, 'Nine steps');
  const at = [code, apps, apps + 10, call, beat(scene, 'instructions,'), beat(scene, 'tools,'), beat(scene, 'and evals'), nine, nine + 8];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <Roadmap checkAt={at} height={560} />
      <div style={{ fontSize: 50, fontWeight: 800, opacity: ramp(frame, nine, 10) }}>
        9 steps · <span style={{ color: colors.human }}>tomorrow</span>
      </div>
    </div>
  );
};

/** Short 16 · Three things to skip at first, each stamped "Later", then what to do instead. */
const V16: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const items = [
    { t: 'Training models from scratch', at: beat(scene, 'One: training') },
    { t: 'Heavy math first', at: beat(scene, 'Two: heavy math') },
    { t: 'Every new framework', at: beat(scene, 'Three: chasing') },
  ];
  const doAt = beat(scene, 'Learn code, call');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      {items.map((it, i) => (
        <Appear key={it.t} at={it.at}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 22, padding: '24px 26px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.line}` }}>
            <div style={{ flexShrink: 0, width: 80, height: 80, borderRadius: 40, background: colors.human, color: colors.bg, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.1, maxWidth: 440 }}>{it.t}</div>
            <div style={{ position: 'absolute', right: 20, top: 14, padding: '4px 16px', borderRadius: 10, border: `4px solid ${colors.human}`, color: colors.human, fontSize: 30, fontWeight: 800, rotate: '-8deg', opacity: ramp(frame, it.at + 12, 8) }}>LATER</div>
          </div>
        </Appear>
      ))}
      <div style={{ marginTop: 16, textAlign: 'center', fontSize: 44, fontWeight: 800, opacity: ramp(frame, doAt, 10) }}>
        Code <span style={{ color: colors.muted }}>→</span> <span style={{ color: colors.ai }}>Call a model</span> <span style={{ color: colors.muted }}>→</span> <span style={{ color: colors.success }}>Test it</span>
      </div>
    </div>
  );
};

/** Short 17 · The first AI project, as a short checklist. */
const V17: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const rows = [
    { t: 'One prompt → JSON', at: beat(scene, 'sends a prompt') },
    { t: 'Check the answer', at: beat(scene, 'Code that checks') },
    { t: 'Log everything', at: beat(scene, 'A log of every') },
    { t: '20 test examples', at: beat(scene, 'And twenty test') },
  ];
  const endAt = beat(scene, "That's already more");
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      {rows.map((r) => (
        <Appear key={r.t} at={r.at}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 800 }}>
            <CheckMark size={70} /> {r.t}
          </div>
        </Appear>
      ))}
      <div style={{ marginTop: 20, textAlign: 'center', fontSize: 84, fontWeight: 800, opacity: ramp(frame, endAt, 10) }}>
        Small. <span style={{ color: colors.human }}>Real.</span>
      </div>
    </div>
  );
};

export const Short15: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-15" words={words15 as Caption[]} channelName={channelName} Visual={V15} visualTop={640} hookSize={80} />;
export const Short16: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-16" words={words16 as Caption[]} channelName={channelName} Visual={V16} visualTop={640} hookSize={80} />;
export const Short17: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-17" words={words17 as Caption[]} channelName={channelName} Visual={V17} visualTop={640} hookSize={80} />;
