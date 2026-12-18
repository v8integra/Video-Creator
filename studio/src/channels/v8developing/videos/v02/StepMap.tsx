import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../../components/Backdrop';
import type { TimedScene } from '../../script/load';
import { colors, enter, type } from '../../theme';
import { Appear, clamp } from '../../components/Appear';

export const STEPS = ['Pick a real problem', 'Write a plan', 'Set up context', 'Build a slice', 'Review', 'Test', 'Ship it', 'Learn and update'];
/** Zero-based indexes of the loop: build, review, test (then save). */
export const LOOP: [number, number] = [3, 5];

type Props = {
  /** Step being talked about (zero-based). Others dim. */
  active?: number;
  /** Light every step (the recap). */
  allLit?: boolean;
  /** Frame each step appears at; omit for "already on screen". */
  appearAt?: number[];
  /** Frame the loop arrow draws in. */
  loopAt?: number;
  compact?: boolean;
};

/** The eight-step workflow as a row of boxes, with the build–review–test loop drawn underneath. */
export const StepMap: React.FC<Props> = ({ active, allLit = false, appearAt, loopAt = -30, compact = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = compact ? 180 : 190;
  const H = compact ? 84 : 128;
  const gap = compact ? 36 : 28;
  const font = compact ? 21 : 27;
  const total = STEPS.length * W + (STEPS.length - 1) * gap;
  const loopDraw = interpolate(frame, [loopAt, loopAt + 24], [0, 1], clamp);
  const inLoop = active !== undefined && active >= LOOP[0] && active <= LOOP[1];
  const x = (i: number) => i * (W + gap);
  const lx1 = x(LOOP[1]) + W / 2;
  const lx0 = x(LOOP[0]) + W / 2;
  const loopH = compact ? 44 : 70;

  return (
    <div style={{ position: 'relative', width: total, height: H + loopH + 10 }}>
      {STEPS.map((label, i) => {
        const p = appearAt ? enter(frame, fps, appearAt[i]) : 1;
        const isActive = active === i;
        const lit = allLit || isActive || active === undefined;
        const c = i >= LOOP[0] && i <= LOOP[1] ? colors.human : colors.text;
        return (
          <div key={label}>
            {i > 0 ? <div style={{ position: 'absolute', left: x(i) - gap, top: H / 2 - 2, width: gap, height: 4, background: colors.line, opacity: p }} /> : null}
            <div
              style={{
                position: 'absolute',
                left: x(i),
                top: 0,
                width: W,
                height: H,
                opacity: p * (lit ? 1 : 0.38),
                translate: `0px ${(1 - p) * 10}px`,
                borderRadius: 16,
                border: `3px solid ${isActive || allLit ? colors.human : colors.line}`,
                background: isActive ? 'rgba(255,181,71,0.24)' : allLit ? 'rgba(255,181,71,0.12)' : colors.bgRaised,
                boxShadow: isActive ? `0 0 40px ${colors.human}77` : 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: compact ? 2 : 8,
                textAlign: 'center',
                padding: 10,
              }}
            >
              <span style={{ fontSize: font + 4, fontWeight: 700, color: c === colors.human || isActive ? colors.human : colors.muted }}>{i + 1}</span>
              <span style={{ fontSize: font, fontWeight: 600, lineHeight: 1.15 }}>{label}</span>
            </div>
          </div>
        );
      })}
      <svg width={total} height={loopH + 10} style={{ position: 'absolute', left: 0, top: H, opacity: loopDraw * (active === undefined || allLit || inLoop ? 1 : 0.4) }}>
        <path
          d={`M ${lx1} 4 V ${loopH - 8} H ${lx0} V 10`}
          fill="none"
          stroke={colors.human}
          strokeWidth={4}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - loopDraw}
        />
        <path d={`M ${lx0 - 10} 18 L ${lx0} 4 L ${lx0 + 10} 18`} fill="none" stroke={colors.human} strokeWidth={4} opacity={loopDraw} />
        <text x={(lx0 + lx1) / 2} y={loopH - 16} fill={colors.human} fontSize={compact ? 20 : 26} fontWeight={700} textAnchor="middle" fontFamily="inherit">
          loop · then save
        </text>
      </svg>
    </div>
  );
};

/** Layout for a step scene: the compact map across the top, a big step heading, then the detail. */
export const StepScene: React.FC<{ scene: TimedScene; step: number; children: React.ReactNode }> = ({ step, children }) => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <StepMap compact active={step} />
    </AbsoluteFill>
    {/* AbsoluteFill forces height: 100%, so set the box explicitly or it runs off the bottom. */}
    <AbsoluteFill style={{ top: 170, bottom: 0, height: 'auto', flexDirection: 'column', gap: 28 }}>
      <Appear at={2} style={{ display: 'flex', alignItems: 'baseline', gap: 20, fontSize: type.title, fontWeight: 700 }}>
        <span style={{ color: colors.human }}>Step {step + 1}</span>
        <span>{STEPS[step]}</span>
      </Appear>
      <div style={{ flex: 1, position: 'relative' }}>{children}</div>
    </AbsoluteFill>
  </Backdrop>
);
