import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { Icon } from '../components/Icons';
import { AITieInCard, BrowserMock } from '../components/Series';
import type { CustomScene } from '../templates/Lesson';
import { colors, enter, enterStyle, fonts, type } from '../theme';
import { AI_QUIZ } from './lesson-01-real';

const blink = (frame: number, fps: number) => Math.floor(frame / (fps / 2)) % 2 === 0;

/** Types `lines` out from frame `from`, at `cps` characters a second. */
const typed = (lines: string[], frame: number, fps: number, from: number, cps = 26) => {
  let left = Math.max(0, ((frame - from) / fps) * cps);
  return lines.map((l) => {
    const take = Math.min(l.length, Math.floor(left));
    left -= l.length + 4;
    return l.slice(0, Math.max(0, take));
  });
};

// ───────────────────────────── Part 1 ─────────────────────────────

/** Scene 1 · A quiet evening desk: a laptop with an empty editor; code types in on "started from zero". */
const NightDesk: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const typeAt = beat(scene, 'started from zero');
  const full = ['// day one', 'let step = 1;', 'step = step + 1;'];
  const lines = typed(full, frame, fps, typeAt, 14);
  const active = lines.findIndex((l, i) => l.length < full[i].length);
  const cursorLine = frame < typeAt ? 0 : active === -1 ? 2 : active;
  return (
    <div style={{ position: 'relative', width: 1500, height: 820 }}>
      {/* window with moon and stars */}
      <div style={{ position: 'absolute', right: 40, top: 20, width: 340, height: 260, borderRadius: 18, border: `4px solid ${colors.line}`, background: 'linear-gradient(180deg, #0B1530, #14234A)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: 60, top: 46, width: 70, height: 70, borderRadius: '50%', background: '#F8E7B0', boxShadow: '0 0 40px #F8E7B088' }} />
        {[
          [40, 40],
          [110, 90],
          [200, 30],
          [70, 170],
          [160, 200],
          [250, 150],
        ].map(([x, y], i) => (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 5, height: 5, borderRadius: '50%', background: '#E2E8F0', opacity: 0.5 + 0.5 * Math.sin(frame / 20 + i) }} />
        ))}
        <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 4, background: colors.line }} />
      </div>
      {/* desk lamp glow */}
      <div style={{ position: 'absolute', left: 60, top: 120, width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle, ${colors.action}22 0%, transparent 65%)` }} />
      {/* laptop */}
      <div style={{ position: 'absolute', left: 300, top: 150, width: 860, height: 520, borderRadius: 22, background: '#1B2437', border: `6px solid #334155`, padding: 26 }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 10, background: colors.bgDeep, padding: '24px 30px', fontFamily: fonts.mono, fontSize: 40, lineHeight: 1.6 }}>
          <div style={{ fontSize: 22, color: colors.muted, marginBottom: 14 }}>untitled.js</div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ display: 'flex', gap: 24 }}>
              <span style={{ color: colors.muted, opacity: 0.5 }}>{i + 1}</span>
              <span style={{ color: i === 0 ? colors.muted : colors.text }}>
                {lines[i]}
                {i === cursorLine && blink(frame, fps) ? <span style={{ color: colors.concept }}>▍</span> : null}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 200, top: 670, width: 1060, height: 30, borderRadius: '0 0 30px 30px', background: '#334155' }} />
      {/* desk */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, height: 14, borderRadius: 7, background: '#3B2F25' }} />
      {/* mug */}
      <div style={{ position: 'absolute', left: 1220, top: 590, width: 90, height: 110, borderRadius: '0 0 18px 18px', background: colors.bgRaised, border: `4px solid ${colors.line}` }} />
      <div style={{ position: 'absolute', left: 1302, top: 615, width: 40, height: 50, borderRadius: '0 20px 20px 0', border: `4px solid ${colors.line}`, borderLeft: 'none' }} />
    </div>
  );
};

// ───────────────────────────── Part 2 ─────────────────────────────

/** Scene 7 · A counter that ticks to "8 projects", then "+ capstone". */
const ProjectCounter: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = beat(scene, 'eight portfolio projects');
  const capAt = beat(scene, 'plus a capstone');
  const n = Math.round(interpolate(frame, [at, at + 24], [0, 8], clamp));
  if (frame < at - 1) return <div style={{ height: 90 }} />;
  return (
    <div style={{ ...enterStyle(ramp(frame, at, 10)), display: 'flex', alignItems: 'center', gap: 20, padding: '16px 34px', borderRadius: 16, border: `3px solid ${colors.action}`, background: `${colors.action}1A`, fontSize: 48, fontWeight: 700 }}>
      <span style={{ color: colors.action, fontVariantNumeric: 'tabular-nums' }}>{n}</span> projects
      <span style={{ opacity: ramp(frame, capAt, 10) }}>+ capstone</span>
    </div>
  );
};

// ───────────────────────────── Part 3 ─────────────────────────────

const BUDGET_CODE = ['const budget = { income: 0, expenses: [] };', '', 'function addExpense(name, amount) {', '  budget.expenses.push({ name, amount });', '}'];

/** A chat request that turns into code. Shared with the Short. */
export const PromptToCode: React.FC<{ askAt: number; codeAt: number; vertical?: boolean; scale?: number }> = ({ askAt, codeAt, vertical = false, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = typed(BUDGET_CODE, frame, fps, codeAt, 60);
  const fs = 30 * scale;
  return (
    <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: 30 * scale }}>
      <div style={{ ...enterStyle(enter(frame, fps, askAt)), padding: `${22 * scale}px ${30 * scale}px`, borderRadius: `${28 * scale}px ${28 * scale}px ${6 * scale}px ${28 * scale}px`, background: colors.bgRaised, border: `3px solid ${colors.ai}`, fontSize: 40 * scale, fontWeight: 600, whiteSpace: 'nowrap' }}>
        Make me a budget app
      </div>
      <div style={{ fontSize: 60 * scale, color: colors.muted, opacity: ramp(frame, codeAt, 10), rotate: vertical ? '90deg' : '0deg' }}>→</div>
      <div style={{ opacity: ramp(frame, codeAt, 10), width: (vertical ? 1000 : 900) * scale, borderRadius: 16, background: colors.bgDeep, border: `2px solid ${colors.line}`, padding: `${20 * scale}px ${24 * scale}px`, fontFamily: fonts.mono, fontSize: fs, lineHeight: 1.6, minHeight: BUDGET_CODE.length * fs * 1.6 + 40 * scale }}>
        {lines.map((l, i) => (
          <div key={i} style={{ whiteSpace: 'pre', minHeight: fs * 1.6 }}>
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

const PromptToCodeScene: CustomScene = ({ scene }) => <PromptToCode askAt={beat(scene, 'AI tools can now')} codeAt={beat(scene, 'write working code')} />;

/**
 * A calculator showing a confidently wrong total from a mistyped number (450 instead of 45).
 * The coral mark only appears at `markAt`; at `morphAt` it turns into a chat window. Shared with the Short.
 */
export const Calculator: React.FC<{ markAt: number; morphAt?: number; scale?: number }> = ({ markAt, morphAt = Infinity, scale = 1 }) => {
  const frame = useCurrentFrame();
  const mark = ramp(frame, markAt, 10);
  const morph = morphAt === Infinity ? 0 : ramp(frame, morphAt, 16);
  const s = scale;
  const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
  return (
    <div style={{ position: 'relative', width: 760 * s, height: 620 * s }}>
      {/* calculator */}
      <div style={{ position: 'absolute', left: 190 * s, top: 0, width: 380 * s, height: 600 * s, borderRadius: 34 * s, background: '#1B2437', border: `4px solid #334155`, padding: 26 * s, opacity: 1 - morph, scale: `${1 - morph * 0.2}` }}>
        <div style={{ position: 'relative', height: 150 * s, borderRadius: 14 * s, background: '#C9D8C5', color: '#1F2A1F', padding: `${14 * s}px ${20 * s}px`, fontFamily: fonts.mono, textAlign: 'right' }}>
          <div style={{ fontSize: 34 * s }}>
            120 + 45
            {/* the extra zero, ringed in coral once the narration says "if you don't understand the math" */}
            <span style={{ display: 'inline-block', borderRadius: '50%', color: mark > 0 ? '#B91C1C' : undefined, fontWeight: mark > 0 ? 700 : 400, boxShadow: `0 0 0 ${5 * s}px rgba(248, 113, 113, ${mark})` }}>0</span>
          </div>
          <div style={{ fontSize: 72 * s, fontWeight: 700 }}>570</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 * s, marginTop: 22 * s }}>
          {keys.map((k) => (
            <div key={k} style={{ height: 76 * s, borderRadius: 14 * s, background: '+−×÷='.includes(k) ? '#3F4E66' : '#2A364C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 * s, fontWeight: 600 }}>
              {k}
            </div>
          ))}
        </div>
      </div>
      {/* the note only someone who knows the math can write */}
      <div style={{ position: 'absolute', left: 590 * s, top: 30 * s, width: 200 * s, opacity: mark * (1 - morph), fontSize: 28 * s, fontWeight: 700, color: colors.warning, lineHeight: 1.25 }}>
        Meant 45?
        <br />
        Then it&apos;s
        <br />
        165.
      </div>
      {/* the chat window it turns into */}
      {morph > 0 ? (
        <div style={{ position: 'absolute', left: 80 * s, top: 40 * s, width: 600 * s, height: 520 * s, borderRadius: 24 * s, background: colors.bgRaised, border: `3px solid ${colors.ai}`, opacity: morph, scale: `${0.85 + morph * 0.15}`, padding: 30 * s, display: 'flex', flexDirection: 'column', gap: 22 * s }}>
          <div style={{ alignSelf: 'flex-end', width: 300 * s, height: 60 * s, borderRadius: 20 * s, background: '#2A364C' }} />
          <div style={{ width: 470 * s, borderRadius: 20 * s, background: `${colors.ai}26`, padding: 22 * s, display: 'flex', flexDirection: 'column', gap: 14 * s }}>
            {[1, 0.9, 0.95, 0.6].map((w, i) => (
              <div key={i} style={{ width: `${w * 100}%`, height: 16 * s, borderRadius: 8 * s, background: `${colors.ai}88` }} />
            ))}
          </div>
          <div style={{ alignSelf: 'flex-end', width: 220 * s, height: 60 * s, borderRadius: 20 * s, background: '#2A364C' }} />
          <div style={{ width: 400 * s, borderRadius: 20 * s, background: `${colors.ai}26`, padding: 22 * s, display: 'flex', flexDirection: 'column', gap: 14 * s }}>
            {[1, 0.7].map((w, i) => (
              <div key={i} style={{ width: `${w * 100}%`, height: 16 * s, borderRadius: 8 * s, background: `${colors.ai}88` }} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** Scene 11 · The calculator, the coral mark on "if you don't understand the math", then a chat window. */
const CalculatorScene: CustomScene = ({ scene }) => {
  const morphAt = beat(scene, 'AI is the same');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <Calculator markAt={beat(scene, "if you don't understand the math")} morphAt={morphAt} />
      <div style={{ display: 'flex', gap: 20, height: 84 }}>
        {[
          { t: 'Fast', at: "It's fast", c: colors.ai },
          { t: 'Confident', at: "it's confident", c: colors.ai },
          { t: 'Sometimes wrong', at: "sometimes it's wrong", c: colors.warning },
        ].map((x) => (
          <Appear key={x.t} at={beat(scene, x.at)}>
            <span style={{ display: 'inline-block', padding: '14px 26px', borderRadius: 14, border: `3px solid ${x.c}`, background: `${x.c}1A`, fontSize: type.body, fontWeight: 600 }}>{x.t}</span>
          </Appear>
        ))}
      </div>
    </div>
  );
};

/** The one rule about AI. Shared with the Short. */
export const AIRuleCard: React.FC<{ size?: number }> = ({ size = 110 }) => (
  <div style={{ padding: `${size * 0.4}px ${size * 0.6}px`, borderRadius: 30, background: colors.bgRaised, border: `4px solid ${colors.concept}`, textAlign: 'center' }}>
    <div style={{ fontSize: size * 0.24, fontWeight: 700, letterSpacing: '0.18em', color: colors.muted }}>THE ONE RULE ABOUT AI</div>
    <div style={{ fontSize: size, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.05, marginTop: size * 0.12 }}>
      <span style={{ color: colors.concept }}>You first,</span> <span style={{ color: colors.ai }}>then AI</span>
    </div>
  </div>
);
const AIRule: CustomScene = ({ scene }) => (
  <Appear at={beat(scene, 'you first, then AI')}>
    <AIRuleCard />
  </Appear>
);

// ───────────────────────────── Part 4 ─────────────────────────────

/** Scene 14 · Video thumbnails scroll past, then stop on an empty editor with a blinking cursor. */
const ThumbScroll: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startAt = beat(scene, 'You watch video after video');
  const stopAt = beat(scene, 'Then you open a blank file');
  const t = Math.max(0, Math.min(frame, stopAt) - startAt);
  const offset = t * 5;
  const show = ramp(frame, startAt, 12);
  const editor = ramp(frame, stopAt, 12);
  return (
    <div style={{ position: 'relative', width: 1300, height: 380 }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: show * (1 - editor), maskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)' }}>
        <div style={{ display: 'flex', gap: 30, translate: `${-(offset % 3000)}px 0px`, paddingTop: 70 }}>
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} style={{ flex: 'none', width: 380, height: 214, borderRadius: 16, background: colors.bgRaised, border: `2px solid ${colors.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 0, height: 0, borderTop: '26px solid transparent', borderBottom: '26px solid transparent', borderLeft: `44px solid ${colors.muted}`, opacity: 0.6 }} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 250, top: 30, width: 800, height: 320, borderRadius: 18, background: colors.bgDeep, border: `2px solid ${colors.line}`, opacity: editor, padding: 28, fontFamily: fonts.mono, fontSize: 34 }}>
        <div style={{ fontSize: 22, color: colors.muted, marginBottom: 20 }}>untitled.js</div>
        <span style={{ color: colors.muted }}>1 </span>
        {blink(frame, fps) ? <span style={{ color: colors.concept }}>▍</span> : null}
      </div>
    </div>
  );
};

/** Scene 16 · A week strip: Mon, Wed and Fri lit, each with a practice tag. */
const WeekStrip: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const litAt = beat(scene, 'Three lessons a week');
  const tagAt = beat(scene, 'twenty or thirty minutes');
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return (
    <div style={{ display: 'flex', gap: 16 }}>
      {days.map((d, i) => {
        const on = i % 2 === 0 && i < 5;
        const l = on ? ramp(frame, litAt + (i / 2) * 6, 10) : 0;
        return (
          <div key={d} style={{ width: 200, height: 210, borderRadius: 18, border: `3px solid ${l > 0 ? colors.action : colors.line}`, background: on ? `rgba(251, 191, 36, ${0.12 * l})` : colors.bgRaised, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <div style={{ fontSize: 40, fontWeight: 700, color: l > 0.5 ? colors.text : colors.muted }}>{d}</div>
            {on ? <div style={{ opacity: ramp(frame, tagAt + (i / 2) * 6, 10), padding: '6px 12px', borderRadius: 10, background: colors.action, color: colors.bg, fontSize: 22, fontWeight: 700, textAlign: 'center', lineHeight: 1.2 }}>20–30 min practice</div> : null}
          </div>
        );
      })}
    </div>
  );
};

/** Scene 18 · A journal page fills with three short lines. */
const JournalPage: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [
    { k: 'Learned', v: 'what Git and GitHub are', at: 'what you learned' },
    { k: 'Confused', v: 'commit vs. save?', at: 'what confused you' },
    { k: 'Built', v: 'my learning-journal repo', at: 'what you built' },
  ];
  return (
    <div style={{ ...enterStyle(enter(frame, fps, 0)), width: 1000, padding: '30px 44px', borderRadius: 18, background: '#F8F5EC', color: '#1E293B', boxShadow: '0 30px 70px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 30, fontWeight: 700, color: '#64748B' }}>Mon, Jan 4 · Lesson 1</div>
      {rows.map((r) => {
        const at = beat(scene, r.at);
        const shown = typed([r.v], frame, fps, at, 30)[0];
        return (
          <div key={r.k} style={{ display: 'flex', gap: 20, fontSize: 36, borderBottom: '2px solid #E2DCCB', paddingBottom: 10, minHeight: 58 }}>
            <span style={{ width: 190, fontWeight: 700, color: '#0F766E', opacity: ramp(frame, at, 8) }}>{r.k}</span>
            <span>{shown}</span>
          </div>
        );
      })}
    </div>
  );
};

// ───────────────────────────── Part 5 ─────────────────────────────

/** Scene 19 · A project folder; a change turns it red; then the laptop goes dark and the folder fades. */
const ProjectLoss: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const breakAt = beat(scene, 'it breaks');
  const diesAt = beat(scene, 'Or your laptop dies');
  const goneAt = beat(scene, 'the whole project is gone');
  const fixAt = beat(scene, 'Developers solved this');
  const red = ramp(frame, breakAt, 8);
  const dark = ramp(frame, diesAt, 14);
  const gone = ramp(frame, goneAt, 20);
  const files = ['index.html', 'style.css', 'app.js'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ ...enterStyle(enter(frame, fps, 0)), position: 'relative', width: 900, height: 560, borderRadius: 26, background: '#1B2437', border: '6px solid #334155', padding: 26 }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 12, background: colors.bgDeep, padding: 36, display: 'flex', gap: 40, alignItems: 'center', opacity: 1 - dark * 0.92 }}>
          <div style={{ opacity: 1 - gone }}>
            <Icon name="folder" size={220} color={red > 0.5 ? colors.warning : colors.action} />
            <div style={{ textAlign: 'center', fontSize: 28, fontWeight: 600 }}>my-project</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, opacity: 1 - gone }}>
            {files.map((f, i) => (
              <div key={f} style={{ padding: '12px 20px', borderRadius: 12, border: `2px solid ${i === 2 && red > 0.5 ? colors.warning : colors.line}`, background: i === 2 ? `rgba(248, 113, 113, ${0.18 * red})` : colors.bgRaised, fontFamily: fonts.mono, fontSize: 30, display: 'flex', justifyContent: 'space-between', width: 360 }}>
                {f}
                {i === 2 && red > 0.5 ? <span style={{ color: colors.warning, fontWeight: 700 }}>!</span> : null}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ height: 80 }}>
        <Appear at={fixAt}>
          <div style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.concept }}>Developers solved this long ago</div>
        </Appear>
      </div>
    </div>
  );
};

const SaveDot: React.FC<{ color: string; size?: number }> = ({ color, size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round">
    <path d="M18 14 H70 L86 30 V86 H18 Z" fill={`${color}22`} />
    <rect x="32" y="14" width="34" height="22" />
    <rect x="30" y="54" width="44" height="32" />
  </svg>
);

/** A line of commits drawn as save icons; optional messages, a broken commit and a jump back. */
const CommitLine: React.FC<{ showAt: number[]; messages?: string[]; messagesAt?: number; brokenAt?: number; backAt?: number }> = ({ showAt, messages, messagesAt = 0, brokenAt, backAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = showAt.length;
  const gap = 330;
  const broken = brokenAt === undefined ? 0 : ramp(frame, brokenAt, 8);
  const back = backAt === undefined ? 0 : ramp(frame, backAt, 18);
  const here = interpolate(back, [0, 1], [n - 1, n - 3]);
  const width = (n - 1) * gap + 140;
  return (
    <div style={{ position: 'relative', width, height: messages ? 250 : 190 }}>
      <div style={{ position: 'absolute', left: 70, top: 105, width: (n - 1) * gap * ramp(frame, showAt[n - 1], 10), height: 6, borderRadius: 3, background: colors.line }} />
      {showAt.map((at, i) => {
        const isBroken = i === n - 1 && broken > 0.5;
        const c = isBroken ? colors.warning : colors.concept;
        return (
          <div key={i} style={{ position: 'absolute', left: i * gap + 35, top: 72, ...enterStyle(enter(frame, fps, at)), display: 'flex', flexDirection: 'column', alignItems: 'center', width: 70 }}>
            <SaveDot color={c} />
            {messages ? (
              <div style={{ position: 'absolute', top: 92, width: 300, textAlign: 'center', fontFamily: fonts.mono, fontSize: 24, color: colors.muted, opacity: ramp(frame, messagesAt + i * 8, 10) }}>{messages[i]}</div>
            ) : null}
          </div>
        );
      })}
      {backAt !== undefined ? (
        <div style={{ position: 'absolute', left: here * gap + 70, top: 0, translate: '-50% 0', opacity: ramp(frame, brokenAt ?? 0, 10), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ padding: '4px 14px', borderRadius: 10, background: colors.action, color: colors.bg, fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap' }}>{back > 0.5 ? 'Back to a good save' : 'You are here'}</div>
          <div style={{ width: 4, height: 30, background: colors.action }} />
        </div>
      ) : null}
    </div>
  );
};

/** Scene 20 · Save points: commits appear, the last one breaks, and the view jumps back. */
const CommitSaves: CustomScene = ({ scene }) => {
  const s = beat(scene, 'you save a snapshot');
  return <CommitLine showAt={[0, 1, 2, 3, 4].map((i) => s + i * 8)} brokenAt={beat(scene, 'if something breaks')} backAt={beat(scene, 'go back to an earlier save')} />;
};

/** Scene 21 · The same line, with a short message under each commit. */
const CommitMessages: CustomScene = ({ scene }) => (
  <CommitLine showAt={[0, 4, 8, 12]} messages={['Initial commit', 'add my learning goals', 'add first journal entry', 'fix a typo']} messagesAt={beat(scene, 'Each commit has')} />
);

/** Scene 24 · An original mock profile page for sam-learns: pinned repos and activity squares (no logos). */
const ProfileMock: CustomScene = () => {
  const frame = useCurrentFrame();
  const cells = Array.from({ length: 7 * 26 }, (_, i) => Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center' }}>
      <div style={{ fontSize: type.small, fontWeight: 700, letterSpacing: '0.14em', color: colors.action }}>REAL WORLD · WHERE YOU&apos;LL SEE THIS</div>
      <div style={{ width: 1300, borderRadius: 22, background: '#F8FAFC', color: '#0F172A', padding: 36, display: 'flex', gap: 40, boxShadow: '0 30px 80px rgba(0,0,0,0.5)' }}>
        <div style={{ width: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 160, height: 160, borderRadius: '50%', background: '#99F6E4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 700, color: '#0F766E' }}>S</div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>Sam</div>
          <div style={{ fontSize: 22, color: '#64748B', fontFamily: fonts.mono }}>sam-learns</div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 24, fontWeight: 700 }}>Pinned repositories</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {['learning-journal', 'tip-calculator', 'quiz-game', 'portfolio-site'].map((p, i) => (
              <div key={p} style={{ padding: '14px 18px', borderRadius: 12, border: '2px solid #CBD5E1', fontFamily: fonts.mono, fontSize: 22, opacity: ramp(frame, 10 + i * 8, 10) }}>
                {p}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 20, color: '#64748B' }}>Activity</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(26, 1fr)', gridTemplateRows: 'repeat(7, 1fr)', gridAutoFlow: 'column', gap: 4 }}>
            {cells.map((v, i) => (
              <div key={i} style={{ aspectRatio: '1', borderRadius: 3, background: v > 0.75 ? '#0D9488' : v > 0.5 ? '#5EEAD4' : v > 0.3 ? '#CCFBF1' : '#E2E8F0', opacity: ramp(frame, 30 + Math.floor(i / 7) * 2, 6) }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ───────────────────────────── Part 6 ─────────────────────────────

/** Scene 26 · A mock inbox row: "Confirm your email". */
const InboxRow: CustomScene = () => (
  <div style={{ width: 1100, borderRadius: 16, background: '#F8FAFC', color: '#0F172A', padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 20px 50px rgba(0,0,0,0.4)' }}>
    <Icon name="envelope" size={64} color="#0D9488" />
    <div style={{ width: 160, fontSize: 28, fontWeight: 700 }}>GitHub</div>
    <div style={{ flex: 1, fontSize: 28, fontWeight: 700 }}>
      Confirm your email <span style={{ fontWeight: 400, color: '#64748B' }}>· sam@example.com</span>
    </div>
    <div style={{ fontSize: 24, color: '#64748B' }}>now</div>
  </div>
);

/** Scene 28 · The new repo page: README.md, Markdown source → rendered heading, pencil icon. */
const RepoPage: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const mdAt = beat(scene, "It's written in Markdown");
  const hashAt = beat(scene, 'a hash symbol');
  const headAt = beat(scene, 'becomes a heading');
  const pencilAt = beat(scene, 'Click the pencil icon');
  const glow = ramp(frame, hashAt, 8);
  const pen = ramp(frame, pencilAt, 8);
  return (
    <BrowserMock url="github.com/sam-learns/learning-journal" width={1400} height={600}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 32 }}>
        <span style={{ color: '#0F766E' }}>sam-learns</span> / <b>learning-journal</b>
        <span style={{ fontSize: 20, padding: '2px 12px', borderRadius: 999, border: '2px solid #CBD5E1', color: '#475569' }}>Public</span>
      </div>
      <div style={{ marginTop: 20, borderRadius: 12, border: '2px solid #CBD5E1', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', fontSize: 24, fontFamily: fonts.mono }}>
        <span>README.md</span>
        <span style={{ color: '#64748B', fontFamily: fonts.sans }}>Initial commit</span>
      </div>
      <div style={{ marginTop: 20, borderRadius: 12, border: '2px solid #CBD5E1', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', background: '#F1F5F9', fontSize: 24, fontWeight: 600 }}>
          README
          <span style={{ padding: '4px 10px', borderRadius: 8, background: pen > 0 ? `rgba(251, 191, 36, ${0.5 * pen})` : 'transparent', border: `3px solid ${pen > 0 ? '#D97706' : 'transparent'}`, display: 'flex' }}>
            <svg width={30} height={30} viewBox="0 0 100 100" fill="none" stroke="#334155" strokeWidth={8} strokeLinejoin="round">
              <path d="M20 80 L24 62 L68 18 L82 32 L38 76 Z" />
              <path d="M60 26 L74 40" />
            </svg>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, padding: '30px 30px' }}>
          <div style={{ opacity: ramp(frame, mdAt, 10), padding: '18px 26px', borderRadius: 10, background: '#0F172A', color: '#F1F5F9', fontFamily: fonts.mono, fontSize: 36 }}>
            <span style={{ color: glow > 0 ? colors.action : '#F1F5F9', textShadow: glow > 0 ? `0 0 ${18 * glow}px ${colors.action}` : 'none', fontWeight: 700 }}>#</span> learning-journal
          </div>
          <div style={{ fontSize: 50, color: '#94A3B8', opacity: ramp(frame, headAt, 10) }}>→</div>
          <div style={{ opacity: ramp(frame, headAt, 10), flex: 1 }}>
            <div style={{ fontSize: 54, fontWeight: 700, borderBottom: '2px solid #E2E8F0', paddingBottom: 8 }}>learning-journal</div>
            <div style={{ fontSize: 22, color: '#64748B', marginTop: 10 }}>rendered as a heading</div>
          </div>
        </div>
      </div>
    </BrowserMock>
  );
};

/** Scene 30 · The commit dialog, then the commit history with two entries. */
const CommitDialog: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const msgAt = beat(scene, 'like "add my learning goals"');
  const clickAt = beat(scene, "That's it");
  const doneAt = beat(scene, 'You just made your first commit');
  const histAt = beat(scene, 'Open the commit history');
  const msg = typed(['add my learning goals'], frame, fps, msgAt, 18)[0];
  const press = ramp(frame, clickAt - 6, 6);
  if (frame >= histAt) {
    return (
      <BrowserMock url="github.com/sam-learns/learning-journal/commits" width={1300} height={560}>
        <div style={{ fontSize: 36, fontWeight: 700, marginBottom: 24 }}>Commits</div>
        {[
          { m: 'add my learning goals', t: 'Sam committed just now', at: histAt + 8, hi: true },
          { m: 'Initial commit', t: 'Sam committed 10 minutes ago', at: histAt + 16, hi: false },
        ].map((c) => (
          <div key={c.m} style={{ ...enterStyle(enter(frame, fps, c.at)), display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 26px', borderRadius: 12, border: `2px solid ${c.hi ? '#0D9488' : '#CBD5E1'}`, background: c.hi ? '#CCFBF1' : '#FFFFFF', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 32, fontWeight: 700, fontFamily: fonts.mono }}>{c.m}</div>
              <div style={{ fontSize: 22, color: '#64748B', marginTop: 6 }}>{c.t}</div>
            </div>
            <SaveDot color="#0D9488" size={56} />
          </div>
        ))}
      </BrowserMock>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ ...enterStyle(enter(frame, fps, 0)), width: 1100, borderRadius: 18, background: '#F8FAFC', color: '#0F172A', padding: 40, boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ fontSize: 38, fontWeight: 700 }}>Commit changes</div>
        <div style={{ fontSize: 24, fontWeight: 600, color: '#334155' }}>Commit message</div>
        <div style={{ minHeight: 64, padding: '12px 18px', borderRadius: 10, border: `3px solid ${msg ? '#0D9488' : '#CBD5E1'}`, background: msg ? '#CCFBF1' : '#FFFFFF', fontFamily: fonts.mono, fontSize: 30 }}>
          {msg}
          {msg.length < 21 && msg.length > 0 && blink(frame, fps) ? '▍' : ''}
        </div>
        <div style={{ alignSelf: 'flex-end', padding: '14px 30px', borderRadius: 10, background: '#0D9488', color: '#fff', fontSize: 28, fontWeight: 700, scale: `${1 - 0.05 * Math.sin(Math.PI * press)}`, boxShadow: press > 0 ? '0 0 0 6px #FBBF2488' : 'none' }}>Commit changes</div>
      </div>
      <div style={{ height: 80 }}>
        <Appear at={doneAt}>
          <div style={{ padding: '14px 30px', borderRadius: 999, background: colors.success, color: colors.bg, fontSize: type.body, fontWeight: 700 }}>✓ Your first commit</div>
        </Appear>
      </div>
    </div>
  );
};

// ───────────────────────────── Part 7 ─────────────────────────────

const Bubble: React.FC<{ who: 'you' | 'ai'; label: string; at: number; children: React.ReactNode }> = ({ who, label, at, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at - 1) return null;
  return (
    <div style={{ ...enterStyle(enter(frame, fps, at)), alignSelf: who === 'you' ? 'flex-end' : 'flex-start', maxWidth: 1180, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '0.1em', color: colors.muted, textAlign: who === 'you' ? 'right' : 'left' }}>{label}</div>
      <div style={{ padding: '14px 20px', borderRadius: 16, background: who === 'you' ? '#2A364C' : `${colors.ai}24`, border: who === 'ai' ? `2px solid ${colors.ai}66` : 'none', fontSize: 25, lineHeight: 1.32, display: 'flex', flexDirection: 'column', gap: 4 }}>{children}</div>
    </div>
  );
};

/**
 * Scene 31 · The AI tie-in: the quiz prompt, then the AI's real first question and its real reply
 * to a sample answer (src/lessons/lesson-01-real.ts), trimmed but not reworded.
 */
const AIQuiz: CustomScene = ({ scene }) => {
  const askAt = beat(scene, 'and ask it');
  const q1At = beat(scene, 'Ask one question at a time');
  const ansAt = beat(scene, 'Notice what');
  const replyAt = beat(scene, 'You do the thinking');
  const goodAt = beat(scene, 'questions, not answers');
  const badAt = beat(scene, 'The AI checks it');
  return (
    <AITieInCard title="AI tie-in · a tutor that checks you" width={1700}>
      <div style={{ display: 'flex', gap: 40 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Bubble who="you" label="YOU" at={askAt}>
            {AI_QUIZ.prompt}
          </Bubble>
          <Bubble who="ai" label="AI" at={q1At}>
            <b>{AI_QUIZ.question1[0]}</b>
            <span>{AI_QUIZ.question1[1]}</span>
          </Bubble>
          <Bubble who="you" label="YOU · SAMPLE ANSWER" at={ansAt}>
            {AI_QUIZ.sampleAnswer}
          </Bubble>
          <Bubble who="ai" label="AI" at={replyAt}>
            <b>{AI_QUIZ.reply[0]}</b>
            <span>{AI_QUIZ.reply[1]}</span>
            <span>{AI_QUIZ.reply[2]}</span>
            <span>
              <b>{AI_QUIZ.question2[0]}</b> {AI_QUIZ.question2[1]}
            </span>
          </Bubble>
        </div>
        <div style={{ width: 330, display: 'flex', flexDirection: 'column', gap: 20, justifyContent: 'center' }}>
          <Appear at={goodAt} style={{ fontSize: 30, fontWeight: 600 }}>
            <span style={{ color: colors.success }}>✓ </span>Ask for questions
          </Appear>
          <Appear at={badAt} style={{ fontSize: 30, fontWeight: 600 }}>
            <span style={{ color: colors.warning }}>✗ </span>Ask it to do your practice
          </Appear>
        </div>
      </div>
    </AITieInCard>
  );
};

export const lesson01Custom: Record<string, CustomScene> = {
  nightDesk: NightDesk,
  projectCounter: ProjectCounter,
  promptToCode: PromptToCodeScene,
  calculator: CalculatorScene,
  aiRule: AIRule,
  thumbScroll: ThumbScroll,
  weekStrip: WeekStrip,
  journalPage: JournalPage,
  projectLoss: ProjectLoss,
  commitSaves: CommitSaves,
  commitMessages: CommitMessages,
  profileMock: ProfileMock,
  inboxRow: InboxRow,
  repoPage: RepoPage,
  commitDialog: CommitDialog,
  aiQuiz: AIQuiz,
};
