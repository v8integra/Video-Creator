import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, CrossMark } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TermCard } from '../../components/TermCard';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts, type } from '../../theme';

/** A small "mock-up" / "illustrative" corner tag. */
export const Tag: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ padding: '6px 14px', borderRadius: 8, border: `1.5px dashed ${colors.muted}`, color: colors.muted, fontSize: 22, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', ...style }}>{text}</div>
);

export const Bubble: React.FC<{ text: string; from: 'me' | 'ai'; width?: number; size?: number; style?: React.CSSProperties }> = ({ text, from, width = 620, size = 34, style }) => (
  <div
    style={{
      width,
      padding: '18px 26px',
      borderRadius: 22,
      borderBottomRightRadius: from === 'me' ? 6 : 22,
      borderBottomLeftRadius: from === 'ai' ? 6 : 22,
      background: from === 'me' ? `${colors.human}22` : `${colors.ai}22`,
      border: `2px solid ${from === 'me' ? colors.human : colors.ai}`,
      fontSize: size,
      lineHeight: 1.3,
      alignSelf: from === 'me' ? 'flex-end' : 'flex-start',
      ...style,
    }}
  >
    {text}
  </div>
);

/** Scene 1 · A calculator stamps "4" forever; the chat answers the same question three ways. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const calcAt = beat(scene, 'Type two plus two');
  const aiAt = beat(scene, 'Ask an AI model');
  const titleAt = beat(scene, "In this video I'll");
  const stamps = Math.max(0, Math.min(9, Math.floor((frame - calcAt - 10) / 7)));
  const answers = ["It's four.", '2 + 2 equals 4.', 'The answer is 4!'];
  const up = ramp(frame, titleAt - 4, 14);
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', translate: `0px ${-up * 90}px`, opacity: 1 - up * 0.35 }}>
        <Appear at={calcAt}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 440, padding: 24, borderRadius: 26, background: colors.bgRaised, border: `3px solid ${colors.text}` }}>
              <div style={{ background: '#0E1530', borderRadius: 14, padding: '16px 22px', textAlign: 'right', fontFamily: fonts.mono, fontSize: 54, whiteSpace: 'nowrap' }}>2 + 2 = 4</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 16 }}>
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} style={{ height: 44, borderRadius: 10, background: colors.line }} />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, height: 70 }}>
              {Array.from({ length: stamps }, (_, i) => (
                <div key={i} style={{ width: 52, height: 64, borderRadius: 10, border: `2px solid ${colors.success}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 700, color: colors.success }}>4</div>
              ))}
            </div>
          </div>
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 640 }}>
          <Appear at={aiAt} style={{ alignSelf: 'flex-end' }}>
            <Bubble from="me" text="What's 2 + 2?" width={360} />
          </Appear>
          {answers.map((a, i) => (
            <Appear key={a} at={aiAt + 14 + i * 12} style={{ translate: `${(i - 1) * 40}px 0px` }}>
              <Bubble from="ai" text={a} width={420} />
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 30 }}>
          <TitleCard title="Same input, same output?" align="center" size={100} highlights={[{ word: 'output?', tone: 'human' }]} />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

/** Scene 2 · Deterministic: addTax gives the same result every run; the same bug comes back every run. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const fnAt = beat(scene, 'A function that');
  const bugAt = beat(scene, 'when something breaks');
  const runs = [0, 1, 2].map((i) => fnAt + 20 + i * 22);
  return (
    <Backdrop>
      <TermCard term="Deterministic" definition="Same input, same output, every time." tone="human" />
      <AbsoluteFill style={{ top: 330, flexDirection: 'row', alignItems: 'flex-start', gap: 80 }}>
        <Appear at={fnAt}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {runs.map((at, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 40, fontFamily: fonts.mono, opacity: ramp(frame, at, 8) }}>
                <span style={{ color: colors.muted }}>$10.00</span>
                <span>→</span>
                <span style={{ padding: '10px 22px', borderRadius: 12, border: `3px solid ${colors.human}`, color: colors.human }}>addTax(price)</span>
                <span>→</span>
                <span style={{ color: colors.success }}>$10.80</span>
              </div>
            ))}
          </div>
        </Appear>
        <Appear at={bugAt}>
          <div style={{ width: 520, padding: '24px 30px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.line}`, display: 'flex', flexDirection: 'column', gap: 14, fontSize: 36, fontWeight: 700 }}>
            {['Run it again', 'Same bug', 'Fix it'].map((t, i) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(frame, bugAt + 8 + i * 14, 8), color: i === 1 ? colors.warning : i === 2 ? colors.success : colors.text }}>
                {i === 2 ? <CheckMark size={40} /> : <span style={{ width: 40, textAlign: 'center' }}>{i === 0 ? '↻' : '!'}</span>}
                {t}
              </div>
            ))}
          </div>
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

export const BASE_P = [
  { w: 'delayed', p: 0.52 },
  { w: 'late', p: 0.31 },
  { w: 'shipped', p: 0.09 },
  { w: 'lost', p: 0.04 },
];
/** Reshapes the probabilities for a temperature: low sharpens, high flattens. */
export const withTemperature = (t: number) => {
  const raw = BASE_P.map((x) => Math.pow(x.p, 1 / t));
  const sum = raw.reduce((a, b) => a + b, 0);
  return BASE_P.map((x, i) => ({ w: x.w, p: raw[i] / sum }));
};

export const ProbBars: React.FC<{ probs: { w: string; p: number }[]; picked?: string; width?: number; size?: number }> = ({ probs, picked, width = 640, size = 36 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width }}>
    {probs.map((x) => (
      <div key={x.w} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: size * 4, fontSize: size, fontWeight: 700, color: picked === x.w ? colors.human : colors.text }}>{x.w}</div>
        <div style={{ flex: 1, height: size * 1.1, borderRadius: 10, background: colors.bgRaised, overflow: 'hidden', border: `2px solid ${picked === x.w ? colors.human : colors.line}` }}>
          <div style={{ width: `${x.p * 100}%`, height: '100%', background: picked === x.w ? `${colors.human}AA` : `${colors.ai}88` }} />
        </div>
        <div style={{ width: size * 2.4, textAlign: 'right', fontSize: size * 0.9, fontVariantNumeric: 'tabular-nums', color: colors.muted }}>{Math.round(x.p * 100)}%</div>
      </div>
    ))}
  </div>
);

/** Scene 3 · Token by token: probabilities for the next word; a less likely pick sends the answer elsewhere. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const sentAt = beat(scene, 'It writes its answer');
  const barsAt = beat(scene, 'It scores every');
  const pickAt = beat(scene, 'Sometimes it picks');
  const branchAt = beat(scene, 'And once it picks');
  const picked = frame >= pickAt ? 'late' : frame >= barsAt + 30 ? 'delayed' : undefined;
  const branch = ramp(frame, branchAt, 14);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        One token at a time
      </Appear>
      <AbsoluteFill style={{ top: 150, flexDirection: 'row', gap: 90 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
          <Appear at={sentAt}>
            <div style={{ fontSize: 60, fontWeight: 700, fontFamily: fonts.mono }}>
              The order was{' '}
              <span style={{ display: 'inline-block', minWidth: 230, borderBottom: `5px solid ${colors.human}`, color: colors.human }}>{picked ?? ''}</span>
            </div>
          </Appear>
          <div style={{ opacity: branch, display: 'flex', flexDirection: 'column', gap: 18, fontSize: 36, fontFamily: fonts.mono }}>
            <div style={{ color: colors.muted }}>… delayed by two days.</div>
            <div style={{ color: colors.human }}>… late, but it's on its way now.</div>
            <div style={{ fontFamily: fonts.sans, fontSize: 30, color: colors.text, marginTop: 6 }}>One different word, a different answer.</div>
          </div>
        </div>
        <Appear at={barsAt}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ fontSize: 30, color: colors.muted, fontWeight: 700 }}>Next token scores</div>
            <ProbBars probs={BASE_P} picked={picked} width={720} />
            <Tag text="Illustrative" style={{ alignSelf: 'flex-start' }} />
          </div>
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 4 · Same prompt, three answers; the third is missing the order number. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const promptAt = beat(scene, 'Say you ask');
  const ansAt = beat(scene, 'Often all three');
  const missAt = beat(scene, 'and one might leave');
  const answers = [
    { t: 'Customer says order #48213 arrived damaged and wants a refund.', miss: false },
    { t: 'Order #48213 came broken; the customer is asking for their money back.', miss: false },
    { t: 'The customer received a damaged item and would like a refund.', miss: true },
  ];
  const miss = ramp(frame, missAt, 10);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Same input, three outputs
      </Appear>
      <AbsoluteFill style={{ top: 140, flexDirection: 'row', alignItems: 'center', gap: 70 }}>
        <Appear at={promptAt}>
          <Bubble from="me" text="Summarize this support ticket in one sentence." width={480} size={38} />
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {answers.map((a, i) => (
            <Appear key={a.t} at={ansAt + i * 12}>
              <div style={{ position: 'relative' }}>
                <Bubble from="ai" text={a.t} width={900} size={32} style={a.miss ? { borderColor: miss > 0.5 ? colors.warning : colors.ai } : undefined} />
                {a.miss ? (
                  <div style={{ position: 'absolute', right: 20, top: -22, opacity: miss, padding: '4px 14px', borderRadius: 10, background: colors.warning, color: colors.bg, fontSize: 24, fontWeight: 700 }}>No order number</div>
                ) : null}
              </div>
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'flex-end', justifyContent: 'flex-end' }}>
        <Tag text="Mock-up" />
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 5 · Temperature: bars sharpen at low, flatten at high; removed in newer APIs; never fully off. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const lowAt = beat(scene, 'Low temperature sticks');
  const highAt = beat(scene, 'High temperature takes');
  const removedAt = beat(scene, 'have removed it');
  const zeroAt = beat(scene, 'And even at zero');
  // Slider position 0 (low) .. 1 (high).
  const pos = interpolate(frame, [lowAt, lowAt + 20, highAt, highAt + 20], [0.5, 0.05, 0.05, 0.95], clamp);
  const temp = 0.25 + pos * 1.75;
  const grey = ramp(frame, removedAt, 12);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Temperature
      </Appear>
      <AbsoluteFill style={{ top: 160, flexDirection: 'row', gap: 100 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40, width: 720, opacity: 1 - grey * 0.55 }}>
          <div style={{ position: 'relative', height: 80 }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 30, height: 14, borderRadius: 7, background: `linear-gradient(90deg, ${colors.ai}, ${colors.human})` }} />
            <div style={{ position: 'absolute', left: `${pos * 100}%`, top: 12, width: 50, height: 50, translate: '-50% 0px', borderRadius: 25, background: colors.text, boxShadow: '0 6px 20px rgba(0,0,0,0.5)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 32, fontWeight: 700 }}>
            <span style={{ color: colors.ai }}>Low · consistent</span>
            <span style={{ color: colors.human }}>High · creative</span>
          </div>
          <ProbBars probs={withTemperature(temp)} width={720} size={34} />
          <Tag text="Illustrative" style={{ alignSelf: 'flex-start' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, width: 600 }}>
          <div style={{ opacity: grey, padding: '22px 28px', borderRadius: 18, border: `3px dashed ${colors.muted}`, fontSize: 36, fontWeight: 700 }}>
            Removed in some newer APIs
            <div style={{ fontSize: 28, color: colors.muted, fontWeight: 600, marginTop: 8 }}>Steer with your instructions instead</div>
          </div>
          <div style={{ opacity: ramp(frame, zeroAt, 12), padding: '22px 28px', borderRadius: 18, border: `3px solid ${colors.human}`, background: `${colors.human}1A`, fontSize: 36, fontWeight: 700 }}>
            Even at 0: not 100% identical
          </div>
          <SourceTag text="Anthropic docs · glossary, API versioning" style={{ opacity: ramp(frame, removedAt + 10, 10), alignSelf: 'flex-start' }} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const NAMES = ['Crumb & Co', 'Rise Bakery', 'Golden Loaf', 'Flour Hour', 'Sweet Oven'];

/** Scene 6 · Variety is useful: five name ideas pop out; an amber fence goes around the exact stuff. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const namesAt = beat(scene, 'five name ideas');
  const fenceAt = beat(scene, 'fence it in');
  const fence = ramp(frame, fenceAt, 16);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Variety is a feature, too
      </Appear>
      <AbsoluteFill style={{ top: 150, flexDirection: 'row', alignItems: 'center', gap: 120 }}>
        <div style={{ position: 'relative', width: 760, height: 620 }}>
          <div style={{ position: 'absolute', left: 300, top: 230, width: 160, height: 160, borderRadius: 80, background: `radial-gradient(circle, ${colors.ai}, ${colors.ai}33 70%)`, boxShadow: `0 0 80px ${colors.ai}88` }} />
          {NAMES.map((n, i) => {
            const a = (i / NAMES.length) * Math.PI * 2 - Math.PI / 2;
            const t = interpolate(frame, [namesAt + i * 6, namesAt + i * 6 + 18], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
            return (
              <div key={n} style={{ position: 'absolute', left: 380 + Math.cos(a) * 270 * t, top: 310 + Math.sin(a) * 250 * t, translate: '-50% -50%', opacity: t, padding: '12px 24px', borderRadius: 999, background: colors.bgRaised, border: `3px solid ${colors.ai}`, fontSize: 32, fontWeight: 700, whiteSpace: 'nowrap' }}>
                {n}
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: -10, textAlign: 'center', fontSize: 34, color: colors.ai, fontWeight: 700, opacity: ramp(frame, namesAt + 30, 10) }}>Creative stuff: let it vary</div>
        </div>
        <div style={{ opacity: fence, width: 560, height: 420, borderRadius: 24, border: `6px dashed ${colors.human}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          <div style={{ fontSize: 44, fontWeight: 700, color: colors.human }}>Exact stuff</div>
          {['Totals', 'Dates', 'Order numbers'].map((x) => (
            <div key={x} style={{ fontSize: 34 }}>{x}</div>
          ))}
          <div style={{ fontSize: 28, color: colors.muted }}>Fence it in</div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · An exact-match test fails on a fine answer; an eval checklist passes. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const testAt = beat(scene, 'In normal code, a test');
  const failAt = beat(scene, 'that kind of test fails');
  const checks = [
    { t: 'Has the order number', at: beat(scene, 'does the summary include') },
    { t: 'One sentence', at: beat(scene, 'is it one sentence') },
    { t: 'Polite', at: beat(scene, 'is it polite') },
  ];
  const nextAt = beat(scene, "I'll go deep");
  const fail = frame >= failAt;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Testing changes completely
      </Appear>
      <AbsoluteFill style={{ top: 160, flexDirection: 'row', gap: 70 }}>
        <Appear at={testAt}>
          <div style={{ width: 800, padding: '26px 30px', borderRadius: 22, background: '#0E1530', border: `3px solid ${fail ? colors.warning : colors.line}`, fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.5 }}>
            <div style={{ color: colors.muted }}>// exact-match test</div>
            <div>expect(summary).toBe(</div>
            <div style={{ paddingLeft: 30, color: colors.success }}>"Customer wants a refund</div>
            <div style={{ paddingLeft: 30, color: colors.success }}>for order #48213."</div>
            <div>)</div>
            <div style={{ opacity: fail ? 1 : 0, marginTop: 14, display: 'flex', alignItems: 'center', gap: 12, fontFamily: fonts.sans, fontWeight: 700, color: colors.warning }}>
              <CrossMark size={36} /> Fails, but the answer was fine
            </div>
          </div>
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <Appear at={checks[0].at - 6} style={{ fontSize: 34, fontWeight: 700, color: colors.human }}>
            Check what matters
          </Appear>
          {checks.map((c) => (
            <Appear key={c.t} at={c.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 700 }}>
                <CheckMark size={46} /> {c.t}
              </div>
            </Appear>
          ))}
          <Appear at={nextAt}>
            <div style={{ marginTop: 20, padding: '10px 22px', borderRadius: 12, background: `${colors.human}22`, border: `2px solid ${colors.human}`, fontSize: 30, fontWeight: 700 }}>Next video: Unit Tests vs Evals</div>
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
