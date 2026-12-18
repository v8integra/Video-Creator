import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Callout } from '../../components/Callout';
import { CheckMark, CrossMark } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TermCard } from '../../components/TermCard';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts, type } from '../../theme';
import { Bubble, Tag } from '../v05/ScenesA';
import { Card, Fade } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { SRC, TokenRow, WindowBox, WordHeader, WORDS } from './Parts';

/** Scene 1 · The five words drop in as they're said, get numbered, then the title. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = [beat(scene, 'Tokens.'), beat(scene, 'Context window.'), beat(scene, 'Prompt.'), beat(scene, 'RAG.'), beat(scene, 'Agent.')];
  const numAt = beat(scene, 'Most beginners');
  const titleAt = beat(scene, 'In the next');
  const fade = 1 - ramp(frame, titleAt - 10, 12);
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34, opacity: fade }}>
        {WORDS.map((w, i) => {
          const p = ramp(frame, at[i], 8);
          const numbered = frame >= numAt + i * 4;
          return (
            <div key={w} style={{ opacity: p, translate: `0px ${(1 - p) * -40}px`, display: 'flex', alignItems: 'center', gap: 22 }}>
              <div style={{ width: 74, height: 74, borderRadius: '50%', border: `4px solid ${colors.ai}`, background: numbered ? colors.ai : 'transparent', color: numbered ? colors.bg : colors.muted, fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{numbered ? i + 1 : '?'}</div>
              <div style={{ width: 560, padding: '14px 28px', borderRadius: 18, background: colors.bgRaised, border: `3px solid ${colors.line}`, fontSize: 56, fontWeight: 800 }}>{w}</div>
            </div>
          );
        })}
      </AbsoluteFill>
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <TitleCard title="5 words every AI beginner needs" subtitle="Plain meanings, and how they fit together" align="center" size={110} highlights={[{ word: '5', tone: 'ai' }, { word: 'words', tone: 'ai' }]} />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

/** Scene 2 · A token is a small piece of text; a sentence splits into tokens; a reply is written token by token. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const termAt = beat(scene, 'It breaks');
  const splitAt = beat(scene, 'A token can');
  const longAt = beat(scene, 'A long or');
  const replyAt = beat(scene, 'And as we');
  const out = 1 - ramp(frame, splitAt - 10, 10);
  const reply = ['You', ' have', ' 14', ' days', '.'];
  return (
    <Backdrop>
      <WordHeader n={1} />
      <AbsoluteFill style={{ top: 170, alignItems: 'center', justifyContent: 'center', opacity: out }}>
        <TermCard term="Token" definition="A small piece of text." tone="ai" delay={termAt} />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 200, flexDirection: 'column', alignItems: 'center', gap: 60 }}>
        <Fade at={splitAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div style={{ fontSize: 40, color: colors.muted, fontWeight: 600 }}>“Can I return these sneakers?”</div>
          <TokenRow tokens={['Can', ' I', ' return', ' these', ' sne', 'akers', '?']} at={splitAt + 8} highlight={[4, 5]} highlightAt={longAt} size={54} />
          <div style={{ display: 'flex', gap: 16 }}>
            <Tag text="Illustrative" />
            <Fade at={longAt}>
              <Tag text="One long word → two tokens" style={{ color: colors.text, borderColor: colors.text }} />
            </Fade>
          </div>
        </Fade>
        <Fade at={replyAt} style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <ModelCore size={200} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 34, color: colors.muted, fontWeight: 700 }}>The reply, one token at a time</div>
            <TokenRow tokens={reply} at={replyAt + 10} every={10} size={50} />
            <Tag text="Video 9" style={{ alignSelf: 'flex-start' }} />
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 3 · OpenAI's rule of thumb; it varies by model and language; limits are counted in tokens. */
export const S03: SceneComponent = ({ scene }) => {
  const ruleAt = beat(scene, 'OpenAI gives');
  const hundredAt = beat(scene, 'So a hundred');
  const variesAt = beat(scene, "Anthropic's docs add");
  const limitAt = beat(scene, 'Tokens matter');
  return (
    <Backdrop>
      <Fade at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        How big is a token?
      </Fade>
      <AbsoluteFill style={{ top: 170, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <Fade at={ruleAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div style={{ fontSize: 34, color: colors.muted, fontWeight: 700 }}>Rule of thumb for English</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 64, fontWeight: 800 }}>
            <span style={{ color: colors.ai }}>1 token</span>
            <span style={{ color: colors.muted }}>≈</span>
            <span>4 characters</span>
            <span style={{ color: colors.muted }}>≈</span>
            <span>¾ of a word</span>
          </div>
        </Fade>
        <Fade at={hundredAt} style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Card color={colors.ai} style={{ fontSize: 56, fontWeight: 800 }}>
            100 tokens ≈ 75 words
          </Card>
          <SourceTag text={SRC.openai} />
        </Fade>
        <Fade at={variesAt} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: colors.muted }}>It varies by model and language</div>
          <SourceTag text={SRC.glossary} />
        </Fade>
        <Fade at={limitAt}>
          <Card color={colors.human} style={{ fontSize: 46, fontWeight: 800 }}>
            Limits are counted in <span style={{ color: colors.human }}>tokens</span>, not <span style={{ textDecoration: `line-through ${colors.warning} 4px`, color: colors.muted }}>words</span>
          </Card>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 4 · The context window is the model's working memory; everything in the request and the reply fills it. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const termAt = beat(scene, 'This is how');
  const srcAt = beat(scene, "Anthropic's docs call");
  const fillAt = beat(scene, 'Everything in the');
  const strips = [
    { t: 'Instructions', c: colors.human, at: fillAt },
    { t: 'Earlier messages', c: colors.muted, at: beat(scene, 'the earlier messages') },
    { t: 'Your documents', c: colors.human, at: beat(scene, 'any documents') },
    { t: 'Your question', c: colors.human, at: beat(scene, 'Your question,') },
    { t: 'The reply', c: colors.ai, at: beat(scene, 'and the reply') },
  ];
  const termX = ramp(frame, fillAt - 10, 14);
  return (
    <Backdrop>
      <WordHeader n={2} />
      <AbsoluteFill style={{ top: 150, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 110 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, translate: `${(1 - termX) * 330}px 0px` }}>
          <TermCard term="Context window" definition="The model's working memory." tone="ai" delay={termAt} />
          <Fade at={srcAt}>
            <SourceTag text={SRC.context} />
          </Fade>
          <Fade at={fillAt} style={{ fontSize: 38, fontWeight: 700, color: colors.muted, maxWidth: 640 }}>
            Everything counts, <span style={{ color: colors.ai }}>including the reply</span>
          </Fade>
        </div>
        <div style={{ opacity: ramp(frame, fillAt - 4, 10) }}>
          <WindowBox strips={strips} height={600} width={520} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 5 · Sizes from Anthropic's model list; too big → rejected or stopped early. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const sizeAt = beat(scene, 'Anthropic lists');
  const oldAt = beat(scene, 'and two hundred');
  const failAt = beat(scene, 'If a request');
  const stopAt = beat(scene, 'or the answer');
  const mattersAt = beat(scene, 'So what you');
  const out = 1 - ramp(frame, failAt - 8, 10);
  const Big: React.FC<{ n: string; label: string; c: string }> = ({ n, label, c }) => (
    <div style={{ width: 560, padding: '30px 34px', borderRadius: 22, background: colors.bgRaised, border: `4px solid ${c}` }}>
      <div style={{ fontSize: 76, fontWeight: 800, color: c, fontFamily: fonts.mono }}>{n}</div>
      <div style={{ fontSize: 36, fontWeight: 700, marginTop: 6 }}>{label}</div>
    </div>
  );
  return (
    <Backdrop>
      <Fade at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        How big is the window?
      </Fade>
      <AbsoluteFill style={{ top: 170, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, opacity: out }}>
        <div style={{ display: 'flex', gap: 50 }}>
          <Fade at={sizeAt}>
            <Big n="1,000,000" label="tokens · current Claude models" c={colors.ai} />
          </Fade>
          <Fade at={oldAt}>
            <Big n="200,000" label="tokens · some older ones" c={colors.muted} />
          </Fade>
        </div>
        <Fade at={sizeAt + 10}>
          <SourceTag text={SRC.models} />
        </Fade>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 170, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 46, opacity: ramp(frame, failAt, 10) }}>
        <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
          <Card color={colors.warning} width={560} style={{ fontSize: 44, fontWeight: 800, color: colors.warning, display: 'flex', alignItems: 'center', gap: 18 }}>
            <CrossMark size={52} /> Request too long
          </Card>
          <Fade at={stopAt}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Bubble from="ai" text="Your return window is fourteen da—" width={620} size={40} />
              <Tag text="Stopped early" style={{ color: colors.warning, borderColor: colors.warning, alignSelf: 'flex-start' }} />
            </div>
          </Fade>
        </div>
        <Fade at={failAt + 6}>
          <SourceTag text={SRC.context} />
        </Fade>
        <Sequence from={mattersAt} layout="none">
          <Callout text="What you put in the window matters" />
        </Sequence>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 6 · The prompt is what you send; a hidden developer part sets the rules. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const termAt = beat(scene, 'The prompt is');
  const parts = [
    { t: 'Instructions', at: beat(scene, 'your instructions,') },
    { t: 'Question', at: beat(scene, 'your question,') },
    { t: 'Examples', at: beat(scene, 'any examples') },
    { t: 'Documents', at: beat(scene, 'or documents') },
  ];
  const devAt = beat(scene, 'In an app,');
  const rulesAt = beat(scene, 'The developer writes');
  const out = 1 - ramp(frame, parts[0].at - 8, 10);
  return (
    <Backdrop>
      <WordHeader n={3} />
      <AbsoluteFill style={{ top: 170, alignItems: 'center', justifyContent: 'center', opacity: out }}>
        <TermCard term="Prompt" definition="What you send the model." tone="ai" delay={termAt} />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <div style={{ position: 'relative', opacity: ramp(frame, parts[0].at - 4, 10) }}>
          <div style={{ position: 'relative', width: 620, padding: '28px 32px', borderRadius: 22, background: '#0E1530', border: `4px solid ${colors.ai}`, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: colors.ai }}>Prompt</div>
            {parts.map((p) => (
              <div key={p.t} style={{ padding: '14px 20px', borderRadius: 14, border: `2px solid ${colors.line}`, fontSize: 36, fontWeight: 700, opacity: ramp(frame, p.at, 8) }}>
                {p.t}
              </div>
            ))}
          </div>
        </div>
        <Fade at={devAt} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 26, letterSpacing: '0.12em', fontWeight: 700, color: colors.human }}>SET BY THE DEVELOPER · THE USER NEVER SEES IT</div>
          <Card color={colors.human} width={640} style={{ fontSize: 36, fontFamily: fonts.mono, lineHeight: 1.4, borderStyle: 'dashed' }}>
            <span style={{ opacity: ramp(frame, rulesAt, 10) }}>You're the support assistant for this shop. Only answer questions about our products.</span>
          </Card>
          <Tag text="Mock-up" style={{ alignSelf: 'flex-start' }} />
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · Vague vs clear prompt; answers still vary (Video 5): more likely, not guaranteed. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const vsAt = beat(scene, 'A clear prompt');
  const ticks = [
    { t: 'What you want', at: beat(scene, 'Say what you') },
    { t: 'The facts', at: beat(scene, 'give the model') },
    { t: 'The shape', at: beat(scene, 'and say what') },
  ];
  const varyAt = beat(scene, 'But remember');
  const notAt = beat(scene, 'So a good');
  return (
    <Backdrop>
      <Fade at={0} style={{ fontSize: type.title, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 24 }}>
        What makes a good prompt
      </Fade>
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 80 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 760 }}>
          <Fade at={vsAt} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <CrossMark size={50} />
            <Card width={680} style={{ fontSize: 36, fontFamily: fonts.mono, color: colors.muted }}>Tell me about returns.</Card>
          </Fade>
          <Fade at={vsAt + 12} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <CheckMark size={50} />
            <Card color={colors.human} width={680} style={{ fontSize: 34, fontFamily: fonts.mono, lineHeight: 1.4 }}>
              Using the policy below, answer in two sentences: can I return worn sneakers?
            </Card>
          </Fade>
          <div style={{ display: 'flex', gap: 14, paddingLeft: 66 }}>
            {ticks.map((t) => (
              <div key={t.t} style={{ opacity: ramp(frame, t.at, 8), padding: '8px 16px', borderRadius: 12, border: `2px solid ${colors.human}`, fontSize: 28, fontWeight: 700, color: colors.human }}>
                ✓ {t.t}
              </div>
            ))}
          </div>
          <Fade at={vsAt}>
            <Tag text="Mock-up" style={{ marginLeft: 66, alignSelf: 'flex-start', display: 'inline-block' }} />
          </Fade>
        </div>
        <Fade at={varyAt} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Tag text="Video 5 · answers vary" style={{ alignSelf: 'flex-start' }} />
          <Bubble from="ai" text="Worn sneakers can't be returned." width={560} size={32} />
          <Bubble from="ai" text="No. Only unworn items qualify." width={560} size={32} style={{ opacity: ramp(frame, varyAt + 10, 8) }} />
          <Bubble from="ai" text="Sorry, worn shoes aren't returnable." width={560} size={32} style={{ opacity: ramp(frame, varyAt + 20, 8) }} />
          <Fade at={notAt}>
            <div style={{ fontSize: 44, fontWeight: 800, color: colors.human }}>More likely, not guaranteed</div>
          </Fade>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};
