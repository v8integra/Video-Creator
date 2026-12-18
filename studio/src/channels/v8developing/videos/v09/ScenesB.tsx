import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Callout } from '../../components/Callout';
import { Figure } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TermCard } from '../../components/TermCard';
import { colors, fonts, type } from '../../theme';
import { Bubble, Tag } from '../v05/ScenesA';
import { Card, Fade } from '../v07/Roadmap';
import { BUG_C, HAL_C, ModelCore, PolicyCard, SRC, ToolChip, Verdict } from './Parts';

/** Scene 8 · Tool 1: ground it. Search the docs, put the policy in the prompt, answer only from it. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const searchAt = beat(scene, 'Search your own');
  const promptAt = beat(scene, 'put it in');
  const answerAt = beat(scene, 'tell the model');
  const termAt = beat(scene, "That's retrieval");
  const srcAt = beat(scene, "Anthropic's guide");
  const flow = 1 - ramp(frame, termAt - 8, 10);
  return (
    <Backdrop>
      <Appear at={0}>
        <ToolChip n={1} text="Ground it" size={56} />
      </Appear>
      <AbsoluteFill style={{ top: 150, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 36, opacity: flow }}>
        <Fade at={searchAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 230, height: 54, borderRadius: 10, background: colors.bgRaised, border: `2px solid ${colors.line}`, marginTop: i ? -30 : 0, marginLeft: i * 18 }} />
          ))}
          <div style={{ fontSize: 32, fontWeight: 700, color: colors.muted }}>🔍 Your documents</div>
        </Fade>
        <Fade at={searchAt + 10} style={{ fontSize: 50, color: colors.muted }}>→</Fade>
        <Fade at={promptAt}>
          <div style={{ width: 640, padding: '24px 28px', borderRadius: 20, background: colors.bgRaised, border: `3px solid ${colors.human}`, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontSize: 24, letterSpacing: '0.14em', color: colors.muted, fontWeight: 700 }}>PROMPT</div>
            <PolicyCard width={580} size={32} />
            <div style={{ fontSize: 32, fontWeight: 700, color: colors.human, opacity: ramp(frame, answerAt, 8) }}>Answer only from the documents above.</div>
          </div>
        </Fade>
        <Fade at={answerAt + 14} style={{ fontSize: 50, color: colors.muted }}>→</Fade>
        <Fade at={answerAt + 20} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Bubble from="ai" text="You have 14 days, for store credit." width={420} size={34} />
          <Tag text="Mock-up" />
        </Fade>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 150, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <TermCard term="RAG" definition="Retrieval augmented generation: look up the facts, then answer from them." tone="human" delay={termAt} />
        <Fade at={srcAt} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 36, fontWeight: 700 }}>Limit the model to the documents you provide</div>
          <SourceTag text={SRC.anthropic} />
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 9 · Tools 2 and 3: ask for proof (quotes, citations), and allow "I don't know". */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const quoteAt = beat(scene, 'Have the model');
  const dropAt = beat(scene, 'and drop any');
  const citeAt = beat(scene, 'Some APIs,');
  const outAt = beat(scene, 'Third, give');
  const instrAt = beat(scene, 'Tell it plainly:');
  const idkAt = beat(scene, 'say you');
  const bothAt = beat(scene, 'Anthropic and OpenAI');
  const drop = ramp(frame, dropAt, 14);
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'center', gap: 80 }}>
        <div style={{ width: 800, display: 'flex', flexDirection: 'column', gap: 28 }}>
          <Appear at={0}>
            <ToolChip n={2} text="Ask for proof" />
          </Appear>
          <Fade at={quoteAt} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Bubble from="ai" text="Returns are accepted for 14 days." width={680} size={34} />
            <div style={{ marginLeft: 40, padding: '10px 18px', borderLeft: `5px solid ${colors.success}`, background: `${colors.success}14`, fontSize: 28, fontFamily: fonts.mono, width: 560 }}>“Returns: 14 days, store credit only”</div>
          </Fade>
          <Fade at={dropAt - 10} style={{ opacity: 1 - drop * 0.7 }}>
            <div style={{ position: 'relative', width: 680 }}>
              <Bubble from="ai" text="Shipping back is always free." width={680} size={34} />
              <div style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 5, background: colors.warning, transformOrigin: 'left', scale: `${drop} 1` }} />
            </div>
            <div style={{ marginTop: 8, marginLeft: 40, fontSize: 28, color: colors.warning, fontWeight: 700, opacity: drop }}>No quote → dropped</div>
          </Fade>
          <Fade at={citeAt} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <Tag text="Mock-up" />
            <SourceTag text={SRC.citations} />
          </Fade>
        </div>
        <div style={{ width: 760, display: 'flex', flexDirection: 'column', gap: 28, opacity: ramp(frame, outAt, 10) }}>
          <ToolChip n={3} text="Allow “I don't know”" />
          <Fade at={instrAt}>
            <Card color={colors.human} width={720} style={{ fontSize: 36 }}>If it's not in the documents, say you don't know.</Card>
          </Fade>
          <Fade at={idkAt + 4} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Bubble from="me" text="Do you price match?" width={420} size={34} style={{ alignSelf: 'flex-end' }} />
            <Bubble from="ai" text="I don't know. That isn't in our policy." width={620} size={34} />
          </Fade>
          <Fade at={bothAt} style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <SourceTag text={SRC.anthropic} />
            <SourceTag text={SRC.openai} />
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 10 · Tool 4: check with code (order lookup). Tool 5: measure it with evals (Video 6). */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const orderAt = beat(scene, 'If the model');
  const lookAt = beat(scene, 'look it up.');
  const priceAt = beat(scene, 'If it quotes');
  const measureAt = beat(scene, 'And fifth,');
  const rows = [
    { t: 'Known answer: 14 days', ok: true, at: beat(scene, 'Build a set') },
    { t: 'Known answer: store credit', ok: true, at: beat(scene, 'with known answers,') },
    { t: 'Should say “I don\'t know”', ok: false, at: beat(scene, 'including some') },
  ];
  const scoreAt = beat(scene, 'and score how');
  const runAt = beat(scene, 'Run them every');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'center', gap: 80 }}>
        <div style={{ width: 760, display: 'flex', flexDirection: 'column', gap: 30 }}>
          <Appear at={0}>
            <ToolChip n={4} text="Check with code" />
          </Appear>
          <Fade at={orderAt}>
            <Bubble from="ai" text="Your order #48213 shipped today." width={680} size={34} />
          </Fade>
          <Fade at={lookAt - 6}>
            <div style={{ width: 680, padding: '22px 28px', borderRadius: 20, background: '#0E1530', border: `3px solid ${colors.human}`, fontFamily: fonts.mono, fontSize: 32, lineHeight: 1.5 }}>
              <div>orders.find(48213)</div>
              <div style={{ color: colors.warning, fontWeight: 700, opacity: ramp(frame, lookAt + 12, 6) }}>→ not found ✗</div>
            </div>
          </Fade>
          <Fade at={priceAt}>
            <Card width={680} style={{ fontSize: 32 }}>Price in the answer = price in the database?</Card>
          </Fade>
          <Fade at={orderAt}>
            <Tag text="Mock-up" />
          </Fade>
        </div>
        <div style={{ width: 760, display: 'flex', flexDirection: 'column', gap: 26, opacity: ramp(frame, measureAt, 10) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <ToolChip n={5} text="Measure it: evals" />
            <Tag text="Video 6" />
          </div>
          {rows.map((r) => (
            <Fade key={r.t} at={r.at}>
              <Verdict ok={r.ok} text={r.t} width={720} size={34} />
            </Fade>
          ))}
          <Fade at={scoreAt}>
            <div style={{ fontSize: 30, color: colors.muted, fontWeight: 700, marginBottom: 10 }}>Made-up answers</div>
            <div style={{ width: 720, height: 40, borderRadius: 12, background: colors.bgRaised, border: `2px solid ${colors.line}`, overflow: 'hidden' }}>
              <div style={{ width: `${ramp(frame, scoreAt, 20) * 33}%`, height: '100%', background: `${colors.warning}AA` }} />
            </div>
          </Fade>
          <Fade at={runAt}>
            <Card color={colors.human} width={720} style={{ fontSize: 32 }}>Re-run on every prompt or model change</Card>
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 11 · Reduces, doesn't eliminate. A person in the loop; show where answers came from. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = beat(scene, "Anthropic's own");
  const loopAt = beat(scene, 'keep a person');
  const showAt = beat(scene, 'And show users');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        One honest note
      </Appear>
      <AbsoluteFill style={{ top: 140, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Callout text="Reduces hallucinations · doesn't eliminate them" delay={at} typed charsPerSecond={18} />
        </div>
        <Fade at={at + 10}>
          <SourceTag text={SRC.anthropic} />
        </Fade>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, opacity: ramp(frame, loopAt, 10) }}>
          <ModelCore size={150} />
          <span style={{ fontSize: 50, color: colors.muted }}>→</span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '18px 26px', borderRadius: 20, border: `3px solid ${colors.human}`, background: `${colors.human}14` }}>
            <Figure size={70} color={colors.human} />
            <div style={{ fontSize: 28, fontWeight: 700, color: colors.human }}>A person checks</div>
          </div>
          <span style={{ fontSize: 50, color: colors.muted }}>→</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Bubble from="ai" text="You have 14 days, for store credit." width={500} size={30} />
            <div style={{ fontSize: 26, color: colors.success, fontWeight: 700, textDecoration: 'underline', opacity: ramp(frame, showAt, 10) }}>Source: return policy, section 2</div>
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · Recap table, bug vs hallucination, row by row. */
export const S12: SceneComponent = ({ scene }) => {
  const rows = [
    { k: 'What it is', b: 'Wrong code', h: 'Confident, false answer', at: beat(scene, 'A bug is') },
    { k: 'Repeats?', b: 'Every time', h: 'Sometimes', at: beat(scene, 'It fails the') },
    { k: 'Find it', b: 'Debugger, logs', h: 'Evals, logs, users', at: beat(scene, 'You find it') },
    { k: 'Prevent it', b: 'Tests', h: "Ground, cite, allow “I don't know”", at: beat(scene, 'prevent it with') },
    { k: 'Fix it', b: 'Fix the line', h: 'Manage the system', at: beat(scene, 'and fix it') },
  ];
  const halAt = beat(scene, 'A hallucination is');
  const frame = useCurrentFrame();
  const cell: React.CSSProperties = { padding: '18px 24px', fontSize: 38, fontWeight: 700, borderTop: `2px solid ${colors.line}` };
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Two kinds of wrong, side by side
      </Appear>
      <AbsoluteFill style={{ top: 150, alignItems: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '300px 560px 760px', borderRadius: 24, background: colors.bgRaised, border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
          <div style={{ ...cell, borderTop: 'none' }} />
          <div style={{ ...cell, borderTop: 'none', color: BUG_C, fontSize: 46, fontWeight: 800 }}>Bug</div>
          <div style={{ ...cell, borderTop: 'none', color: HAL_C, fontSize: 46, fontWeight: 800 }}>Hallucination</div>
          {rows.map((r) => (
            <div key={r.k} style={{ display: 'contents' }}>
              <div style={{ ...cell, color: colors.muted, opacity: ramp(frame, r.at, 8) }}>{r.k}</div>
              <div style={{ ...cell, color: BUG_C, opacity: ramp(frame, r.at, 8) }}>{r.b}</div>
              <div style={{ ...cell, color: HAL_C, opacity: ramp(frame, Math.max(r.at, halAt), 8) }}>{r.h}</div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Outro: Video 10 (coming soon) and Video 8 (already out). */
export const S13: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro
        heading="Watch next"
        cards={[
          { title: 'The 5 Words Every AI Beginner Needs', comingSoon: true },
          { title: 'Are AI Jobs Growing While Software Jobs Shrink?', image: 'thumbs/thumb-08.png' },
        ]}
        subscribeLine="Subscribe so you don't miss it"
      />
    </AbsoluteFill>
  </Backdrop>
);
