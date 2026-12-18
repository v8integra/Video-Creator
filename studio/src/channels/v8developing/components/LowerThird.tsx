import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, safe, scaleFor, type } from '../theme';

type Props = {
  /** For example "Part 2 · The loop". */
  label: string;
  delay?: number;
  /** How long it stays up before fading, in seconds. */
  holdSeconds?: number;
};

/** A section label in the lower-left corner. Fades itself out after `holdSeconds`. */
export const LowerThird: React.FC<Props> = ({ label, delay = 0, holdSeconds = 4 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(width);
  const p = enter(frame, fps, delay);
  const outStart = delay + holdSeconds * fps;
  const out = interpolate(frame, [outStart, outStart + 12], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'flex-start', padding: safe.long * s, pointerEvents: 'none' }}>
      <div
        style={{
          ...enterStyle(p),
          opacity: p * out,
          display: 'flex',
          alignItems: 'center',
          gap: 18 * s,
          padding: `${16 * s}px ${28 * s}px`,
          borderRadius: 14 * s,
          background: 'rgba(18, 26, 51, 0.92)',
          border: `2px solid ${colors.line}`,
          fontSize: type.label * s,
          fontWeight: 600,
        }}
      >
        <div style={{ width: 6 * s, height: 34 * s, borderRadius: 3, background: colors.human }} />
        {label}
      </div>
    </AbsoluteFill>
  );
};
