import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CarSystem } from '../../components/CarSystem';
import { CheckMark, CrossMark } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, type } from '../../theme';
import { Card, Chip, Fade, Roadmap, StepLayout } from './Roadmap';

/** Scene 8 · Step 7: evals and guardrails. */
export const S08: SceneComponent = ({ scene }) => {
  const demoAt = beat(scene, 'This is what separates');
  const evalAt = beat(scene, 'Build a set');
  const gateAt = beat(scene, 'Add checks');
  const logAt = beat(scene, 'and log what');
  const lastAt = beat(scene, 'I covered evals');
  return (
    <Backdrop>
      <StepLayout n={7} title="Evals and guardrails">
        <Fade at={demoAt}>
          <div style={{ fontSize: 40, fontWeight: 700 }}>
            Demo <span style={{ color: colors.muted }}>→</span> <span style={{ color: colors.success }}>Product</span>
          </div>
        </Fade>
        <div style={{ marginTop: 40, display: 'flex', gap: 50, alignItems: 'flex-start' }}>
          <Fade at={evalAt}>
            <Card color={colors.ai} width={420}>
              {['Has order number', 'One sentence', 'Polite'].map((t) => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, marginBottom: 8 }}>
                  <CheckMark size={32} /> {t}
                </div>
              ))}
              <div style={{ fontSize: 60, fontWeight: 800, color: colors.human, marginTop: 6 }}>47 / 50</div>
            </Card>
          </Fade>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            <Fade at={gateAt}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <Card color={colors.warning} style={{ fontSize: 28 }}>
                  Bad answer
                </Card>
                <div style={{ width: 16, height: 120, borderRadius: 8, background: colors.human }} />
                <CrossMark size={50} />
                <div style={{ fontSize: 28, color: colors.muted }}>never reaches the user</div>
              </div>
            </Fade>
            <Fade at={logAt}>
              <Card width={520} style={{ fontSize: 26, lineHeight: 1.5, fontFamily: 'monospace' }}>
                prompt · answer · model · settings
              </Card>
            </Fade>
            <Fade at={lastAt}>
              <Chip text="Last video: Unit Tests vs Evals" color={colors.human} size={28} />
            </Fade>
          </div>
        </div>
      </StepLayout>
    </Backdrop>
  );
};

/** Scene 9 · Step 8: three real projects, each with evals, what went wrong and the fix. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const notAt = beat(scene, 'Not another chatbot');
  const projects = [
    { t: 'Receipts → spreadsheet', at: beat(scene, 'Something like a tool') },
    { t: 'Ask the docs', at: beat(scene, 'or answers questions') },
    { t: 'Your idea', at: beat(scene, 'or answers questions') + 12 },
  ];
  const showAt = beat(scene, 'For each one');
  const repoAt = beat(scene, 'Put the code');
  return (
    <Backdrop>
      <StepLayout n={8} title="Three real projects">
        <Fade at={notAt}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, color: colors.muted }}>
            <CrossMark size={40} /> <span style={{ textDecoration: 'line-through' }}>Another chatbot that wraps a model</span>
          </div>
        </Fade>
        <div style={{ marginTop: 36, display: 'flex', gap: 30 }}>
          {projects.map((p) => (
            <Fade key={p.t} at={p.at}>
              <Card color={colors.human} width={360} style={{ minHeight: 270, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 34, fontWeight: 800 }}>{p.t}</div>
                {['Evals', 'What went wrong', 'The fix'].map((x, i) => (
                  <div key={x} style={{ fontSize: 26, color: colors.muted, opacity: ramp(frame, showAt + i * 6, 8) }}>
                    • {x}
                  </div>
                ))}
              </Card>
            </Fade>
          ))}
        </div>
        <Fade at={repoAt} style={{ marginTop: 34 }}>
          <div style={{ display: 'flex', gap: 18 }}>
            <Chip text="GitHub" size={30} />
            <Chip text="Clear README" size={30} />
            <Chip text="Live demo" color={colors.success} size={30} />
          </div>
        </Fade>
      </StepLayout>
    </Backdrop>
  );
};

/** Scene 10 · Step 9: share your work, read job posts by their tasks. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const postAt = beat(scene, 'Write short posts');
  const jobAt = beat(scene, 'When you read job posts');
  const matchAt = beat(scene, 'Building with model APIs');
  const tasks = ['Build features with model APIs', 'Add retrieval over company documents', 'Set up evals and monitoring', 'Work with the product team'];
  const hit = [true, true, true, false];
  return (
    <Backdrop>
      <StepLayout n={9} title="Share and apply">
        <div style={{ display: 'flex', gap: 50, alignItems: 'flex-start' }}>
          <Fade at={postAt}>
            <Card width={420} style={{ fontSize: 30 }}>
              <div style={{ fontSize: 24, color: colors.muted, marginBottom: 8 }}>Post</div>
              What I built this week, and what broke
            </Card>
          </Fade>
          <Fade at={jobAt}>
            <Card width={620} style={{ fontSize: 28 }}>
              <div style={{ fontSize: 34, fontWeight: 800, marginBottom: 12 }}>AI Engineer</div>
              <div style={{ fontSize: 24, color: colors.muted, marginBottom: 10 }}>What you'll do</div>
              {tasks.map((t, i) => (
                <div key={t} style={{ marginBottom: 8, padding: '4px 10px', borderRadius: 8, background: hit[i] && frame >= matchAt + i * 6 ? `${colors.human}33` : 'transparent' }}>
                  • {t}
                </div>
              ))}
            </Card>
          </Fade>
        </div>
        <Fade at={matchAt + 20} style={{ marginTop: 34 }}>
          <div style={{ fontSize: 36, fontWeight: 700 }}>
            Read the <span style={{ color: colors.human }}>tasks</span>, not the title
          </div>
        </Fade>
      </StepLayout>
    </Backdrop>
  );
};

/** Scene 11 · What I'd skip, for now. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const items = [
    { t: 'Training models from scratch', sub: 'A different job: ML engineering', at: beat(scene, 'Training models from scratch') },
    { t: 'Heavy math first', sub: 'Helps later, not the starting point', at: beat(scene, 'Heavy math') },
    { t: 'Every new framework', sub: 'The basics change more slowly', at: beat(scene, 'And chasing every') },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        What I'd skip <span style={{ color: colors.muted }}>(for now)</span>
      </Appear>
      <AbsoluteFill style={{ top: 220, flexDirection: 'row', justifyContent: 'center', gap: 40 }}>
        {items.map((it) => (
          <Fade key={it.t} at={it.at}>
            <div style={{ position: 'relative', width: 500, height: 360, borderRadius: 24, background: colors.bgRaised, border: `3px solid ${colors.line}`, padding: '34px 32px', display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.1 }}>{it.t}</div>
              <div style={{ fontSize: 30, color: colors.muted }}>{it.sub}</div>
              <div style={{ position: 'absolute', right: 26, bottom: 26, padding: '8px 22px', borderRadius: 12, border: `4px solid ${colors.human}`, color: colors.human, fontSize: 36, fontWeight: 800, rotate: '-6deg', opacity: ramp(frame, it.at + 14, 8) }}>LATER</div>
            </div>
          </Fade>
        ))}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · Steps 4–7 are the six parts from Video 1. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const bracketAt = beat(scene, 'Steps four to seven');
  const parts = [
    { label: 'Instructions', at: beat(scene, 'instructions,') },
    { label: 'Context', at: beat(scene, 'context,') },
    { label: 'Tools', at: beat(scene, 'tools,') },
    { label: 'Evals', at: beat(scene, 'evals,') },
    { label: 'Guardrails', at: beat(scene, 'guardrails,') },
    { label: 'Interface', at: beat(scene, 'and the interface') },
  ];
  const solidAt = beat(scene, 'on top of solid');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 90 }}>
        <div style={{ position: 'relative' }}>
          <Roadmap current={0} height={860} bracketAt={bracketAt} />
          <div style={{ position: 'absolute', left: -14, top: 0, height: (860 / 9) * 2, width: 470, borderRadius: 18, background: `${colors.human}18`, opacity: ramp(frame, solidAt, 10) }} />
          <div style={{ position: 'absolute', left: 470, top: 50, fontSize: 30, fontWeight: 800, color: colors.human, opacity: ramp(frame, solidAt, 10), whiteSpace: 'nowrap' }}>← solid code</div>
        </div>
        <Fade at={bracketAt + 6}>
          <CarSystem parts={parts} outlineAt={bracketAt + 6} scale={0.8} />
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Recap: the nine stops check off in time with the narration. */
export const S13: SceneComponent = ({ scene }) => {
  const at = [
    beat(scene, 'learn to code'),
    beat(scene, 'learn how apps'),
    beat(scene, 'use AI as a tutor'),
    beat(scene, 'call a model'),
    beat(scene, 'add instructions'),
    beat(scene, 'add tools'),
    beat(scene, 'add evals'),
    beat(scene, 'Build three real'),
    beat(scene, 'share them'),
  ];
  const frame = useCurrentFrame();
  const endAt = beat(scene, 'One step at a time');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 120 }}>
        <Roadmap checkAt={at} height={880} />
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.1, opacity: ramp(frame, endAt, 12) }}>
          One step
          <br />
          <span style={{ color: colors.human }}>at a time.</span>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 14 · Outro: Video 8 (coming soon) and Video 6 (already out). */
export const S14: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro
        heading="Watch next"
        cards={[
          { title: 'Are AI Jobs Growing While Software Jobs Shrink?', comingSoon: true },
          { title: 'Unit Tests vs Evals', image: 'thumbs/thumb-06.png' },
        ]}
        subscribeLine="Subscribe so you don't miss it"
      />
    </AbsoluteFill>
  </Backdrop>
);
