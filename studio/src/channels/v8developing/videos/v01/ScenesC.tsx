import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Callout } from '../../components/Callout';
import { CarSystem } from '../../components/CarSystem';
import { CodePanel } from '../../components/CodePanel';
import { Figure } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, enter, fonts, type } from '../../theme';

type FlowBox = { label: string; x: number; y: number; tone: 'ai' | 'human'; decision?: boolean; at: string };

const W = 280;
const H = 130;

/** Scene 14 · The receipt app as a flow; the model is one blue step among amber ones. */
export const S14: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const boxes: FlowBox[] = [
    { label: 'Receipt photo', x: 0, y: 300, tone: 'human', at: 'The user uploads' },
    { label: 'Model reads it', x: 350, y: 300, tone: 'ai', at: 'The model reads it' },
    { label: 'Structured data', x: 700, y: 300, tone: 'human', at: 'Your instructions make it' },
    { label: 'Totals add up?', x: 1050, y: 300, tone: 'human', decision: true, at: 'Your code checks' },
    { label: 'Flag for review', x: 1050, y: 580, tone: 'human', at: "Anything that doesn't" },
    { label: 'Spreadsheet', x: 1400, y: 300, tone: 'human', at: 'Then it lands' },
  ];
  const modelAt = beat(scene, 'The model is one step');
  const engAt = beat(scene, 'The engineering is everything');
  const modelGlow = ramp(frame, modelAt, 10) * (1 - ramp(frame, engAt, 10));
  const engGlow = ramp(frame, engAt, 12);
  const ats = boxes.map((b) => beat(scene, b.at));

  const arrow = (x1: number, y1: number, x2: number, y2: number, at: number, label?: string, labelColor?: string) => {
    const d = ramp(frame, at - 4, 10);
    const horizontal = y1 === y2;
    return (
      <g opacity={d}>
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * d} y2={y1 + (y2 - y1) * d} stroke={colors.muted} strokeWidth={4} />
        {horizontal ? (
          <path d={`M ${x2 - 14} ${y2 - 10} L ${x2} ${y2} L ${x2 - 14} ${y2 + 10}`} fill="none" stroke={colors.muted} strokeWidth={4} />
        ) : (
          <path d={`M ${x2 - 10} ${y2 - 14} L ${x2} ${y2} L ${x2 + 10} ${y2 - 14}`} fill="none" stroke={colors.muted} strokeWidth={4} />
        )}
        {label ? (
          <text
            x={horizontal ? (x1 + x2) / 2 : x1 + 18}
            y={horizontal ? y1 - 24 : (y1 + y2) / 2 + 10}
            fill={labelColor}
            fontSize={28}
            fontWeight={700}
            fontFamily={fonts.sans}
            textAnchor={horizontal ? 'middle' : 'start'}
          >
            {label}
          </text>
        ) : null}
      </g>
    );
  };

  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Receipts <span style={{ color: colors.muted }}>→</span> spreadsheet
      </Appear>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: 1680, height: 760, marginTop: 80 }}>
          <svg width={1680} height={760} style={{ position: 'absolute', inset: 0 }}>
            {arrow(W, 365, 350, 365, ats[1])}
            {arrow(350 + W, 365, 700, 365, ats[2])}
            {arrow(700 + W, 365, 1050, 365, ats[3])}
            {arrow(1050 + W / 2, 300 + H, 1050 + W / 2, 580, ats[4], 'no', colors.warning)}
            {arrow(1050 + W, 365, 1400, 365, ats[5], 'yes', colors.success)}
          </svg>
          {boxes.map((b, i) => {
            const p = enter(frame, fps, ats[i]);
            const c = b.tone === 'ai' ? colors.ai : colors.human;
            const g = b.tone === 'ai' ? modelGlow : engGlow;
            return (
              <div
                key={b.label}
                style={{
                  position: 'absolute',
                  left: b.x,
                  top: b.y,
                  width: W,
                  height: H,
                  opacity: p * (b.tone === 'ai' ? 1 - engGlow * 0.4 : 1),
                  translate: `0px ${(1 - p) * 10}px`,
                  borderRadius: b.decision ? 65 : 18,
                  border: `3px ${b.decision ? 'dashed' : 'solid'} ${c}`,
                  background: `${c}${g > 0.5 ? '40' : '1A'}`,
                  boxShadow: `0 0 ${50 * g}px ${c}88`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  fontSize: 32,
                  fontWeight: 700,
                }}
              >
                {b.label}
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 0, top: 80, display: 'flex', gap: 40 }}>
            <Appear at={modelAt} outAt={engAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.ai }}>
              The model is one step.
            </Appear>
            <Appear at={engAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
              The engineering is everything around it.
            </Appear>
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const HAND_LINES = ['function total(items) {', '  let sum = 0;', '  for (const i of items)', '    sum += i.price;', '  return sum;', '}'];

/** Scene 15 · Before: typing every line. Now: directing an agent and reviewing. */
export const S15: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const agentsAt = beat(scene, 'Coding agents like');
  const roles = [
    { label: 'Planning', at: 'planning, reviewing' },
    { label: 'Reviewing', at: 'reviewing, testing' },
    { label: 'Testing', at: 'testing, and deciding' },
    { label: 'Deciding what ships', at: 'deciding what ships' },
  ];
  const fastAt = beat(scene, 'The AI writes fast');
  const youAt = beat(scene, 'You make sure');
  // Typing by hand: one character every few frames, slow on purpose.
  const handChars = Math.floor(frame / 3);
  let left = handChars;
  const shown = HAND_LINES.map((l) => {
    const t = Math.max(0, Math.min(l.length, left));
    left -= l.length;
    return l.slice(0, t);
  });
  const right = enter(frame, fps, agentsAt);
  const highlight = ramp(frame, youAt, 12);
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'stretch', gap: 40 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, opacity: 1 - right * 0.45 }}>
          <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600, letterSpacing: '0.12em' }}>BEFORE</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
            <Figure size={80} color={colors.muted} />
            <div style={{ width: 600, minHeight: 300, borderRadius: 16, background: '#0E1530', border: `2px solid ${colors.line}`, padding: 24, fontFamily: fonts.mono, fontSize: 26, lineHeight: 1.6 }}>
              {shown.map((l, i) => (
                <div key={i} style={{ whiteSpace: 'pre', minHeight: 26 * 1.6 }}>
                  {l}
                </div>
              ))}
            </div>
          </div>
          <div style={{ fontSize: type.body, fontWeight: 600, color: colors.muted }}>Typing every line</div>
        </div>
        <div style={{ width: 3, background: colors.line, opacity: right, margin: '40px 0' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, opacity: right }}>
          <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600, letterSpacing: '0.12em' }}>NOW</div>
          {frame >= agentsAt ? (
            <CodePanel
              title="agent at work"
              width={720}
              delay={agentsAt}
              charsPerSecond={70}
              lines={['// added: upload screen', '// added: totals check', '// added: tests', '// updated: spreadsheet export']}
            />
          ) : null}
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <div style={{ padding: 10, borderRadius: '50%', boxShadow: `0 0 ${50 * highlight}px ${colors.human}AA`, background: `rgba(255,181,71,${0.15 * highlight})` }}>
              <Figure size={70} color={colors.human} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, width: 560 }}>
              {roles.map((r) => (
                <Appear key={r.label} at={beat(scene, r.at)}>
                  <div style={{ padding: '10px 20px', borderRadius: 999, border: `2px solid ${colors.human}`, background: `${colors.human}22`, fontSize: 26, fontWeight: 600 }}>{r.label}</div>
                </Appear>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 30, height: 50, fontSize: type.body, fontWeight: 700 }}>
            <Appear at={fastAt}>
              <span style={{ color: colors.ai }}>AI writes fast.</span>
            </Appear>
            <Appear at={youAt}>
              <span style={{ color: colors.human }}>You keep it right.</span>
            </Appear>
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 16 · No PhD needed; five skills, with clear writing highlighted. */
export const S16: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const noAt = beat(scene, 'No');
  const helpsAt = beat(scene, 'What helps most');
  const clearAt = beat(scene, "If you've ever explained");
  const lift = ramp(frame, helpsAt - 6, 15);
  const skills = [
    { label: 'Programming basics', at: 'basic programming' },
    { label: 'APIs', at: 'understanding APIs' },
    { label: 'Clear writing', at: 'writing clear instructions' },
    { label: 'Testing mindset', at: 'a testing mindset' },
    { label: 'Product sense', at: 'knowing what problem' },
  ];
  const glow = ramp(frame, clearAt, 12);
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50, translate: `0px ${interpolate(lift, [0, 1], [0, -260])}px`, scale: interpolate(lift, [0, 1], [1, 0.7]) }}>
          <Appear at={0} style={{ fontSize: 120, fontWeight: 700 }}>
            Need a PhD?
          </Appear>
          <Appear at={noAt}>
            <div style={{ padding: '10px 40px', borderRadius: 20, border: `5px solid ${colors.human}`, color: colors.human, fontSize: 110, fontWeight: 700, rotate: '-4deg' }}>No.</div>
          </Appear>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', top: 140 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 26, width: 1500 }}>
          {skills.map((sk) => {
            const isClear = sk.label === 'Clear writing';
            return (
              <Appear key={sk.label} at={beat(scene, sk.at)}>
                <div
                  style={{
                    padding: '24px 40px',
                    borderRadius: 999,
                    border: `3px solid ${isClear && glow > 0.5 ? colors.human : colors.line}`,
                    background: isClear ? `rgba(255,181,71,${0.08 + 0.25 * glow})` : colors.bgRaised,
                    boxShadow: isClear ? `0 0 ${60 * glow}px ${colors.human}88` : 'none',
                    fontSize: type.body + 4,
                    fontWeight: 600,
                  }}
                >
                  {sk.label}
                </div>
              </Appear>
            );
          })}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 17 · Recap: the car with its six parts, then the one-sentence definition. */
export const S17: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const sentenceAt = beat(scene, 'And in one sentence');
  const carOut = interpolate(frame, [sentenceAt - 8, sentenceAt], [1, 0], clamp);
  const parts = [
    { label: 'Instructions', at: 'instructions, context' },
    { label: 'Context and data', at: 'context, tools' },
    { label: 'Tools', at: 'tools, evals' },
    { label: 'Evals', at: 'evals, guardrails' },
    { label: 'Guardrails', at: 'guardrails, and' },
    { label: 'Interface', at: 'the interface' },
  ];
  return (
    <Backdrop>
      {carOut > 0 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: carOut }}>
          <CarSystem
            outlineAt={beat(scene, 'The six parts are the car')}
            coreLabel="The engine (the model)"
            parts={parts.map((p) => ({ label: p.label, at: beat(scene, p.at) }))}
          />
        </AbsoluteFill>
      ) : null}
      {frame >= sentenceAt ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Appear at={sentenceAt} style={{ fontSize: type.label, color: colors.muted, fontWeight: 600, letterSpacing: '0.12em', marginBottom: 30 }}>
            IN ONE SENTENCE
          </Appear>
          <Callout typed delay={sentenceAt} charsPerSecond={24} text="AI engineering is building reliable, useful products around AI models, and using AI tools to build them faster." />
        </AbsoluteFill>
      ) : null}
    </Backdrop>
  );
};

/** Scene 18 · Outro: Video 2 is published now, so its card shows its thumbnail. */
export const S18: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro heading="Up next" cards={[{ title: 'How I Build Apps With AI', image: 'thumbs/thumb-02.png' }]} subscribeLine="Subscribe so you don't miss it" />
    </AbsoluteFill>
  </Backdrop>
);
