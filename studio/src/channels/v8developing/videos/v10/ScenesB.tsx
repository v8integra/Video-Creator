import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Callout } from '../../components/Callout';
import { FileIcon, SearchIcon } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TermCard } from '../../components/TermCard';
import { colors, type } from '../../theme';
import { Bubble, Tag } from '../v05/ScenesA';
import { Card, Chip, Fade, Roadmap, STOPS } from '../v07/Roadmap';
import { ModelCore, PolicyCard } from '../v09/Parts';
import { AgentLoop, Arrow, SRC, TokenRow, WindowBox, WordHeader } from './Parts';

/** Scene 8 · RAG: the model doesn't know your policy; search, pick, put it in the prompt; it answers from that. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const termAt = beat(scene, 'It stands for');
  const unknownAt = beat(scene, "It doesn't know");
  const steps = [
    { t: 'Search your documents', at: beat(scene, 'your app searches') },
    { t: 'Pick the parts that matter', at: beat(scene, 'finds the parts') },
    { t: 'Put them in the prompt', at: beat(scene, 'and puts them') },
  ];
  const ansAt = beat(scene, 'Then the model');
  const out = 1 - ramp(frame, unknownAt - 8, 10);
  return (
    <Backdrop>
      <WordHeader n={4} />
      <AbsoluteFill style={{ top: 170, alignItems: 'center', justifyContent: 'center', opacity: out }}>
        <TermCard term="RAG" definition="Retrieval augmented generation." tone="ai" delay={termAt} />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 170, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56, opacity: ramp(frame, unknownAt - 4, 10) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
          <div style={{ position: 'relative' }}>
            <ModelCore size={220} />
            <div style={{ position: 'absolute', right: -20, top: -20, width: 70, height: 70, borderRadius: '50%', background: colors.warning, color: colors.bg, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - ramp(frame, ansAt, 8) }}>?</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <PolicyCard width={600} />
            <Fade at={ansAt} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Bubble from="ai" text="Returns are 14 days, for store credit only." width={600} size={36} />
              <Tag text="Mock-up" style={{ alignSelf: 'flex-start' }} />
            </Fade>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {steps.map((s, i) => (
            <Fade key={s.t} at={s.at} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              {i > 0 ? <Arrow /> : null}
              <Chip text={s.t} color={colors.human} size={34} />
            </Fade>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 9 · Retrieval picks a few snippets; they go into the prompt, inside the context window. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const linkAt = beat(scene, 'The documents you');
  const pickAt = beat(scene, "You can't paste");
  const srcAt = beat(scene, "Anthropic's glossary");
  const v9At = beat(scene, 'And in Video');
  const chips = [
    { t: 'Tokens', at: beat(scene, 'they use up') },
    { t: 'Context window', at: beat(scene, 'the context window.') },
    { t: 'Prompt', at: linkAt },
  ];
  const strips = [
    { t: 'Instructions', c: colors.human, at: 0, h: 70 },
    { t: 'Snippet 1', c: colors.success, at: pickAt + 14, h: 70 },
    { t: 'Snippet 2', c: colors.success, at: pickAt + 22, h: 70 },
    { t: 'Snippet 3', c: colors.success, at: pickAt + 30, h: 70 },
    { t: 'Question', c: colors.human, at: 0, h: 70 },
  ];
  return (
    <Backdrop>
      <Fade at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        How RAG ties it together
      </Fade>
      <AbsoluteFill style={{ top: 160, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 90 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 110px)', gap: 14 }}>
            {Array.from({ length: 12 }, (_, i) => {
              const picked = [2, 5, 9].includes(i);
              const lit = picked && frame >= pickAt + 6;
              return (
                <div key={i} style={{ opacity: lit ? 1 : frame >= pickAt ? 0.35 : 0.8 }}>
                  <FileIcon size={110} color={lit ? colors.success : colors.muted} />
                </div>
              );
            })}
          </div>
          <Fade at={pickAt} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 34, fontWeight: 700, color: colors.success }}>
            <SearchIcon size={50} color={colors.success} /> Retrieval picks a few parts
          </Fade>
        </div>
        <WindowBox strips={strips} height={480} width={460} label="Prompt, inside the context window" size={28} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 420 }}>
          {chips.map((c) => (
            <div key={c.t} style={{ opacity: 0.35 + 0.65 * ramp(frame, c.at, 8) }}>
              <Chip text={c.t} color={frame >= c.at ? colors.ai : colors.line} size={36} />
            </div>
          ))}
          <Fade at={srcAt} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
            <div style={{ fontSize: 30, fontWeight: 700 }}>“Passed into the context window”</div>
            <SourceTag text={SRC.glossary} style={{ alignSelf: 'flex-start' }} />
          </Fade>
          <Fade at={v9At} style={{ marginTop: 20 }}>
            <Card color={colors.human} style={{ fontSize: 30 }}>
              <Tag text="Video 9" style={{ display: 'inline-block', marginBottom: 8 }} />
              <div>Grounding reduces hallucinations</div>
            </Card>
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 10 · An agent can act: tools around the core, then the loop. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const termAt = beat(scene, 'An agent can');
  const toolsAt = beat(scene, 'It can use');
  const tools = [
    { t: 'Search the web', at: beat(scene, 'like searching') },
    { t: 'Run code', at: beat(scene, 'running code,') },
    { t: 'Look up an order', at: beat(scene, 'or looking up') },
  ];
  const srcAt = beat(scene, 'Anthropic describes');
  const loopAt = [beat(scene, 'Take a step,'), beat(scene, 'look at the'), beat(scene, 'decide the next')];
  const doneAt = beat(scene, 'until the job');
  const out = 1 - ramp(frame, toolsAt - 8, 10);
  return (
    <Backdrop>
      <WordHeader n={5} />
      <AbsoluteFill style={{ top: 170, alignItems: 'center', justifyContent: 'center', opacity: out }}>
        <TermCard term="Agent" definition="A model that uses tools in a loop." tone="ai" delay={termAt} />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 150, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 100, opacity: ramp(frame, toolsAt - 4, 10) }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          <ModelCore size={230} />
          {tools.map((t) => (
            <Fade key={t.t} at={t.at}>
              <Chip text={`🔧 ${t.t}`} color={colors.human} size={34} />
            </Fade>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <AgentLoop at={loopAt} doneAt={doneAt} size={560} />
          <Fade at={srcAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ fontSize: 30, fontWeight: 700 }}>“Direct their own processes and tool usage”</div>
            <SourceTag text={SRC.agents} />
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 11 · Workflow (fixed path) vs agent (loop); start simple; limits, logs and evals (Video 6). */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const wfAt = beat(scene, 'Anthropic also');
  const adviceAt = beat(scene, 'Their advice');
  const guards = [
    { t: 'Limits', at: beat(scene, 'clear limits,') },
    { t: 'Logs', at: beat(scene, 'logs of what') },
    { t: 'Evals', at: beat(scene, 'and evals,') },
  ];
  const v6At = beat(scene, 'like we covered');
  return (
    <Backdrop>
      <Fade at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Agents vs workflows
      </Fade>
      <AbsoluteFill style={{ top: 150, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 120 }}>
          <Fade at={wfAt} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: colors.human }}>Workflow</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {['Step 1', 'Step 2', 'Step 3'].map((s, i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {i > 0 ? <Arrow /> : null}
                  <Chip text={s} color={colors.human} size={34} />
                </div>
              ))}
            </div>
            <div style={{ fontSize: 30, color: colors.muted, fontWeight: 600 }}>Your code decides the steps</div>
          </Fade>
          <Fade at={wfAt + 14} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, position: 'relative' }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: colors.ai }}>Agent</div>
            <div style={{ position: 'relative' }}>
              <AgentLoop at={[wfAt + 14, wfAt + 14, wfAt + 14]} size={460} label={24} />
              {guards.map((g, i) => (
                <div key={g.t} style={{ position: 'absolute', left: [-120, 380, 150][i], top: [20, 20, 420][i], opacity: ramp(frame, g.at, 8) }}>
                  <Chip text={`🛡 ${g.t}`} color={colors.success} size={32} />
                </div>
              ))}
            </div>
          </Fade>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Sequence from={adviceAt} layout="none">
            <Callout text="Find the simplest solution that works" />
          </Sequence>
          <Fade at={adviceAt + 6}>
            <SourceTag text={SRC.agents} />
          </Fade>
          <Fade at={v6At}>
            <Tag text="Video 6 · evals" />
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · Recap: tokens → window → prompt → RAG → agent; then the Video 7 roadmap with steps 4–6 marked. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const tokAt = beat(scene, 'Text is measured');
  const winAt = beat(scene, 'Tokens fill');
  const promptAt = beat(scene, 'What you put');
  const ragAt = beat(scene, 'RAG fills');
  const agentAt = beat(scene, 'And an agent');
  const mapAt = beat(scene, 'If you watched');
  const stepsAt = beat(scene, 'steps four,');
  const H = 760;
  const gap = H / STOPS.length;
  return (
    <Backdrop>
      <Fade at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        How the five fit together
      </Fade>
      <AbsoluteFill style={{ top: 150, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 110 }}>
        <div style={{ position: 'relative', width: 900, height: 720, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Agent loop ring around everything */}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 60, border: `6px dashed ${colors.human}`, opacity: ramp(frame, agentAt, 12) }} />
          <div style={{ position: 'absolute', top: 18, right: 40, opacity: ramp(frame, agentAt, 12), display: 'flex', gap: 12 }}>
            <Chip text="Agent · loop + tools" color={colors.human} size={30} />
          </div>
          {/* RAG feeding facts in */}
          <div style={{ position: 'absolute', left: 30, top: 300, display: 'flex', alignItems: 'center', gap: 10, opacity: ramp(frame, ragAt, 10) }}>
            <Chip text="RAG · facts" color={colors.success} size={30} />
            <span style={{ fontSize: 50, color: colors.success }}>→</span>
          </div>
          {/* Context window with the prompt inside */}
          <div style={{ width: 460, height: 500, borderRadius: 26, border: `4px solid ${colors.ai}`, background: '#0E1530', padding: 24, display: 'flex', flexDirection: 'column', gap: 16, opacity: ramp(frame, winAt, 10), marginLeft: 120 }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: colors.ai }}>Context window</div>
            <div style={{ flex: 1, borderRadius: 18, border: `3px solid ${colors.human}`, padding: 18, display: 'flex', flexDirection: 'column', gap: 14, opacity: ramp(frame, promptAt, 10) }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: colors.human }}>Prompt</div>
              <div style={{ opacity: ramp(frame, ragAt + 6, 8), padding: '10px 14px', borderRadius: 12, border: `2px solid ${colors.success}`, fontSize: 26, fontWeight: 700 }}>The right facts</div>
            </div>
          </div>
          <div style={{ position: 'absolute', bottom: 60, left: 200, opacity: ramp(frame, tokAt, 8) }}>
            <TokenRow tokens={['Text', ' is', ' measured', ' in', ' tokens']} at={tokAt} every={3} size={30} />
          </div>
        </div>
        <Fade at={mapAt} style={{ position: 'relative' }}>
          <Tag text="Video 7 · roadmap" style={{ position: 'absolute', top: -50, left: 0 }} />
          <Roadmap current={0} height={H} />
          <div style={{ position: 'absolute', left: -14, top: gap * 3 + 6, height: gap * 3 - 12, width: 470, border: `4px solid ${colors.ai}`, borderRadius: 18, opacity: ramp(frame, stepsAt, 10) }} />
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Outro. */
export const S13: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro
        heading="Watch next"
        cards={[
          { title: "Software Engineer to AI Engineer: What Transfers and What's New", comingSoon: true },
          { title: 'Bugs vs Hallucinations: Two Kinds of "Wrong"', image: 'thumbs/thumb-09.png' },
        ]}
        subscribeLine="Subscribe so you don't miss it"
      />
    </AbsoluteFill>
  </Backdrop>
);
