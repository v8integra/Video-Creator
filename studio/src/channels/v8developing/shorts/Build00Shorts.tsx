import type { Caption } from '@remotion/captions';
import { interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { ChatBubble } from '../components/ChatBubble';
import { CheckMark, CrossMark, ShieldIcon } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words01 from '../script/words/build-00-short-01.json';
import words02 from '../script/words/build-00-short-02.json';
import { colors } from '../theme';
import { Chip, PlanDoc } from '../videos/b00/ScenesA';
import { AppWindow } from '../videos/v02/ScenesA';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

const Bar: React.FC<{ w: string; c?: string }> = ({ w, c = colors.line }) => <div style={{ height: 12, width: w, borderRadius: 6, background: c }} />;

/** Short 1 · One line vs one page, stacked for vertical, ending on "The difference is the plan." */
const V01: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const endAt = beat(scene, 'AI builds what you describe');
  const out = interpolate(frame, [endAt - 8, endAt], [1, 0], clamp);
  const row = (label: string, left: React.ReactNode, right: React.ReactNode) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 28, fontWeight: 700, color: colors.muted }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 230 }}>
        <div style={{ width: 340 }}>{left}</div>
        <div style={{ fontSize: 50, color: colors.muted }}>→</div>
        <div style={{ width: 340 }}>{right}</div>
      </div>
    </div>
  );
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {out > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, opacity: out }}>
          {row(
            'Person 1 · one line',
            <ChatBubble from="user" text="Build me a habit tracker." delay={beat(scene, 'One types a single sentence')} />,
            <Appear at={beat(scene, 'One gets an app')} style={{ position: 'relative' }}>
              <AppWindow title="Habit tracker?" width={330} height={200} border={colors.warning}>
                <Bar w="40%" c={colors.warning} />
                <Bar w="90%" />
                <Bar w="60%" c={colors.warning} />
              </AppWindow>
              <div style={{ position: 'absolute', right: -10, top: -20 }}>
                <CrossMark size={56} />
              </div>
            </Appear>,
          )}
          {row(
            'Person 2 · one page',
            <Appear at={beat(scene, 'The other spends fifteen')} style={{ display: 'flex', justifyContent: 'center' }}>
              <PlanDoc width={230} lines={7} title="plan.md" />
            </Appear>,
            <Appear at={beat(scene, 'The other gets something close')} style={{ position: 'relative' }}>
              <AppWindow title="Habit tracker" width={330} height={200} border={colors.success}>
                <Bar w="60%" c={colors.human} />
                <Bar w="85%" />
                <Bar w="50%" c={colors.success} />
              </AppWindow>
              <div style={{ position: 'absolute', right: -10, top: -20 }}>
                <CheckMark size={60} />
              </div>
            </Appear>,
          )}
        </div>
      ) : null}
      {frame >= endAt ? (
        <Appear at={endAt} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 84, fontWeight: 700, lineHeight: 1.1 }}>
          <div>
            The difference is <span style={{ color: colors.human }}>the plan.</span>
          </div>
        </Appear>
      ) : null}
    </div>
  );
};

const MUST = ['Habits + check-off', 'Streaks', 'Heatmap'];
const NOT = ['Accounts', 'Sync', 'Reminders'];

/** Short 2 · Features sort into Must have and Not in this version; the shield lands on the second. */
const V02: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const sortAt = beat(scene, "It's the list of what");
  const notAt = beat(scene, 'I call it');
  const itemsAt = beat(scene, 'Accounts, sync, reminders');
  const sort = ramp(frame, sortAt, 20);
  const card = (title: string, items: string[], color: string, icon: React.ReactNode, shown: number, itemStart: number) => (
    <div style={{ padding: 28, borderRadius: 22, border: `4px solid ${color}`, background: '#121A33', display: 'flex', flexDirection: 'column', gap: 14, opacity: shown, translate: `0px ${(1 - shown) * 14}px` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 46, fontWeight: 700, color }}>
        {icon}
        {title}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {items.map((t, i) => (
          <span key={t} style={{ opacity: ramp(frame, itemStart + i * 8, 8) }}>
            <Chip color={color} size={34}>
              {t}
            </Chip>
          </span>
        ))}
      </div>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 34, height: '100%' }}>
      {card('Must have', MUST, colors.success, <CheckMark size={50} />, sort, sortAt)}
      {card('Not in this version', NOT, colors.human, <ShieldIcon size={60} />, ramp(frame, notAt, 14), itemsAt)}
    </div>
  );
};

export const Build00Short01: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="build-00-short-01" words={words01 as Caption[]} channelName={channelName} Visual={V01} visualTop={640} hookSize={80} />;
export const Build00Short02: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="build-00-short-02" words={words02 as Caption[]} channelName={channelName} Visual={V02} visualTop={640} hookSize={80} />;
