import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ramp } from '../../components/Appear';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Fade } from '../v07/Roadmap';

/** This video's accent: lime. */
export const LIME = '#A3E635';
export const EXAMPLE = 'Example';
export const EXAMPLE_OUT = 'Example output';
export const ILLUSTRATION = 'Illustration, not measured data';
export const SRC = {
  so: 'Stack Overflow Developer Survey 2026 · all respondents',
  metr: 'METR, July 2025',
  metr26: 'METR update, Feb 2026',
} as const;

/** Stack Overflow Developer Survey 2026, AI section (checked 2026-12-02; see the brief's "Data"). */
export const SO = {
  useAtWork: 83,
  twoHoursPlus: 55,
  writeFamiliar: 69.3,
  debug: 63.8,
  tests: 58.1,
  review: 40.5,
  production: 19.9,
  productionNoPlan: 36.0,
  trustVerify: 48.0,
  trustImportant: 6.6,
  runLocally: 76.5,
  inspectTests: 53.0,
} as const;

export const CHANGES = ['Describe', 'Review', 'Check', 'Measure', 'Small changes'] as const;

/** The change rail: 5 changes. `active` is outlined; changes up to `done` are filled lime; `tickAt[i]` fills change i+1 from that frame. */
export const ChangeRail: React.FC<{ active?: number; done?: number; tickAt?: number[]; width?: number; size?: number }> = ({ active = 0, done = 0, tickAt = [], width = 1640, size = 22 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, display: 'flex', gap: 8 }}>
      {CHANGES.map((s, i) => {
        const n = i + 1;
        const lit = n <= done || (tickAt[i] !== undefined && frame >= tickAt[i]) || (n === active && frame >= 6);
        const on = n === active || lit;
        return (
          <div key={s} style={{ flex: 1, height: size * 2.2, borderRadius: 12, border: `3px solid ${on ? LIME : colors.line}`, background: lit ? `${LIME}33` : colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, color: on ? colors.text : colors.muted }}>
            {`${n} ${s}`}
          </div>
        );
      })}
    </div>
  );
};

/** Content area between the header and the change rail. */
export const MID = { top: 100, bottom: 70 } as const;

/** The change rail pinned to the bottom of a long-video scene. */
export const RailBottom: React.FC<{ active: number }> = ({ active }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center' }}>
    <ChangeRail active={active} done={active - 1} />
  </div>
);

/** "CHANGE 2 · You read more code than you write". */
export const Header: React.FC<{ kicker: string; title: string; color?: string }> = ({ kicker, title, color = LIME }) => (
  <Fade at={0} style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color }}>{kicker}</div>
    <div style={{ fontSize: 60, fontWeight: 700 }}>{title}</div>
  </Fade>
);

export const SEGMENTS = ['Understand', 'Design', 'Write', 'Review', 'Test', 'Ship'] as const;
export type Seg = (typeof SEGMENTS)[number];
export type Weights = Record<Seg, number>;

/** The workday bar's shapes. Illustrative only: never drawn as data. */
export const DAY_START: Weights = { Understand: 1, Design: 1, Write: 4, Review: 1, Test: 1, Ship: 1 };
export const DAY_DESCRIBE: Weights = { ...DAY_START, Understand: 1.8, Write: 3 };
export const DAY_REVIEW: Weights = { ...DAY_DESCRIBE, Write: 2.2, Review: 2.2 };
export const DAY_TEST: Weights = { ...DAY_REVIEW, Write: 1.4, Test: 2 };
export const DAY_END: Weights = { Understand: 1.8, Design: 1.4, Write: 1.2, Review: 2.2, Test: 2, Ship: 1.4 };

/**
 * The workday bar: six labelled segments whose widths move from `from` to `to` over 24 frames starting at `at`.
 * `lime` segments light lime; `amber` segments are outlined amber ("still yours"). Always carries the illustration tag.
 */
export const WorkdayBar: React.FC<{ from: Weights; to?: Weights; at?: number; lime?: Seg[]; amber?: Seg[]; width?: number; height?: number; size?: number; tag?: boolean }> = ({
  from,
  to = from,
  at = 0,
  lime = [],
  amber = [],
  width = 1500,
  height = 96,
  size = 28,
  tag = true,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 24], [0, 1], clamp);
  const w = SEGMENTS.map((s) => from[s] + (to[s] - from[s]) * p);
  const total = w.reduce((a, b) => a + b, 0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
      <div style={{ width, height, display: 'flex', gap: 6 }}>
        {SEGMENTS.map((s, i) => {
          const isLime = lime.includes(s) && frame >= at;
          const isAmber = amber.includes(s) || (s === 'Write' && !isLime && amber.length === 0);
          const c = isLime ? LIME : isAmber ? colors.human : colors.muted;
          return (
            <div key={s} style={{ width: `${(w[i] / total) * 100}%`, borderRadius: 12, border: `3px solid ${c}`, background: `${c}${isLime ? '40' : '22'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', fontSize: size, fontWeight: 800, color: isLime || isAmber ? colors.text : colors.muted, whiteSpace: 'nowrap' }}>
              {s}
            </div>
          );
        })}
      </div>
      {tag ? <Tag text={ILLUSTRATION} style={{ fontSize: 16 }} /> : null}
    </div>
  );
};

/** A vertical bar with its value on top (felt vs measured, shorts). Grows from `at`. */
export const VBar: React.FC<{ value: number; max: number; text: string; label: string; color: string; at: number; height?: number; width?: number; size?: number }> = ({ value, max, text, label, color, at, height = 420, width = 200, size = 40 }) => {
  const frame = useCurrentFrame();
  const g = ramp(frame, at, 20);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: ramp(frame, at, 4) }}>
      <div style={{ fontSize: size, fontWeight: 800, color, opacity: g, fontVariantNumeric: 'tabular-nums' }}>{text}</div>
      <div style={{ height, width, display: 'flex', alignItems: 'flex-end' }}>
        <div style={{ width: '100%', height: `${(value / max) * 100 * g}%`, borderRadius: 12, background: `${color}55`, border: `4px solid ${color}` }} />
      </div>
      <div style={{ fontSize: size * 0.7, fontWeight: 700, textAlign: 'center', maxWidth: width + 120 }}>{label}</div>
    </div>
  );
};

/** A pull request card (mock-up, fake repo). Review comments appear at their frames. */
export const PullRequest: React.FC<{ comments?: { t: string; at: number }[]; width?: number }> = ({ comments = [], width = 900 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 18, border: `3px solid ${colors.line}`, background: colors.bgRaised, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 22px', background: '#1B2340', fontSize: 22, fontWeight: 700, color: colors.muted }}>
        <span style={{ fontFamily: fonts.mono }}>example/shop</span>
        <span>· pull request by sam</span>
        <span style={{ marginLeft: 'auto' }}><Tag text="Mock-up" style={{ fontSize: 14 }} /></span>
      </div>
      <div style={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 34, fontWeight: 800 }}>Add order export</span>
          <span style={{ fontFamily: fonts.mono, fontSize: 26, color: colors.success }}>+142</span>
          <span style={{ fontFamily: fonts.mono, fontSize: 26, color: colors.warning }}>−8</span>
        </div>
        {comments.map((c) => (
          <div key={c.t} style={{ opacity: ramp(frame, c.at, 8), display: 'flex', gap: 12, alignItems: 'center', padding: '10px 16px', borderRadius: 12, borderLeft: `6px solid ${colors.human}`, background: `${colors.human}14`, fontSize: 28, fontWeight: 600 }}>
            <span style={{ color: colors.human, fontWeight: 800 }}>Review:</span> {c.t}
          </div>
        ))}
      </div>
    </div>
  );
};

/** The scene 5 example: real Python that fails on an empty list (brief, "Mock-ups"). */
export const AVG_CODE = ['def average_order(orders):', '    return sum(o.total for o in orders) / len(orders)'];
export const AVG_TEST = ['def test_no_orders():', '    assert average_order([]) == 0'];
export const AVG_FAIL = 'FAIL test_no_orders: ZeroDivisionError';

/** A simple editor-style code pane (mock-up) with lime highlights. */
export const CodePane: React.FC<{ file: string; lines: string[]; at?: number; hl?: number[]; hlAt?: number; hlColor?: string; size?: number; width?: number; tag?: string }> = ({
  file,
  lines,
  at = 0,
  hl = [],
  hlAt = 0,
  hlColor = colors.warning,
  size = 30,
  width = 1100,
  tag,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 18, background: '#0E1530', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', background: '#17204A', fontSize: 22, fontWeight: 700, color: colors.muted }}>
        {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
        <span style={{ marginLeft: 10, fontFamily: fonts.mono }}>{file}</span>
        {tag ? <span style={{ marginLeft: 'auto', fontSize: 18, letterSpacing: '0.1em' }}>{tag}</span> : null}
      </div>
      <div style={{ padding: '14px 24px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.45, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>
        {lines.map((l, i) => {
          const on = hl.includes(i) && frame >= hlAt;
          return (
            <div key={i} style={{ opacity: ramp(frame, at + i * 3, 4), background: on ? `${hlColor}33` : 'transparent', borderLeft: `5px solid ${on ? hlColor : 'transparent'}`, paddingLeft: 10, marginLeft: -15 }}>
              {l || ' '}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A person icon (amber by default). */
export const Person: React.FC<{ size?: number; color?: string }> = ({ size = 90, color = colors.human }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill={color}>
    <circle cx="50" cy="30" r="20" />
    <path d="M12 96 C12 62 88 62 88 96 Z" />
  </svg>
);

/** A simple graduation cap (line art). */
export const GradCap: React.FC<{ size?: number; color?: string }> = ({ size = 160, color = LIME }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    <path d="M6 38 L50 18 L94 38 L50 58 Z" fill={`${color}33`} />
    <path d="M24 47 V68 C24 76 76 76 76 68 V47" />
    <path d="M86 42 V66" />
    <circle cx="86" cy="70" r="4" fill={color} />
  </svg>
);
