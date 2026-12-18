import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { enter, enterStyle } from '../theme';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type Props = {
  /** Frame (in the scene's timeline) at which it springs in. */
  at: number;
  /** Optional frame at which it fades out. */
  outAt?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/** Wraps anything in the house entrance (and an optional fade-out). */
export const Appear: React.FC<Props> = ({ at, outAt, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, at);
  const out = outAt === undefined ? 1 : interpolate(frame, [outAt, outAt + 10], [1, 0], clamp);
  if (frame < at - 1 || out === 0) return null;
  return <div style={{ ...style, ...enterStyle(p), opacity: p * out }}>{children}</div>;
};

/** 0 → 1 over `len` frames starting at `at`. */
export const ramp = (frame: number, at: number, len = 12) => interpolate(frame, [at, at + len], [0, 1], clamp);
