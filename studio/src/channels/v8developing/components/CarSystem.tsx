import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, scaleFor, type } from '../theme';

export type CarPart = { label: string; at: number };

type Props = {
  /** Amber parts that snap on at the given frames (relative to this component). */
  parts: CarPart[];
  /** Frame at which the car outline draws around the core. */
  outlineAt: number;
  coreLabel?: string;
  delay?: number;
  /** Overall size factor; defaults to the frame's width scale. */
  scale?: number;
  /** Label size in px, independent of scale (for small renders such as Shorts). */
  labelSize?: number;
};

// Part label positions around the car, as fractions of the drawing (x, y).
const SPOTS: [number, number][] = [
  [0.2, 0.08],
  [0.8, 0.08],
  [0.08, 0.86],
  [0.92, 0.86],
  [0.5, 0.97],
  [0.5, 0.02],
];

/**
 * The engine-and-car metaphor: the blue core (the model) with an amber car built
 * around it, part by part.
 */
export const CarSystem: React.FC<Props> = ({ parts, outlineAt, coreLabel = 'The model', delay = 0, scale, labelSize }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scale ?? scaleFor(width);
  const label = labelSize ?? type.label * s;
  const W = 1200 * s;
  const H = 620 * s;
  const coreP = enter(frame, fps, delay, 18);
  const draw = interpolate(frame, [outlineAt, outlineAt + 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const glow = 0.75 + 0.25 * Math.sin((frame / fps) * Math.PI * 0.6);
  const core = 170 * s;

  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <svg width={W} height={H} viewBox="0 0 1200 620" style={{ position: 'absolute', inset: 0 }}>
        {/* Car body: a plain side-on silhouette, drawn on with a stroke. */}
        <path
          d="M150 430 L150 360 Q160 320 230 310 L380 300 L480 200 Q510 170 560 170 L760 170 Q810 170 840 200 L950 300 L1010 310 Q1060 320 1060 370 L1060 430 Z"
          fill={`rgba(255,181,71,${0.06 * draw})`}
          stroke={colors.human}
          strokeWidth={8}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
        {[340, 880].map((cx) => (
          <g key={cx} opacity={draw}>
            <circle cx={cx} cy={440} r={70} fill={colors.bg} stroke={colors.human} strokeWidth={8} />
            <circle cx={cx} cy={440} r={22} fill={colors.human} opacity={0.6} />
          </g>
        ))}
      </svg>
      {/* The engine: the glowing core, sitting inside the car body. */}
      <div
        style={{
          position: 'absolute',
          left: W * 0.5 - core / 2,
          top: H * 0.48 - core / 2,
          width: core,
          height: core,
          borderRadius: '50%',
          opacity: coreP,
          background: `radial-gradient(circle at 40% 38%, #CFE0FF 0%, ${colors.ai} 38%, #1D3F8F 100%)`,
          boxShadow: `0 0 ${80 * glow * s}px ${26 * glow * s}px ${colors.ai}66`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: H * 0.17,
          textAlign: 'center',
          color: colors.ai,
          fontWeight: 600,
          fontSize: label,
          opacity: coreP,
        }}
      >
        {coreLabel}
      </div>
      {parts.map((part, i) => {
        const p = enter(frame, fps, part.at);
        const [x, y] = SPOTS[i % SPOTS.length];
        return (
          <div
            key={part.label}
            style={{
              ...enterStyle(p),
              position: 'absolute',
              left: W * x,
              top: H * y,
              translate: `-50% calc(-50% + ${(1 - p) * 10}px)`,
              padding: `${12 * s}px ${24 * s}px`,
              borderRadius: 14 * s,
              border: `3px solid ${colors.human}`,
              background: 'rgba(18, 26, 51, 0.95)',
              color: colors.human,
              fontSize: label,
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            {part.label}
          </div>
        );
      })}
    </div>
  );
};
