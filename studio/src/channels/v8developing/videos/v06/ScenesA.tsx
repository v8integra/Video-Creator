import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { Appear, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, CrossMark } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TermCard } from '../../components/TermCard';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts, type } from '../../theme';
import { Bubble, Tag } from '../v05/ScenesA';

/** Fades in without changing layout. */
export const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 10);
  return <div style={{ opacity: p, translate: `0px ${(1 - p) * 10}px`, ...style }}>{children}</div>;
};

/** A dark code card with mono lines; `state` colors the border and adds a verdict line. */
export const TestCard: React.FC<{ lines: React.ReactNode[]; state?: 'pass' | 'fail' | null; verdict?: string; width?: number; size?: number }> = ({ lines, state = null, verdict, width = 820, size = 30 }) => (
  <div style={{ width, padding: '24px 30px', borderRadius: 22, background: '#0E1530', border: `3px solid ${state === 'fail' ? colors.warning : state === 'pass' ? colors.success : colors.line}`, fontFamily: fonts.mono, fontSize: size, lineHeight: 1.5 }}>
    {lines.map((l, i) => (
      <div key={i}>{l}</div>
    ))}
    {state && verdict ? (
      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12, fontFamily: fonts.sans, fontWeight: 700, color: state === 'fail' ? colors.warning : colors.success }}>
        {state === 'fail' ? <CrossMark size={36} /> : <CheckMark size={36} />} {verdict}
      </div>
    ) : null}
  </div>
);

const Chip: React.FC<{ text: string; color?: string; size?: number }> = ({ text, color = colors.line, size = 28 }) => (
  <div style={{ padding: '6px 16px', borderRadius: 10, border: `2px solid ${color}`, fontSize: size, fontWeight: 700, whiteSpace: 'nowrap' }}>{text}</div>
);

/** Scene 1 · A unit test passes forever; the AI's answers fan out and the test above them flickers. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const unitAt = beat(scene, 'Normal software has');
  const evalAt = beat(scene, 'AI apps need');
  const titleAt = beat(scene, 'In this video');
  const stamps = Math.max(0, Math.min(6, Math.floor((frame - unitAt - 8) / 8)));
  const flicker = Math.floor((frame - 10) / 14) % 2 === 0;
  const up = ramp(frame, titleAt - 4, 14);
  const answers = ['Customer wants a refund for #48213.', 'Refund requested, order 48213.', 'They want their money back.'];
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', translate: `0px ${-up * 90}px`, opacity: 1 - up * 0.35 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, width: 560 }}>
          <Fade at={unitAt}>
            <div style={{ fontSize: 34, fontWeight: 700, color: colors.muted }}>Normal code</div>
          </Fade>
          <Fade at={unitAt}>
            <TestCard width={560} size={26} lines={['expect(addTax(10)).toBe(10.80)']} state="pass" verdict="PASS" />
          </Fade>
          <div style={{ display: 'flex', gap: 10, height: 60 }}>
            {Array.from({ length: stamps }, (_, i) => (
              <div key={i} style={{ padding: '10px 14px', borderRadius: 10, border: `2px solid ${colors.success}`, fontSize: 24, fontWeight: 800, color: colors.success }}>PASS</div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 680 }}>
          <Appear at={8}>
            <TestCard width={660} size={26} lines={['expect(summary).toBe("…")']} state={flicker ? 'pass' : 'fail'} verdict={flicker ? 'PASS' : 'FAIL'} />
          </Appear>
          {answers.map((a, i) => (
            <Appear key={a} at={14 + i * 10} style={{ translate: `${(i - 1) * 36}px 0px` }}>
              <Bubble from="ai" text={a} width={520} size={30} />
            </Appear>
          ))}
          <Fade at={evalAt}>
            <div style={{ alignSelf: 'flex-start', padding: '8px 20px', borderRadius: 12, background: `${colors.human}22`, border: `2px solid ${colors.human}`, fontSize: 32, fontWeight: 700 }}>AI apps need: evals</div>
          </Fade>
        </div>
      </AbsoluteFill>
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 30 }}>
          <TitleCard title="Unit tests vs evals" align="center" size={100} highlights={[{ word: 'evals', tone: 'human' }]} />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

/** Scene 2 · What a unit test is: one function, exact output, fast, pass or fail. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const codeAt = beat(scene, 'Add tax to');
  const timerAt = beat(scene, 'It runs in');
  const failAt = beat(scene, 'If it fails');
  const broken = frame >= failAt;
  return (
    <Backdrop>
      <TermCard term="Unit test" definition="A small piece of code that checks one function: given this input, expect exactly this output." />
      <AbsoluteFill style={{ top: 420, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 50 }}>
        <Fade at={codeAt}>
          <TestCard
            width={900}
            lines={[
              <span key="c" style={{ color: colors.muted }}>{'// addTax.test.ts'}</span>,
              <span key="e">
                expect(addTax(<span style={{ color: colors.human }}>10.00</span>)).toBe(<span style={{ color: colors.success }}>10.80</span>)
              </span>,
              broken ? <span key="b" style={{ color: colors.warning }}>{'// got 10.08 after your change'}</span> : <span key="b">&nbsp;</span>,
            ]}
            state={frame >= codeAt + 14 ? (broken ? 'fail' : 'pass') : null}
            verdict={broken ? 'FAIL · you broke it' : 'PASS'}
          />
        </Fade>
        <Fade at={timerAt}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Chip text="⏱ 0.002 s" color={colors.ai} size={32} />
            <Chip text="Pass or fail" size={32} />
            <Chip text="Runs on every change" size={32} />
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 3 · An exact-match test on an AI summary fails on a fine answer, then flips from day to day. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const testAt = beat(scene, 'you write a test');
  const runAt = beat(scene, 'Run it, and');
  const worseAt = beat(scene, 'Or worse');
  const flakyAt = beat(scene, 'called flaky');
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const results = [true, false, true, false, true];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Exact tests on an AI feature
      </Appear>
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', gap: 60, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Fade at={testAt}>
            <TestCard
              width={860}
              size={28}
              lines={[
                'expect(summary).toBe(',
                <span key="1" style={{ paddingLeft: 30, color: colors.success }}>"Customer wants a refund for order #48213."</span>,
                ')',
              ]}
              state={frame >= runAt ? 'fail' : null}
              verdict="Fails, but the answer was fine"
            />
          </Fade>
          <Fade at={runAt}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: 26, color: colors.muted, fontWeight: 700 }}>Got:</div>
              <Bubble from="ai" text="Refund requested for order #48213." width={600} size={30} />
            </div>
          </Fade>
          <Fade at={runAt}>
            <Tag text="mock-up" />
          </Fade>
        </div>
        <Fade at={worseAt}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
            {days.map((d, i) => (
              <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(frame, worseAt + i * 6, 8) }}>
                <div style={{ width: 80, fontSize: 32, fontWeight: 700, color: colors.muted }}>{d}</div>
                {results[i] ? <CheckMark size={50} /> : <CrossMark size={50} />}
              </div>
            ))}
            <div style={{ marginTop: 10, padding: '8px 22px', borderRadius: 12, border: `3px solid ${colors.warning}`, color: colors.warning, fontSize: 40, fontWeight: 800, opacity: ramp(frame, flakyAt, 10) }}>Flaky</div>
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 4 · Most of an AI app is normal code: unit test it, with a fake model standing in. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const parts = [
    { t: 'Build the prompt', at: beat(scene, 'building the prompt') },
    { t: 'Read the JSON', at: beat(scene, "reading the model's") },
    { t: 'Check totals', at: beat(scene, 'checking that totals') },
    { t: 'Retry on failure', at: beat(scene, 'retrying when') },
  ];
  const testedAt = beat(scene, 'Unit test all');
  const fakeAt = beat(scene, 'you can swap');
  const tagAt = beat(scene, 'fast, free');
  const fake = frame >= fakeAt;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Most of an AI app is normal code
      </Appear>
      <AbsoluteFill style={{ top: 200, alignItems: 'center', gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          {parts.slice(0, 2).map((p) => (
            <Fade key={p.t} at={p.at}>
              <Part text={p.t} tested={frame >= testedAt} />
            </Fade>
          ))}
          <div style={{ width: 260, height: 170, borderRadius: 24, border: `4px solid ${fake ? colors.muted : colors.ai}`, background: fake ? `${colors.muted}22` : `${colors.ai}22`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <div style={{ fontSize: 36, fontWeight: 700, color: fake ? colors.text : colors.ai }}>{fake ? 'Fake model' : 'Model'}</div>
            {fake ? <div style={{ fontSize: 22, color: colors.muted, fontFamily: fonts.mono }}>always the same answer</div> : null}
          </div>
          {parts.slice(2).map((p) => (
            <Fade key={p.t} at={p.at}>
              <Part text={p.t} tested={frame >= testedAt} />
            </Fade>
          ))}
        </div>
        <Fade at={testedAt}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 700, color: colors.success }}>
            <CheckMark size={44} /> Unit tests
          </div>
        </Fade>
        <Fade at={tagAt}>
          <div style={{ display: 'flex', gap: 18 }}>
            <Chip text="Fast" color={colors.success} size={34} />
            <Chip text="Free" color={colors.success} size={34} />
            <Chip text="Predictable" color={colors.success} size={34} />
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

const Part: React.FC<{ text: string; tested: boolean }> = ({ text, tested }) => (
  <div style={{ position: 'relative', width: 280, height: 150, borderRadius: 20, border: `3px solid ${colors.human}`, background: `${colors.human}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 34, fontWeight: 700, padding: 16 }}>
    {text}
    {tested ? (
      <div style={{ position: 'absolute', top: -18, right: -18 }}>
        <CheckMark size={44} />
      </div>
    ) : null}
  </div>
);

/** Scene 5 · What an eval is: example inputs, a grading checklist, a score. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const stackAt = beat(scene, 'An eval is');
  const checks = [
    { t: 'Has the order number', at: beat(scene, 'Does the summary include') },
    { t: 'One sentence', at: beat(scene, 'Is it one sentence') },
    { t: 'Polite', at: beat(scene, 'Is it polite') },
  ];
  const scoreAt = beat(scene, 'you get a score');
  const n = Math.round(Math.min(1, Math.max(0, (frame - scoreAt) / 24)) * 47);
  return (
    <Backdrop>
      <TermCard term="Eval" definition="A set of example inputs, plus a way to grade each answer." tone="human" />
      <AbsoluteFill style={{ top: 400, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 60 }}>
        <Fade at={stackAt}>
          <div style={{ position: 'relative', width: 300, height: 260 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ position: 'absolute', left: i * 18, top: i * 18, width: 240, height: 170, borderRadius: 16, background: colors.bgRaised, border: `2px solid ${colors.line}`, padding: 16, fontSize: 24, color: colors.muted }}>
                Ticket #{4821 + i}
              </div>
            ))}
          </div>
        </Fade>
        <Fade at={stackAt + 8}>
          <div style={{ fontSize: 60, color: colors.muted }}>→</div>
        </Fade>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {checks.map((c) => (
            <Fade key={c.t} at={c.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 700 }}>
                <CheckMark size={44} /> {c.t}
              </div>
            </Fade>
          ))}
        </div>
        <Fade at={scoreAt}>
          <div style={{ padding: '24px 34px', borderRadius: 22, background: colors.bgRaised, borderLeft: `8px solid ${colors.human}`, textAlign: 'center' }}>
            <div style={{ fontSize: 90, fontWeight: 800, color: colors.human, fontVariantNumeric: 'tabular-nums' }}>{n} / 50</div>
            <div style={{ fontSize: 30, color: colors.muted }}>a score, not pass or fail</div>
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 6 · Three ways to grade: code checks, another model, people. */
export const S06: SceneComponent = ({ scene }) => {
  const cols = [
    { title: 'Code checks', color: colors.human, at: beat(scene, 'One: code checks'), lines: ['Order number there?', 'Valid JSON?', 'Under 50 words?'], tags: ['Fast', 'Reliable', 'No nuance'] },
    { title: 'Another model', color: colors.ai, at: beat(scene, 'Two: another model'), lines: ['Grades with a rubric', 'Tone and meaning'], tags: ['Flexible', 'Scales'] },
    { title: 'People', color: colors.text, at: beat(scene, 'Three: people'), lines: ['Read and judge', 'Spot checks'], tags: ['Best judgment', 'Slow', 'Costly'] },
  ];
  const srcAt = beat(scene, "Anthropic's guide");
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Three ways to grade
      </Appear>
      <AbsoluteFill style={{ top: 180, flexDirection: 'row', justifyContent: 'center', gap: 40 }}>
        {cols.map((c, i) => (
          <Fade key={c.title} at={c.at}>
            <div style={{ width: 500, height: 640, borderRadius: 26, border: `4px solid ${c.color}`, background: `${c.color}12`, padding: '30px 32px', display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 64, height: 64, borderRadius: 32, background: c.color, color: colors.bg, fontSize: 38, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
                <div style={{ fontSize: 46, fontWeight: 800 }}>{c.title}</div>
              </div>
              {c.lines.map((l) => (
                <div key={l} style={{ fontSize: 32, color: colors.muted }}>
                  • {l}
                </div>
              ))}
              <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {c.tags.map((t) => (
                  <Chip key={t} text={t} color={c.color} size={26} />
                ))}
              </div>
              {i === 1 ? (
                <Fade at={srcAt}>
                  <SourceTag text="Anthropic: grade with a different model" />
                </Fade>
              ) : null}
            </div>
          </Fade>
        ))}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 7 · A score, several runs per example, and before/after comparison. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const runsAt = beat(scene, 'And because answers');
  const compareAt = beat(scene, 'The power is');
  const changeAt = beat(scene, 'change the prompt');
  const againAt = beat(scene, 'run them again');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Scores, not pass or fail
      </Appear>
      <AbsoluteFill style={{ top: 200, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 80 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
          <Appear at={4}>
            <div style={{ padding: '24px 40px', borderRadius: 22, background: colors.bgRaised, borderLeft: `8px solid ${colors.human}` }}>
              <div style={{ fontSize: 96, fontWeight: 800, color: colors.human }}>47 / 50</div>
              <div style={{ fontSize: 32, color: colors.muted }}>94% of examples pass</div>
            </div>
          </Appear>
          <Fade at={runsAt}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {['Ticket #4821', 'Ticket #4822', 'Ticket #4823'].map((t, i) => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28 }}>
                  <span style={{ width: 200, color: colors.muted }}>{t}</span>
                  {[0, 1, 2].map((r) => (
                    <span key={r} style={{ width: 26, height: 26, borderRadius: 13, background: i === 2 && r === 1 ? colors.warning : colors.success, opacity: ramp(frame, runsAt + 6 + r * 5, 6) }} />
                  ))}
                </div>
              ))}
              <div style={{ fontSize: 24, color: colors.muted }}>3 runs per example</div>
            </div>
          </Fade>
        </div>
        <Fade at={compareAt}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <Score label="Before" value="94%" />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: ramp(frame, changeAt, 10) }}>
              <div style={{ padding: '8px 18px', borderRadius: 12, background: `${colors.human}22`, border: `2px solid ${colors.human}`, fontSize: 28, fontWeight: 700 }}>Prompt changed</div>
              <div style={{ fontSize: 60, color: colors.muted }}>→</div>
            </div>
            <Score label="After" value={frame >= againAt + 12 ? 'Better or worse?' : '?'} faded={frame < againAt} />
          </div>
        </Fade>
      </AbsoluteFill>
    </Backdrop>
  );
};

const Score: React.FC<{ label: string; value: string; faded?: boolean }> = ({ label, value, faded }) => (
  <div style={{ width: 300, padding: '22px 26px', borderRadius: 22, background: colors.bgRaised, border: `2px solid ${colors.line}`, textAlign: 'center', opacity: faded ? 0.4 : 1 }}>
    <div style={{ fontSize: 30, color: colors.muted, fontWeight: 700 }}>{label}</div>
    <div style={{ fontSize: value.length > 4 ? 40 : 80, fontWeight: 800, lineHeight: 1.2 }}>{value}</div>
  </div>
);
