import type { Caption } from '@remotion/captions';
import { interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CarSystem } from '../components/CarSystem';
import { AlertIcon, CheckMark } from '../components/Icons';
import { SourceTag, StatCard } from '../components/Stats';
import type { TimedScene } from '../script/load';
import words01 from '../script/words/short-01.json';
import words02 from '../script/words/short-02.json';
import words03 from '../script/words/short-03.json';
import words04 from '../script/words/short-04.json';
import words05 from '../script/words/short-05.json';
import words06 from '../script/words/short-06.json';
import words07 from '../script/words/short-07.json';
import words08 from '../script/words/short-08.json';
import words09 from '../script/words/short-09.json';
import { colors, fonts } from '../theme';
import { AppWindow } from '../videos/v02/ScenesA';
import { ChefIcon, FarmIcon } from '../videos/v03/ScenesA';
import { ShortFrame, SHORT } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 1 · The engine and the car: amber parts snap onto the core, then the car rolls forward. */
const V01: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const rollAt = beat(scene, 'so people can actually');
  const roll = interpolate(frame, [rollAt, rollAt + 45], [0, 120], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const parts = [
    { label: 'Instructions', at: beat(scene, 'the instructions,') },
    { label: 'Data', at: beat(scene, 'the data,') },
    { label: 'Tools', at: beat(scene, 'the tools,') },
    { label: 'Testing', at: beat(scene, 'the testing,') },
    { label: 'The app', at: beat(scene, 'and the app') },
  ];
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <div style={{ translate: `${roll - 60}px 0px` }}>
        <CarSystem scale={0.63} labelSize={36} delay={0} outlineAt={beat(scene, 'builds the car')} coreLabel="The model" parts={parts} />
      </div>
    </div>
  );
};

/** Short 2 · Four gap cards, each flipping to the AI engineer's fix. */
const V02: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const fixAt = beat(scene, 'Fixing those four');
  const cards = [
    { gap: "Doesn't know your data", fix: 'Context', at: beat(scene, 'One: it') },
    { gap: 'Can be confidently wrong', fix: 'Evals', at: beat(scene, 'Two: it') },
    { gap: "Can't act on its own", fix: 'Tools', at: beat(scene, 'Three: it') },
    { gap: 'Costs money and time', fix: 'Cost control', at: beat(scene, 'Four: every') },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, justifyContent: 'center', height: '100%' }}>
      {cards.map((c, i) => {
        const at = fixAt + i * 8;
        const f = interpolate(frame, [at, at + 7, at + 14], [1, 0, 1], clamp);
        const fixed = frame >= at + 7;
        const col = fixed ? colors.human : colors.warning;
        return (
          <Appear key={c.gap} at={c.at}>
            <div style={{ height: 150, borderRadius: 22, border: `4px solid ${col}`, background: `${col}1A`, scale: `1 ${f}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px' }}>
              {fixed ? <CheckMark size={60} color={colors.human} /> : <AlertIcon size={60} />}
              <span style={{ fontSize: fixed ? 54 : 44, fontWeight: 700 }}>{fixed ? c.fix : c.gap}</span>
            </div>
          </Appear>
        );
      })}
    </div>
  );
};

const LOOP = ['Build', 'Review', 'Test', 'Save'];

/** Short 3 · The one-prompt app cracks; the real loop laps faster and catches a bug. */
const V03: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const crackAt = beat(scene, "Here's what actually happens");
  const nodeAt = [beat(scene, 'You build'), beat(scene, 'You review'), beat(scene, 'You test'), beat(scene, 'You save')];
  const againAt = beat(scene, 'Then you do that');
  const bugAt = beat(scene, "that's good news");
  const caughtAt = beat(scene, 'where you catch');
  const crack = ramp(frame, crackAt, 20);
  // Laps speed up after "do that again": angle grows with the square of time.
  const t = Math.max(0, frame - againAt);
  const laps = t * t * 0.00007 + t * 0.008; // ends around ten laps: faster, but no strobing
  const lapCount = Math.floor(laps);
  const a = laps * 2 * Math.PI - Math.PI / 2;
  const cx = SHORT.width / 2;
  const cy = 360;
  const R = 250;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {crack < 1 ? (
        <div style={{ position: 'absolute', left: 118, top: 180, opacity: 1 - crack, translate: `0px ${crack * crack * 200}px`, rotate: `${crack * 8}deg` }}>
          <AppWindow title="Finished app ✨" width={520} height={340} border={colors.human}>
            <div style={{ height: 16, width: '70%', borderRadius: 8, background: colors.human }} />
            <div style={{ height: 16, width: '90%', borderRadius: 8, background: colors.line }} />
            <div style={{ height: 16, width: '60%', borderRadius: 8, background: colors.line }} />
          </AppWindow>
        </div>
      ) : null}
      <div style={{ position: 'absolute', inset: 0, opacity: ramp(frame, crackAt + 16, 12) }}>
        <svg width={SHORT.width} height={SHORT.visualHeight} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={colors.human} strokeWidth={6} strokeDasharray="16 16" opacity={0.7} />
          {frame >= againAt ? <circle cx={cx + Math.cos(a) * R} cy={cy + Math.sin(a) * R} r={20} fill={colors.ai} /> : null}
        </svg>
        {LOOP.map((n, i) => {
          const na = (i * Math.PI) / 2 - Math.PI / 2;
          const lit = ramp(frame, nodeAt[i], 8);
          return (
            <div
              key={n}
              style={{
                position: 'absolute',
                left: cx + Math.cos(na) * R,
                top: cy + Math.sin(na) * R,
                translate: '-50% -50%',
                padding: '16px 30px',
                borderRadius: 16,
                border: `4px solid ${lit > 0.5 ? colors.human : colors.line}`,
                // Opaque, so the dashed loop line doesn't show through the label.
                background: lit > 0.5 ? '#3A2F1A' : colors.bgRaised,
                fontSize: 40,
                fontWeight: 700,
              }}
            >
              {n}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: cx, top: cy, translate: '-50% -50%', textAlign: 'center' }}>
          {frame >= againAt ? (
            <div style={{ fontSize: 30, color: colors.muted, fontWeight: 700, letterSpacing: '0.1em' }}>
              LAP <span style={{ fontSize: 64, color: colors.text, fontFamily: fonts.mono }}>{lapCount + 1}</span>
            </div>
          ) : null}
          {frame >= bugAt ? (
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', fontSize: 30, fontWeight: 700, color: frame >= caughtAt ? colors.success : colors.warning }}>
              {frame >= caughtAt ? <CheckMark size={36} /> : <AlertIcon size={36} />}
              {frame >= caughtAt ? 'Bug caught' : 'Bug'}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const MD_LINES = ['# Receipt app', 'Run: npm run dev', 'Test: npm test', 'Style: small functions, clear names'];

/** Short 4 · CLAUDE.md typed out, a before/after, then one more line added. */
const V04: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const fileAt = beat(scene, 'create a file');
  const linesAt = beat(scene, 'Put in how');
  const betterAt = beat(scene, 'the code comes back');
  const addAt = beat(scene, 'add a line');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, justifyContent: 'center', height: '100%' }}>
      <Appear at={fileAt}>
        <div style={{ borderRadius: 20, background: '#0E1530', border: `3px solid ${colors.human}`, padding: '24px 28px', fontFamily: fonts.mono, fontSize: 32, lineHeight: 1.6 }}>
          <div style={{ fontSize: 24, color: colors.muted, marginBottom: 6 }}>CLAUDE.md</div>
          {MD_LINES.map((l, i) => (
            <div key={l} style={{ opacity: ramp(frame, linesAt + i * 12, 8) }}>
              {l}
            </div>
          ))}
          <div style={{ color: colors.human, opacity: ramp(frame, addAt, 10) }}>Never rename unless asked</div>
        </div>
      </Appear>
      <Appear at={betterAt} style={{ display: 'flex', gap: 20 }}>
        <div style={{ flex: 1, borderRadius: 16, padding: 18, background: colors.bgRaised, border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 28, color: colors.muted, whiteSpace: 'pre-wrap' }}>
          <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 24, marginBottom: 8 }}>Before</div>
          {'function f(a,b){\n return a.p*b}'}
        </div>
        <div style={{ flex: 1, borderRadius: 16, padding: 18, background: `${colors.human}14`, border: `3px solid ${colors.human}`, fontFamily: fonts.mono, fontSize: 28, whiteSpace: 'pre-wrap' }}>
          <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 24, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, color: colors.human }}>
            After <CheckMark size={28} color={colors.human} />
          </div>
          {'lineTotal(item)'}
        </div>
      </Appear>
    </div>
  );
};

/** Short 5 · Makes the model vs builds with the model; "start here" points at the chef. */
const V05: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const mlAt = beat(scene, 'A machine learning engineer');
  const aiAt = beat(scene, 'An AI engineer uses');
  const startAt = beat(scene, 'the AI engineering path');
  const point = ramp(frame, startAt, 12);
  const card = (color: string): React.CSSProperties => ({
    width: 360,
    height: 470,
    borderRadius: 24,
    border: `4px solid ${color}`,
    background: colors.bgRaised,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    textAlign: 'center',
    padding: 20,
  });
  return (
    <div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Appear at={mlAt}>
        <div style={{ ...card(colors.ai), opacity: 1 - point * 0.4 }}>
          <FarmIcon size={170} />
          <div style={{ fontSize: 40, fontWeight: 700, color: colors.ai }}>ML engineer</div>
          <div style={{ fontSize: 32, color: colors.muted }}>Makes the model</div>
        </div>
      </Appear>
      <Appear at={aiAt}>
        <div style={{ ...card(colors.human), boxShadow: `0 0 ${60 * point}px ${colors.human}88` }}>
          <ChefIcon size={170} />
          <div style={{ fontSize: 40, fontWeight: 700, color: colors.human }}>AI engineer</div>
          <div style={{ fontSize: 32, color: colors.muted }}>Builds with the model</div>
        </div>
      </Appear>
      <div style={{ position: 'absolute', right: 70, top: 0, opacity: point, translate: `0px ${(1 - point) * 20}px`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ padding: '10px 26px', borderRadius: 999, background: colors.human, color: colors.bg, fontSize: 36, fontWeight: 700 }}>Start here</div>
        <div style={{ fontSize: 60, color: colors.human, lineHeight: 1 }}>↓</div>
      </div>
    </div>
  );
};

export const Short01: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-01" words={words01 as Caption[]} channelName={channelName} Visual={V01} />;
export const Short02: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-02" words={words02 as Caption[]} channelName={channelName} Visual={V02} />;
export const Short03: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-03" words={words03 as Caption[]} channelName={channelName} Visual={V03} />;
export const Short04: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-04" words={words04 as Caption[]} channelName={channelName} Visual={V04} />;
export const Short05: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-05" words={words05 as Caption[]} channelName={channelName} Visual={V05} />;

const BUCKET_W = 236;
const BUCKET_TOP = 500;

/** Short 6 · A job post's tasks fly into three buckets; the title gets stamped "Same title, 3 jobs". */
const V06: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const groups = [
    { label: 'ML', color: colors.ai, at: beat(scene, 'Training models,'), lines: [['Train and tune models', 'Training'], ['Deep learning research', 'Research']] },
    { label: 'AI engineering', color: colors.human, at: beat(scene, 'Building with model'), lines: [['Build with model APIs', 'Model APIs'], ['Prompts, retrieval, evals', 'Evals']] },
    { label: 'Software', color: colors.text, at: beat(scene, 'Mostly features,'), lines: [['Ship features and APIs', 'Features'], ['Databases · AI a plus', 'Databases']] },
  ];
  const cardAt = beat(scene, 'Job titles');
  const stamp = ramp(frame, beat(scene, 'Same title,'), 8);
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Appear at={cardAt} style={{ position: 'absolute', left: 0, top: 0, width: SHORT.width }}>
        <div style={{ height: 440, borderRadius: 24, border: `3px solid ${colors.line}`, background: colors.bgRaised, padding: '24px 34px' }}>
          <div style={{ fontSize: 22, color: colors.muted, fontWeight: 700, letterSpacing: '0.1em' }}>JOB POST</div>
          <div style={{ fontSize: 50, fontWeight: 700, marginBottom: 14 }}>AI Engineer</div>
          {groups.flatMap((g) =>
            g.lines.map(([text], li) => {
              const lit = frame >= g.at + li * 6;
              return (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 16, height: 50, fontSize: 30, color: lit ? colors.text : colors.muted }}>
                  <div style={{ width: 10, height: 34, borderRadius: 5, background: lit ? g.color : colors.line }} />
                  {text}
                </div>
              );
            }),
          )}
        </div>
      </Appear>
      {groups.map((g, gi) => (
        <Appear key={g.label} at={cardAt + 6} style={{ position: 'absolute', left: gi * (BUCKET_W + 24), top: BUCKET_TOP, width: BUCKET_W }}>
          <div style={{ height: 210, borderRadius: 20, border: `4px solid ${g.color}`, background: `${g.color}14`, display: 'flex', justifyContent: 'center', paddingTop: 12 }}>
            <div style={{ fontSize: g.label.length > 8 ? 27 : 32, fontWeight: 700, color: g.color }}>{g.label}</div>
          </div>
        </Appear>
      ))}
      {groups.flatMap((g, gi) =>
        g.lines.map(([text, chip], li) => {
          const at = g.at + li * 6 + 4;
          if (frame < at) return null;
          const t = interpolate(frame, [at, at + 18], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
          const row = gi * 2 + li;
          return (
            <div
              key={text}
              style={{
                position: 'absolute',
                left: interpolate(t, [0, 1], [60, gi * (BUCKET_W + 24) + 18]),
                top: interpolate(t, [0, 1], [112 + row * 50, BUCKET_TOP + 62 + li * 66]),
                width: BUCKET_W - 36,
                padding: '8px 0',
                textAlign: 'center',
                borderRadius: 12,
                background: g.color === colors.text ? '#2A3147' : `${g.color}40`,
                border: `2px solid ${g.color}`,
                fontSize: 26,
                fontWeight: 700,
                opacity: ramp(frame, at, 4),
              }}
            >
              {chip}
            </div>
          );
        }),
      )}
      {stamp > 0 ? (
        <div
          style={{
            position: 'absolute',
            right: 22,
            top: 22,
            padding: '8px 18px',
            border: `5px solid ${colors.human}`,
            borderRadius: 14,
            color: colors.human,
            background: colors.bg,
            fontSize: 32,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            rotate: '-5deg',
            opacity: stamp,
            scale: `${interpolate(stamp, [0, 1], [1.5, 1])}`,
          }}
        >
          Same title, 3 jobs
        </div>
      ) : null}
    </div>
  );
};

/** Short 7 · Three numbered mistake cards, each flipping to the fix as it's named. */
const V07: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const cards = [
    { gap: 'Math first', fix: 'Build first', at: beat(scene, 'One: learning'), fixAt: beat(scene, 'Build first.') },
    { gap: 'Only tutorials', fix: 'Make one real thing', at: beat(scene, 'Two: only'), fixAt: beat(scene, 'Making one real') },
    { gap: 'Chasing titles', fix: 'Pick the work', at: beat(scene, 'Three: chasing'), fixAt: beat(scene, 'Pick the work') },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 34, justifyContent: 'center', height: '100%' }}>
      {cards.map((c, i) => {
        const f = interpolate(frame, [c.fixAt, c.fixAt + 7, c.fixAt + 14], [1, 0, 1], clamp);
        const fixed = frame >= c.fixAt + 7;
        const col = fixed ? colors.human : colors.warning;
        return (
          <Appear key={c.gap} at={c.at}>
            <div style={{ height: 170, borderRadius: 22, border: `4px solid ${col}`, background: `${col}1A`, scale: `1 ${f}`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px' }}>
              <div style={{ width: 76, height: 76, flexShrink: 0, borderRadius: 38, background: col, color: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800 }}>{i + 1}</div>
              <span style={{ fontSize: 50, fontWeight: 700, flex: 1, textDecoration: fixed ? 'none' : 'line-through', textDecorationThickness: 4 }}>{fixed ? c.fix : c.gap}</span>
              {fixed ? <CheckMark size={60} color={colors.human} /> : <AlertIcon size={60} />}
            </div>
          </Appear>
        );
      })}
    </div>
  );
};

/** Short 8 · +23.8%, but still −19.2% vs 2020, and 71% of the growth is senior roles. */
const V08: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const upAt = beat(scene, 'Software developer job');
  const gapAt = beat(scene, "But they're still");
  const seniorAt = beat(scene, 'And seventy-one percent');
  const g = interpolate(frame, [seniorAt, seniorAt + 30], [0, 1], clamp);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, justifyContent: 'flex-start', height: '100%' }}>
      <StatCard value="+23.8%" label="Software dev postings vs a year ago" color={colors.success} delay={upAt} size={96} />
      <StatCard value="−19.2%" label="Still below February 2020" color={colors.warning} delay={gapAt} size={72} />
      <Appear at={seniorAt}>
        <div style={{ fontSize: 38, fontWeight: 700, display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span>Growth from senior roles</span>
          <span style={{ color: colors.human }}>{Math.round(71 * g)}%</span>
        </div>
        <div style={{ height: 60, borderRadius: 14, background: colors.bgRaised, border: `2px solid ${colors.line}`, overflow: 'hidden' }}>
          <div style={{ width: `${71 * g}%`, height: '100%', background: `${colors.human}88`, borderRight: `4px solid ${colors.human}` }} />
        </div>
        <SourceTag text="Indeed Hiring Lab · 2026" style={{ marginTop: 18 }} />
      </Appear>
    </div>
  );
};

/** Short 9 · Programmers −7% vs developers +10%; typing goes left, thinking goes right. */
const V09: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const progAt = beat(scene, 'Computer programmers,');
  const devAt = beat(scene, 'Software developers, who');
  const typeAt = beat(scene, 'The typing');
  const thinkAt = beat(scene, "The thinking isn't");
  const t1 = ramp(frame, typeAt, 18);
  const t2 = ramp(frame, thinkAt, 18);
  const card = (color: string): React.CSSProperties => ({ width: 360, height: 330, borderRadius: 24, border: `4px solid ${color}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, textAlign: 'center', padding: 16 });
  const chips = [
    { t: 'Typing code', from: [248, 470], to: [0, 470], o: ramp(frame, typeAt - 15, 8), t0: t1, c: colors.warning },
    { t: 'Plan', from: [248, 420], to: [396, 400], o: ramp(frame, thinkAt - 15, 8), t0: t2, c: colors.human },
    { t: 'Review', from: [248, 490], to: [396, 480], o: ramp(frame, thinkAt - 12, 8), t0: t2, c: colors.human },
    { t: 'Test', from: [248, 560], to: [396, 560], o: ramp(frame, thinkAt - 9, 8), t0: t2, c: colors.human },
  ];
  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Appear at={progAt}>
          <div style={card(colors.warning)}>
            <div style={{ fontSize: 38, fontWeight: 700 }}>Programmers</div>
            <div style={{ fontSize: 26, color: colors.muted }}>Turn a design into code</div>
            <div style={{ fontSize: 80, fontWeight: 700, color: colors.warning }}>−7%</div>
          </div>
        </Appear>
        <Appear at={devAt}>
          <div style={card(colors.human)}>
            <div style={{ fontSize: 38, fontWeight: 700 }}>Developers</div>
            <div style={{ fontSize: 26, color: colors.muted }}>Decide what to build</div>
            <div style={{ fontSize: 80, fontWeight: 700, color: colors.human }}>+10%</div>
          </div>
        </Appear>
      </div>
      {chips.map((c) => (
        <div
          key={c.t}
          style={{
            position: 'absolute',
            left: interpolate(c.t0, [0, 1], [c.from[0], c.to[0]]),
            top: interpolate(c.t0, [0, 1], [c.from[1], c.to[1]]),
            width: 360,
            opacity: c.o,
            padding: '10px 0',
            textAlign: 'center',
            borderRadius: 14,
            border: `3px solid ${c.c}`,
            background: `${c.c}22`,
            fontSize: 34,
            fontWeight: 700,
          }}
        >
          {c.t}
        </div>
      ))}
      <SourceTag text="BLS · 2025–2035" style={{ position: 'absolute', left: 0, bottom: 0, opacity: ramp(frame, progAt + 10, 8) }} />
    </div>
  );
};

export const Short08: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-08" words={words08 as Caption[]} channelName={channelName} Visual={V08} visualTop={640} hookSize={84} />;
export const Short09: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-09" words={words09 as Caption[]} channelName={channelName} Visual={V09} visualTop={640} hookSize={84} />;
export const Short06: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-06" words={words06 as Caption[]} channelName={channelName} Visual={V06} />;
export const Short07: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-07" words={words07 as Caption[]} channelName={channelName} Visual={V07} />;
