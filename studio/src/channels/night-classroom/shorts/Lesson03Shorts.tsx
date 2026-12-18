import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { Appear } from '../components/Appear';
import { beat } from '../components/beats';
import { ConsoleWindow, Tag } from '../lessons/lesson-03-custom';
import { CONSOLE } from '../lessons/lesson-03-real';
import type { TimedScene } from '../script/load';
import words01 from '../script/words/lesson-03-short-01.json';
import { colors } from '../theme';
import { ShortFrame } from './ShortFrame';

type VisualProps = { scene: TimedScene };

/** Short 1 · Your first program in 30 seconds: shortcuts, the Console, Hello, world, then 2 + 3 with and without quotes. */
const V01: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const winAt = beat(scene, 'press Ctrl+Shift+J');
  const macAt = beat(scene, 'press Command+Option+J');
  const openAt = beat(scene, 'That opens the Console');
  const typeAt = beat(scene, 'Now type console.log');
  const enterAt = beat(scene, 'Press Enter');
  const partsAt = beat(scene, 'console is a built-in');
  const mathAt = beat(scene, 'Now try console.log');
  const fiveAt = beat(scene, 'You get 5');
  const quoteAt = beat(scene, 'Put quotes around it');
  const textAt = beat(scene, 'and you get the text');
  const toolsAt = beat(scene, 'Install real tools');
  const cps = (CONSOLE[0].input.length / Math.max(1, enterAt - typeAt - 10)) * 30;
  const math = frame >= mathAt;
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div style={{ height: 70, display: 'flex', gap: 12 }}>
        {frame < partsAt ? (
          <>
            <Appear at={winAt}>
              <Tag text="Ctrl+Shift+J" color={colors.action} size={28} mono />
            </Appear>
            <Appear at={macAt}>
              <Tag text="Mac: Cmd+Option+J" color={colors.action} size={28} mono />
            </Appear>
          </>
        ) : frame < mathAt ? (
          <Appear at={partsAt}>
            <Tag text={'"…" = text (a string)'} color={'#FCD34D'} size={30} mono />
          </Appear>
        ) : frame < toolsAt ? (
          <Appear at={textAt}>
            <Tag text="Quotes · just text" color={colors.action} size={30} />
          </Appear>
        ) : (
          <Appear at={toolsAt}>
            <Tag text="Next: VS Code + Node" color={colors.success} size={30} />
          </Appear>
        )}
      </div>
      <ConsoleWindow
        consoleAt={openAt}
        width={756}
        height={560}
        size={26}
        entries={
          math
            ? [
                { input: CONSOLE[1].input, inputAt: mathAt, out: CONSOLE[1].out, outAt: fiveAt, undefinedAt: fiveAt + 8 },
                { input: CONSOLE[2].input, inputAt: quoteAt, out: CONSOLE[2].out, outAt: textAt, undefinedAt: textAt + 8 },
              ]
            : [{ input: CONSOLE[0].input, inputAt: typeAt, cps, out: CONSOLE[0].out, outAt: enterAt, undefinedAt: enterAt + 8 }]
        }
      />
    </div>
  );
};

export const Lesson03Short01: React.FC = () => <ShortFrame id="lesson-03-short-01" words={words01 as Caption[]} Visual={V01} />;
