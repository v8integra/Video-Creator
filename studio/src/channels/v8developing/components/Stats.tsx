import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ramp } from './Appear';
import { colors, enter, enterStyle, fonts } from '../theme';

/** Small muted tag naming where a number comes from. Every data visual gets one. */
export const SourceTag: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 14px', borderRadius: 8, border: `1.5px solid ${colors.line}`, color: colors.muted, fontSize: 22, fontWeight: 600, letterSpacing: '0.02em', ...style }}>
    <span style={{ fontSize: 16, letterSpacing: '0.14em' }}>SOURCE</span>
    {text}
  </div>
);

type StatProps = {
  value: string;
  label: string;
  source?: string;
  color?: string;
  delay?: number;
  size?: number;
  width?: number;
};

/** A big number, what it means, and its source. */
export const StatCard: React.FC<StatProps> = ({ value, label, source, color = colors.human, delay = 0, size = 96, width }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, delay);
  if (frame < delay - 1) return null;
  return (
    <div style={{ ...enterStyle(p), width, padding: '26px 34px', borderRadius: 22, background: colors.bgRaised, border: `2px solid ${colors.line}`, borderLeft: `8px solid ${color}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontSize: size, fontWeight: 700, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ fontSize: Math.max(28, size * 0.36), lineHeight: 1.25 }}>{label}</div>
      {source ? <SourceTag text={source} style={{ alignSelf: 'flex-start', marginTop: 6 }} /> : null}
    </div>
  );
};

export type Point = {
  /** 0..1 across the chart. */
  x: number;
  value: number;
  /** Label shown at the point once drawn. */
  label?: string;
  /** Draws the segment leading to this point dashed (a simplified shape, not data). */
  dashed?: boolean;
  /** Segment color leading to this point. */
  color?: string;
  /** Hide the dot (for shape-only points). */
  noDot?: boolean;
  labelBelow?: boolean;
};

type ChartProps = {
  points: Point[];
  width: number;
  height: number;
  min: number;
  max: number;
  /** Frame at which drawing starts and how long it takes, left to right. */
  drawAt: number;
  drawFrames?: number;
  /** A horizontal reference line, e.g. 100 for "Feb 2020 = 100". */
  baseline?: { value: number; label: string };
  xLabels?: { x: number; text: string }[];
  stroke?: number;
};

/** A line chart that draws in left to right. Only plots the points it's given. */
export const LineChart: React.FC<ChartProps> = ({ points, width, height, min, max, drawAt, drawFrames = 60, baseline, xLabels = [], stroke = 6 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [drawAt, drawAt + drawFrames], [0, 1], clamp);
  const X = (x: number) => 40 + x * (width - 80);
  const Y = (v: number) => 30 + (1 - (v - min) / (max - min)) * (height - 90);
  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      {baseline ? (
        <g>
          <line x1={X(0)} x2={X(1)} y1={Y(baseline.value)} y2={Y(baseline.value)} stroke={colors.muted} strokeWidth={2} strokeDasharray="6 10" opacity={0.6} />
          <text x={X(1)} y={Y(baseline.value) - 12} fill={colors.muted} fontSize={24} textAnchor="end" fontFamily={fonts.sans}>
            {baseline.label}
          </text>
        </g>
      ) : null}
      <line x1={X(0)} x2={X(1)} y1={height - 60} y2={height - 60} stroke={colors.line} strokeWidth={2} />
      {xLabels.map((l) => (
        <text key={l.text} x={X(l.x)} y={height - 22} fill={colors.muted} fontSize={24} textAnchor="middle" fontFamily={fonts.sans}>
          {l.text}
        </text>
      ))}
      {points.slice(1).map((p, i) => {
        const a = points[i];
        // Each segment draws during its share of the progress.
        const t = interpolate(progress, [a.x, p.x], [0, 1], clamp);
        if (t <= 0) return null;
        const x2 = X(a.x) + (X(p.x) - X(a.x)) * t;
        const y2 = Y(a.value) + (Y(p.value) - Y(a.value)) * t;
        return (
          <line key={i} x1={X(a.x)} y1={Y(a.value)} x2={x2} y2={y2} stroke={p.color ?? colors.ai} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={p.dashed ? '4 16' : undefined} opacity={p.dashed ? 0.75 : 1} />
        );
      })}
      {points.map((p, i) => {
        const shown = progress >= p.x - 0.001;
        if (!shown || p.noDot) return null;
        const o = ramp(frame, drawAt + p.x * drawFrames, 8);
        return (
          <g key={i} opacity={o}>
            <circle cx={X(p.x)} cy={Y(p.value)} r={11} fill={colors.bg} stroke={p.color ?? colors.ai} strokeWidth={5} />
            {p.label ? (
              <text x={X(p.x)} y={Y(p.value) + (p.labelBelow ? 52 : -24)} fill={colors.text} fontSize={28} fontWeight={700} textAnchor="middle" fontFamily={fonts.sans}>
                {p.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

type Bar = { label: string; value: number; text: string; color?: string; striped?: boolean };

/** Vertical bars that grow up together, with values on top. */
export const BarChart: React.FC<{ bars: Bar[]; width: number; height: number; max: number; growAt: number; highlight?: number[] }> = ({ bars, width, height, max, growAt, highlight }) => {
  const frame = useCurrentFrame();
  const slot = width / bars.length;
  const barW = slot * 0.56;
  const plotH = height - 70;
  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <defs>
        <pattern id="stripes" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="16" height="16" fill={`${colors.human}55`} />
          <line x1="0" y1="0" x2="0" y2="16" stroke={colors.human} strokeWidth="8" />
        </pattern>
      </defs>
      <line x1={0} x2={width} y1={plotH} y2={plotH} stroke={colors.line} strokeWidth={2} />
      {bars.map((b, i) => {
        const g = interpolate(frame, [growAt + i * 5, growAt + i * 5 + 24], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) * (1 - t) });
        const h = (b.value / max) * (plotH - 50) * g;
        const x = i * slot + (slot - barW) / 2;
        const dim = highlight && !highlight.includes(i) ? 0.35 : 1;
        const col = b.color ?? colors.muted;
        return (
          <g key={b.label} opacity={dim}>
            <rect x={x} y={plotH - h} width={barW} height={h} rx={10} fill={b.striped ? 'url(#stripes)' : `${col}55`} stroke={col} strokeWidth={3} />
            <text x={x + barW / 2} y={plotH - h - 16} fill={colors.text} fontSize={34} fontWeight={700} textAnchor="middle" fontFamily={fonts.sans} opacity={g}>
              {b.text}
            </text>
            <text x={x + barW / 2} y={plotH + 44} fill={colors.muted} fontSize={28} fontWeight={600} textAnchor="middle" fontFamily={fonts.sans}>
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
