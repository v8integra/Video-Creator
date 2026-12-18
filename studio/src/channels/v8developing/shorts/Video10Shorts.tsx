import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { SourceTag } from '../components/Stats';
import type { TimedScene } from '../script/load';
import words23 from '../script/words/short-23.json';
import words24 from '../script/words/short-24.json';
import { colors } from '../theme';
import { Tag } from '../videos/v05/ScenesA';
import { Card, Fade } from '../videos/v07/Roadmap';
import { SRC, TokenRow, WORDS } from '../videos/v10/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 23 · What is a token? A sentence splits into tokens; the rule of thumb; limits are in tokens. */
const V23: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const splitAt = beat(scene, 'A token is');
  const ruleAt = beat(scene, "OpenAI's rule");
  const hundredAt = beat(scene, 'So a hundred');
  const limitAt = beat(scene, "Because a model's");
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <Fade at={splitAt} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <TokenRow tokens={['Can', ' I', ' return', ' these', ' sne', 'akers', '?']} at={splitAt + 6} size={50} />
        <Tag text="Illustrative" style={{ alignSelf: 'flex-start', fontSize: 20 }} />
      </Fade>
      <Fade at={ruleAt} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Card color={colors.ai} width={756} style={{ fontSize: 50, fontWeight: 800 }}>
          1 token ≈ 4 characters
          <div style={{ fontSize: 40, color: colors.muted, marginTop: 6 }}>≈ ¾ of a word</div>
        </Card>
      </Fade>
      <Fade at={hundredAt} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Card color={colors.ai} width={756} style={{ fontSize: 50, fontWeight: 800 }}>100 tokens ≈ 75 words</Card>
        <SourceTag text={SRC.openai} style={{ alignSelf: 'flex-start', fontSize: 20 }} />
      </Fade>
      <div style={{ fontSize: 48, fontWeight: 800, color: colors.human, opacity: ramp(frame, limitAt, 8) }}>Limits are in tokens, not words</div>
    </div>
  );
};

/** Short 24 · Five words, one line each. */
const V24: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const defs = [
    { w: WORDS[0], d: 'The small pieces a model reads and writes', at: beat(scene, 'Tokens: the') },
    { w: WORDS[1], d: 'How much it works with at once', at: beat(scene, 'Context window: how') },
    { w: WORDS[2], d: 'Everything you send it', at: beat(scene, 'Prompt: everything') },
    { w: WORDS[3], d: 'Your documents → the right facts in the prompt', at: beat(scene, 'RAG: searching') },
    { w: WORDS[4], d: 'Uses tools in a loop until done', at: beat(scene, 'Agent: a model') },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {defs.map((x, i) => {
        const on = frame >= x.at;
        return (
          <div key={x.w} style={{ width: 756, padding: '16px 22px', borderRadius: 18, background: colors.bgRaised, border: `3px solid ${on ? colors.ai : colors.line}`, opacity: 0.35 + 0.65 * ramp(frame, x.at, 8) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 44, fontWeight: 800 }}>
              <span style={{ width: 54, height: 54, borderRadius: '50%', background: on ? colors.ai : 'transparent', border: `3px solid ${colors.ai}`, color: on ? colors.bg : colors.muted, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
              {x.w}
            </div>
            <div style={{ fontSize: 32, color: colors.muted, marginTop: 6, height: on ? 'auto' : 0, overflow: 'hidden', opacity: ramp(frame, x.at + 4, 8) }}>{x.d}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Short23: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-23" words={words23 as Caption[]} channelName={channelName} Visual={V23} visualTop={640} hookSize={84} />;
export const Short24: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-24" words={words24 as Caption[]} channelName={channelName} Visual={V24} visualTop={640} hookSize={84} />;
