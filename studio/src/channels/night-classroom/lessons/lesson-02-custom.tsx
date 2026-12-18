import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { Kitchen, type KitchenPart, type KitchenProps } from '../components/Kitchen';
import { AITieInCard, Callout, ConceptCard } from '../components/Series';
import type { TimedScene } from '../script/load';
import type { CustomScene } from '../templates/Lesson';
import { colors, enter, enterStyle, fonts, type } from '../theme';
import { AI_TUTOR, bin, byte, FULL_BYTE, LETTER_A, LETTER_a, NAME, onPlaces, places, TRY, VALUES, WORKED } from './lesson-02-real';

const fmt = (n: number) => n.toLocaleString('en-US');

/** Which of several cue frames is the latest one already reached (-1 before the first). */
const phase = (frame: number, cues: number[]) => cues.reduce((acc, c, i) => (frame >= c ? i : acc), -1);

const Tag: React.FC<{ text: string; color?: string; size?: number; mono?: boolean }> = ({ text, color = colors.concept, size = type.body, mono = false }) => (
  <span style={{ display: 'inline-block', padding: '12px 24px', borderRadius: 14, border: `3px solid ${color}`, background: `${color}1A`, fontSize: size, fontWeight: 700, fontFamily: mono ? fonts.mono : fonts.sans, whiteSpace: 'nowrap' }}>{text}</span>
);

// ───────────────────────────── Part 1 ─────────────────────────────

/** Scene 1 · A photo, a word and a color dissolve into 0s and 1s; then a big 0 and 1. */
const IntoNumbers: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const numAt = beat(scene, 'stored as numbers');
  const twoAt = beat(scene, 'just two digits');
  const dissolve = ramp(frame, numAt + 6, 24);
  const two = ramp(frame, twoAt, 14);
  const items: { label: string; art: React.ReactNode; bytes: number[] }[] = [
    {
      label: 'A photo',
      art: (
        <svg width={260} height={190} viewBox="0 0 260 190">
          <rect width={260} height={190} rx={14} fill="#10204A" />
          <circle cx={190} cy={56} r={26} fill="#F8E7B0" />
          <path d="M0 150 Q70 90 140 140 T260 120 V190 H0 Z" fill="#134E4A" />
        </svg>
      ),
      bytes: [16, 32, 74, 248, 231, 176, 19, 78],
    },
    { label: 'A word', art: <div style={{ fontSize: 92, fontWeight: 700 }}>Hi</div>, bytes: [72, 105] },
    { label: 'A color', art: <div style={{ width: 190, height: 190, borderRadius: 20, background: 'rgb(45, 212, 191)' }} />, bytes: [45, 212, 191] },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 60 }}>
      <div style={{ display: 'flex', gap: 90, alignItems: 'flex-start', opacity: 1 - two * 0.75 }}>
        {items.map((it, i) => (
          <div key={it.label} style={{ ...enterStyle(enter(frame, fps, 4 + i * 8)), width: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <div style={{ height: 210, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', width: 380 }}>
              <div style={{ opacity: 1 - dissolve, filter: `blur(${dissolve * 8}px)` }}>{it.art}</div>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: 6, opacity: dissolve, fontFamily: fonts.mono, fontSize: 30, color: i === 1 ? colors.action : colors.concept }}>
                {it.bytes.map((b, k) => (
                  <span key={k}>{byte(b)}</span>
                ))}
              </div>
            </div>
            <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600 }}>{it.label}</div>
          </div>
        ))}
      </div>
      <div style={{ height: 200, display: 'flex', gap: 80, alignItems: 'center', opacity: two, scale: `${0.9 + 0.1 * two}` }}>
        <span style={{ fontSize: 200, fontWeight: 700, fontFamily: fonts.mono, color: colors.concept, lineHeight: 1 }}>0</span>
        <span style={{ fontSize: 200, fontWeight: 700, fontFamily: fonts.mono, color: colors.action, lineHeight: 1 }}>1</span>
      </div>
    </div>
  );
};

// ───────────────────────────── Part 2 ─────────────────────────────

/** Scene 4 · The avionics calibration story: a role chip, then an original analog meter drifting inside its tolerance band. */
const Calibration: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const roleAt = beat(scene, 'In the Marine Corps');
  const meterAt = beat(scene, 'My job was keeping');
  const smallAt = beat(scene, 'Calibration is all about');
  const offAt = beat(scene, 'If a meter reads');
  const careAt = beat(scene, 'Keeping measurements precise');
  const wobble = interpolate(frame, [offAt, offAt + 20], [0.4, 1], clamp) * (frame >= offAt ? 1 : 0.4);
  const angle = -6 * Math.sin(frame / 16) * wobble + (frame >= offAt && frame < careAt ? 7 * Math.sin(frame / 9) : 0);
  const cx = 300;
  const cy = 300;
  const r = 230;
  const tick = (a: number, len: number, w = 4) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return <line key={a} x1={cx + Math.cos(rad) * (r - len)} y1={cy + Math.sin(rad) * (r - len)} x2={cx + Math.cos(rad) * r} y2={cy + Math.sin(rad) * r} stroke={colors.muted} strokeWidth={w} />;
  };
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => {
      const rad = ((a - 90) * Math.PI) / 180;
      return `${cx + Math.cos(rad) * (r - 30)} ${cy + Math.sin(rad) * (r - 30)}`;
    };
    return `M ${p(a0)} A ${r - 30} ${r - 30} 0 0 1 ${p(a1)}`;
  };
  const nrad = ((angle - 90) * Math.PI) / 180;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <Appear at={roleAt}>
        <Tag text="Marine Corps · avionics calibration technician" />
      </Appear>
      <div style={{ display: 'flex', alignItems: 'center', gap: 70, opacity: ramp(frame, meterAt, 14) }}>
        <svg width={600} height={400} viewBox="0 0 600 400">
          <rect x={20} y={20} width={560} height={370} rx={30} fill={colors.bgRaised} stroke={colors.line} strokeWidth={4} />
          <path d={arc(-14, 14)} stroke={colors.concept} strokeWidth={26} fill="none" opacity={0.35} />
          {Array.from({ length: 13 }, (_, i) => tick(-60 + i * 10, i % 3 === 0 ? 34 : 18, i % 3 === 0 ? 5 : 3))}
          <line x1={cx} y1={cy - r + 4} x2={cx} y2={cy - r - 14} stroke={colors.action} strokeWidth={6} />
          <line x1={cx} y1={cy} x2={cx + Math.cos(nrad) * (r - 20)} y2={cy + Math.sin(nrad) * (r - 20)} stroke={colors.warning} strokeWidth={6} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={18} fill={colors.text} />
          <text x={cx} y={360} textAnchor="middle" fontSize={26} fill={colors.muted} fontFamily={fonts.sans} fontWeight={600}>
            target · tolerance band
          </text>
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 520 }}>
          <Appear at={smallAt}>
            <Tag text="Small differences matter" color={colors.concept} />
          </Appear>
          <Appear at={offAt}>
            <Tag text="A little off → the wrong call" color={colors.warning} />
          </Appear>
          <Appear at={careAt}>
            <Tag text="Precision takes constant care" color={colors.action} />
          </Appear>
        </div>
      </div>
    </div>
  );
};

/** Scene 5 · Two voltage bands, High = 1 and Low = 0; a wobbly signal drifts but stays inside its band. */
const VoltageBands: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const scaleAt = beat(scene, 'Inside a chip');
  const sortAt = beat(scene, 'It sorts each signal');
  const highAt = beat(scene, 'counts as high');
  const lowAt = beat(scene, 'counts as low');
  const oneAt = beat(scene, 'High means 1');
  const zeroAt = beat(scene, 'Low means 0');
  const driftAt = beat(scene, 'A signal can drift');
  const reliableAt = beat(scene, 'so reliable');
  const W = 1300;
  const H = 560;
  const yHigh = [60, 220];
  const yLow = [360, 520];
  // Signal: high for the first half, low for the second, with drift that grows after "drift".
  const drift = ramp(frame, driftAt, 20);
  const pts: string[] = [];
  const shown = interpolate(frame, [sortAt, sortAt + 60], [0, 1], clamp);
  const n = 120;
  for (let i = 0; i <= n * shown; i++) {
    const x = 200 + (i / n) * (W - 260);
    const isHigh = Math.floor(i / 30) % 2 === 0;
    const base = isHigh ? 140 : 440;
    const wob = Math.sin(i * 0.7 + frame / 6) * (10 + 40 * drift) + Math.sin(i * 0.23) * 12 * drift;
    pts.push(`${x},${base + wob}`);
  }
  const lastHigh = Math.floor((n * shown) / 30) % 2 === 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
      <svg width={W} height={H + 20} viewBox={`0 0 ${W} ${H + 20}`} style={{ opacity: ramp(frame, scaleAt, 14) }}>
        <line x1={150} y1={40} x2={150} y2={540} stroke={colors.muted} strokeWidth={4} />
        <text x={130} y={50} textAnchor="end" fontSize={26} fill={colors.muted} fontFamily={fonts.sans}>
          more
        </text>
        <text x={130} y={540} textAnchor="end" fontSize={26} fill={colors.muted} fontFamily={fonts.sans}>
          less
        </text>
        <text x={60} y={300} textAnchor="middle" fontSize={26} fill={colors.muted} fontFamily={fonts.sans} transform="rotate(-90 60 300)">
          voltage
        </text>
        <g opacity={ramp(frame, highAt, 12)}>
          <rect x={170} y={yHigh[0]} width={W - 190} height={yHigh[1] - yHigh[0]} rx={16} fill={`${colors.action}22`} stroke={colors.action} strokeWidth={3} />
          <text x={W - 20} y={yHigh[0] - 14} textAnchor="end" fontSize={34} fontWeight={700} fill={colors.action} fontFamily={fonts.sans}>
            High{frame >= oneAt ? ' = 1' : ''}
          </text>
        </g>
        <g opacity={ramp(frame, lowAt, 12)}>
          <rect x={170} y={yLow[0]} width={W - 190} height={yLow[1] - yLow[0]} rx={16} fill={`${colors.concept}22`} stroke={colors.concept} strokeWidth={3} />
          <text x={W - 20} y={yLow[1] + 40} textAnchor="end" fontSize={34} fontWeight={700} fill={colors.concept} fontFamily={fonts.sans}>
            Low{frame >= zeroAt ? ' = 0' : ''}
          </text>
        </g>
        <text x={(W + 150) / 2} y={300} textAnchor="middle" fontSize={26} fill={colors.muted} fontFamily={fonts.sans} opacity={ramp(frame, lowAt, 12)}>
          in between: not used
        </text>
        <polyline points={pts.join(' ')} fill="none" stroke={colors.text} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      <div style={{ width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: ramp(frame, oneAt, 12) }}>
        <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600 }}>The computer reads</div>
        <div style={{ fontSize: 180, fontWeight: 700, fontFamily: fonts.mono, lineHeight: 1, color: lastHigh ? colors.action : colors.concept }}>{lastHigh ? 1 : 0}</div>
        <Appear at={reliableAt}>
          <Tag text="Reliable" color={colors.success} size={34} />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 6 · A row of 8 bits flipping on and off. */
const BitRow: CustomScene = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 16 }}>
      {Array.from({ length: 8 }, (_, i) => {
        const on = Math.floor(frame / 14 + i * 1.7 + Math.sin(i * 3.1) * 2) % 3 !== 0;
        return (
          <div key={i} style={{ width: 110, height: 130, borderRadius: 16, border: `3px solid ${on ? colors.action : colors.line}`, background: on ? `${colors.action}22` : colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.mono, fontSize: 70, fontWeight: 700, color: on ? colors.action : colors.muted }}>
            {on ? 1 : 0}
          </div>
        );
      })}
    </div>
  );
};

/** Scene 7 · A counter up to 28 billion transistors (Apple M4, 2024). */
const TransistorCount: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = beat(scene, "Apple's M4 chip");
  const n = Math.round(interpolate(frame, [at, at + 50], [0, 28], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ fontSize: 96, fontWeight: 700, fontFamily: fonts.mono, color: colors.action, fontVariantNumeric: 'tabular-nums' }}>{fmt(n * 1e9)}</div>
      <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600 }}>transistors · Apple M4 chip (2024)</div>
    </div>
  );
};

// ───────────────────────────── Part 3 ─────────────────────────────

/**
 * A place-value board: column headings over digits. Columns light (with their value below)
 * at their own frames; a lit 0 column greys out instead. Shared by scenes 8–11 and 14.
 */
export const PlaceBoard: React.FC<{
  headers: number[];
  digits?: string;
  headerAt?: number[];
  digitsAt?: number;
  litAt?: number[];
  cell?: number;
  label?: string;
  labelAt?: number;
  times?: string;
  timesAt?: number;
}> = ({ headers, digits, headerAt = [], digitsAt = 0, litAt = [], cell = 190, label, labelAt = 0, times, timesAt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gap = times ? 64 : cell < 150 ? 12 : 26;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      {label ? (
        <div style={{ ...enterStyle(enter(frame, fps, labelAt)), fontSize: type.label, fontWeight: 700, letterSpacing: '0.12em', color: colors.concept }}>{label}</div>
      ) : null}
      <div style={{ display: 'flex', gap }}>
        {headers.map((h, i) => {
          const hp = enter(frame, fps, headerAt[i] ?? 0);
          const lit = litAt[i] !== undefined ? ramp(frame, litAt[i], 10) : 0;
          const d = digits?.[i];
          const zero = d === '0';
          const c = zero ? colors.muted : colors.action;
          return (
            <div key={i} style={{ width: cell, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, position: 'relative' }}>
              <div style={{ ...enterStyle(hp), width: cell, padding: '10px 0', borderRadius: 14, background: colors.bgRaised, border: `3px solid ${colors.concept}`, textAlign: 'center', fontSize: cell * 0.28, fontWeight: 700, color: colors.concept, fontVariantNumeric: 'tabular-nums' }}>{fmt(h)}</div>
              {times && i < headers.length - 1 ? (
                <div style={{ position: 'absolute', right: -gap / 2 - 30, top: 18, width: 60, textAlign: 'center', fontSize: 24, fontWeight: 700, color: colors.muted, opacity: ramp(frame, timesAt, 10) }}>{times}</div>
              ) : null}
              {d !== undefined ? (
                <div
                  style={{
                    ...enterStyle(enter(frame, fps, digitsAt)),
                    width: cell,
                    height: cell * 1.05,
                    borderRadius: 18,
                    border: `4px solid ${lit > 0 ? c : colors.line}`,
                    background: lit > 0 ? `${c}${zero ? '14' : '22'}` : colors.bgDeep,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: fonts.mono,
                    fontSize: cell * 0.62,
                    fontWeight: 700,
                    color: lit > 0 && zero ? colors.muted : colors.text,
                    opacity: lit > 0 && zero ? 0.6 : 1,
                  }}
                >
                  {d}
                </div>
              ) : null}
              <div style={{ height: cell * 0.36, fontSize: cell * 0.26, fontWeight: 700, color: zero ? colors.muted : colors.action, opacity: lit, fontVariantNumeric: 'tabular-nums' }}>{zero ? 'skip' : fmt(h * Number(d ?? 1))}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Sum: React.FC<{ terms: number[]; total: number; at: number; totalAt?: number; size?: number }> = ({ terms, total, at, totalAt = at, size = 64 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ height: size * 1.4, display: 'flex', alignItems: 'center', gap: 18, fontSize: size, fontWeight: 700, fontFamily: fonts.mono, opacity: enter(frame, fps, at) }}>
      <span>{terms.join(' + ')}</span>
      <span style={{ color: colors.success, opacity: ramp(frame, totalAt, 10) }}>= {fmt(total)}</span>
    </div>
  );
};

/** Scene 8 · Decimal place values: 365 = 300 + 60 + 5. */
const DecimalBoard: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const numAt = beat(scene, 'Take the number 365');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <PlaceBoard
        headers={[100, 10, 1]}
        digits="365"
        headerAt={[beat(scene, 'The 3 is'), beat(scene, 'The 6 is'), beat(scene, 'The 5 is')]}
        digitsAt={numAt}
        litAt={[beat(scene, 'so it means three'), beat(scene, 'so it means sixty'), beat(scene, 'The 5 is', 10)]}
        label="DECIMAL · BASE 10"
        labelAt={beat(scene, 'base ten')}
        times="×10"
        timesAt={beat(scene, 'ten times the place')}
      />
      <div style={{ height: 70, opacity: ramp(frame, beat(scene, 'we use ten digits'), 12), fontSize: 44, fontFamily: fonts.mono, color: colors.muted }}>0 1 2 3 4 5 6 7 8 9</div>
    </div>
  );
};

/** Scene 9 · Binary place values 16 · 8 · 4 · 2 · 1, appearing right to left, ×2 between. */
const BinaryBoard: CustomScene = ({ scene }) => {
  const s = beat(scene, 'the places are worth');
  const cues = ['16', '8', '4', '2', '1'];
  const at = [beat(scene, '16, and so on'), beat(scene, '8, 16'), beat(scene, '4, 8'), beat(scene, '2, 4'), s + 8];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <PlaceBoard headers={cues.map(Number)} headerAt={at} label="BINARY · BASE 2" labelAt={0} times="×2" timesAt={beat(scene, 'two times the place')} cell={170} />
      <div style={{ display: 'flex', gap: 30, height: 90 }}>
        <Appear at={beat(scene, 'If it holds a 1')}>
          <Tag text="1 → add it" color={colors.action} mono />
        </Appear>
        <Appear at={beat(scene, 'If it holds a 0')}>
          <Tag text="0 → skip it" color={colors.muted} mono />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 10 · 1101 → 8 + 4 + 1 = 13, lit right to left. */
const WorkedExample: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const headAt = beat(scene, 'Write the place values');
  const lit = [beat(scene, 'Then another 1'), beat(scene, 'Then a 1'), beat(scene, 'Next is a 0'), beat(scene, 'The rightmost digit')];
  const sumAt = beat(scene, '8 plus 4 plus 1');
  const endAt = beat(scene, 'So 1101 in binary');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <PlaceBoard headers={places(WORKED)} digits={WORKED} digitsAt={0} headerAt={[3, 2, 1, 0].map((k) => headAt + k * 6)} litAt={lit} />
      <Sum terms={onPlaces(WORKED)} total={VALUES.worked} at={sumAt} totalAt={beat(scene, 'is 13')} />
      <div style={{ height: 80, opacity: ramp(frame, endAt, 12), display: 'flex', gap: 24, alignItems: 'center', fontSize: 48, fontWeight: 700 }}>
        <span style={{ fontFamily: fonts.mono, color: colors.action }}>{WORKED}</span>
        <span style={{ color: colors.muted, fontSize: 30 }}>binary</span>
        <span>=</span>
        <span style={{ fontFamily: fonts.mono, color: colors.success }}>{VALUES.worked}</span>
        <span style={{ color: colors.muted, fontSize: 30 }}>decimal</span>
      </div>
    </div>
  );
};

/** Scene 11 · Pause and try: 1011, a countdown during the forced pause, then 8 + 0 + 2 + 1 = 11. */
const TryIt: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pauseAt = beat(scene, 'Pause the video');
  const placesAt = beat(scene, 'Use the same place values');
  const readyAt = beat(scene, 'Ready?');
  const sumAt = beat(scene, '1011 is 8');
  const lit = [beat(scene, '1011 is 8'), beat(scene, 'plus 0'), beat(scene, 'plus 2'), beat(scene, 'plus 1')];
  const countFrom = placesAt + Math.round(2.2 * fps);
  const left = interpolate(frame, [countFrom, readyAt], [1, 0], clamp);
  const showRing = frame >= countFrom && frame < readyAt;
  const terms = places(TRY).map((p, i) => (TRY[i] === '1' ? p : 0));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <Appear at={pauseAt}>
        <Callout variant="pause" text={`Convert ${TRY} to decimal`} />
      </Appear>
      <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
        <PlaceBoard headers={places(TRY)} digits={TRY} digitsAt={pauseAt} headerAt={[0, 1, 2, 3].map((k) => placesAt + k * 6)} litAt={lit} cell={170} />
        <svg width={150} height={150} viewBox="0 0 100 100" style={{ opacity: showRing ? 1 : 0 }}>
          <circle cx={50} cy={50} r={42} stroke={colors.line} strokeWidth={8} fill="none" />
          <circle cx={50} cy={50} r={42} stroke={colors.action} strokeWidth={8} fill="none" strokeDasharray={`${2 * Math.PI * 42 * left} 999`} transform="rotate(-90 50 50)" strokeLinecap="round" />
          <text x={50} y={60} textAnchor="middle" fontSize={30} fontWeight={700} fill={colors.action} fontFamily={fonts.sans}>
            try
          </text>
        </svg>
      </div>
      <Sum terms={terms} total={VALUES.try} at={sumAt} totalAt={beat(scene, "That's 11")} />
      <div style={{ height: 70 }}>
        <Appear at={beat(scene, "That's the whole skill")}>
          <Tag text="Place values + addition" color={colors.concept} />
        </Appear>
      </div>
    </div>
  );
};

// ── The counting hand (scene 12, the Short and its cover) ──

/** Finger order left to right as the viewer sees a right hand, palm out: pinky, ring, middle, index, thumb. */
const FINGERS = [
  { x: 58, w: 46, h: 150, value: 16 },
  { x: 118, w: 52, h: 200, value: 8 },
  { x: 184, w: 54, h: 222, value: 4 },
  { x: 252, w: 52, h: 200, value: 2 },
];

/**
 * An original flat-shaded right hand, palm facing the viewer. `up` is 0 → 1 per finger, in
 * the order pinky, ring, middle, index, thumb (so the bits read left to right like binary).
 * `values` are the tags over each finger. Never pose the middle finger up on its own.
 */
export const Hand: React.FC<{ up: number[]; values?: number[]; tags?: number[]; size?: number }> = ({ up, values = [16, 8, 4, 2, 1], tags = [1, 1, 1, 1, 1], size = 420 }) => {
  const skin = '#E9C9A8';
  const shade = '#C9A585';
  const s = size / 420;
  const thumbUp = up[4] ?? 0;
  return (
    <svg width={420 * s} height={520 * s} viewBox="0 0 420 520" style={{ overflow: 'visible' }}>
      {/* palm */}
      <rect x={50} y={250} width={270} height={230} rx={70} fill={skin} />
      {/* fingers */}
      {FINGERS.map((f, i) => {
        const u = up[i] ?? 0;
        const len = interpolate(u, [0, 1], [60, f.h]);
        const top = 270 - len;
        return (
          <g key={i}>
            <rect x={f.x} y={top} width={f.w} height={len + 40} rx={f.w / 2} fill={u > 0.5 ? skin : shade} />
            {u > 0.5 ? <rect x={f.x + f.w * 0.25} y={top + 12} width={f.w * 0.5} height={14} rx={7} fill="#F5DCC4" /> : null}
            <g opacity={tags[i]}>
              <rect x={f.x + f.w / 2 - (values[i] >= 100 ? 30 : 34)} y={top - 66} width={values[i] >= 100 ? 60 : 68} height={50} rx={12} fill={u > 0.5 ? colors.action : colors.bgRaised} stroke={colors.action} strokeWidth={3} />
              <text x={f.x + f.w / 2} y={top - 30} textAnchor="middle" fontSize={values[i] >= 100 ? 22 : 32} fontWeight={700} fill={u > 0.5 ? colors.bg : colors.action} fontFamily={fonts.sans}>
                {values[i]}
              </text>
            </g>
          </g>
        );
      })}
      {/* thumb: folded across the palm when down, out to the side when up */}
      <g transform={`rotate(${interpolate(thumbUp, [0, 1], [-62, 28])} 300 400)`}>
        <rect x={290} y={250} width={58} height={170} rx={29} fill={thumbUp > 0.5 ? skin : shade} />
        <g opacity={tags[4]} transform={`rotate(${-interpolate(thumbUp, [0, 1], [-62, 28])} 319 218)`}>
          <rect x={285} y={193} width={68} height={50} rx={12} fill={thumbUp > 0.5 ? colors.action : colors.bgRaised} stroke={colors.action} strokeWidth={3} />
          <text x={319} y={229} textAnchor="middle" fontSize={values[4] >= 100 ? 22 : 32} fontWeight={700} fill={thumbUp > 0.5 ? colors.bg : colors.action} fontFamily={fonts.sans}>
            {values[4]}
          </text>
        </g>
      </g>
      {/* wrist */}
      <rect x={110} y={460} width={150} height={60} rx={20} fill={skin} />
    </svg>
  );
};

/** Smoothly moves between finger poses: each cue switches to its pose over ~8 frames. */
export const handPose = (frame: number, cues: { at: number; pose: number[] }[], start = [0, 0, 0, 0, 0]) => {
  let pose = start;
  for (const c of cues) {
    const p = ramp(frame, c.at, 8);
    if (p <= 0) break;
    pose = pose.map((v, i) => v + (c.pose[i] - v) * p);
  }
  return pose;
};

/** Value of a pose (pinky … thumb = 16 … 1). */
const poseValue = (pose: number[], values = [16, 8, 4, 2, 1]) => pose.reduce((a, u, i) => a + (u > 0.5 ? values[i] : 0), 0);

/** Scene 12 · Counting in binary on one hand: tags, 1, 2, 3, then 31; then a second hand for 1,023. */
const HandCount: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const tagCues = [beat(scene, 'and your pinky 16'), beat(scene, 'your ring finger 8'), beat(scene, 'your middle finger 4'), beat(scene, 'your index finger 2'), beat(scene, 'Your thumb is worth')];
  const tags = tagCues.map((c) => ramp(frame, c, 8));
  const allAt = beat(scene, 'with all five fingers');
  const pose = handPose(frame, [
    { at: beat(scene, 'Thumb up is one'), pose: [0, 0, 0, 0, 1] },
    { at: beat(scene, 'Index finger up is two'), pose: [0, 0, 0, 1, 0] },
    { at: beat(scene, 'Both together is three'), pose: [0, 0, 0, 1, 1] },
    { at: allAt, pose: [1, 1, 1, 1, 1] },
  ]);
  const bothAt = beat(scene, 'Use both hands');
  const both = ramp(frame, bothAt, 14);
  const value = poseValue(pose);
  const bits = pose.map((u) => (u > 0.5 ? '1' : '0')).join('');
  const sumAt = beat(scene, '16 plus 8');
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 70 }}>
      <div style={{ display: 'flex', gap: 30, alignItems: 'flex-end' }}>
        <div style={{ width: both * 440, opacity: both, overflow: 'hidden', display: 'flex', justifyContent: 'flex-start' }}>
          <Hand up={[1, 1, 1, 1, 1]} values={[512, 256, 128, 64, 32]} size={380} />
        </div>
        <Hand up={pose} tags={tags} size={both > 0 ? 380 : 440} />
      </div>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
        <div style={{ opacity: ramp(frame, beat(scene, 'A finger up is'), 10), display: 'flex', gap: 16 }}>
          <Tag text="up = 1" color={colors.action} size={32} mono />
          <Tag text="down = 0" color={colors.muted} size={32} mono />
        </div>
        <div style={{ opacity: ramp(frame, beat(scene, 'Thumb up is one'), 10), fontFamily: fonts.mono, fontSize: 70, fontWeight: 700 }}>
          <span style={{ color: colors.action }}>{both > 0.5 ? '1111111111' : bits}</span>
          <span style={{ color: colors.muted }}> = </span>
          <span style={{ color: colors.success }}>{both > 0.5 ? fmt(VALUES.twoHands) : value}</span>
        </div>
        <div style={{ height: 60, fontSize: 40, fontWeight: 700, fontFamily: fonts.mono, opacity: frame >= sumAt && both < 0.5 ? ramp(frame, sumAt, 10) : 0 }}>16 + 8 + 4 + 2 + 1 = {VALUES.oneHand}</div>
        <div style={{ height: 60 }}>
          <Appear at={beat(scene, 'One hand gives you')}>
            <Tag text={`One hand: 32 values (0–${VALUES.oneHand})`} color={colors.concept} size={34} />
          </Appear>
        </div>
        <div style={{ height: 60 }}>
          <Appear at={bothAt}>
            <Tag text={`Two hands: 0–${fmt(VALUES.twoHands)}`} color={colors.action} size={34} />
          </Appear>
        </div>
      </div>
    </div>
  );
};

// ───────────────────────────── Part 4 ─────────────────────────────

/** Scene 14 · The byte card, a full byte adding up to 255, then sizes. */
const ByteScene: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const fullAt = beat(scene, 'When every bit');
  const sizesAt = beat(scene, 'Bytes are how we measure');
  if (frame < sizesAt) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <Appear at={0}>
          <ConceptCard term="Byte" def={`8 bits · 256 values (0–${VALUES.fullByte})`} width={1000} />
        </Appear>
        <div style={{ opacity: ramp(frame, fullAt, 12) }}>
          <PlaceBoard headers={places(FULL_BYTE)} digits={FULL_BYTE} digitsAt={fullAt} headerAt={places(FULL_BYTE).map((_, i) => fullAt + i * 3)} litAt={places(FULL_BYTE).map((_, i) => beat(scene, 'you get 128') + i * 9)} cell={124} />
        </div>
        <Sum terms={onPlaces(FULL_BYTE)} total={VALUES.fullByte} at={beat(scene, 'you get 128')} totalAt={beat(scene, 'which adds up')} size={46} />
      </div>
    );
  }
  const rows = [
    { t: 'Kilobyte (KB) · about 1,000 bytes', at: beat(scene, 'A kilobyte') },
    { t: 'Megabyte (MB) · about 1,000,000 bytes', at: beat(scene, 'a megabyte') },
    { t: 'Gigabyte (GB) · about 1,000,000,000 bytes', at: beat(scene, 'and a gigabyte') },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ fontSize: type.title, fontWeight: 700 }}>Measuring size in bytes</div>
      {rows.map((r) => (
        <Appear key={r.t} at={r.at}>
          <Tag text={r.t} color={colors.concept} size={44} />
        </Appear>
      ))}
      <div style={{ height: 60 }}>
        <Appear at={beat(scene, 'Sometimes those are counted')}>
          <div style={{ fontSize: type.small + 4, color: colors.muted, fontWeight: 600 }}>Also counted in powers of two: 1,024 · 1,024² · 1,024³ bytes (NIST)</div>
        </Appear>
      </div>
    </div>
  );
};

const ByteBox: React.FC<{ n: number; label: string; size?: number }> = ({ n, label, size = 1 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * size }}>
    <div style={{ fontSize: 150 * size, fontWeight: 700, lineHeight: 1 }}>{label}</div>
    <div style={{ fontSize: 56 * size, fontWeight: 700, color: colors.action, fontVariantNumeric: 'tabular-nums' }}>{n}</div>
    <div style={{ padding: `${8 * size}px ${16 * size}px`, borderRadius: 12, background: colors.bgDeep, border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 40 * size, color: colors.concept }}>{byte(n)}</div>
  </div>
);

const SCRIPTS = ['A', 'é', 'ж', 'Ω', 'ש', 'ع', 'अ', 'ক', 'ก', '中', 'あ', '한', '✓', '€', '😀', '🎉', '🌙', 'ñ', 'Ж', 'ü'];

/** Scene 15 · A → 65 → 01000001; a → 97; Sam → 83 · 97 · 109; then a field of characters. */
const Letters: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const codeAt = beat(scene, 'We agree on a code');
  const aAt = beat(scene, 'a capital A');
  const byteAt = beat(scene, 'Stored as a single byte');
  const lowAt = beat(scene, 'A lowercase a');
  const nameAt = beat(scene, 'When you type your name');
  const fieldAt = beat(scene, 'Unicode covers');
  if (frame >= fieldAt) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 26, width: 1300 }}>
          {SCRIPTS.map((c, i) => (
            <div key={i} style={{ ...enterStyle(enter(frame, fps, fieldAt + i * 2)), width: 110, height: 110, borderRadius: 16, background: colors.bgRaised, border: `2px solid ${colors.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>
              {c}
            </div>
          ))}
        </div>
        <Tag text="150,000+ characters · Unicode 17.0" color={colors.concept} size={40} />
      </div>
    );
  }
  if (frame >= nameAt) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
        <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600 }}>Your name is stored as a list of numbers</div>
        <div style={{ display: 'flex', gap: 60 }}>
          {[...NAME].map((c, i) => (
            <div key={i} style={enterStyle(enter(frame, fps, nameAt + i * 8))}>
              <ByteBox n={VALUES.name[i]} label={c} size={0.85} />
            </div>
          ))}
        </div>
        <Appear at={beat(scene, 'it draws the shape')}>
          <Tag text="On screen: number → shape" color={colors.action} size={34} />
        </Appear>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <Appear at={codeAt}>
        <Tag text="Every character gets a number · Unicode" color={colors.concept} size={36} />
      </Appear>
      <div style={{ display: 'flex', gap: 140, alignItems: 'flex-start' }}>
        <div style={{ ...enterStyle(enter(frame, fps, aAt)), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 170, fontWeight: 700, lineHeight: 1 }}>{LETTER_A}</div>
          <div style={{ fontSize: 64, fontWeight: 700, color: colors.action }}>{VALUES.A}</div>
          <div style={{ opacity: ramp(frame, byteAt, 10), padding: '10px 20px', borderRadius: 12, background: colors.bgDeep, border: `2px solid ${colors.concept}`, fontFamily: fonts.mono, fontSize: 52, color: colors.concept }}>{byte(VALUES.A)}</div>
        </div>
        <div style={{ ...enterStyle(enter(frame, fps, lowAt)), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 170, fontWeight: 700, lineHeight: 1 }}>{LETTER_a}</div>
          <div style={{ fontSize: 64, fontWeight: 700, color: colors.action }}>{VALUES.a}</div>
          <div style={{ padding: '10px 20px', borderRadius: 12, background: colors.bgDeep, border: `2px solid ${colors.concept}`, fontFamily: fonts.mono, fontSize: 52, color: colors.concept }}>{byte(VALUES.a)}</div>
        </div>
      </div>
    </div>
  );
};

/** Scene 16 · An RGB mixer: black, white, pure red, then 256 × 256 × 256. */
const ColorMixer: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const stops: { at: number; rgb: number[] }[] = [
    { at: 0, rgb: [45, 212, 191] },
    { at: beat(scene, 'Zero red'), rgb: [0, 0, 0] },
    { at: beat(scene, '255 of all three'), rgb: [255, 255, 255] },
    { at: beat(scene, '255 red with nothing'), rgb: [255, 0, 0] },
  ];
  let rgb = stops[0].rgb;
  for (const st of stops.slice(1)) {
    const p = ramp(frame, st.at, 14);
    if (p <= 0) break;
    rgb = rgb.map((v, i) => v + (st.rgb[i] - v) * p);
  }
  const rgbR = rgb.map(Math.round);
  const mathAt = beat(scene, 'Three bytes');
  const names = ['Red', 'Green', 'Blue'];
  const tints = ['#F87171', '#4ADE80', '#4F8CFF'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ display: 'flex', gap: 80, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 34, opacity: ramp(frame, beat(scene, 'three lights'), 12) }}>
          {names.map((nm, i) => (
            <div key={nm} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ width: 120, fontSize: 36, fontWeight: 700, color: tints[i] }}>{nm}</div>
              <div style={{ position: 'relative', width: 600, height: 18, borderRadius: 9, background: `linear-gradient(90deg, #000, ${tints[i]})` }}>
                <div style={{ position: 'absolute', left: (rgbR[i] / 255) * 600 - 18, top: -11, width: 36, height: 40, borderRadius: 10, background: colors.text, boxShadow: '0 4px 10px rgba(0,0,0,0.5)' }} />
              </div>
              <div style={{ width: 110, fontFamily: fonts.mono, fontSize: 40, fontWeight: 700, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{rgbR[i]}</div>
            </div>
          ))}
          <div style={{ fontSize: type.small, color: colors.muted, opacity: ramp(frame, beat(scene, 'one byte each'), 10) }}>Each one: 0–255 · one byte</div>
        </div>
        <div style={{ width: 300, height: 300, borderRadius: 30, background: `rgb(${rgbR.join(',')})`, border: `4px solid ${colors.line}` }} />
      </div>
      <div style={{ height: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: ramp(frame, mathAt, 12) }}>
        <div style={{ fontFamily: fonts.mono, fontSize: 56, fontWeight: 700 }}>
          256 × 256 × 256 <span style={{ color: colors.success, opacity: ramp(frame, beat(scene, 'combinations'), 10) }}>= {fmt(VALUES.colors)}</span>
        </div>
        <div style={{ fontSize: 34, fontWeight: 700, color: colors.action, opacity: ramp(frame, beat(scene, 'more than 16 million'), 10) }}>More than 16 million colors</div>
      </div>
    </div>
  );
};

/** The scene drawn on the pixel grid: night sky, moon, two hills. Each cell's color is computed, so the zoomed pixel's RGB is real. */
const GW = 32;
const GH = 18;
const pixelColor = (x: number, y: number): number[] => {
  const dx = x - 23.5;
  const dy = y - 4.5;
  if (dx * dx + dy * dy < 7) return [248, 231, 176];
  const hill = 12 + Math.sin(x / 5) * 2 + Math.cos(x / 3.3);
  if (y > hill) return [19, 78 - Math.min(20, (y - hill) * 4), 74 - Math.min(20, (y - hill) * 4)].map(Math.round);
  const t = y / GH;
  return [Math.round(11 + t * 10), Math.round(21 + t * 20), Math.round(48 + t * 40)];
};
const ZOOM = { x: 23, y: 4 };

/** Scene 17 · The picture becomes a pixel grid; one pixel shows its RGB; then the size math. */
const Pixels: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const gridAt = beat(scene, 'a grid of tiny');
  const pickAt = beat(scene, 'called pixels');
  const screenAt = beat(scene, 'Take a screen');
  const g = ramp(frame, gridAt, 16);
  const pick = ramp(frame, pickAt, 12);
  const cell = 26;
  const z = pixelColor(ZOOM.x, ZOOM.y);
  const lines = [
    { t: '1,920 × 1,080', at: screenAt },
    { t: `= ${fmt(VALUES.pixels)} ≈ 2 million pixels`, at: beat(scene, 'about two million') },
    { t: `× 3 bytes = ${fmt(VALUES.frameBytes)} bytes ≈ 6 MB`, at: beat(scene, 'At three bytes') },
  ];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
      <div style={{ position: 'relative' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${GW}, ${cell}px)`, gap: g * 2, padding: 4, borderRadius: 12, background: colors.bgDeep }}>
          {Array.from({ length: GW * GH }, (_, i) => {
            const x = i % GW;
            const y = Math.floor(i / GW);
            const c = pixelColor(x, y);
            const hit = x === ZOOM.x && y === ZOOM.y;
            return <div key={i} style={{ width: cell, height: cell, background: `rgb(${c.join(',')})`, borderRadius: g * 3, outline: hit && pick > 0 ? `${3 * pick}px solid ${colors.action}` : 'none', zIndex: hit ? 1 : 0 }} />;
          })}
        </div>
        <div style={{ position: 'absolute', left: ZOOM.x * (cell + g * 2) - 150, top: (ZOOM.y + 2) * (cell + g * 2) + 30, opacity: pick, padding: '14px 20px', borderRadius: 14, background: colors.bgRaised, border: `3px solid ${colors.action}`, fontFamily: fonts.mono, fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap' }}>
          R {z[0]} · G {z[1]} · B {z[2]}
        </div>
      </div>
      <div style={{ width: 780, display: 'flex', flexDirection: 'column', gap: 22 }}>
        {lines.map((l) => (
          <div key={l.t} style={{ opacity: ramp(frame, l.at, 10), fontFamily: fonts.mono, fontSize: 38, fontWeight: 700 }}>
            {l.t}
          </div>
        ))}
        <div style={{ height: 60 }}>
          <Appear at={beat(scene, 'Photos and videos')}>
            <Tag text="…before compression" color={colors.muted} size={32} />
          </Appear>
        </div>
      </div>
    </div>
  );
};

/** Scene 18 · One byte, three meanings: 65, A, a dark red. */
const SameBits: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const outs = [
    { label: 'the number', view: <span style={{ fontSize: 90, fontWeight: 700, color: colors.action }}>{VALUES.A}</span>, at: beat(scene, 'the number 65') },
    { label: 'the letter', view: <span style={{ fontSize: 90, fontWeight: 700 }}>{LETTER_A}</span>, at: beat(scene, 'the letter A') },
    { label: 'red, in a pixel', view: <div style={{ width: 100, height: 100, borderRadius: 16, background: `rgb(${VALUES.A}, 0, 0)`, border: `3px solid ${colors.line}` }} />, at: beat(scene, "a pixel's color") },
  ];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 70 }}>
      <div style={{ ...enterStyle(enter(frame, fps, beat(scene, 'The byte 01000001'))), padding: '20px 30px', borderRadius: 16, background: colors.bgDeep, border: `3px solid ${colors.concept}`, fontFamily: fonts.mono, fontSize: 64, fontWeight: 700, color: colors.concept }}>{byte(VALUES.A)}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {outs.map((o) => (
          <div key={o.label} style={{ ...enterStyle(enter(frame, fps, o.at)), display: 'flex', alignItems: 'center', gap: 26, height: 120 }}>
            <span style={{ fontSize: 50, color: colors.muted }}>→</span>
            <div style={{ width: 140, display: 'flex', justifyContent: 'center' }}>{o.view}</div>
            <span style={{ fontSize: type.label, color: colors.muted, fontWeight: 600 }}>{o.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ───────────────────────────── Part 5 · the kitchen ─────────────────────────────

const ALL: KitchenPart[] = ['storage', 'ram', 'cpu', 'gpu', 'cache'];

/** Focus that follows the latest cue: [frame, parts] pairs; null parts = no focus. */
const focusAt = (frame: number, cues: { at: number; parts: KitchenPart[] | null }[]): KitchenProps['focus'] => {
  const i = phase(frame, cues.map((c) => c.at));
  if (i < 0) return undefined;
  const c = cues[i];
  if (!c.parts) return { parts: ALL, amount: 0 };
  return { parts: c.parts, amount: ramp(frame, c.at, 10) };
};

/** Scene 19 · The kitchen, each part lighting as it's named. */
const KitchenIntro: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const spiceAt = beat(scene, 'a spice rack');
  const focus = focusAt(frame, [
    { at: beat(scene, 'a chef'), parts: ['cpu'] },
    { at: spiceAt, parts: ['cache'] },
    { at: beat(scene, 'a counter'), parts: ['ram'] },
    { at: beat(scene, 'a pantry'), parts: ['storage'] },
    { at: beat(scene, 'line cooks'), parts: ['gpu'] },
    { at: beat(scene, 'Each one stands'), parts: null },
  ]);
  return <Kitchen enter={ramp(frame, beat(scene, 'is a kitchen'), 16)} slots focus={focus} cache={ramp(frame, spiceAt, 12)} width={1560} />;
};

/** Scene 20 · The chef is the CPU; the fetch–decode–execute loop; then four cores. */
const KitchenCpu: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const loopAt = beat(scene, 'The CPU works through');
  const coresAt = beat(scene, 'And a CPU usually has');
  const listAt = beat(scene, 'A program is a long list');
  if (frame >= loopAt && frame < coresAt) {
    const fastAt = beat(scene, 'billions of cycles');
    const steps = [
      { t: 'Fetch', at: beat(scene, 'It fetches') },
      { t: 'Decode', at: beat(scene, 'decodes it') },
      { t: 'Execute', at: beat(scene, 'and executes it') },
    ];
    // The dot circles the loop, slowly at first, then much faster on "billions of cycles".
    const speed = interpolate(frame, [fastAt, fastAt + 20], [0.012, 0.09], clamp);
    let turns = 0;
    for (let f = loopAt; f < frame; f++) turns += f >= steps[2].at ? interpolate(f, [fastAt, fastAt + 20], [0.012, 0.09], clamp) : 0;
    const R = 200;
    const pos = (k: number) => ({ x: 300 + Math.cos((k / 3) * 2 * Math.PI - Math.PI / 2) * R, y: 260 + Math.sin((k / 3) * 2 * Math.PI - Math.PI / 2) * R });
    const dot = pos(turns * 3);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
        <div style={{ position: 'relative', width: 600, height: 520 }}>
          <svg width={600} height={520} style={{ position: 'absolute', inset: 0 }}>
            <circle cx={300} cy={260} r={R} stroke={colors.line} strokeWidth={6} fill="none" strokeDasharray="14 12" />
            {frame >= steps[2].at ? <circle cx={dot.x} cy={dot.y} r={16} fill={colors.action} opacity={speed > 0.05 ? 0.8 : 1} /> : null}
          </svg>
          {steps.map((s, k) => {
            const p = pos(k);
            return (
              <div key={s.t} style={{ ...enterStyle(enter(frame, fps, s.at)), position: 'absolute', left: p.x - 120, top: p.y - 45, width: 240, height: 90, borderRadius: 18, background: colors.bgRaised, border: `3px solid ${colors.concept}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 700 }}>
                {s.t}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 640 }}>
          <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 700, letterSpacing: '0.1em' }}>A PROGRAM = SMALL INSTRUCTIONS</div>
          {['add these two numbers', 'compare these values', 'move this byte over there'].map((t, i) => (
            <div key={t} style={{ ...enterStyle(enter(frame, fps, i * 6)), padding: '14px 22px', borderRadius: 12, background: colors.bgDeep, border: `2px solid ${colors.line}`, fontSize: 32, fontFamily: fonts.mono }}>
              {t}
            </div>
          ))}
          <div style={{ height: 70 }}>
            <Appear at={beat(scene, 'CPU speed is often')}>
              <Tag text="Gigahertz = billions of cycles a second" color={colors.action} size={32} />
            </Appear>
          </div>
        </div>
      </div>
    );
  }
  const labelAt = beat(scene, 'The chef is the CPU');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <Kitchen width={1500} labels={{ cpu: ramp(frame, labelAt, 12) }} focus={{ parts: ['cpu'], amount: 1 }} cores={frame >= coresAt ? ramp(frame, coresAt, 20) : 0} />
      <div style={{ height: 100, display: 'flex', gap: 20 }}>
        {frame < loopAt ? (
          ['add these two numbers', 'compare these values', 'move this byte over there'].map((t, i) => (
            <Appear key={t} at={listAt + 12 + i * 14}>
              <Tag text={t} color={colors.concept} size={30} mono />
            </Appear>
          ))
        ) : (
          <Appear at={coresAt}>
            <Tag text="Several cores = several chefs" color={colors.action} size={34} />
          </Appear>
        )}
      </div>
    </div>
  );
};

const KitchenWithChip: React.FC<{ kitchen: KitchenProps; chips?: { text: string; at: number; color?: string }[] }> = ({ kitchen, chips = [] }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
    <Kitchen width={1500} {...kitchen} />
    <div style={{ height: 90, display: 'flex', gap: 24 }}>
      {chips.map((c) => (
        <Appear key={c.text} at={c.at}>
          <Tag text={c.text} color={c.color ?? colors.concept} size={34} />
        </Appear>
      ))}
    </div>
  </div>
);

/** Scene 21 · The counter is RAM: items on it; the lights go off and it's empty. */
const KitchenRam: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const offAt = beat(scene, 'loses everything');
  const lights = frame < offAt ? 1 : interpolate(frame, [offAt, offAt + 8, offAt + 30, offAt + 44], [1, 0, 0, 1], clamp);
  const cleared = frame >= offAt + 10;
  return (
    <KitchenWithChip
      kitchen={{
        labels: { cpu: 1, ram: ramp(frame, beat(scene, 'The counter is memory'), 12) },
        focus: { parts: ['ram'], amount: 1 },
        counterItems: cleared ? [] : [0, 1, 2, 3].map(() => ({ progress: 1 })),
        lights,
      }}
      chips={[
        { text: 'Volatile: power off = empty', at: beat(scene, 'RAM is volatile'), color: colors.warning },
        { text: '16 GB · a typical new laptop', at: beat(scene, 'might have 16 gigabytes'), color: colors.action },
      ]}
    />
  );
};

/** Scene 22 · The pantry is storage; opening an app brings items to the counter. */
const KitchenStorage: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const openAt = beat(scene, 'when you open an app');
  return (
    <KitchenWithChip
      kitchen={{
        labels: { cpu: 1, ram: 1, storage: ramp(frame, beat(scene, 'The pantry is storage'), 12) },
        focus: frame < openAt ? { parts: ['storage'], amount: 1 } : { parts: ['storage', 'ram'], amount: 1 },
        pantryLabels: ramp(frame, beat(scene, 'Your files'), 12),
        counterItems: [0, 1, 2].map((i) => ({ progress: interpolate(frame, [openAt + i * 12, openAt + 30 + i * 12], [0, 1], clamp) })),
      }}
      chips={[
        { text: 'Keeps everything with the power off', at: beat(scene, 'it keeps everything'), color: colors.success },
        { text: '512 GB', at: beat(scene, 'That same laptop'), color: colors.action },
        { text: 'Much slower than RAM', at: beat(scene, 'much slower to reach'), color: colors.warning },
      ]}
    />
  );
};

/** Scene 23 · The spice rack is cache; then the speed ladder. */
const KitchenCache: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ladderAt = beat(scene, 'Small and close');
  if (frame >= ladderAt) {
    const rungs = [
      { t: 'Cache · fastest, smallest, closest', c: colors.success },
      { t: 'RAM · fast, medium', c: colors.action },
      { t: 'Storage · slowest, biggest, farthest', c: colors.warning },
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ fontSize: type.title - 10, fontWeight: 700 }}>Small and close is fast</div>
        {rungs.map((r, i) => (
          <div key={r.t} style={{ ...enterStyle(enter(frame, fps, ladderAt + i * 10)), width: 760 + i * 200, padding: '22px 30px', borderRadius: 16, border: `3px solid ${r.c}`, background: `${r.c}1A`, fontSize: 40, fontWeight: 700, textAlign: 'center' }}>
            {r.t}
          </div>
        ))}
        <div style={{ height: 70 }}>
          <Appear at={beat(scene, 'trade-off')}>
            <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600 }}>A trade-off you&apos;ll see all over computing</div>
          </Appear>
        </div>
      </div>
    );
  }
  const rackAt = beat(scene, 'a spice rack');
  return (
    <KitchenWithChip
      kitchen={{
        labels: { cpu: 1, ram: 1, storage: 1, cache: ramp(frame, beat(scene, 'the cache.'), 12) },
        cache: ramp(frame, rackAt, 14),
        focus: frame < rackAt ? { parts: ['cpu', 'ram'], amount: 1 } : { parts: ['cache', 'cpu'], amount: 1 },
        counterItems: [0, 1, 2].map(() => ({ progress: 1 })),
      }}
      chips={[{ text: 'Small, very fast memory on the CPU itself', at: beat(scene, 'Cache is a small'), color: colors.concept }]}
    />
  );
};

/** Scene 24 · The line cooks are the GPU. */
const KitchenGpu: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  return (
    <KitchenWithChip
      kitchen={{
        labels: { cpu: 1, ram: 1, storage: 1, gpu: ramp(frame, beat(scene, 'the line cooks are'), 12), cache: 1 },
        cache: 1,
        focus: { parts: ['gpu'], amount: 1 },
      }}
      chips={[
        { text: 'One simple job each', at: beat(scene, 'Each one does'), color: colors.concept },
        { text: 'Lots of them, all at once', at: beat(scene, 'But there are lots'), color: colors.action },
      ]}
    />
  );
};

/** Scene 24 · A grid of pixels filling all at once (line-cook work). */
const PixelFill: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = beat(scene, "That's perfect for drawing");
  const p = ramp(frame, at + 6, 10);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${GW}, 16px)`, gap: 2 }}>
      {Array.from({ length: GW * GH }, (_, i) => {
        const c = pixelColor(i % GW, Math.floor(i / GW));
        return <div key={i} style={{ width: 16, height: 16, borderRadius: 3, background: p > 0 ? `rgb(${c.join(',')})` : colors.bgRaised, opacity: 0.4 + 0.6 * p }} />;
      })}
    </div>
  );
};

/** Scene 25 · Too many tabs: the counter overflows, things shuttle back to the pantry; then a restart clears it. */
const TooManyTabs: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tabsAt = beat(scene, 'browser tabs open');
  const fillAt = beat(scene, 'the counter fills up');
  const backAt = beat(scene, 'out of RAM and into storage');
  const returnAt = beat(scene, 'moving them back');
  const restartAt = beat(scene, 'when restarting fixes');
  const lights = frame < restartAt ? 1 : interpolate(frame, [restartAt, restartAt + 8, restartAt + 26, restartAt + 40], [1, 0, 0, 1], clamp);
  const cleared = frame >= restartAt + 10;
  const items = Array.from({ length: 6 }, (_, i) => {
    let p = interpolate(frame, [fillAt + i * 6, fillAt + 20 + i * 6], [0, 1], clamp);
    if (i >= 4) p = Math.min(p, 1 - ramp(frame, backAt + (i - 4) * 10, 20) + ramp(frame, returnAt + (i - 4) * 10, 20));
    return { progress: cleared ? 0 : p };
  });
  const tabs = Math.floor(interpolate(frame, [tabsAt, tabsAt + 30], [1, 14], clamp));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div style={{ fontSize: type.small, fontWeight: 700, letterSpacing: '0.14em', color: colors.action }}>REAL WORLD · WHERE YOU&apos;LL SEE THIS</div>
      <div style={{ ...enterStyle(enter(frame, fps, 0)), display: 'flex', gap: 4, width: 1400, padding: '10px 12px 0', borderRadius: '14px 14px 0 0', background: '#1B2437' }}>
        {Array.from({ length: tabs }, (_, i) => (
          <div key={i} style={{ flex: 1, minWidth: 0, height: 38, borderRadius: '10px 10px 0 0', background: i === tabs - 1 ? colors.bgRaised : '#2A364C', fontSize: 16, color: colors.muted, padding: '8px 10px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            Tab {i + 1}
          </div>
        ))}
      </div>
      <Kitchen width={1400} labels={{ ram: 1, storage: 1, cpu: 1 }} focus={{ parts: ['ram', 'storage'], amount: 1 }} counterItems={items} lights={lights} />
      <div style={{ height: 80, display: 'flex', gap: 20 }}>
        <Appear at={beat(scene, 'everything starts to drag')}>
          <Tag text="Swapping to storage = slow" color={colors.warning} size={32} />
        </Appear>
        <Appear at={beat(scene, 'RAM gets wiped clean')}>
          <Tag text="Restart: RAM wiped clean" color={colors.success} size={32} />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 26 · A mock spec panel (fake values, no brands), each row with its kitchen job. */
const SpecSheet: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [
    { k: 'Processor', v: '8 cores', job: 'the chef', at: beat(scene, 'The processor') },
    { k: 'Memory', v: '16 GB', job: 'the counter', at: beat(scene, 'The memory') },
    { k: 'Storage', v: '512 GB SSD', job: 'the pantry', at: beat(scene, 'The storage') },
    { k: 'Graphics', v: 'Integrated', job: 'the line cooks', at: beat(scene, 'the graphics card') },
  ];
  return (
    <div style={{ ...enterStyle(enter(frame, fps, 0)), width: 1250, borderRadius: 22, background: '#F8FAFC', color: '#0F172A', padding: '34px 44px', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontSize: 34, fontWeight: 700, marginBottom: 14 }}>About this computer</div>
      {rows.map((r) => (
        <div key={r.k} style={{ display: 'flex', alignItems: 'center', gap: 30, padding: '18px 0', borderTop: '2px solid #E2E8F0' }}>
          <div style={{ width: 260, fontSize: 32, fontWeight: 600, color: '#475569' }}>{r.k}</div>
          <div style={{ flex: 1, fontSize: 34, fontWeight: 700 }}>{r.v}</div>
          <div style={{ ...enterStyle(enter(frame, fps, r.at)), padding: '8px 20px', borderRadius: 999, background: '#CCFBF1', border: '2px solid #0D9488', color: '#0F766E', fontSize: 28, fontWeight: 700 }}>= {r.job}</div>
        </div>
      ))}
    </div>
  );
};

// ───────────────────────────── Part 6 ─────────────────────────────

/** Made-up bytes, labelled as an illustration (not real machine code for any CPU). */
const FAKE_BYTES = Array.from({ length: 40 }, (_, i) => Math.floor(Math.abs(Math.sin(i * 7.31) * 9973) % 256));

/** Scene 27 · A wall of bits (illustration), two CPU families with a ✕, and "slow, painful, error-prone". */
const MachineCode: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const wallAt = beat(scene, 'a pattern of bits');
  const famAt = beat(scene, 'Different families');
  const rawAt = beat(scene, 'writing programs as raw bits');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ position: 'relative', width: 1400, opacity: ramp(frame, wallAt, 12) }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px', fontFamily: fonts.mono, fontSize: 26, color: colors.concept, opacity: 0.85, height: 150, overflow: 'hidden' }}>
          {FAKE_BYTES.map((b, i) => (
            <span key={i}>{byte(b)}</span>
          ))}
        </div>
        <div style={{ position: 'absolute', right: 0, bottom: -34, fontSize: 20, color: colors.muted }}>illustration</div>
      </div>
      <div style={{ height: 100, display: 'flex', alignItems: 'center', gap: 30, opacity: ramp(frame, famAt, 12) }}>
        <Tag text="CPU family A" color={colors.concept} size={34} />
        <span style={{ fontSize: 60, fontWeight: 700, color: colors.warning }}>✕</span>
        <Tag text="CPU family B" color={colors.ai} size={34} />
      </div>
      <div style={{ height: 80 }}>
        <Appear at={rawAt}>
          <Tag text="By hand: slow, painful, easy to get wrong" color={colors.warning} size={34} />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 29 · 405 billion parameters × 2 bytes = 810 GB; a matrix multiply; the line cooks. */
const AINumbers: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const paramsAt = beat(scene, 'comes in a version');
  const bytesAt = beat(scene, 'Stored at 16 bits');
  const mulAt = beat(scene, 'Running the model');
  const cooksAt = beat(scene, "That's line-cook work");
  const n = interpolate(frame, [paramsAt, paramsAt + 40], [0, VALUES.params], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const grid = (seed: number, hi: boolean) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 74px)', gap: 6 }}>
      {Array.from({ length: 16 }, (_, i) => {
        const v = (Math.sin(i * 3.7 + seed) * 0.9).toFixed(2);
        const lit = frame >= mulAt && Math.floor((frame - mulAt) / 4) % 16 === i;
        return (
          <div key={i} style={{ height: 46, borderRadius: 8, background: lit || hi ? `${colors.action}33` : colors.bgDeep, border: `2px solid ${lit ? colors.action : colors.line}`, fontFamily: fonts.mono, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {v}
          </div>
        );
      })}
    </div>
  );
  return (
    <AITieInCard title="AI tie-in · models are numbers" width={1700}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 720 }}>
          <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600, opacity: ramp(frame, beat(scene, 'called parameters'), 10) }}>Parameters · Llama 3.1 405B (Meta, 2024)</div>
          <div style={{ fontFamily: fonts.mono, fontSize: 62, fontWeight: 700, color: colors.ai, opacity: ramp(frame, paramsAt, 10), fontVariantNumeric: 'tabular-nums' }}>{fmt(Math.round(n / 1e9) * 1e9)}</div>
          <div style={{ fontFamily: fonts.mono, fontSize: 40, fontWeight: 700, opacity: ramp(frame, bytesAt, 10) }}>
            × 2 bytes (16 bits) <span style={{ color: colors.success, opacity: ramp(frame, beat(scene, 'about 810 gigabytes'), 10) }}>≈ {VALUES.modelBytes / 1e9} GB</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: ramp(frame, mulAt, 12) }}>
          {grid(1, false)}
          <span style={{ fontSize: 50, fontWeight: 700 }}>×</span>
          {grid(5, false)}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 40, height: 230 }}>
        <div style={{ opacity: ramp(frame, cooksAt, 14) }}>
          <Kitchen width={760} labels={{ gpu: 1 }} slots={false} focus={{ parts: ['gpu'], amount: 1 }} />
        </div>
        <Appear at={beat(scene, 'a big reason AI models')}>
          <Tag text="Lots of simple math at once → GPUs" color={colors.ai} size={36} />
        </Appear>
      </div>
    </AITieInCard>
  );
};

const Bubble: React.FC<{ who: 'you' | 'ai'; label: string; at: number; children: React.ReactNode }> = ({ who, label, at, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at - 1) return null;
  return (
    <div style={{ ...enterStyle(enter(frame, fps, at)), alignSelf: who === 'you' ? 'flex-end' : 'flex-start', maxWidth: 780, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '0.1em', color: colors.muted, textAlign: who === 'you' ? 'right' : 'left' }}>{label}</div>
      <div style={{ padding: '14px 20px', borderRadius: 16, background: who === 'you' ? '#2A364C' : `${colors.ai}24`, border: who === 'ai' ? `2px solid ${colors.ai}66` : 'none', fontSize: 24, lineHeight: 1.32, display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
    </div>
  );
};

const MiniTable: React.FC<{ rows: { label: string; cells: string[] }[]; hi?: number }> = ({ rows, hi }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `auto repeat(${rows[0].cells.length}, 1fr)`, gap: 4, fontSize: 22 }}>
    {rows.map((r) => (
      <div key={r.label} style={{ display: 'contents' }}>
        <div style={{ padding: '4px 10px', color: colors.muted, fontWeight: 600 }}>{r.label}</div>
        {r.cells.map((c, i) => (
          <div key={i} style={{ padding: '4px 10px', borderRadius: 6, textAlign: 'center', fontFamily: fonts.mono, background: i === hi ? `${colors.action}33` : '#0B122288', border: i === hi ? `2px solid ${colors.action}` : '2px solid transparent', whiteSpace: 'nowrap' }}>
            {c}
          </div>
        ))}
      </div>
    ))}
  </div>
);

/**
 * Scene 30 · The AI tutor: the prompt, the AI's real first question, a sample wrong answer ("9"),
 * and the AI's real reply pointing at the missed 2s place (src/lessons/lesson-02-real.ts).
 */
const AITutor: CustomScene = ({ scene }) => {
  const askAt = beat(scene, 'and ask it');
  const q1At = beat(scene, 'Do the math yourself');
  const ansAt = beat(scene, 'on paper or on your fingers');
  const replyAt = beat(scene, 'The AI checks your work');
  const goodAt = beat(scene, 'points to the mistake');
  const badAt = beat(scene, 'You first, then AI');
  const f = AI_TUTOR.first;
  const s = AI_TUTOR.second;
  return (
    <AITieInCard title="AI tie-in · a tutor that checks your math" width={1760}>
      <div style={{ display: 'flex', gap: 34 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Bubble who="you" label="YOU" at={askAt}>
            {AI_TUTOR.prompt}
          </Bubble>
          <Bubble who="ai" label="AI" at={q1At}>
            <span>{f.intro}</span>
            <MiniTable rows={[{ label: '', cells: f.table.map(String) }]} />
            <span>{f.howTo}</span>
            <span>
              <b>{f.question[0]}</b> {f.question[1]}
            </span>
          </Bubble>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Bubble who="you" label="YOU · SAMPLE ANSWER" at={ansAt}>
            {AI_TUTOR.sampleAnswer}
          </Bubble>
          <Bubble who="ai" label="AI" at={replyAt}>
            <b>{s.opener}</b>
            <MiniTable
              rows={[
                { label: 'Bit', cells: s.bits },
                { label: 'Place value', cells: s.places.map(String) },
                { label: 'Counts?', cells: s.counts },
              ]}
              hi={s.missedIndex}
            />
            <span>{s.explain}</span>
            <span>{s.close}</span>
          </Bubble>
          <div style={{ display: 'flex', gap: 40, marginTop: 6, height: 50 }}>
            <Appear at={goodAt} style={{ fontSize: 30, fontWeight: 600 }}>
              <span style={{ color: colors.success }}>✓ </span>Ask it to quiz you
            </Appear>
            <Appear at={badAt} style={{ fontSize: 30, fontWeight: 600 }}>
              <span style={{ color: colors.warning }}>✗ </span>Ask it for the answers
            </Appear>
          </div>
        </div>
      </div>
    </AITieInCard>
  );
};

/** Keeps the scene type in use for shared helpers. */
export type { TimedScene };

export const lesson02Custom: Record<string, CustomScene> = {
  intoNumbers: IntoNumbers,
  calibration: Calibration,
  voltageBands: VoltageBands,
  bitRow: BitRow,
  transistorCount: TransistorCount,
  decimalBoard: DecimalBoard,
  binaryBoard: BinaryBoard,
  workedExample: WorkedExample,
  tryIt: TryIt,
  handCount: HandCount,
  byteScene: ByteScene,
  letters: Letters,
  colorMixer: ColorMixer,
  pixels: Pixels,
  sameBits: SameBits,
  kitchenIntro: KitchenIntro,
  kitchenCpu: KitchenCpu,
  kitchenRam: KitchenRam,
  kitchenStorage: KitchenStorage,
  kitchenCache: KitchenCache,
  kitchenGpu: KitchenGpu,
  pixelFill: PixelFill,
  tooManyTabs: TooManyTabs,
  specSheet: SpecSheet,
  machineCode: MachineCode,
  aiNumbers: AINumbers,
  aiTutor: AITutor,
};

/** Exported for the Short. */
export { bin };
