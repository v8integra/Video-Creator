import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { Appear } from '../components/Appear';
import { beat } from '../components/beats';
import { AIRuleCard, Calculator, PromptToCode } from '../lessons/lesson-01-custom';
import type { TimedScene } from '../script/load';
import words01 from '../script/words/lesson-01-short-01.json';
import { colors } from '../theme';
import { ShortFrame } from './ShortFrame';

type VisualProps = { scene: TimedScene };

const Chip: React.FC<{ text: string; color: string; size?: number }> = ({ text, color, size = 40 }) => (
  <span style={{ display: 'inline-block', padding: '12px 24px', borderRadius: 14, border: `3px solid ${color}`, background: `${color}1A`, fontSize: size, fontWeight: 700 }}>{text}</span>
);

/** Short 1 · A request turns into code (Decide, Check, Fix), the calculator, then "You first, then AI". */
const V01: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const calcAt = beat(scene, 'Think of a calculator');
  const ruleAt = beat(scene, 'you first, then AI');
  const col: React.CSSProperties = { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 };
  if (frame < calcAt) {
    return (
      <div style={col}>
        <PromptToCode askAt={4} codeAt={beat(scene, 'So why would anyone')} vertical scale={0.74} />
        <div style={{ display: 'flex', gap: 18, height: 80 }}>
          <Appear at={beat(scene, 'decide what to build')}>
            <Chip text="Decide" color={colors.action} />
          </Appear>
          <Appear at={beat(scene, 'check whether the code')}>
            <Chip text="Check" color={colors.action} />
          </Appear>
          <Appear at={beat(scene, 'and fix it')}>
            <Chip text="Fix" color={colors.action} />
          </Appear>
        </div>
      </div>
    );
  }
  if (frame < ruleAt) {
    return (
      <div style={col}>
        <Appear at={calcAt}>
          <Calculator markAt={beat(scene, "if you don't understand the math")} scale={0.8} />
        </Appear>
        <div style={{ display: 'flex', gap: 14, height: 70 }}>
          <Appear at={beat(scene, 'fast, confident')}>
            <Chip text="Fast" color={colors.ai} size={34} />
          </Appear>
          <Appear at={beat(scene, 'confident, and sometimes')}>
            <Chip text="Confident" color={colors.ai} size={34} />
          </Appear>
          <Appear at={beat(scene, 'sometimes wrong')}>
            <Chip text="Sometimes wrong" color={colors.warning} size={34} />
          </Appear>
        </div>
      </div>
    );
  }
  return (
    <div style={col}>
      <Appear at={ruleAt}>
        <AIRuleCard size={68} />
      </Appear>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <Appear at={beat(scene, 'Learn the skill yourself')}>
          <Chip text="1 · Learn the skill yourself" color={colors.concept} size={36} />
        </Appear>
        <Appear at={beat(scene, 'then use AI with it')}>
          <Chip text="2 · Use AI with it" color={colors.ai} size={36} />
        </Appear>
        <Appear at={beat(scene, 'and check what it gives you')}>
          <Chip text="3 · Check what it gives you" color={colors.action} size={36} />
        </Appear>
      </div>
    </div>
  );
};

export const Lesson01Short01: React.FC = () => <ShortFrame id="lesson-01-short-01" words={words01 as Caption[]} Visual={V01} />;
