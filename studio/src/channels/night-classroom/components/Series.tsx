import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ramp } from './Appear';
import { colors, enter, enterStyle, fonts, Tone, toneColor, type } from '../theme';

// ───────────────────────────── Title and progress ─────────────────────────────

/** Series name, stage, lesson number and title. */
export const LessonTitleCard: React.FC<{ stage: string; lesson: number; title: string }> = ({ stage, lesson, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, textAlign: 'center' }}>
      <div style={{ ...enterStyle(enter(frame, fps, 0)), fontSize: type.label, fontWeight: 700, letterSpacing: '0.22em', color: colors.concept }}>LEARN TO CODE</div>
      <div style={{ ...enterStyle(enter(frame, fps, 6)), padding: '8px 22px', borderRadius: 999, border: `2px solid ${colors.line}`, fontSize: type.small, color: colors.muted, fontWeight: 600 }}>{stage}</div>
      <div style={{ ...enterStyle(enter(frame, fps, 12)), fontSize: type.subtitle, color: colors.action, fontWeight: 700 }}>Lesson {lesson}</div>
      <div style={{ ...enterStyle(enter(frame, fps, 18)), fontSize: type.hero, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.02em', maxWidth: 1500 }}>{title}</div>
    </div>
  );
};

export const STAGES = [
  { name: 'Year 1', sub: 'Foundations', from: 1, to: 24 },
  { name: 'Year 2', sub: 'Core CS', from: 25, to: 46 },
  { name: 'Year 3', sub: 'Engineering', from: 47, to: 65 },
  { name: 'Year 4', sub: 'Advanced & career', from: 66, to: 73 },
  { name: 'Graduate', sub: 'Overview', from: 74, to: 78 },
];
/** Project weeks and the capstone, from the series schedule. */
export const PROJECT_LESSONS = [14, 20, 24, 35, 45, 65, 68, 71];

type ProgressProps = {
  /** Lesson to mark with "you are here". */
  current?: number;
  /** Frame each stage lights at; omit for all lit. */
  stageAt?: number[];
  /** Topic chips per stage, shown as each stage lights. */
  chips?: string[][];
  /** Frame the project-week flags appear. */
  flagsAt?: number;
  /** Extra lessons to highlight, and a dotted link between two of them. */
  highlight?: number[];
  link?: { from: number; to: number; label: string; at: number };
  /** Dim everything but the current marker. */
  dimRest?: boolean;
};

/** A horizontal path from Year 1 to Graduate, with the current lesson marked. */
export const ProgressMap: React.FC<ProgressProps> = ({ current, stageAt, chips, flagsAt, highlight = [], link, dimRest = false }) => {
  const frame = useCurrentFrame();
  const W = 1640;
  const x = (lesson: number) => ((lesson - 0.5) / 78) * W;
  const stageColor = [colors.concept, colors.concept, colors.concept, colors.concept, colors.ai];
  return (
    <div style={{ position: 'relative', width: W, height: chips ? 480 : 300 }}>
      {STAGES.map((s, i) => {
        const lit = stageAt ? ramp(frame, stageAt[i], 14) : dimRest ? 0.35 : 1;
        const left = x(s.from) - W / 78 / 2;
        const width = ((s.to - s.from + 1) / 78) * W;
        return (
          <div key={s.name} style={{ position: 'absolute', left, width, top: 120 }}>
            <div style={{ height: 14, borderRadius: 7, margin: '0 4px', background: stageColor[i], opacity: 0.25 + 0.75 * lit }} />
            <div style={{ marginTop: 18, textAlign: 'center', opacity: 0.35 + 0.65 * lit }}>
              <div style={{ fontSize: 30, fontWeight: 700 }}>{s.name}</div>
              <div style={{ fontSize: 22, color: colors.muted }}>{s.sub}</div>
            </div>
            {chips?.[i] ? (
              <div style={{ position: 'absolute', top: 146, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: lit, translate: `0px ${(1 - lit) * 10}px` }}>
                {chips[i].map((c) => (
                  <span key={c} style={{ fontSize: 20, padding: '4px 10px', borderRadius: 8, background: colors.bgRaised, border: `1px solid ${colors.line}`, whiteSpace: 'nowrap' }}>
                    {c}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
      {flagsAt !== undefined
        ? PROJECT_LESSONS.map((l, i) => (
            <div key={l} style={{ position: 'absolute', left: x(l), top: 76, translate: '-50% 0', opacity: ramp(frame, flagsAt + i * 4, 8) }}>
              <svg width={30} height={42} viewBox="0 0 30 42">
                <path d="M4 40 V4 H26 L20 12 L26 20 H4" fill={`${colors.action}55`} stroke={colors.action} strokeWidth={3} strokeLinejoin="round" />
              </svg>
            </div>
          ))
        : null}
      {highlight.map((l) => (
        <div key={l} style={{ position: 'absolute', left: x(l), top: 116, translate: '-50% 0', width: 22, height: 22, borderRadius: '50%', background: colors.action, boxShadow: `0 0 18px ${colors.action}` }} />
      ))}
      {link ? (
        <svg width={W} height={120} style={{ position: 'absolute', left: 0, top: 0, opacity: ramp(frame, link.at, 14) }}>
          <path d={`M ${x(link.from)} 110 C ${x(link.from)} 40 ${x(link.to)} 40 ${x(link.to)} 110`} fill="none" stroke={colors.action} strokeWidth={4} strokeDasharray="10 10" />
          <text x={(x(link.from) + x(link.to)) / 2} y={44} fill={colors.action} fontSize={26} fontWeight={700} textAnchor="middle" fontFamily={fonts.sans}>
            {link.label}
          </text>
        </svg>
      ) : null}
      {current !== undefined ? (
        <div style={{ position: 'absolute', left: x(current), top: 30, translate: '-50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ padding: '6px 14px', borderRadius: 10, background: colors.action, color: colors.bg, fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap' }}>Lesson {current}</div>
          <div style={{ width: 4, height: 54, background: colors.action }} />
          <div style={{ width: 26, height: 26, borderRadius: '50%', background: colors.action, boxShadow: `0 0 24px ${colors.action}`, marginTop: -10 }} />
        </div>
      ) : null}
    </div>
  );
};

// ───────────────────────────── Cards ─────────────────────────────

const Card: React.FC<{ accent: string; children: React.ReactNode; width?: number; edge?: 'left' | 'all' }> = ({ accent, children, width = 1100, edge = 'left' }) => (
  <div
    style={{
      width,
      padding: '34px 42px',
      borderRadius: 20,
      background: colors.bgRaised,
      border: `2px solid ${edge === 'all' ? accent : colors.line}`,
      borderLeft: `8px solid ${accent}`,
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
    }}
  >
    {children}
  </div>
);
const Kicker: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <div style={{ fontSize: type.small, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color }}>{children}</div>
);

/** Today's goals as a checklist; items tick off at the given frames (during the recap). */
export const GoalsCard: React.FC<{ goals: string[]; at?: number[]; tickAt?: number[] }> = ({ goals, at = [], tickAt = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Card accent={colors.action} width={1240}>
      <Kicker color={colors.action}>Today's goals</Kicker>
      {goals.map((g, i) => {
        const done = tickAt[i] !== undefined && frame >= tickAt[i];
        return (
          <div key={g} style={{ ...enterStyle(enter(frame, fps, at[i] ?? 0)), display: 'flex', alignItems: 'center', gap: 22, fontSize: type.body, lineHeight: 1.3 }}>
            <div style={{ flex: 'none', width: 42, height: 42, borderRadius: 10, border: `3px solid ${done ? colors.success : colors.action}`, background: done ? `${colors.success}33` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.success, fontSize: 30, fontWeight: 700 }}>
              {done ? '✓' : ''}
            </div>
            {g}
          </div>
        );
      })}
    </Card>
  );
};

/** A term plus its one-line definition (teal). */
export const ConceptCard: React.FC<{ term: string; def: string; width?: number }> = ({ term, def, width = 1100 }) => (
  <Card accent={colors.concept} width={width}>
    <Kicker color={colors.muted}>New term</Kicker>
    <div style={{ fontSize: type.title - 8, fontWeight: 700, color: colors.concept, lineHeight: 1.05 }}>{term}</div>
    <div style={{ fontSize: type.body, lineHeight: 1.35 }}>{def}</div>
  </Card>
);

/** "Where you'll see this" examples (amber edge). */
export const RealWorldCard: React.FC<{ title: string; children?: React.ReactNode; width?: number }> = ({ title, children, width = 1100 }) => (
  <Card accent={colors.action} edge="all" width={width}>
    <Kicker color={colors.action}>Real world</Kicker>
    <div style={{ fontSize: type.subtitle, fontWeight: 700 }}>{title}</div>
    {children}
  </Card>
);

/** The blue AI tie-in card, the same in every lesson. */
export const AITieInCard: React.FC<{ title?: string; children?: React.ReactNode; width?: number }> = ({ title = 'AI tie-in', children, width = 1200 }) => (
  <div style={{ width, padding: '34px 42px', borderRadius: 24, background: `linear-gradient(140deg, ${colors.ai}2A, ${colors.bgRaised})`, border: `3px solid ${colors.ai}`, display: 'flex', flexDirection: 'column', gap: 18 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: `radial-gradient(circle at 40% 38%, #CFE0FF 0%, ${colors.ai} 45%, #1D3F8F 100%)`, boxShadow: `0 0 20px ${colors.ai}` }} />
      <Kicker color={colors.ai}>{title}</Kicker>
    </div>
    {children}
  </div>
);

/** The assignment, an estimated time, and where to find it. */
export const PracticeCard: React.FC<{ tasks: string[]; time: string; note: string; at?: number[] }> = ({ tasks, time, note, at = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Card accent={colors.action} edge="all" width={1300}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Kicker color={colors.action}>Practice</Kicker>
        <span style={{ fontSize: type.small, color: colors.muted, fontWeight: 600 }}>{time}</span>
      </div>
      {tasks.map((t, i) => (
        <div key={t} style={{ ...enterStyle(enter(frame, fps, at[i] ?? 0)), display: 'flex', gap: 18, fontSize: type.body, lineHeight: 1.3 }}>
          <span style={{ color: colors.action, fontWeight: 700 }}>{i + 1}</span>
          {t}
        </div>
      ))}
      <div style={{ fontSize: type.small, color: colors.muted }}>{note}</div>
    </Card>
  );
};

export const RecapCard: React.FC<{ points: string[]; at?: number[] }> = ({ points, at = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Card accent={colors.concept} width={1300}>
      <Kicker color={colors.concept}>Recap</Kicker>
      {points.map((p, i) => (
        <div key={p} style={{ ...enterStyle(enter(frame, fps, at[i] ?? 0)), display: 'flex', gap: 20, fontSize: type.body, lineHeight: 1.3 }}>
          <span style={{ color: colors.concept, fontWeight: 700 }}>{i + 1}</span>
          {p}
        </div>
      ))}
    </Card>
  );
};

export const NextLessonCard: React.FC<{ lesson: number; title: string; subscribe?: string }> = ({ lesson, title, subscribe = 'New lessons Mon · Wed · Fri · Subscribe' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ ...enterStyle(enter(frame, fps, 0)), fontSize: type.label, color: colors.muted, fontWeight: 700, letterSpacing: '0.14em' }}>NEXT LESSON</div>
      <div style={{ ...enterStyle(enter(frame, fps, 6)), width: 1100, padding: '44px 50px', borderRadius: 26, background: colors.bgRaised, border: `3px solid ${colors.concept}`, textAlign: 'center' }}>
        <div style={{ fontSize: type.subtitle, color: colors.concept, fontWeight: 700 }}>Lesson {lesson}</div>
        <div style={{ fontSize: type.title - 8, fontWeight: 700, lineHeight: 1.1, marginTop: 10 }}>{title}</div>
      </div>
      <div style={{ ...enterStyle(enter(frame, fps, 14)), padding: '16px 34px', borderRadius: 999, background: colors.action, color: colors.bg, fontSize: type.label, fontWeight: 700 }}>▶ {subscribe}</div>
    </div>
  );
};

/** Tips (teal), common mistakes (coral) and pause prompts (amber). */
export const Callout: React.FC<{ variant: 'tip' | 'mistake' | 'pause'; text: string; width?: number }> = ({ variant, text, width }) => {
  const c = variant === 'tip' ? colors.concept : variant === 'mistake' ? colors.warning : colors.action;
  const label = variant === 'tip' ? 'Tip' : variant === 'mistake' ? 'Common mistake' : 'Pause the video';
  return (
    <div style={{ width, maxWidth: 1300, display: 'flex', alignItems: 'center', gap: 26, padding: '24px 34px', borderRadius: 18, background: `${c}1C`, border: `3px solid ${c}` }}>
      <div style={{ flex: 'none', width: 56, height: 56, borderRadius: '50%', background: c, color: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 700 }}>
        {variant === 'tip' ? 'i' : variant === 'mistake' ? '!' : '❚❚'}
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: c }}>{label}</div>
        <div style={{ fontSize: type.body, fontWeight: 600, lineHeight: 1.3 }}>{text}</div>
      </div>
    </div>
  );
};

/** A numbered rule heading, e.g. "1 · Type it yourself". */
export const RuleCard: React.FC<{ n: number; title: string }> = ({ n, title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
    <div style={{ width: 110, height: 110, borderRadius: 26, background: colors.concept, color: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 700 }}>{n}</div>
    <div>
      <div style={{ fontSize: type.small, color: colors.muted, fontWeight: 700, letterSpacing: '0.14em' }}>RULE {n}</div>
      <div style={{ fontSize: type.title, fontWeight: 700 }}>{title}</div>
    </div>
  </div>
);

// ───────────────────────────── Code, terminal, browser ─────────────────────────────

/** A mock editor that types code line by line, with an optional output panel below. */
export const CodeEditor: React.FC<{
  title?: string;
  lines: string[];
  delay?: number;
  charsPerSecond?: number;
  width?: number;
  output?: { text: string; tone?: Tone; at: number };
  /** Lines rendered as diff additions (green) or removals (coral). */
  diff?: ('add' | 'del' | null)[];
}> = ({ title = 'main.js', lines, delay = 0, charsPerSecond = 26, width = 1100, output, diff }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let left = Math.max(0, ((frame - delay - 8) / fps) * charsPerSecond);
  const shown = lines.map((l) => {
    const take = Math.min(l.length, Math.floor(left));
    left -= l.length + 6;
    return l.slice(0, Math.max(0, take));
  });
  const active = shown.findIndex((l, i) => l.length < lines[i].length);
  const cursor = Math.floor(frame / (fps / 2)) % 2 === 0;
  return (
    <div style={{ ...enterStyle(enter(frame, fps, delay)), width, borderRadius: 18, overflow: 'hidden', background: colors.bgDeep, border: `2px solid ${colors.line}`, boxShadow: '0 30px 70px rgba(0,0,0,0.45)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 22px', borderBottom: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 22, color: colors.muted }}>
        <span style={{ width: 12, height: 12, borderRadius: '50%', background: colors.warning }} />
        <span style={{ width: 12, height: 12, borderRadius: '50%', background: colors.action }} />
        <span style={{ width: 12, height: 12, borderRadius: '50%', background: colors.success }} />
        <span style={{ marginLeft: 12 }}>{title}</span>
      </div>
      <div style={{ padding: '24px 28px', fontFamily: fonts.mono, fontSize: type.code, lineHeight: 1.6 }}>
        {lines.map((full, i) => {
          const d = diff?.[i];
          return (
            <div key={i} style={{ display: 'flex', gap: 24, minHeight: type.code * 1.6, background: d === 'add' ? `${colors.success}1F` : d === 'del' ? `${colors.warning}1F` : 'transparent', color: d === 'add' ? colors.success : d === 'del' ? colors.warning : colors.text }}>
              <span style={{ width: 30, textAlign: 'right', color: colors.muted, opacity: 0.5 }}>{d === 'add' ? '+' : d === 'del' ? '-' : i + 1}</span>
              <span style={{ whiteSpace: 'pre-wrap' }}>
                {shown[i]}
                {(i === active || (active === -1 && i === lines.length - 1)) && cursor ? <span style={{ color: colors.concept }}>▍</span> : null}
              </span>
            </div>
          );
        })}
      </div>
      {output && frame >= output.at ? (
        <div style={{ padding: '18px 28px', borderTop: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 28, color: toneColor(output.tone ?? 'neutral'), opacity: ramp(frame, output.at, 8) }}>
          <span style={{ color: colors.muted }}>Output › </span>
          {output.text}
        </div>
      ) : null}
    </div>
  );
};

/** A mock terminal: commands and their output, line by line. */
export const Terminal: React.FC<{ lines: { cmd?: string; out?: string; at: number }[]; width?: number }> = ({ lines, width = 1100 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 18, background: '#060B16', border: `2px solid ${colors.line}`, padding: '22px 28px', fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.6 }}>
      {lines.map((l, i) =>
        frame >= l.at ? (
          <div key={i} style={{ opacity: ramp(frame, l.at, 6) }}>
            {l.cmd ? (
              <>
                <span style={{ color: colors.success }}>&gt; </span>
                {l.cmd}
              </>
            ) : (
              <span style={{ color: colors.muted }}>{l.out}</span>
            )}
          </div>
        ) : null,
      )}
    </div>
  );
};

/** A plain browser window for simplified, original website mock-ups. */
export const BrowserMock: React.FC<{ url: string; width?: number; height?: number; children: React.ReactNode }> = ({ url, width = 1200, height = 640, children }) => (
  <div style={{ width, height, borderRadius: 18, overflow: 'hidden', background: '#F8FAFC', color: '#0F172A', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', background: '#E2E8F0' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {['#F87171', '#FBBF24', '#4ADE80'].map((c) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, padding: '8px 18px', borderRadius: 999, background: '#FFFFFF', fontFamily: fonts.mono, fontSize: 22, color: '#475569' }}>{url}</div>
    </div>
    <div style={{ flex: 1, padding: 40, fontFamily: fonts.sans }}>{children}</div>
  </div>
);

/** Boxes and arrows that build step by step. */
export const DiagramBuilder: React.FC<{ steps: { label: string; tone?: Tone }[]; at: number[]; boxWidth?: number }> = ({ steps, at, boxWidth = 300 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {steps.map((s, i) => {
        const p = enter(frame, fps, at[i] ?? 0);
        const c = toneColor(s.tone ?? 'concept');
        return (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center' }}>
            {i > 0 ? <div style={{ width: 70, textAlign: 'center', fontSize: 50, color: colors.muted, opacity: p }}>→</div> : null}
            <div style={{ ...enterStyle(p), width: boxWidth, minHeight: 130, padding: 22, borderRadius: 18, border: `3px solid ${c}`, background: `${c}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 32, fontWeight: 700, lineHeight: 1.2 }}>
              {s.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Section label in the lower-left; fades out after a few seconds. */
export const LowerThird: React.FC<{ label: string; holdSeconds?: number }> = ({ label, holdSeconds = 4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, 6);
  const out = interpolate(frame, [holdSeconds * fps, holdSeconds * fps + 12], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 0, bottom: 0, ...enterStyle(p), opacity: p * out, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 26px', borderRadius: 14, background: 'rgba(30,41,59,0.95)', border: `2px solid ${colors.line}`, fontSize: type.label, fontWeight: 600 }}>
      <div style={{ width: 6, height: 32, borderRadius: 3, background: colors.concept }} />
      {label}
    </div>
  );
};
