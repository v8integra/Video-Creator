import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, scaleFor, type } from '../theme';

type Props = {
  /** Labels for the amber parts around the core, in order (up to six). */
  slots?: string[];
  /**
   * Frame (relative to this component) at which each slot fills. Use a negative
   * frame for a slot that is already filled when the scene starts.
   */
  fillAt?: number[];
  /** Index (or indexes) of the slot being talked about; they get a stronger glow. */
  highlight?: number | number[];
  /** Label under the core. */
  coreLabel?: string;
  /** Overall height in px at 1920 wide. 820 is full size; everything scales with it. */
  size?: number;
  /** Frame the core appears. Negative = already on screen. */
  delay?: number;
};

/**
 * The series' recurring image: the AI model as a glowing blue core, with the
 * amber "system" an AI engineer builds around it.
 */
export const CoreSystem: React.FC<Props> = ({ slots = [], fillAt = [], highlight, coreLabel = 'Model', size = 820, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = scaleFor(width) * (size / 820);
  const box = 820 * k;
  const core = 190 * k;
  const p = enter(frame, fps, delay, 18);
  // A slow, gentle breathing glow. It never spins or bounces.
  const glow = 0.75 + 0.25 * Math.sin((frame / fps) * Math.PI * 0.6);

  return (
    <div style={{ position: 'relative', width: box * 1.5, height: box }}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: core,
          height: core,
          marginLeft: -core / 2,
          marginTop: -core / 2,
          borderRadius: '50%',
          opacity: p,
          scale: interpolate(p, [0, 1], [0.9, 1]),
          background: `radial-gradient(circle at 40% 38%, #CFE0FF 0%, ${colors.ai} 38%, #1D3F8F 100%)`,
          boxShadow: `0 0 ${90 * glow * k}px ${30 * glow * k}px ${colors.ai}66, 0 0 ${200 * k}px ${colors.ai}33`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `calc(50% + ${core / 2 + 18 * k}px)`,
          textAlign: 'center',
          fontSize: type.label * k * 1.1,
          fontWeight: 600,
          color: colors.ai,
          opacity: p,
        }}
      >
        {coreLabel}
      </div>
      {slots.map((label, i) => {
        const angle = (-90 + (360 / slots.length) * i) * (Math.PI / 180);
        const x = Math.cos(angle) * box * 0.62;
        const y = Math.sin(angle) * box * 0.4;
        const appear = enter(frame, fps, delay + 10 + i * 4);
        const at = fillAt[i];
        const filled = at === undefined ? 0 : enter(frame, fps, at);
        const on = filled > 0.5;
        const lit = (Array.isArray(highlight) ? highlight.includes(i) : highlight === i) && on;
        return (
          <div
            key={i}
            style={{
              ...enterStyle(appear),
              position: 'absolute',
              left: `calc(50% + ${x}px)`,
              top: `calc(50% + ${y}px)`,
              translate: `-50% calc(-50% + ${(1 - appear) * 10}px)`,
              width: 300 * k,
              minHeight: 96 * k,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14 * k,
              padding: `${14 * k}px ${20 * k}px`,
              borderRadius: 16 * k,
              border: `${Math.max(2, 3 * k)}px ${on ? 'solid' : 'dashed'} ${on ? colors.human : colors.muted}`,
              background: `rgba(255, 181, 71, ${(lit ? 0.3 : 0.16) * filled})`,
              boxShadow: lit ? `0 0 ${50 * k}px ${colors.human}88` : on ? `0 0 ${24 * k}px ${colors.human}33` : 'none',
              fontSize: type.label * k * 1.15,
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            <span style={{ color: on ? colors.human : colors.muted }}>{i + 1}</span>
            <span style={{ opacity: filled, color: colors.text }}>{label}</span>
          </div>
        );
      })}
    </div>
  );
};

export const SIX_PARTS = ['Instructions', 'Context and data', 'Tools', 'Evals', 'Guardrails, cost, speed', 'Interface'];
