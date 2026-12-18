import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { Hand, handPose } from '../lessons/lesson-02-custom';
import { VALUES } from '../lessons/lesson-02-real';
import type { TimedScene } from '../script/load';
import words01 from '../script/words/lesson-02-short-01.json';
import { colors, fonts } from '../theme';
import { ShortFrame } from './ShortFrame';

type VisualProps = { scene: TimedScene };

const Chip: React.FC<{ text: string; color: string; size?: number; mono?: boolean }> = ({ text, color, size = 40, mono = false }) => (
  <span style={{ display: 'inline-block', padding: '12px 24px', borderRadius: 14, border: `3px solid ${color}`, background: `${color}1A`, fontSize: size, fontWeight: 700, fontFamily: mono ? fonts.mono : fonts.sans, whiteSpace: 'nowrap' }}>{text}</span>
);

/** Short 1 · Count to 31 on one hand: value tags, 1, 2, 3, then 31; a second hand for 1,023; up = 1, down = 0. */
const V01: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const tagCues = [beat(scene, 'And your pinky is 16'), beat(scene, 'Your ring finger is 8'), beat(scene, 'Your middle finger is 4'), beat(scene, 'Your index finger is 2'), beat(scene, 'Your thumb is 1')];
  const tags = tagCues.map((c) => ramp(frame, c, 8));
  const allAt = beat(scene, 'Now put all five');
  const pose = handPose(frame, [
    { at: beat(scene, 'So thumb up is 1'), pose: [0, 0, 0, 0, 1] },
    { at: beat(scene, 'Index finger up is 2'), pose: [0, 0, 0, 1, 0] },
    { at: beat(scene, 'Both together is 3'), pose: [0, 0, 0, 1, 1] },
    { at: allAt, pose: [1, 1, 1, 1, 1] },
  ]);
  const bothAt = beat(scene, 'Use both hands');
  const both = ramp(frame, bothAt, 14);
  const bitAt = beat(scene, 'This is binary');
  const values = [16, 8, 4, 2, 1];
  const value = pose.reduce((a, u, i) => a + (u > 0.5 ? values[i] : 0), 0);
  const bits = pose.map((u) => (u > 0.5 ? '1' : '0')).join('');
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 430 }}>
        <div style={{ width: both * 380, opacity: both, overflow: 'hidden', display: 'flex', justifyContent: 'flex-start' }}>
          <Hand up={[1, 1, 1, 1, 1]} values={[512, 256, 128, 64, 32]} size={330} />
        </div>
        <Hand up={pose} tags={tags} size={both > 0 ? 330 : 360} />
      </div>
      <div style={{ height: 90, fontFamily: fonts.mono, fontSize: 64, fontWeight: 700, opacity: ramp(frame, beat(scene, 'So thumb up is 1'), 10) }}>
        <span style={{ color: colors.action }}>{both > 0.5 ? '1111111111' : bits}</span>
        <span style={{ color: colors.muted }}> = </span>
        <span style={{ color: colors.success }}>{both > 0.5 ? VALUES.twoHands.toLocaleString('en-US') : value}</span>
      </div>
      <div style={{ height: 80, display: 'flex', gap: 14 }}>
        {frame >= bitAt ? (
          <>
            <Appear at={bitAt}>
              <Chip text="up = 1" color={colors.action} size={34} mono />
            </Appear>
            <Appear at={bitAt + 6}>
              <Chip text="down = 0" color={colors.muted} size={34} mono />
            </Appear>
          </>
        ) : (
          <Appear at={beat(scene, "That's 31")}>
            <Chip text={`16 + 8 + 4 + 2 + 1 = ${VALUES.oneHand}`} color={colors.concept} size={34} mono />
          </Appear>
        )}
      </div>
    </div>
  );
};

export const Lesson02Short01: React.FC = () => <ShortFrame id="lesson-02-short-01" words={words01 as Caption[]} Visual={V01} />;
