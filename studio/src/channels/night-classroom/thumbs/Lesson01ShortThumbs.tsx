import { AIRuleCard, Calculator } from '../lessons/lesson-01-custom';
import { colors } from '../theme';
import { ShortCover } from './ShortCover';

/** Short 1 · "Why learn to code if AI writes it?": headline on top, the wrong calculator and the rule below. */
export const Lesson01Short01Thumb: React.FC = () => (
  <ShortCover lesson={1}>
    <div style={{ fontSize: 86, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
      WHY LEARN TO CODE
      <br />
      IF <span style={{ color: colors.ai }}>AI</span> WRITES IT?
    </div>
    <Calculator markAt={-100} scale={0.78} />
    <AIRuleCard size={62} />
  </ShortCover>
);
