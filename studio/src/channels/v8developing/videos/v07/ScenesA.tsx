import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, SearchIcon } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts } from '../../theme';
import { Bubble, Tag } from '../v05/ScenesA';
import { Card, Chip, Fade, Roadmap, StepLayout } from './Roadmap';

/** Scene 1 · An empty nine-stop path; "AI" slides down to stop 4 while "Code" takes stop 1. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const dropAt = beat(scene, "I wouldn't start");
  const aiAt = beat(scene, 'and add the AI');
  const orderAt = beat(scene, 'This is that order');
  const paceAt = beat(scene, 'Go at your own');
  const aiY = interpolate(frame, [aiAt, aiAt + 24], [0, 3], clamp);
  const gap = 860 / 9;
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 160 }}>
        <div style={{ position: 'relative' }}>
          <Roadmap current={0} height={860} showLabels={frame >= orderAt} />
          <div style={{ position: 'absolute', left: -150, top: aiY * gap + gap / 2 - 30, padding: '8px 18px', borderRadius: 12, background: `${colors.ai}33`, border: `3px solid ${colors.ai}`, fontSize: 34, fontWeight: 800, color: colors.ai, opacity: ramp(frame, 6, 10) }}>AI</div>
          <div style={{ position: 'absolute', left: -170, top: gap / 2 - 30, padding: '8px 18px', borderRadius: 12, background: `${colors.human}33`, border: `3px solid ${colors.human}`, fontSize: 34, fontWeight: 800, color: colors.human, opacity: ramp(frame, dropAt, 10) }}>Code</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, width: 720 }}>
          <Sequence from={orderAt} layout="none">
            <TitleCard title="AI engineer from zero" size={92} highlights={[{ word: 'zero', tone: 'human' }]} />
          </Sequence>
          <Fade at={orderAt + 10}>
            <div style={{ fontSize: 40, color: colors.muted }}>9 steps · in order · what to skip</div>
          </Fade>
          <Fade at={paceAt}>
            <Tag text="your pace" style={{ alignSelf: 'flex-start' }} />
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 2 · Step 1: learn to program. */
export const S02: SceneComponent = ({ scene }) => {
  const items = [
    { t: 'Variables', at: beat(scene, 'Learn the basics') },
    { t: 'Functions', at: beat(scene, 'Learn the basics') + 6 },
    { t: 'Loops', at: beat(scene, 'Learn the basics') + 12 },
    { t: 'Lists and dictionaries', at: beat(scene, 'lists and dictionaries') },
    { t: 'Reading files', at: beat(scene, 'reading files') },
    { t: 'Git', at: beat(scene, 'Then git') },
    { t: 'Command line', at: beat(scene, 'the command line') },
  ];
  const foundAt = beat(scene, 'AI engineering is software');
  return (
    <Backdrop>
      <StepLayout n={1} title="Learn to program">
        <div style={{ display: 'flex', gap: 18 }}>
          <Fade at={beat(scene, 'Python is')}>
            <Chip text="Python · most common for AI" color={colors.human} size={34} />
          </Fade>
          <Fade at={beat(scene, 'TypeScript is great')}>
            <Chip text="TypeScript · web apps" color={colors.human} size={34} />
          </Fade>
        </div>
        <div style={{ marginTop: 34, display: 'grid', gridTemplateColumns: 'repeat(2, 440px)', gap: 18 }}>
          {items.map((it) => (
            <Fade key={it.t} at={it.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 36, fontWeight: 700 }}>
                <CheckMark size={38} /> {it.t}
              </div>
            </Fade>
          ))}
        </div>
        <Fade at={foundAt} style={{ marginTop: 34 }}>
          <div style={{ fontSize: 34, color: colors.muted }}>
            AI engineering = software engineering <span style={{ color: colors.ai }}>with a model inside</span>
          </div>
        </Fade>
      </StepLayout>
    </Backdrop>
  );
};

/** Scene 3 · Step 2: how apps fit together, then ship one small app. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const nodes = [
    { t: 'Browser', at: beat(scene, 'How a browser') },
    { t: 'Server / API', at: beat(scene, 'What an API is') },
    { t: 'Database', at: beat(scene, 'How a database') },
  ];
  const jsonAt = beat(scene, 'data moves as JSON');
  const appAt = beat(scene, 'Then build one');
  const liveAt = beat(scene, 'put it online');
  const shipAt = beat(scene, 'Shipping one thing');
  const jx = interpolate(frame, [jsonAt, jsonAt + 40], [0, 1], clamp);
  return (
    <Backdrop>
      <StepLayout n={2} title="How apps fit together">
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 60 }}>
          {nodes.map((nd, i) => (
            <Fade key={nd.t} at={nd.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
                <Card width={300} style={{ textAlign: 'center', fontSize: 36, fontWeight: 800 }}>
                  {nd.t}
                </Card>
                {i < 2 ? <div style={{ fontSize: 50, color: colors.muted }}>⇄</div> : null}
              </div>
            </Fade>
          ))}
          <div style={{ position: 'absolute', left: 250 + jx * 360, top: 110, opacity: frame >= jsonAt ? 1 : 0 }}>
            <Chip text="{ JSON }" color={colors.human} size={26} mono />
          </div>
        </div>
        <div style={{ marginTop: 80, display: 'flex', alignItems: 'center', gap: 60 }}>
          <Fade at={appAt}>
            <div style={{ position: 'relative', width: 420, padding: 24, borderRadius: 20, background: '#F8FAFC', color: '#0F172A' }}>
              <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>To-do</div>
              {['Buy milk', 'Learn APIs', 'Ship it'].map((t, i) => (
                <div key={t} style={{ fontSize: 26, display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ width: 20, height: 20, borderRadius: 4, border: '2px solid #64748B', background: i === 2 ? '#22C55E' : 'transparent' }} />
                  {t}
                </div>
              ))}
              <div style={{ position: 'absolute', top: -18, right: -18, padding: '6px 16px', borderRadius: 10, background: colors.success, color: colors.bg, fontSize: 24, fontWeight: 800, opacity: ramp(frame, liveAt, 8) }}>LIVE</div>
            </div>
          </Fade>
          <Fade at={shipAt}>
            <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.2 }}>
              1 shipped app <span style={{ color: colors.muted }}>&gt;</span>
              <br />
              <span style={{ color: colors.muted }}>10 tutorials</span>
            </div>
          </Fade>
        </div>
      </StepLayout>
    </Backdrop>
  );
};

/** Scene 4 · Step 3: use AI as a tutor, and write the code yourself first. */
export const S04: SceneComponent = ({ scene }) => {
  const asks = [
    { t: 'Explain this error', at: beat(scene, 'Ask it to explain') },
    { t: 'Quiz me on loops', at: beat(scene, 'quiz you') },
    { t: 'Review my function', at: beat(scene, 'or review code') },
  ];
  const firstAt = beat(scene, 'But write the code');
  const wrongAt = beat(scene, 'If AI writes everything');
  return (
    <Backdrop>
      <StepLayout n={3} title="Use AI as a tutor">
        <div style={{ display: 'flex', gap: 60 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {asks.map((a) => (
              <Fade key={a.t} at={a.at}>
                <Bubble from="me" text={a.t} width={460} size={34} />
              </Fade>
            ))}
            <Fade at={asks[0].at}>
              <Tag text="mock-up" />
            </Fade>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            <Fade at={firstAt}>
              <div style={{ padding: '18px 30px', borderRadius: 16, background: `${colors.human}26`, border: `3px solid ${colors.human}`, fontSize: 44, fontWeight: 800 }}>You write it first</div>
            </Fade>
            <Fade at={wrongAt}>
              <Card color={colors.warning} width={520} style={{ fontFamily: fonts.mono, fontSize: 28, lineHeight: 1.5 }}>
                total = price * qty
                <br />
                <span style={{ background: `${colors.warning}44` }}>tax = total * 0.8</span>
                <div style={{ fontFamily: fonts.sans, fontSize: 26, color: colors.warning, marginTop: 8, fontWeight: 700 }}>Can you spot it?</div>
              </Card>
            </Fade>
          </div>
        </div>
      </StepLayout>
    </Backdrop>
  );
};

/** Scene 5 · Step 4: call a model from your own code; the basics; JSON answers. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const sendAt = beat(scene, 'Send a prompt');
  const chips = [
    { t: 'Tokens', at: beat(scene, 'tokens, the context') },
    { t: 'Context window', at: beat(scene, 'the context window') },
    { t: 'Cost per call', at: beat(scene, 'what each call costs') },
    { t: 'Errors and retries', at: beat(scene, 'what to do when') },
  ];
  const jsonAt = beat(scene, 'Ask for the answer as JSON');
  const json = frame >= jsonAt;
  return (
    <Backdrop>
      <StepLayout n={4} title="Call a model">
        <Fade at={sendAt}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
            <Card width={280} style={{ fontFamily: fonts.mono, fontSize: 26 }}>
              client.send(
              <br />
              &nbsp;&nbsp;prompt)
            </Card>
            <div style={{ fontSize: 50, color: colors.muted }}>→</div>
            <div style={{ width: 160, height: 160, borderRadius: 80, background: `${colors.ai}33`, border: `4px solid ${colors.ai}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800, color: colors.ai }}>Model</div>
            <div style={{ fontSize: 50, color: colors.muted }}>→</div>
            <Card width={420} color={json ? colors.human : colors.line} style={{ fontFamily: json ? fonts.mono : undefined, fontSize: json ? 26 : 30, lineHeight: 1.45 }}>
              {json ? (
                <>
                  {'{'}
                  <br />
                  &nbsp;&nbsp;<span style={{ color: colors.human }}>"order"</span>: "48213",
                  <br />
                  &nbsp;&nbsp;<span style={{ color: colors.human }}>"problem"</span>: "late"
                  <br />
                  {'}'}
                </>
              ) : (
                'The customer says order 48213 arrived late…'
              )}
            </Card>
          </div>
        </Fade>
        <div style={{ marginTop: 60, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          {chips.map((c) => (
            <Fade key={c.t} at={c.at}>
              <Chip text={c.t} color={colors.ai} size={34} />
            </Fade>
          ))}
        </div>
      </StepLayout>
    </Backdrop>
  );
};

/** Scene 6 · Step 5: instructions with examples, then RAG pulls passages into the prompt. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const instrAt = beat(scene, 'Learn to write clear');
  const exAt = beat(scene, 'with examples');
  const docsAt = beat(scene, 'Then give the model');
  const ragAt = beat(scene, "That's called RAG");
  const pull = interpolate(frame, [ragAt + 10, ragAt + 40], [0, 1], clamp);
  const ansAt = beat(scene, 'so the model answers');
  return (
    <Backdrop>
      <StepLayout n={5} title="Instructions and context">
        <div style={{ display: 'flex', gap: 70, alignItems: 'flex-start' }}>
          <Fade at={instrAt}>
            <div style={{ width: 560, padding: 26, borderRadius: 20, background: colors.bgRaised, border: `3px solid ${colors.ai}`, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: 26, fontFamily: fonts.mono, color: colors.muted }}>prompt</div>
              <div style={{ fontSize: 30, fontWeight: 700 }}>Instructions</div>
              <div style={{ fontSize: 26, color: colors.muted }}>Summarize in one sentence. Keep the order number.</div>
              <div style={{ fontSize: 30, fontWeight: 700, opacity: ramp(frame, exAt, 8) }}>Examples</div>
              <div style={{ fontSize: 26, color: colors.muted, opacity: ramp(frame, exAt, 8) }}>"Refund for #48213, item damaged."</div>
              <div style={{ fontSize: 30, fontWeight: 700, color: colors.human, opacity: ramp(frame, ragAt + 30, 8) }}>From your documents</div>
              {[0, 1].map((i) => (
                <div key={i} style={{ height: 22, width: `${80 - i * 20}%`, borderRadius: 8, background: `${colors.human}66`, opacity: ramp(frame, ragAt + 34 + i * 6, 8) }} />
              ))}
            </div>
          </Fade>
          <Fade at={docsAt}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
              <div style={{ position: 'relative', width: 300, height: 260 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} style={{ position: 'absolute', left: i * 16, top: i * 16, width: 230, height: 180, borderRadius: 12, background: '#F8FAFC', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[70, 90, 60, 80].map((w, j) => (
                      <div key={j} style={{ height: 10, width: `${w}%`, borderRadius: 5, background: i === 3 && (j === 1 || j === 2) ? colors.human : '#CBD5E1', translate: i === 3 && (j === 1 || j === 2) ? `${-pull * 420}px ${pull * -60}px` : undefined }} />
                    ))}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: ramp(frame, ragAt, 8) }}>
                <SearchIcon size={50} color={colors.human} />
                <span style={{ fontSize: 44, fontWeight: 800, color: colors.human }}>RAG</span>
              </div>
              <div style={{ fontSize: 28, color: colors.muted, opacity: ramp(frame, ansAt, 10) }}>answers from your data</div>
            </div>
          </Fade>
        </div>
      </StepLayout>
    </Backdrop>
  );
};

/** Scene 7 · Step 6: tools, an agent loop, and "one tool, one job". */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const callAt = beat(scene, 'Let the model call');
  const agentAt = beat(scene, 'When a model can use');
  const oneAt = beat(scene, 'Start with one tool');
  const bigAt = beat(scene, 'Most real problems');
  return (
    <Backdrop>
      <StepLayout n={6} title="Tools">
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Fade at={callAt}>
            <div style={{ width: 170, height: 170, borderRadius: 85, background: `${colors.ai}33`, border: `4px solid ${colors.ai}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, color: colors.ai }}>Model</div>
          </Fade>
          <Fade at={callAt + 8}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 30, color: colors.muted }}>
              <span>calls →</span>
              <span>← data</span>
            </div>
          </Fade>
          <Fade at={callAt + 14}>
            <Card color={colors.human} style={{ fontFamily: fonts.mono, fontSize: 30 }}>
              lookupOrder(48213)
            </Card>
          </Fade>
          <Fade at={agentAt}>
            <div style={{ padding: '10px 24px', borderRadius: 999, border: `3px dashed ${colors.ai}`, fontSize: 34, fontWeight: 800, color: colors.ai }}>↻ in a loop = agent</div>
          </Fade>
        </div>
        <div style={{ marginTop: 70, display: 'flex', alignItems: 'center', gap: 60 }}>
          <Fade at={oneAt}>
            <Card color={colors.success} width={460} style={{ fontSize: 40, fontWeight: 800, textAlign: 'center' }}>
              One tool, one job
            </Card>
          </Fade>
          <div style={{ position: 'relative', width: 420, height: 220, opacity: ramp(frame, bigAt, 10) * 0.45, filter: 'grayscale(1)' }}>
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} style={{ position: 'absolute', left: (i % 3) * 140, top: Math.floor(i / 3) * 75, width: 110, height: 50, borderRadius: 10, border: `2px solid ${colors.muted}` }} />
            ))}
            <svg width={420} height={220} style={{ position: 'absolute', inset: 0 }}>
              {[
                [55, 25, 335, 175],
                [195, 25, 55, 175],
                [335, 25, 195, 100],
                [55, 100, 335, 25],
                [195, 175, 335, 100],
              ].map(([a, b, c, d], i) => (
                <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={colors.muted} strokeWidth={2} />
              ))}
            </svg>
            <div style={{ position: 'absolute', bottom: -44, left: 0, right: 0, textAlign: 'center', fontSize: 26, color: colors.muted }}>Big, complicated agent</div>
          </div>
        </div>
      </StepLayout>
    </Backdrop>
  );
};
