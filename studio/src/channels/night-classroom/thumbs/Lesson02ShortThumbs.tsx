import { Hand } from '../lessons/lesson-02-custom';
import { VALUES } from '../lessons/lesson-02-real';
import { colors, fonts } from '../theme';
import { ShortCover } from './ShortCover';

/** Short 1 · "Count to 31 on one hand": headline, the hand with all five fingers up, and 31. */
export const Lesson02Short01Thumb: React.FC = () => (
  <ShortCover lesson={2}>
    <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
      COUNT TO <span style={{ color: colors.action }}>{VALUES.oneHand}</span>
      <br />
      ON ONE HAND
    </div>
    <Hand up={[1, 1, 1, 1, 1]} size={520} />
    <div style={{ fontSize: 64, fontWeight: 700, fontFamily: fonts.mono, color: colors.concept }}>16 + 8 + 4 + 2 + 1 = {VALUES.oneHand}</div>
  </ShortCover>
);
