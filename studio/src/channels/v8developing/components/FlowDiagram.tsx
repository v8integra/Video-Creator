import { Fragment } from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, scaleFor, Tone, toneColor, type } from '../theme';

export type FlowStep = {
  label: string;
  tone?: Tone;
  /** Draw this step as a diamond-ish decision box. */
  decision?: boolean;
};

type Props = {
  steps: FlowStep[];
  /** Frames between each step appearing. */
  stepEvery?: number;
  delay?: number;
  /** Index of a step to light up; the others dim. */
  highlight?: number;
  /** Draw a return arrow under steps [from, to] (inclusive, zero-based). */
  loop?: [number, number];
  boxWidth?: number;
};

/** Boxes and arrows that appear one step at a time, left to right. */
export const FlowDiagram: React.FC<Props> = ({ steps, stepEvery = 15, delay = 0, highlight, loop, boxWidth = 260 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(width);
  const gap = 64 * s;
  const w = boxWidth * s;

  const loopStart = delay + steps.length * stepEvery;
  const loopDraw = interpolate(frame, [loopStart, loopStart + 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
        {steps.map((step, i) => {
          const p = enter(frame, fps, delay + i * stepEvery);
          const c = toneColor(step.tone ?? 'human');
          const lit = highlight === undefined || highlight === i;
          const arrow = interpolate(frame, [delay + i * stepEvery + 6, delay + i * stepEvery + 16], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <Fragment key={i}>
              {i > 0 ? (
                <div style={{ width: gap, height: 4 * s, position: 'relative' }}>
                  <div style={{ position: 'absolute', inset: 0, width: `${arrow * 100}%`, background: colors.muted, borderRadius: 2 }} />
                  <div
                    style={{
                      position: 'absolute',
                      right: -2 * s,
                      top: -8 * s,
                      opacity: arrow,
                      width: 0,
                      height: 0,
                      borderTop: `${10 * s}px solid transparent`,
                      borderBottom: `${10 * s}px solid transparent`,
                      borderLeft: `${14 * s}px solid ${colors.muted}`,
                    }}
                  />
                </div>
              ) : null}
              <div
                style={{
                  ...enterStyle(p),
                  opacity: p * (lit ? 1 : 0.35),
                  width: w,
                  minHeight: 130 * s,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: 20 * s,
                  borderRadius: step.decision ? 60 * s : 18 * s,
                  border: `3px ${step.decision ? 'dashed' : 'solid'} ${c}`,
                  background: `${c}1A`,
                  boxShadow: highlight === i ? `0 0 40px ${c}66` : 'none',
                  fontSize: type.label * s,
                  fontWeight: 600,
                  lineHeight: 1.25,
                }}
              >
                {step.label}
              </div>
            </Fragment>
          );
        })}
      </div>
      {loop ? (
        <svg
          width={(loop[1] - loop[0]) * (w + gap) + w}
          height={70 * s}
          style={{ marginLeft: (loop[0] + loop[1] - (steps.length - 1)) * (w + gap), opacity: loopDraw }}
        >
          <path
            d={`M ${(loop[1] - loop[0]) * (w + gap) + w / 2} 4 V ${50 * s} H ${w / 2} V 14`}
            fill="none"
            stroke={colors.human}
            strokeWidth={4 * s}
            strokeDasharray="1000"
            strokeDashoffset={1000 * (1 - loopDraw)}
          />
          <path d={`M ${w / 2 - 12 * s} ${20 * s} L ${w / 2} 4 L ${w / 2 + 12 * s} ${20 * s}`} fill="none" stroke={colors.human} strokeWidth={4 * s} />
        </svg>
      ) : null}
    </div>
  );
};
