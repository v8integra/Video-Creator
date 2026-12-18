import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, CoinIcon } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, type } from '../../theme';
import { Bubble, Tag } from '../v05/ScenesA';
import { Fade } from './ScenesA';

/** One before/after bar pair. */
const BarPair: React.FC<{ label: string; before: number; after: number; at: number; good: boolean }> = ({ label, before, after, at, good }) => {
  const frame = useCurrentFrame();
  const H = 420;
  const grow = (v: number, delay: number) => interpolate(frame, [at + delay, at + delay + 18], [0, v], clamp);
  const b = grow(before, 0);
  const a = grow(after, 14);
  const c = good ? colors.success : colors.warning;
  const flash = !good && frame > at + 34 ? 0.55 + 0.45 * Math.abs(Math.sin((frame - at) / 5)) : 1;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: ramp(frame, at - 4, 8) }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 26, height: H }}>
        {[
          { v: b, name: 'Before', color: colors.muted },
          { v: a, name: 'After', color: c },
        ].map((bar) => (
          <div key={bar.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ fontSize: 38, fontWeight: 800, color: bar.color, fontVariantNumeric: 'tabular-nums' }}>{Math.round(bar.v)}%</div>
            <div style={{ width: 130, height: (bar.v / 100) * (H - 60), borderRadius: '12px 12px 0 0', background: bar.color, opacity: bar.name === 'After' ? flash : 0.7 }} />
            <div style={{ fontSize: 26, color: colors.muted }}>{bar.name}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 38, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
        {label} <span style={{ color: c }}>{good ? '▲' : '▼'}</span>
      </div>
    </div>
  );
};

/** Scene 8 · Made-up before/after numbers: one check improves, order numbers quietly drop. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const oneAt = beat(scene, 'The one sentence');
  const orderAt = beat(scene, 'But order numbers');
  const shipAt = beat(scene, 'Without evals');
  const caughtAt = beat(scene, 'With evals, you catch');
  return (
    <Backdrop>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
          You shorten the prompt
        </Appear>
        <Appear at={4}>
          <Tag text="illustrative" />
        </Appear>
      </div>
      <AbsoluteFill style={{ top: 180, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 110 }}>
        <BarPair label="One sentence" before={80} after={98} at={oneAt} good />
        <BarPair label="Has order number" before={96} after={70} at={orderAt} good={false} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center', opacity: ramp(frame, shipAt, 10) }}>
          <div style={{ padding: '18px 44px', borderRadius: 16, background: colors.line, color: colors.muted, fontSize: 44, fontWeight: 800 }}>Ship?</div>
          <div style={{ padding: '14px 26px', borderRadius: 14, border: `4px solid ${colors.human}`, color: colors.human, fontSize: 36, fontWeight: 800, rotate: '-4deg', opacity: ramp(frame, caughtAt, 8) }}>Caught before release</div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 9 · A first eval set: 20–50 real tickets, the tricky cases, and what each answer must include. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const pileAt = beat(scene, 'Start with real');
  const srcAt = beat(scene, "Anthropic's guide");
  const edges = [
    { t: 'Empty', at: beat(scene, 'an empty ticket') },
    { t: 'Very long', at: beat(scene, 'a very long') },
    { t: 'Angry customer', at: beat(scene, 'an angry customer') },
    { t: 'Another language', at: beat(scene, 'in another language') },
  ];
  const mustAt = beat(scene, 'For each one');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Your first eval set
      </Appear>
      <AbsoluteFill style={{ top: 190, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 70 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <Fade at={pileAt}>
            <div style={{ position: 'relative', width: 380, height: 300 }}>
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} style={{ position: 'absolute', left: 20 + i * 14, top: 20 + i * 14, width: 260, height: 160, borderRadius: 14, background: colors.bgRaised, border: `2px solid ${colors.line}`, rotate: `${(i % 3) - 1}deg` }} />
              ))}
            </div>
          </Fade>
          <Fade at={pileAt + 6}>
            <div style={{ fontSize: 40, fontWeight: 800 }}>20–50 real tickets</div>
          </Fade>
          <Fade at={srcAt}>
            <SourceTag text="Anthropic: more cases beat a few perfect ones" />
          </Fade>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 380px)', gap: 24 }}>
          {edges.map((e) => (
            <Fade key={e.t} at={e.at}>
              <div style={{ height: 190, borderRadius: 18, border: `3px solid ${colors.human}`, background: `${colors.human}14`, padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 36, fontWeight: 800 }}>{e.t}</div>
                <div style={{ fontSize: 24, color: colors.muted, opacity: ramp(frame, mustAt, 10) }}>Must include:</div>
                <div style={{ fontSize: 26, opacity: ramp(frame, mustAt + 6, 10) }}>
                  {e.t === 'Empty' ? 'A polite request for details' : e.t === 'Another language' ? 'Summary in English' : 'The order number, one sentence'}
                </div>
              </div>
            </Fade>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 10 · Every bad answer a user reports becomes a new example: a regression test. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const reportAt = beat(scene, 'Every time a user');
  const addAt = beat(scene, 'add that input');
  const regAt = beat(scene, 'regression test');
  const slide = interpolate(frame, [addAt, addAt + 20], [0, 1], clamp);
  const count = frame >= addAt + 20 ? 51 : 50;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Keep it growing
      </Appear>
      <AbsoluteFill style={{ top: 220, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 120 }}>
        <Fade at={reportAt}>
          <div style={{ translate: `${slide * 520}px ${slide * 40}px`, opacity: 1 - slide * 0.8, scale: `${1 - slide * 0.4}` }}>
            <Bubble from="me" text="This summary is wrong." width={480} size={36} />
          </div>
        </Fade>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div style={{ position: 'relative', width: 320, height: 280 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} style={{ position: 'absolute', left: 20 + i * 12, top: 30 + i * 12, width: 230, height: 150, borderRadius: 14, background: colors.bgRaised, border: `2px solid ${i === 5 && count === 51 ? colors.human : colors.line}` }} />
            ))}
          </div>
          <div style={{ fontSize: 44, fontWeight: 800 }}>
            Eval set: <span style={{ color: colors.human }}>{count}</span> examples
          </div>
          <div style={{ padding: '8px 20px', borderRadius: 12, border: `2px solid ${colors.text}`, fontSize: 30, fontWeight: 700, opacity: ramp(frame, regAt, 10) }}>Like a regression test</div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 11 · Unit tests on every change; evals when the AI side changes, because they cost per run. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const unitAt = beat(scene, 'Unit tests run');
  const evalAt = beat(scene, 'Evals cost');
  const markers = [
    { t: 'New prompt', at: beat(scene, 'a new prompt'), x: 0.3 },
    { t: 'New model version', at: beat(scene, 'a new model version'), x: 0.58 },
    { t: 'New settings', at: beat(scene, 'or new settings'), x: 0.86 },
  ];
  const beforeAt = beat(scene, 'And always before');
  const W = 1300;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        When to run each
      </Appear>
      <AbsoluteFill style={{ top: 220, alignItems: 'center', gap: 90 }}>
        <Fade at={unitAt}>
          <Lane title="Unit tests" note="Seconds · $0" color={colors.text} width={W}>
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} style={{ position: 'absolute', left: (i + 0.5) * (W / 16) - 10, top: 30, width: 20, height: 20, borderRadius: 10, background: colors.success, opacity: ramp(frame, unitAt + i * 2, 4) }} />
            ))}
            <div style={{ position: 'absolute', left: 0, top: 64, fontSize: 24, color: colors.muted }}>every change</div>
          </Lane>
        </Fade>
        <Fade at={evalAt}>
          <Lane title="Evals" note="Costs per run" color={colors.ai} width={W} icon>
            {markers.map((m) => (
              <div key={m.t} style={{ position: 'absolute', left: m.x * W - 120, top: 8, width: 240, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: ramp(frame, m.at, 8) }}>
                <div style={{ width: 28, height: 28, borderRadius: 14, background: colors.human }} />
                <div style={{ fontSize: 28, fontWeight: 700, textAlign: 'center' }}>{m.t}</div>
              </div>
            ))}
          </Lane>
        </Fade>
        <Fade at={beforeAt}>
          <div style={{ padding: '12px 28px', borderRadius: 14, background: `${colors.human}22`, border: `2px solid ${colors.human}`, fontSize: 34, fontWeight: 700 }}>Always before switching to a newer model</div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

const Lane: React.FC<{ title: string; note: string; color: string; width: number; icon?: boolean; children: React.ReactNode }> = ({ title, note, color, width, icon, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ fontSize: 40, fontWeight: 800, color }}>{title}</div>
      {icon ? <CoinIcon size={44} color={colors.human} /> : null}
      <div style={{ fontSize: 28, color: colors.muted }}>{note}</div>
    </div>
    <div style={{ position: 'relative', width, height: 110 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 40, height: 2, background: colors.line }} />
      {children}
    </div>
  </div>
);

/** Scene 12 · Side by side: unit test vs eval. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const unitAt = beat(scene, 'a unit test checks');
  const evalAt = beat(scene, 'An eval checks');
  const bothAt = beat(scene, 'A good AI app');
  const rows = [
    ['Checks', 'Exact output', 'Qualities'],
    ['Result', 'Pass or fail', 'A score'],
    ['Cost', 'Seconds, free', 'Time and money'],
    ['Tests', 'Code you wrote', 'How the model behaves'],
  ];
  const cell = (text: string, at: number, i: number, color: string): React.ReactNode => (
    <div style={{ padding: '20px 26px', fontSize: 38, fontWeight: 700, color, opacity: ramp(frame, at + i * 8, 8) }}>{text}</div>
  );
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Side by side
      </Appear>
      <AbsoluteFill style={{ top: 190, alignItems: 'center', gap: 30 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '240px 520px 560px', borderRadius: 22, overflow: 'hidden', border: `2px solid ${colors.line}` }}>
          <div />
          <div style={{ padding: '18px 26px', fontSize: 40, fontWeight: 800, background: `${colors.text}14` }}>Unit test</div>
          <div style={{ padding: '18px 26px', fontSize: 40, fontWeight: 800, background: `${colors.ai}22`, color: colors.ai }}>Eval</div>
          {rows.map(([k, u, e], i) => [
            <div key={`k${i}`} style={{ padding: '20px 26px', fontSize: 32, color: colors.muted, borderTop: `1px solid ${colors.line}` }}>{k}</div>,
            <div key={`u${i}`} style={{ borderTop: `1px solid ${colors.line}` }}>{cell(u, unitAt, i, colors.text)}</div>,
            <div key={`e${i}`} style={{ borderTop: `1px solid ${colors.line}` }}>{cell(e, evalAt, i, colors.text)}</div>,
          ])}
        </div>
        <Fade at={bothAt}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 40px', borderRadius: 16, background: `${colors.success}22`, border: `3px solid ${colors.success}`, fontSize: 44, fontWeight: 800 }}>
            <CheckMark size={46} /> Use both
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Recap. */
export const S13: SceneComponent = ({ scene }) => {
  const rows = [
    { t: 'Unit test the normal code', at: beat(scene, 'Unit test the normal') },
    { t: "Evals for the model's answers", at: beat(scene, 'Use evals for') },
    { t: 'Code checks first, then a model or a person', at: beat(scene, 'Grade with code') },
    { t: 'Compare scores before and after', at: beat(scene, 'Compare scores') },
    { t: 'Every bad answer becomes an example', at: beat(scene, 'And turn every') },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Testing something that changes its answers
      </Appear>
      <AbsoluteFill style={{ top: 170, alignItems: 'center' }}>
        <div style={{ width: 1300, height: 620, padding: '40px 56px', borderRadius: 26, border: `3px solid ${colors.human}`, background: `linear-gradient(135deg, ${colors.human}1A, ${colors.ai}14)`, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {rows.map((r, i) => (
            <Appear key={r.t} at={r.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 48, fontWeight: 700 }}>
                <span style={{ flexShrink: 0, width: 64, height: 64, borderRadius: 32, background: colors.human, color: colors.bg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>{i + 1}</span>
                {r.t}
              </div>
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 14 · Outro: Video 7 (coming soon) and Video 5 (already out). */
export const S14: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro
        heading="Watch next"
        cards={[
          { title: "How I'd Become an AI Engineer From Zero", comingSoon: true },
          { title: 'Same Input, Same Output?', image: 'thumbs/thumb-05.png' },
        ]}
        subscribeLine="Subscribe so you don't miss it"
      />
    </AbsoluteFill>
  </Backdrop>
);
