import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, CrossMark, ReceiptIcon } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, fonts, type } from '../../theme';

/** Fades in without changing layout (Appear unmounts until its frame, which shifts centered rows). */
const Fade: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 10);
  return <div style={{ opacity: p, translate: `0px ${(1 - p) * 10}px` }}>{children}</div>;
};

/** "Habit N · title" heading used by scenes 8–12. */
const Habit: React.FC<{ n: number; title: string }> = ({ n, title }) => (
  <Appear at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ width: 84, height: 84, borderRadius: 42, background: colors.human, color: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800 }}>{n}</div>
    <div>
      <div style={{ fontSize: 26, color: colors.muted, fontWeight: 700, letterSpacing: '0.14em' }}>HABIT {n}</div>
      <div style={{ fontSize: type.title, fontWeight: 700, lineHeight: 1.05 }}>{title}</div>
    </div>
  </Appear>
);

const Box: React.FC<{ label: string; color: string; children?: React.ReactNode; width?: number }> = ({ label, color, children, width = 420 }) => (
  <div style={{ width, minHeight: 200, borderRadius: 24, border: `4px solid ${color}`, background: `${color}14`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 20 }}>
    <div style={{ fontSize: 40, fontWeight: 700, color }}>{label}</div>
    {children}
  </div>
);

/** Scene 8 · Habit 1: exact work goes to code; the receipt app's AI reads, code checks totals. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const chipsAt = beat(scene, 'like math,');
  const flowAt = beat(scene, 'Remember the receipt');
  const checkAt = beat(scene, 'plain code checks');
  const messyAt = beat(scene, 'The AI handles');
  const exactAt = beat(scene, 'The code handles');
  const chips = ['Math', 'Dates', 'Prices', 'Totals'];
  return (
    <Backdrop>
      <Habit n={1} title="Let code do the exact work" />
      <AbsoluteFill style={{ top: 200, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <Fade at={flowAt}>
          <ReceiptIcon size={150} />
        </Fade>
        <Fade at={flowAt + 6}>
          <div style={{ fontSize: 60, color: colors.muted }}>→</div>
        </Fade>
        <Fade at={flowAt + 10}>
          <Box label="AI reads receipt" color={colors.ai}>
            <div style={{ fontSize: 30, color: colors.muted, opacity: ramp(frame, messyAt, 10) }}>the messy part</div>
          </Box>
        </Fade>
        <Fade at={flowAt + 16}>
          <div style={{ fontSize: 60, color: colors.muted }}>→</div>
        </Fade>
        <Fade at={chipsAt}>
          <Box label="Code checks" color={colors.human} width={460}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {chips.map((c, i) => (
                <div key={c} style={{ opacity: ramp(frame, chipsAt + i * 8, 8), padding: '6px 16px', borderRadius: 10, border: `2px solid ${colors.human}`, fontSize: 28, fontWeight: 700 }}>{c}</div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 30, fontWeight: 700, color: colors.success, opacity: ramp(frame, checkAt, 10) }}>
              <CheckMark size={36} /> Totals add up
            </div>
            <div style={{ fontSize: 30, color: colors.muted, opacity: ramp(frame, exactAt, 10) }}>the exact part</div>
          </Box>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

const Json: React.FC<{ problem: string; highlightKeys: boolean }> = ({ problem, highlightKeys }) => {
  const k = (s: string) => <span style={{ color: highlightKeys ? colors.human : colors.ai }}>"{s}"</span>;
  return (
    <div style={{ width: 760, padding: '24px 30px', borderRadius: 20, background: '#0E1530', border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.55 }}>
      <div>{'{'}</div>
      <div style={{ paddingLeft: 30 }}>{k('customer')}: "Dana Ruiz",</div>
      <div style={{ paddingLeft: 30 }}>{k('order_number')}: "48213",</div>
      <div style={{ paddingLeft: 30 }}>
        {k('problem')}: <span style={{ color: colors.success }}>"{problem}"</span>
      </div>
      <div>{'}'}</div>
    </div>
  );
};

/** Scene 9 · Habit 2: a messy paragraph becomes JSON; two runs vary in wording, never in shape. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const shapeAt = beat(scene, 'ask it to fill');
  const twoAt = beat(scene, 'The words inside');
  const morph = ramp(frame, shapeAt, 14);
  const two = ramp(frame, twoAt, 14);
  return (
    <Backdrop>
      <Habit n={2} title="Ask for a fixed shape" />
      <AbsoluteFill style={{ top: 200, flexDirection: 'row', alignItems: 'center', gap: 60 }}>
        <div style={{ position: 'relative', width: 760, height: 330 }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - morph, fontSize: 34, lineHeight: 1.4, color: colors.muted, padding: 20, border: `2px dashed ${colors.line}`, borderRadius: 20 }}>
            Sure! So it looks like Dana Ruiz is having trouble with order 48213, which arrived with a cracked screen, and…
          </div>
          <div style={{ position: 'absolute', inset: 0, opacity: morph }}>
            <Json problem="Screen arrived cracked" highlightKeys={two > 0.5} />
          </div>
        </div>
        <div style={{ opacity: two, translate: `${(1 - two) * 30}px 0px` }}>
          <Json problem="Cracked screen on arrival" highlightKeys />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <div style={{ opacity: two, fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>Different words, same keys</div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 10 · Habit 3: an answer passes three checks; one fails, a retry passes; or a person reviews it. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const gates = [
    { t: 'Order number there?', at: beat(scene, 'Is the order number') },
    { t: 'Real order?', at: beat(scene, 'Is it a real') },
    { t: 'Date format right?', at: beat(scene, 'Is the date') },
  ];
  const personAt = beat(scene, 'send it to a person');
  const retryAt = beat(scene, 'a retry often');
  const draftAt = beat(scene, 'Treat every answer');
  const retried = frame >= retryAt + 10;
  return (
    <Backdrop>
      <Habit n={3} title="Check every answer" />
      <AbsoluteFill style={{ top: 210, flexDirection: 'row', alignItems: 'flex-start', gap: 80 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {gates.map((g, i) => {
            const failed = i === 1 && !retried;
            const col = failed ? colors.warning : colors.success;
            return (
              <Appear key={g.t} at={g.at}>
                <div style={{ width: 640, display: 'flex', alignItems: 'center', gap: 22, padding: '20px 28px', borderRadius: 18, border: `3px solid ${col}`, background: `${col}14`, fontSize: 40, fontWeight: 700 }}>
                  {failed ? <CrossMark size={46} /> : <CheckMark size={46} />}
                  {g.t}
                  {i === 1 && retried ? <span style={{ marginLeft: 'auto', fontSize: 28, color: colors.human }}>after retry</span> : null}
                </div>
              </Appear>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <Appear at={personAt}>
            <div style={{ width: 520, padding: '20px 26px', borderRadius: 18, border: `3px solid ${colors.human}`, fontSize: 36, fontWeight: 700 }}>
              Failed? <span style={{ color: colors.human }}>Retry</span>, or send it to a person
            </div>
          </Appear>
          <Appear at={draftAt}>
            <div style={{ width: 520, padding: '20px 26px', borderRadius: 18, background: `${colors.human}22`, fontSize: 36, fontWeight: 700 }}>Every answer is a draft until it passes</div>
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 11 · Habit 4: a log entry fills in; the model version gets pinned. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const lines = [
    { k: 'prompt', v: '"Summarize this support ticket…"', at: beat(scene, 'log the exact prompt') },
    { k: 'answer', v: '"Order #48213 came broken…"', at: beat(scene, 'the answer,') },
    { k: 'model', v: 'example-model-2026-10', at: beat(scene, 'the model version,') },
    { k: 'settings', v: 'max length 300, format JSON', at: beat(scene, 'and the settings.') },
  ];
  const pinAt = beat(scene, 'And pin your model');
  const neverAt = beat(scene, 'the weird answer might');
  const pin = ramp(frame, pinAt, 10);
  return (
    <Backdrop>
      <Habit n={4} title="Save what happened" />
      <AbsoluteFill style={{ top: 200, flexDirection: 'row', alignItems: 'center', gap: 70 }}>
        <div style={{ width: 1080, padding: '30px 36px', borderRadius: 22, background: '#0E1530', border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 32, lineHeight: 1.7 }}>
          <div style={{ color: colors.muted, fontSize: 26 }}>log · 2026-11-26 14:02:11</div>
          {lines.map((l) => (
            <div key={l.k} style={{ opacity: ramp(frame, l.at, 8), display: 'flex', gap: 20, alignItems: 'center' }}>
              <span style={{ color: colors.human, width: 170 }}>{l.k}</span>
              <span>{l.v}</span>
              {l.k === 'model' ? <span style={{ opacity: pin, marginLeft: 12, padding: '2px 14px', borderRadius: 10, background: colors.human, color: colors.bg, fontFamily: fonts.sans, fontWeight: 700, fontSize: 26 }}>📌 Pinned</span> : null}
            </div>
          ))}
        </div>
        <Appear at={neverAt}>
          <div style={{ width: 440, fontSize: 38, fontWeight: 700, lineHeight: 1.3 }}>
            The weird answer might <span style={{ color: colors.warning }}>never happen again</span>.
          </div>
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · Habit 5: code for clear rules, AI for messy human input. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const codeAt = beat(scene, 'If a task has');
  const aiAt = beat(scene, 'Use AI where');
  const col = (title: string, color: string, items: string[], at: number) => (
    <Fade at={at}>
      <div style={{ width: 640, padding: '30px 36px', borderRadius: 24, border: `4px solid ${color}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 50, fontWeight: 700, color }}>{title}</div>
        {items.map((x, i) => (
          <div key={x} style={{ fontSize: 38, opacity: ramp(frame, at + 8 + i * 8, 8) }}>· {x}</div>
        ))}
      </div>
    </Fade>
  );
  return (
    <Backdrop>
      <Habit n={5} title="Sometimes, no AI at all" />
      <AbsoluteFill style={{ top: 210, flexDirection: 'row', justifyContent: 'center', gap: 70 }}>
        {col('Use code', colors.text, ['Sorting a list', 'Adding tax', 'One right answer, clear rules'], codeAt)}
        {col('Use AI', colors.ai, ['Reading', 'Writing', 'Summarizing', 'What someone meant'], aiAt)}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Recap of the five habits. */
export const S13: SceneComponent = ({ scene }) => {
  const rows = [
    { t: 'Use code for the exact parts', at: beat(scene, 'Use code for') },
    { t: 'Ask for a fixed shape', at: beat(scene, 'Ask for a fixed') },
    { t: 'Check every answer', at: beat(scene, 'Check every answer') },
    { t: 'Save what happened', at: beat(scene, 'Save what happened') },
    { t: 'Use AI where flexibility helps', at: beat(scene, 'And use AI') },
  ];
  const frame = useCurrentFrame();
  const headAt = beat(scene, 'For AI, not quite');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Same input, same output? <span style={{ color: colors.human, opacity: ramp(frame, headAt, 10) }}>Not for AI.</span>
      </Appear>
      <AbsoluteFill style={{ top: 170, alignItems: 'center' }}>
        <div style={{ width: 1100, height: 600, padding: '40px 56px', borderRadius: 26, border: `3px solid ${colors.human}`, background: `linear-gradient(135deg, ${colors.human}1A, ${colors.ai}14)`, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {rows.map((r, i) => (
            <Appear key={r.t} at={r.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 50, fontWeight: 700 }}>
                <span style={{ width: 64, height: 64, borderRadius: 32, background: colors.human, color: colors.bg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>{i + 1}</span>
                {r.t}
              </div>
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 14 · Outro: Unit Tests vs Evals (coming soon) plus Video 4, already out. */
export const S14: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro
        heading="Watch next"
        cards={[
          { title: 'Unit Tests vs Evals', comingSoon: true },
          { title: 'The Software Job Market Right Now', image: 'thumbs/thumb-04.png' },
        ]}
        subscribeLine="Subscribe so you don't miss it"
      />
    </AbsoluteFill>
  </Backdrop>
);

