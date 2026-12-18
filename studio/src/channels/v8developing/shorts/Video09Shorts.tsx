import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CheckMark } from '../components/Icons';
import { SourceTag } from '../components/Stats';
import type { TimedScene } from '../script/load';
import words20 from '../script/words/short-20.json';
import words21 from '../script/words/short-21.json';
import words22 from '../script/words/short-22.json';
import { colors, fonts } from '../theme';
import { Bubble, Tag } from '../videos/v05/ScenesA';
import { Card, Chip, Fade } from '../videos/v07/Roadmap';
import { BUG_C, CartRun, HAL_C, ModelCore, SRC, Verdict } from '../videos/v09/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 20 · Teaser: code is wrong the same way every time; the AI is wrong sometimes, and there's no line to fix. */
const V20: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const codeAt = beat(scene, 'When normal');
  const fixAt = beat(scene, 'You find the');
  const aiAt = beat(scene, 'When an AI');
  const rightAt = beat(scene, 'and then get');
  const noLineAt = beat(scene, "There's no line");
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, transformOrigin: 'left', scale: '0.82' }}>
        <CartRun at={codeAt} size={40} />
        <CartRun at={codeAt + 10} size={40} />
        <Fade at={fixAt}>
          <Chip text="Fix the line + add a test ✓" color={colors.success} size={38} />
        </Fade>
      </div>
      <div style={{ height: 3, background: colors.line, opacity: ramp(frame, aiAt, 8) }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Fade at={aiAt}><Verdict ok text="14 days" width={330} size={36} /></Fade>
          <Fade at={aiAt + 12}><Verdict ok={false} text="30 days" width={330} size={36} /></Fade>
          <Fade at={rightAt}><Verdict ok text="14 days" width={330} size={36} /></Fade>
          <Fade at={aiAt}><Tag text="Mock-up" style={{ fontSize: 20 }} /></Fade>
        </div>
        <Fade at={noLineAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <ModelCore size={230} locked />
          <div style={{ fontSize: 40, fontWeight: 800, color: HAL_C }}>No line to fix</div>
        </Fade>
      </div>
    </div>
  );
};

/** Short 21 · Guess vs blank; give the model a way out; it says "I don't know". */
const V21: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const scoreAt = beat(scene, 'Like a');
  const outAt = beat(scene, 'In your instructions,');
  const idkAt = beat(scene, "say you don't know.");
  const srcAt = beat(scene, "Anthropic's guide");
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Fade at={scoreAt} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Card color={colors.human} width={756} style={{ fontSize: 44 }}>Guess → maybe a point</Card>
        <Card width={756} style={{ fontSize: 44, color: colors.muted }}>Blank → zero</Card>
        <SourceTag text={SRC.openai} style={{ alignSelf: 'flex-start', fontSize: 20 }} />
      </Fade>
      <Fade at={outAt}>
        <Card color={colors.human} width={756} style={{ fontSize: 40, fontFamily: fonts.mono }}>If it's not in the documents, say you don't know.</Card>
      </Fade>
      <Fade at={idkAt} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Bubble from="ai" text="I don't know. That isn't in our policy." width={640} size={40} />
        <CheckMark size={70} color={colors.human} />
      </Fade>
      <div style={{ display: 'flex', gap: 14, opacity: ramp(frame, srcAt, 8) }}>
        <Tag text="Mock-up" style={{ fontSize: 20 }} />
        <SourceTag text={SRC.anthropic} style={{ fontSize: 20 }} />
      </div>
    </div>
  );
};

/** Short 22 · Fix the line vs no line to fix; an amber ring of four chips builds around the core. */
const V22: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const codeAt = beat(scene, 'When code');
  const aiAt = beat(scene, 'When an AI');
  const chips = [
    { t: 'Real facts', at: beat(scene, 'Give it the') },
    { t: 'Quotes', at: beat(scene, 'Make it quote') },
    { t: 'Code checks', at: beat(scene, 'Check numbers') },
    { t: 'Evals', at: beat(scene, 'And run evals,') },
  ];
  const manageAt = beat(scene, 'You manage it.');
  const pos = [
    { left: 0, top: 30 },
    { right: 0, top: 30 },
    { left: 0, bottom: 30 },
    { right: 0, bottom: 30 },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <Fade at={codeAt} style={{ width: 756, padding: '18px 26px', borderRadius: 20, background: '#0E1530', border: `3px solid ${colors.success}`, fontFamily: fonts.mono, fontSize: 36 }}>
        <span style={{ color: colors.success }}>✓</span> total = price + tax
      </Fade>
      <div style={{ position: 'relative', width: 756, height: 520, opacity: ramp(frame, aiAt, 10) }}>
        <div style={{ position: 'absolute', left: 378 - 250, top: 10, width: 500, height: 500, borderRadius: '50%', border: `8px solid ${BUG_C}`, opacity: ramp(frame, chips[0].at, 20) }} />
        <div style={{ position: 'absolute', left: 378 - 120, top: 140 }}>
          <ModelCore size={240} locked />
        </div>
        {chips.map((c, i) => (
          <div key={c.t} style={{ position: 'absolute', ...pos[i], opacity: ramp(frame, c.at, 8) }}>
            <Chip text={c.t} color={BUG_C} size={38} />
          </div>
        ))}
      </div>
      <div style={{ fontSize: 46, fontWeight: 800, color: BUG_C, opacity: ramp(frame, manageAt, 8) }}>Don't fix the model. Manage it.</div>
    </div>
  );
};

export const Short20: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-20" words={words20 as Caption[]} channelName={channelName} Visual={V20} visualTop={640} hookSize={76} />;
export const Short21: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-21" words={words21 as Caption[]} channelName={channelName} Visual={V21} visualTop={640} hookSize={80} />;
export const Short22: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-22" words={words22 as Caption[]} channelName={channelName} Visual={V22} visualTop={640} hookSize={80} />;
