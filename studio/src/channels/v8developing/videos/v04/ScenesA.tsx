import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import type { SceneComponent } from '../../components/SceneTimeline';
import { LineChart, SourceTag, StatCard, type Point } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors, type } from '../../theme';

const INDEED = 'Indeed Hiring Lab · Nov 2026';

/** Indeed software development postings, Feb 2020 = 100. Only Feb 2020, Jun 2026 and Oct 2026 are data;
 *  the boom-and-drop between them is a simplified shape, drawn dashed and labelled as such. */
export const postingsPoints = (lastColor: string = colors.ai): Point[] => [
  { x: 0, value: 100, label: 'Feb 2020 · 100', labelBelow: true },
  { x: 0.3, value: 150, dashed: true, noDot: true, color: colors.muted },
  { x: 0.96, value: 72.5, dashed: true, color: colors.muted, label: '−27.5%', labelBelow: true },
  { x: 1, value: 80.8, color: lastColor, label: '−19.2%' },
];
const YEARS = [
  { x: 0, text: '2020' },
  { x: 0.3, text: '2022' },
  { x: 0.6, text: '2024' },
  { x: 1, text: '2026' },
];

const Headline: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <div style={{ width: 720, padding: '34px 40px', borderRadius: 18, background: colors.bgRaised, border: `3px solid ${color}`, boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}>
    <div style={{ fontSize: 20, letterSpacing: '0.16em', color: colors.muted, fontWeight: 700, marginBottom: 12 }}>HEADLINE</div>
    <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.1, color }}>{text}</div>
  </div>
);

/** Scene 1 · Two opposite headlines collide and fade; "What the data shows". */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const aAt = beat(scene, 'One headline');
  const bAt = beat(scene, 'The next one');
  const hitAt = beat(scene, 'both leave things out');
  const titleAt = beat(scene, 'So in this video');
  const inA = interpolate(frame, [aAt, aAt + 18], [-1300, -390], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const inB = interpolate(frame, [bAt, bAt + 18], [1300, 390], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const hit = interpolate(frame, [hitAt, hitAt + 10], [0, 1], clamp);
  const fade = 1 - ramp(frame, titleAt - 12, 14);
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: fade }}>
        <div style={{ position: 'absolute', translate: `${inA + hit * 70}px ${-70 + hit * 20}px`, rotate: `${-3 + hit * 4}deg` }}>
          <Headline text="AI is killing coding jobs" color={colors.warning} />
        </div>
        <div style={{ position: 'absolute', translate: `${inB - hit * 70}px ${70 - hit * 20}px`, rotate: `${3 - hit * 4}deg` }}>
          <Headline text="Software jobs are back" color={colors.success} />
        </div>
      </AbsoluteFill>
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40 }}>
          <TitleCard title="What the data shows" align="center" size={110} highlights={[{ word: 'data', tone: 'human' }]} />
          <Appear at={14}>
            <SourceTag text="Public data · as of mid-November 2026" style={{ fontSize: 28 }} />
          </Appear>
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

const Icon: React.FC<{ d: string; color: string }> = ({ d, color }) => (
  <svg width={120} height={120} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
// Megaphone, a box leaving a desk, a telescope.
const MEGAPHONE = 'M18 42 H32 L70 22 V78 L32 58 H18 Z M32 58 L38 80 H48 L44 60 M80 40 C86 46 86 54 80 60';
const BOX = 'M12 82 H88 M30 82 V62 M70 82 V62 M24 62 H76 M40 30 H70 V52 H40 Z M40 30 L48 22 H78 L70 30 M78 22 V44 L70 52 M18 40 H32 M22 34 L32 40 L22 46';
const TELESCOPE = 'M14 58 L74 26 L80 38 L20 70 Z M62 34 L68 46 M44 60 L32 88 M44 60 L56 88 M44 60 V52';

/** Scene 2 · Three kinds of job numbers. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const cards = [
    { t: 'Postings', sub: "Who's hiring now", d: MEGAPHONE, color: colors.ai, at: beat(scene, 'Job postings tell') },
    { t: 'Layoffs', sub: "Who's cutting", d: BOX, color: colors.warning, at: beat(scene, 'Layoff counts') },
    { t: 'Projections', sub: 'The next ten years', d: TELESCOPE, color: colors.human, at: beat(scene, 'And government projections') },
  ];
  const postingNote = beat(scene, "a posting isn't");
  const mixAt = beat(scene, 'so mixing them up');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Three kinds of job numbers
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 48, top: 40 }}>
        {cards.map((c) => (
          <Appear key={c.t} at={c.at}>
            <div style={{ width: 500, height: 420, borderRadius: 26, background: colors.bgRaised, border: `3px solid ${colors.line}`, borderTop: `8px solid ${c.color}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
              <Icon d={c.d} color={c.color} />
              <div style={{ fontSize: 60, fontWeight: 700, color: c.color }}>{c.t}</div>
              <div style={{ fontSize: 36, color: colors.muted }}>{c.sub}</div>
              {c.t === 'Postings' ? (
                <div style={{ fontSize: 26, color: colors.text, opacity: ramp(frame, postingNote, 10), padding: '6px 16px', borderRadius: 10, background: `${colors.ai}22` }}>A posting isn't a job</div>
              ) : null}
            </div>
          </Appear>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <Appear at={mixAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          Different questions, different numbers.
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 3 · Postings since 2020: the boom, the drop, still −19.2%. */
export const S03: SceneComponent = ({ scene }) => {
  const notes = [
    { t: '2021–22 · hiring boom', at: beat(scene, 'Back in 2021'), color: colors.text },
    { t: 'Rates rise, postings drop', at: beat(scene, 'Then interest rates'), color: colors.text },
    { t: 'Today: −19.2% vs Feb 2020', at: beat(scene, 'Even now,'), color: colors.warning },
  ];
  const drawAt = beat(scene, 'Back in 2021');
  const endAt = beat(scene, "you're not imagining it");
  return (
    <Backdrop>
      <Appear at={0} style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}>
        <span style={{ fontSize: type.title, fontWeight: 700 }}>Software development postings</span>
        <span style={{ fontSize: 32, color: colors.muted }}>Feb 2020 = 100</span>
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 60, top: 60 }}>
        <div>
          <LineChart points={postingsPoints()} width={1100} height={620} min={55} max={165} drawAt={drawAt} drawFrames={beat(scene, 'Even now,') - drawAt + 10} baseline={{ value: 100, label: 'Pre-pandemic level' }} xLabels={YEARS} />
          <div style={{ fontSize: 22, color: colors.muted, marginTop: 6 }}>Dashed: simplified shape, not to scale. Dots: Indeed data points.</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          {notes.map((n) => (
            <Appear key={n.t} at={n.at}>
              <div style={{ fontSize: 38, fontWeight: 700, color: n.color, borderLeft: `6px solid ${n.color}`, paddingLeft: 20, width: 520 }}>{n.t}</div>
            </Appear>
          ))}
          <Appear at={notes[2].at + 10}>
            <SourceTag text={INDEED} />
          </Appear>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <Appear at={endAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          It is harder. You're not imagining it.
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 4 · The rebound: +23.8% in a year; the gap shrinks from −27.5% to −19.2%. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const upAt = beat(scene, 'Over the past year');
  const allAt = beat(scene, 'and job postings overall');
  const gapAt = beat(scene, 'Over the summer');
  const nowAt = beat(scene, "Now it's about");
  const fillAt = beat(scene, 'The hole is still');
  const green = ramp(frame, upAt, 12) > 0.5;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        The other half: <span style={{ color: colors.success }}>climbing again</span>
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 60, top: 60 }}>
        <div style={{ position: 'relative' }}>
          <LineChart points={postingsPoints(green ? colors.success : colors.ai)} width={980} height={560} min={55} max={165} drawAt={-100} drawFrames={10} baseline={{ value: 100, label: 'Pre-pandemic level' }} xLabels={YEARS} stroke={green ? 9 : 6} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <StatCard value="+23.8%" label="Software dev postings, past year" color={colors.success} delay={upAt} width={560} />
          <StatCard value="+3.1%" label="All job postings, past year" color={colors.muted} delay={allAt} size={64} width={560} source={INDEED} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <div style={{ fontSize: type.subtitle, fontWeight: 700, display: 'flex', gap: 30 }}>
          <span style={{ color: colors.muted, opacity: ramp(frame, gapAt, 10) }}>June −27.5%</span>
          <span style={{ color: colors.success, opacity: ramp(frame, nowAt, 10) }}>→ October −19.2%</span>
          <span style={{ color: colors.human, opacity: ramp(frame, fillAt, 10) }}>· the hole is filling in</span>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 5 · Since Claude Code launched: software dev postings up ~15%, all postings down 7%. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const markAt = beat(scene, 'Indeed measured from');
  const barsAt = beat(scene, 'Since then,');
  const downAt = beat(scene, 'while postings overall');
  const proofAt = beat(scene, "That doesn't prove");
  const chips = [
    { t: 'Plan it', at: beat(scene, 'plan it,') },
    { t: 'Steer the AI', at: beat(scene, 'steer the AI,') },
    { t: 'Check the work', at: beat(scene, 'check the work.') },
  ];
  const up = interpolate(frame, [barsAt, barsAt + 24], [0, 1], clamp);
  const down = interpolate(frame, [downAt, downAt + 24], [0, 1], clamp);
  const unit = 14; // px per percentage point
  const base = 420;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Since <span style={{ color: colors.human }}>Claude Code</span> launched
      </Appear>
      <AbsoluteFill style={{ top: 100 }}>
        <Appear at={markAt} style={{ position: 'absolute', left: 80, top: 40 }}>
          <div style={{ padding: '10px 22px', borderRadius: 12, background: `${colors.human}22`, border: `2px solid ${colors.human}`, fontSize: 30, fontWeight: 700 }}>Feb 2025 · Claude Code launches</div>
        </Appear>
        <div style={{ position: 'absolute', left: 80, width: 900, top: base, height: 3, background: colors.line }} />
        <div style={{ position: 'absolute', left: 200, width: 220, top: base - 15 * unit * up, height: 15 * unit * up, borderRadius: '12px 12px 0 0', background: `${colors.human}66`, border: `3px solid ${colors.human}` }} />
        <div style={{ position: 'absolute', left: 200, width: 220, top: base - 15 * unit - 60, textAlign: 'center', fontSize: 40, fontWeight: 700, color: colors.human, opacity: up }}>≈ +15%</div>
        <div style={{ position: 'absolute', left: 200, width: 220, top: base + 20, textAlign: 'center', fontSize: 28, color: colors.text, opacity: up }}>Software dev postings</div>
        <div style={{ position: 'absolute', left: 560, width: 220, top: base, height: 7 * unit * down, borderRadius: '0 0 12px 12px', background: `${colors.muted}44`, border: `3px solid ${colors.muted}` }} />
        <div style={{ position: 'absolute', left: 560, width: 220, top: base - 60, textAlign: 'center', fontSize: 40, fontWeight: 700, color: colors.muted, opacity: down }}>−7%</div>
        <div style={{ position: 'absolute', left: 560, width: 220, top: base + 7 * unit + 16, textAlign: 'center', fontSize: 28, color: colors.text, opacity: down }}>All postings</div>
        <Appear at={downAt + 20} style={{ position: 'absolute', left: 80, top: base + 230 }}>
          <SourceTag text="Indeed Hiring Lab · Jul 2026" />
        </Appear>
        <Appear at={proofAt} style={{ position: 'absolute', right: 0, top: base - 230 }}>
          <div style={{ padding: '16px 28px', borderRadius: 14, border: `3px dashed ${colors.muted}`, fontSize: 36, fontWeight: 700, color: colors.muted }}>Correlation, not proof</div>
        </Appear>
        <div style={{ position: 'absolute', right: 0, top: base - 100, display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-end' }}>
          {chips.map((c) => {
            const lit = ramp(frame, c.at, 10);
            return (
              <div key={c.t} style={{ opacity: lit, translate: `${(1 - lit) * 20}px 0px`, width: 460, padding: '18px 28px', borderRadius: 16, background: `${colors.human}22`, border: `3px solid ${colors.human}`, fontSize: 40, fontWeight: 700 }}>
                {c.t}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const PctBar: React.FC<{ pct: number; label: string; color: string; at: number }> = ({ pct, label, color, at }) => {
  const frame = useCurrentFrame();
  const g = interpolate(frame, [at, at + 30], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 2 });
  return (
    <div style={{ opacity: ramp(frame, at - 4, 6) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 38, fontWeight: 700, marginBottom: 14 }}>
        <span>{label}</span>
        <span style={{ color, fontVariantNumeric: 'tabular-nums' }}>{Math.round(pct * g)}%</span>
      </div>
      <div style={{ height: 70, borderRadius: 14, background: colors.bgRaised, border: `2px solid ${colors.line}`, overflow: 'hidden' }}>
        <div style={{ width: `${pct * g}%`, height: '100%', background: `${color}88`, borderRight: `4px solid ${color}` }} />
      </div>
    </div>
  );
};

/** Scene 6 · Who the increase is for: 71% senior, 37% AI in the title. */
export const S06: SceneComponent = ({ scene }) => {
  const seniorAt = beat(scene, 'seventy-one percent');
  const aiAt = beat(scene, 'And thirty-seven percent');
  const overlapAt = beat(scene, 'Those two overlap');
  const endAt = beat(scene, 'So the recovery');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Who is the growth for?
      </Appear>
      <Appear at={0} style={{ fontSize: 32, color: colors.muted, marginTop: 10 }}>
        Share of the increase in software postings, May 2025 → May 2026
      </Appear>
      <AbsoluteFill style={{ justifyContent: 'center', gap: 60, padding: '0 120px', top: 40 }}>
        <PctBar pct={71} label="Senior roles" color={colors.human} at={seniorAt} />
        <PctBar pct={37} label="AI in the job title" color={colors.ai} at={aiAt} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Appear at={overlapAt}>
            <div style={{ fontSize: 30, color: colors.muted }}>These two overlap: many are senior AI roles.</div>
          </Appear>
          <Appear at={overlapAt + 6}>
            <SourceTag text="Indeed Hiring Lab · Jul 2026" />
          </Appear>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <Appear at={endAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          Real recovery, mostly for experience and AI skills
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · The first rung: a cracked ladder, and the recent-grad numbers. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const crackAt = beat(scene, "Stanford's 2026 AI Index");
  const gradsAt = beat(scene, 'Across all majors');
  const underAt = beat(scene, 'and more than four');
  const rungAt = beat(scene, 'The first rung');
  const crack = ramp(frame, crackAt + 10, 12);
  const rungs = [80, 180, 280, 380, 480];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Starting out is the hard part
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 80, top: 60 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <svg width={300} height={600} viewBox="0 0 300 600" fill="none" strokeLinecap="round">
            <path d="M60 20 V590 M240 20 V590" stroke={colors.muted} strokeWidth={10} />
            {rungs.map((y) => (
              <path key={y} d={`M60 ${y} H240`} stroke={colors.muted} strokeWidth={10} />
            ))}
            <path d="M60 540 H130 L145 528 L158 552 L172 532 L240 540" stroke={crack > 0.5 ? colors.warning : colors.muted} strokeWidth={12} />
          </svg>
          <div style={{ opacity: crack, width: 470 }}>
            <div style={{ fontSize: 76, fontWeight: 700, color: colors.warning }}>≈ −20%</div>
            <div style={{ fontSize: 34, lineHeight: 1.3 }}>Software developers aged 22–25, employment since 2024</div>
            <SourceTag text="Stanford HAI · 2026 AI Index" style={{ marginTop: 14 }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <StatCard value="5.2%" label="Recent grads, unemployed" color={colors.warning} delay={gradsAt} size={76} width={560} />
          <StatCard value="42.5%" label="Recent grads in jobs that don't need a degree" color={colors.human} delay={underAt} size={76} width={560} source="NY Fed · 2026 Q3 · all majors" />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <Appear at={rungAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          The first rung is the hardest part right now.
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};
