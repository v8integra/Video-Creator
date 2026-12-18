import type { Caption } from '@remotion/captions';
import { interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { AlertIcon, CheckMark, FileIcon, StopwatchIcon } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words41 from '../script/words/short-41.json';
import { colors } from '../theme';
import { PlanDoc } from '../videos/b00/ScenesA';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Teaser Shorts that point back to a top video rather than the next one. Voiced locally with the creator's cloned voice. */

const WARN = new Set([3, 8, 14, 17]);

/** Short 41 · Cost of a change: 10 sec in the plan vs an hour across twenty files, then "the cheapest place to decide". */
const V41: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const planAt = beat(scene, 'Changing one sentence');
  const codeAt = beat(scene, 'Changing that same decision');
  const filesAt = beat(scene, 'twenty files');
  const breakAt = beat(scene, 'might break something');
  const cheapAt = beat(scene, 'A plan is the cheapest');
  const guessAt = beat(scene, 'stops guessing');
  const grow = ramp(frame, codeAt, 30);
  const out = interpolate(frame, [cheapAt - 8, cheapAt], [1, 0], clamp);

  const label = (text: React.ReactNode) => <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.15 }}>{text}</div>;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {out > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, opacity: out }}>
          <Appear at={planAt} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {label(
              <>
                In the plan: <span style={{ color: colors.success }}>10 sec</span>
              </>,
            )}
            <div style={{ width: 90, height: 46, borderRadius: 12, background: colors.success }} />
          </Appear>
          <Appear at={codeAt} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {label(
              <>
                After building: <span style={{ color: colors.warning }}>1 hour</span>
              </>,
            )}
            <div style={{ width: 90 + grow * 660, height: 46, borderRadius: 12, background: colors.warning }} />
          </Appear>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginTop: 6 }}>
            {Array.from({ length: 20 }, (_, i) => {
              const on = ramp(frame, filesAt + i * 2, 6);
              const warn = WARN.has(i) ? ramp(frame, breakAt + (i % 4) * 4, 8) : 0;
              return (
                <div key={i} style={{ position: 'relative', display: 'flex', justifyContent: 'center', opacity: on, scale: `${0.7 + on * 0.3}` }}>
                  <FileIcon size={74} color={colors.warning} />
                  {warn > 0 ? (
                    <div style={{ position: 'absolute', right: 6, top: -6, opacity: warn }}>
                      <AlertIcon size={44} />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      {frame >= cheapAt ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
          <Appear at={cheapAt} style={{ textAlign: 'center', fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>
            The <span style={{ color: colors.human }}>cheapest place</span> to decide
          </Appear>
          <Appear at={cheapAt + 8} style={{ position: 'relative' }}>
            <PlanDoc width={300} lines={8} title="plan.md" />
            {[
              { left: -110, top: 10 },
              { left: 330, top: 60 },
              { left: -90, top: 200 },
              { left: 320, top: 230 },
            ].map((p, i) => {
              const done = ramp(frame, guessAt + i * 5, 8);
              return (
                <div key={i} style={{ position: 'absolute', left: p.left, top: p.top, width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ position: 'absolute', fontSize: 72, fontWeight: 700, color: colors.warning, opacity: 1 - done }}>?</span>
                  <span style={{ position: 'absolute', opacity: done }}>
                    <CheckMark size={70} />
                  </span>
                </div>
              );
            })}
          </Appear>
          <Appear at={guessAt + 20} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 600, color: colors.muted }}>
            <StopwatchIcon size={56} color={colors.muted} /> 15 minutes, written down
          </Appear>
        </div>
      ) : null}
    </div>
  );
};

export const Short41: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-41" words={words41 as Caption[]} channelName={channelName} Visual={V41} visualTop={640} hookSize={80} />;
