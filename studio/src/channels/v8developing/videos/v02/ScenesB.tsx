import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { ChatBubble } from '../../components/ChatBubble';
import { CheckMark, FlagIcon, ShieldIcon } from '../../components/Icons';
import { LowerThird } from '../../components/LowerThird';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, fonts, type } from '../../theme';
import { AppWindow } from './ScenesA';
import { StepMap, StepScene } from './StepMap';

/** Piecewise-linear lookup through [frame, value] keyframes. */
const track = (frame: number, keys: [number, number][]) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    clamp,
  );

const NODES = ['Build', 'Review', 'Test', 'Save'];

/** Scene 10 · The loop: a dot laps Build → Review → Test → Save, dropping a "saved" flag each lap; one bad lap rewinds. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const badAt = beat(scene, 'if the next change');
  const backAt = beat(scene, 'you can roll back');
  const nextAt = beat(scene, 'Then I go back');
  const overAt = beat(scene, 'Over and over');
  const end = scene.durationInFrames - 10;
  // Laps completed, as a continuous number. Between badAt and backAt a lap goes wrong, then rewinds.
  const lap = track(frame, [
    [8, 0],
    [badAt, 1],
    [backAt, 1.7],
    [backAt + 24, 1],
    [nextAt + 30, 2],
    [overAt, 3],
    [end, 6],
  ]);
  const red = frame > badAt && frame < backAt + 24;
  const saves = red ? 1 : Math.floor(lap + 0.02);
  const R = 260;
  const cx = 864;
  const cy = 420;
  const a = lap * 2 * Math.PI - Math.PI / 2;
  return (
    <Backdrop>
      <AbsoluteFill>
        <svg width={1728} height={888} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={red ? colors.warning : colors.human} strokeWidth={6} strokeDasharray="14 14" opacity={0.7} />
          <circle cx={cx + Math.cos(a) * R} cy={cy + Math.sin(a) * R} r={22} fill={red ? colors.warning : colors.ai} style={{ filter: `drop-shadow(0 0 14px ${red ? colors.warning : colors.ai})` }} />
        </svg>
        {NODES.map((n, i) => {
          const na = (i * Math.PI) / 2 - Math.PI / 2;
          return (
            <div
              key={n}
              style={{
                position: 'absolute',
                left: cx + Math.cos(na) * R,
                top: cy + Math.sin(na) * R,
                translate: '-50% -50%',
                padding: '18px 34px',
                borderRadius: 16,
                border: `3px solid ${colors.human}`,
                background: colors.bgRaised,
                fontSize: 36,
                fontWeight: 700,
              }}
            >
              {n}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: cx, top: cy, translate: '-50% -50%', textAlign: 'center' }}>
          <div style={{ fontSize: 30, color: colors.muted, fontWeight: 600, letterSpacing: '0.1em' }}>{red ? 'ROLLING BACK' : 'THE LOOP'}</div>
          <div style={{ fontSize: 26, color: colors.muted, marginTop: 8, fontFamily: fonts.mono }}>git checkpoint</div>
        </div>
        <div style={{ position: 'absolute', right: 0, top: 120, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 26, color: colors.muted, fontWeight: 600, letterSpacing: '0.1em' }}>SAVED</div>
          {Array.from({ length: saves }, (_, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 28, fontWeight: 600 }}>
              <FlagIcon size={36} color={colors.success} /> Checkpoint {i + 1}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const Panel: React.FC<{ n: number; title: string; at: number; children: React.ReactNode }> = ({ n, title, at, children }) => (
  <Appear at={at}>
    <div style={{ width: 545, height: 360, borderRadius: 18, background: colors.bgRaised, border: `2px solid ${colors.line}`, padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 28, fontWeight: 700 }}>
        <span style={{ color: colors.human }}>{n}</span> {title}
      </div>
      {children}
    </div>
  </Appear>
);

/** Scene 11 · One real lap with the receipt app, as six panels. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const askAt = beat(scene, 'I ask the agent');
  const editAt = beat(scene, 'It edits a couple');
  const reviewAt = beat(scene, 'I review the change');
  const backAt = beat(scene, 'so I tell it');
  const testAt = beat(scene, 'Then I test it');
  const refreshAt = beat(scene, 'refresh the page');
  const passAt = beat(scene, 'The tests pass');
  const saveAt = beat(scene, 'I save a checkpoint');
  const circled = ramp(frame, reviewAt + 20, 10);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700, marginBottom: 30 }}>
        One real lap <span style={{ color: colors.muted, fontWeight: 600, fontSize: type.subtitle }}>· let users fix a wrong total</span>
      </Appear>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 545px)', gap: 46, rowGap: 30 }}>
        <Panel n={1} title="Ask for one slice" at={askAt}>
          <ChatBubble from="user" text="Let me fix a total the AI read wrong." />
        </Panel>
        <Panel n={2} title="Agent edits" at={editAt}>
          <div style={{ fontFamily: fonts.mono, fontSize: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ color: colors.success }}>+ EditTotalButton.tsx</span>
            <span style={{ color: colors.success }}>~ ReceiptRow.tsx</span>
            <span
              style={{
                color: frame >= reviewAt ? colors.human : colors.success,
                padding: '6px 10px',
                borderRadius: 999,
                border: `3px solid rgba(255,181,71,${circled})`,
                alignSelf: 'flex-start',
              }}
            >
              ~ renamed getTotal → calcTotal
            </span>
          </div>
        </Panel>
        <Panel n={3} title="Review" at={reviewAt}>
          <ChatBubble from="user" text="Please put that rename back. I didn't ask for it." delay={backAt - reviewAt} />
        </Panel>
        <Panel n={4} title="Test it" at={testAt}>
          <AppWindow title="Receipts" width={500} height={220}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 26 }}>
              <span>Corner Café</span>
              <span style={{ padding: '6px 14px', borderRadius: 8, border: `2px solid ${frame >= testAt + 20 ? colors.human : colors.line}`, color: colors.text }}>Total ✎</span>
            </div>
            {frame >= refreshAt ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 24, color: colors.success, fontWeight: 600 }}>
                <CheckMark size={30} /> Still there after refresh
              </div>
            ) : null}
          </AppWindow>
        </Panel>
        <Panel n={5} title="Tests pass" at={passAt}>
          {['edits a total', 'keeps it after refresh', 'old tests still pass'].map((t, i) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: fonts.mono, fontSize: 24, opacity: ramp(frame, passAt + 6 + i * 6, 6) }}>
              <CheckMark size={30} /> {t}
            </div>
          ))}
        </Panel>
        <Panel n={6} title="Save" at={saveAt}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, fontWeight: 700, marginTop: 30 }}>
            <FlagIcon size={70} color={colors.success} /> Checkpoint saved
          </div>
        </Panel>
      </div>
    </Backdrop>
  );
};

/** Scene 12 · Step 7: four shipping chores tick off, then the app goes into a storefront. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const chores = [
    { t: 'App icon', at: 'an app icon' },
    { t: 'Description', at: 'a description' },
    { t: 'Privacy policy', at: 'a privacy policy' },
    { t: 'Store images', at: 'and store images' },
  ];
  const flyAt = beat(scene, 'A finished small app');
  const fly = ramp(frame, flyAt, 24);
  return (
    <StepScene scene={scene} step={6}>
      <div style={{ display: 'flex', gap: 100, alignItems: 'center', height: '100%' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 560 }}>
          {chores.map((c) => {
            const at = beat(scene, c.at);
            return (
              <Appear key={c.t} at={at}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '16px 24px', borderRadius: 14, background: colors.bgRaised, border: `2px solid ${frame >= at + 10 ? colors.success : colors.line}`, fontSize: 32, fontWeight: 600 }}>
                  <span style={{ width: 40, height: 40 }}>{frame >= at + 10 ? <CheckMark /> : null}</span>
                  {c.t}
                </div>
              </Appear>
            );
          })}
        </div>
        <div style={{ position: 'relative', width: 900, height: 560 }}>
          {/* Storefront: awning, frame and shelf. */}
          <div style={{ position: 'absolute', left: 300, top: 60, width: 560, height: 470, opacity: ramp(frame, flyAt - 20, 12) }}>
            <div style={{ height: 70, borderRadius: '16px 16px 0 0', background: `repeating-linear-gradient(90deg, ${colors.human} 0 70px, ${colors.bgRaised} 70px 140px)` }} />
            <div style={{ height: 400, border: `4px solid ${colors.human}`, borderTop: 'none', borderRadius: '0 0 16px 16px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 30 }}>
              <div style={{ width: '80%', height: 12, borderRadius: 6, background: colors.muted, opacity: 0.6 }} />
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: interpolate(fly, [0, 1], [0, 455]),
              top: interpolate(fly, [0, 1], [120, 250]),
              scale: interpolate(fly, [0, 1], [1, 0.5]),
              opacity: Math.min(1, ramp(frame, 10, 12)),
              transformOrigin: 'top left',
            }}
          >
            <AppWindow title="Receipts" width={420} height={300} border={colors.human}>
              <div style={{ height: 14, width: '70%', borderRadius: 7, background: colors.human }} />
              <div style={{ height: 14, width: '90%', borderRadius: 7, background: colors.line }} />
              <div style={{ height: 14, width: '60%', borderRadius: 7, background: colors.line }} />
            </AppWindow>
          </div>
          <div style={{ position: 'absolute', left: 300, top: 545, width: 560, textAlign: 'center', fontSize: 30, fontWeight: 700, color: colors.human, opacity: ramp(frame, flyAt + 24, 10) }}>
            In front of real people
          </div>
        </div>
      </div>
      <LowerThird label="Part 3 · Ship and learn" delay={8} holdSeconds={5} />
    </StepScene>
  );
};

/** Scene 13 · Step 8: feedback notes flow into the plan and CLAUDE.md, which grows. */
export const S13: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const usersAt = beat(scene, 'What did users struggle');
  const aiAt = beat(scene, 'What did the AI keep');
  const addAt = beat(scene, 'I add those lessons');
  const recordAt = beat(scene, 'Over time');
  const base = ['# Receipt app', 'Run: npm run dev', 'Test: npm test', 'Use TypeScript'];
  const added = ['Keep Upload on the home screen', "Don't rename functions unless asked"];
  return (
    <StepScene scene={scene} step={7}>
      <div style={{ display: 'flex', gap: 60, alignItems: 'center', height: '100%' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: 520 }}>
          {[
            { t: 'Users missed the upload button', at: usersAt },
            { t: 'AI kept renaming functions', at: aiAt },
          ].map((n) => (
            <Appear key={n.t} at={n.at}>
              <div style={{ padding: 28, background: '#FFD27A', color: '#2A2210', borderRadius: 8, fontSize: 32, fontWeight: 600, rotate: n.at === usersAt ? '-2deg' : '1.5deg', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>{n.t}</div>
            </Appear>
          ))}
        </div>
        <Appear at={addAt} style={{ fontSize: 90, color: colors.human, fontWeight: 700 }}>
          →
        </Appear>
        <div style={{ width: 860, borderRadius: 18, background: '#0E1530', border: `2px solid ${frame >= addAt ? colors.human : colors.line}`, padding: '24px 32px', fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.7 }}>
          <div style={{ fontSize: 22, color: colors.muted, marginBottom: 8 }}>CLAUDE.md</div>
          {base.map((l) => (
            <div key={l}>{l}</div>
          ))}
          {added.map((l, i) => (
            <Appear key={l} at={addAt + 12 + i * 14} style={{ color: colors.human }}>
              {l}
            </Appear>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', right: 0, bottom: 0 }}>
        <Appear at={recordAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          A record of what the project taught you
        </Appear>
      </div>
    </StepScene>
  );
};

/** Scene 14 · Four honest warnings, each answered by Review or Test. */
export const S14: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const fixAt = beat(scene, "It's the reason");
  const cards = [
    { t: 'Sounds sure, can be wrong', at: 'can sound sure', fix: 'Review' },
    { t: 'Can invent things', at: 'They sometimes make up', fix: 'Review' },
    { t: 'Fixes one thing, breaks another', at: 'They can fix one bug', fix: 'Test' },
    { t: 'Builds what you asked, not what you meant', at: "they'll happily build", fix: 'Review' },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700, marginBottom: 40 }}>
        Honest warnings
      </Appear>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 840px)', gap: 40 }}>
        {cards.map((c, i) => {
          const fixed = ramp(frame, fixAt + i * 8, 10);
          return (
            <Appear key={c.t} at={beat(scene, c.at)}>
              <div style={{ height: 250, borderRadius: 20, border: `3px solid ${fixed > 0.5 ? colors.human : colors.warning}`, background: colors.bgRaised, padding: 34, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 40, fontWeight: 700 }}>{c.t}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: fixed, translate: `0px ${(1 - fixed) * 10}px` }}>
                  <ShieldIcon size={56} />
                  <span style={{ fontSize: 34, fontWeight: 700, color: colors.human }}>{c.fix}</span>
                </div>
              </div>
            </Appear>
          );
        })}
      </div>
    </Backdrop>
  );
};

/** Scene 15 · Going in circles: a red loop speeds up, Stop, rewind to the last checkpoint, fresh path. */
export const S15: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const circlesAt = beat(scene, 'going in circles');
  const stopAt = beat(scene, 'When that happens');
  const undoAt = beat(scene, 'or undo to your last');
  const freshAt = beat(scene, 'start that slice fresh');
  const restartAt = beat(scene, 'A clean restart');
  // The red loop's dash offset accelerates until Stop is pressed, then freezes.
  const t = Math.min(frame, stopAt) - circlesAt;
  const offset = t > 0 ? -(t * t) * 0.35 : 0;
  const stopped = frame >= stopAt;
  const fresh = ramp(frame, freshAt, 24);
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', width: 700, height: 700 }}>
          <svg width={700} height={700} style={{ opacity: stopped ? 0.35 : ramp(frame, circlesAt - 10, 10) }}>
            <circle cx={350} cy={350} r={220} fill="none" stroke={colors.warning} strokeWidth={10} strokeDasharray="60 30" strokeDashoffset={offset} />
          </svg>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 190 + i * 30, top: 270 + i * 60, opacity: stopped ? 0.3 : ramp(frame, circlesAt + 10 + i * 20, 8) }}>
              <div style={{ padding: '10px 20px', borderRadius: 16, border: `2px solid ${colors.human}`, background: colors.bg, fontSize: 28 }}>Try again</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 36, width: 900, height: 520, justifyContent: 'flex-start' }}>
          <Appear at={stopAt}>
            <div style={{ alignSelf: 'flex-start', display: 'inline-block', padding: '20px 60px', borderRadius: 20, background: colors.human, color: colors.bg, fontSize: 64, fontWeight: 700 }}>Stop</div>
          </Appear>
          <Appear at={undoAt} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 38, fontWeight: 600 }}>
            <FlagIcon size={60} color={colors.success} /> Back to the last checkpoint
          </Appear>
          <div style={{ height: 14, width: 800, borderRadius: 7, background: colors.line, overflow: 'hidden', opacity: ramp(frame, undoAt, 10) }}>
            <div style={{ height: '100%', width: `${fresh * 100}%`, background: colors.success }} />
          </div>
          <Appear at={freshAt} style={{ fontSize: 38, fontWeight: 600, color: colors.success }}>
            Start the slice fresh
          </Appear>
          <Appear at={restartAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
            A clean restart beats a long argument.
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 16 · Recap: the full eight-step map, every step lit as it's named. */
export const S16: SceneComponent = ({ scene }) => {
  const at = [
    beat(scene, 'pick a real problem'),
    beat(scene, 'write a plan'),
    beat(scene, 'set up context'),
    beat(scene, 'loop through build'),
    beat(scene, 'review, test'),
    beat(scene, 'test and save'),
    beat(scene, 'ship it'),
    beat(scene, 'learn from it'),
  ];
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 60 }}>
        <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
          The whole process
        </Appear>
        <StepMap allLit appearAt={at} loopAt={beat(scene, 'and save')} />
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 17 · Outro: Build-along #1 is coming soon. */
export const S17: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro heading="Up next" cards={[{ title: 'Build-along #1', comingSoon: true }]} subscribeLine="Subscribe so you don't miss the first one" />
    </AbsoluteFill>
  </Backdrop>
);
