import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, CrossMark, FileIcon } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Phase, Pop } from '../v11/Parts';
import { Crossed, Gear, Label, Msg, Server, TEAL, ToolCall, Wire } from '../vMCP/Parts';
import { CARD_FRAMES, ChapterCard, Coin, Cylinder, EVAL, Header, MID, Roadmap, Scoreboard, SRC, Stamp } from './Parts';

/** Scene 1 · Four good runs, then a wrong fifth: "does it work?" Then the title and five promises. */
export const S01: SceneComponent = ({ scene }) => {
  const runs = ['You built an', 'You tried it', 'tried it a', 'it worked.', 'then quietly do'].map((p) => beat(scene, p));
  const does = beat(scene, 'So, does it');
  const know = beat(scene, "you don't know");
  const four = beat(scene, 'An agent can');
  const evals = beat(scene, 'Evals are how');
  const video = beat(scene, 'In this video,');
  const promises = ['what to measure,', 'how to grade', 'how to check', 'how to read', 'how to use'].map((p) => beat(scene, p));
  return (
    <Backdrop>
      <Phase from={0} to={video} style={{ top: 0, flexDirection: 'row', gap: 80 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 980 }}>
          {runs.map((at, i) => {
            const bad = i === 4;
            return (
              <Pop key={i} at={at} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div style={{ width: 110, fontSize: 26, fontWeight: 800, color: colors.muted }}>{`Run ${i + 1}`}</div>
                <div style={{ flex: 1, padding: '12px 18px', borderRadius: 14, background: `${colors.human}22`, border: `2px solid ${colors.human}`, fontSize: 26, fontWeight: 600 }}>Log 30 min on the Rivera lease</div>
                <Arrow size={36} />
                <div style={{ width: 230, padding: '12px 16px', borderRadius: 14, border: `3px solid ${bad ? colors.warning : colors.success}`, background: `${bad ? colors.warning : colors.success}1E`, fontFamily: fonts.mono, fontSize: 26, display: 'flex', alignItems: 'center', gap: 10 }}>
                  {bad ? <CrossMark size={30} /> : <CheckMark size={30} />}
                  {bad ? 'M-1045' : 'M-1042'}
                </div>
              </Pop>
            );
          })}
          <Pop at={runs[4] + 10} style={{ display: 'flex', gap: 14, alignItems: 'center', marginLeft: 128 }}>
            <Chip text="Fifth run: the wrong Rivera matter" color={colors.warning} size={26} />
            <Tag text="Illustrative" style={{ fontSize: 16 }} />
          </Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40, width: 600 }}>
          <Pop at={does}><div style={{ fontSize: 76, fontWeight: 800, textAlign: 'center' }}>Does it work?</div></Pop>
          <Pop at={know}><div style={{ fontSize: 48, fontWeight: 800, color: colors.human, textAlign: 'center' }}>{"You don't know yet."}</div></Pop>
          <Pop at={four}>
            <Scoreboard rows={[{ dots: runs.map((at, i) => ({ s: i === 4 ? 'f' : 'p', at: Math.max(four, at) + i * 4 })) }]} size={56} />
          </Pop>
          <Pop at={evals}><div style={{ fontSize: 40, fontWeight: 700, textAlign: 'center' }}><span style={{ color: EVAL }}>Evals</span>: find out before your users do</div></Pop>
        </div>
      </Phase>
      <Phase from={video} style={{ top: 0, gap: 56 }}>
        <TitleCard title="How to Test Your AI Agent" subtitle="Evals from zero, on a real agent" align="center" size={112} highlights={[{ word: 'Test', tone: 'ai' }]} />
        <div style={{ display: 'flex', gap: 18 }}>
          {['What to measure', 'How to grade', 'Check the eval', 'Read the numbers', 'Change safely'].map((t, i) => (
            <Label key={t} text={t} at={promises[i]} color={EVAL} size={34} />
          ))}
        </div>
        <Pop at={video + 20}>
          <Scoreboard rows={[{ dots: ['p', 'p', 'p', 'p', 'f'].map((s, i) => ({ s: s as 'p' | 'f', at: video + 20 + i * 4 })) }]} size={40} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · The plan: seven parts, each lit as it's named. */
export const S02: SceneComponent = ({ scene }) => {
  const lit = ['Why agents need', 'What to measure.', 'Building the eval.', 'Testing the eval', 'Running it and', 'Using it to', 'And keeping it'].map((p) => beat(scene, p));
  const skip = beat(scene, 'which most people');
  const desc = beat(scene, 'The chapters are');
  return (
    <Backdrop>
      <Header kicker="THE PLAN" title="Seven parts" />
      <Phase from={0} style={{ ...MID, gap: 60 }}>
        <Roadmap lit={lit} at={4} size={27} />
        <div style={{ display: 'flex', gap: 10, width: 1700 }}>
          {['Code tests fall short', 'Before any code', 'Cases · harness · graders', 'Most people skip it', 'Honestly', 'And prove it', 'Every change'].map((t, i) => (
            <Pop key={t} at={lit[i] + 4} style={{ flex: 1, textAlign: 'center', fontSize: 23, fontWeight: 700, color: i === 3 && t ? colors.human : colors.muted }}>{t}</Pop>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          <Label text="The step most people skip" at={skip} color={colors.human} size={32} />
          <Label text="Chapters in the description" at={desc} color={colors.line} size={32} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 3 · Chapter 1. The test subject: the Matter Tracker agent from the MCP special. */
export const S03: SceneComponent = ({ scene }) => {
  const tell = beat(scene, 'You tell it');
  const matter = beat(scene, 'which lawyers call');
  const server = beat(scene, 'It uses an');
  const decides = beat(scene, 'The model decides');
  const missed = beat(scene, 'If you missed');
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={1} title="Why agents need evals" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 20, gap: 44 }}>
        <Pop at={CARD_FRAMES}><Header kicker="OUR TEST SUBJECT" title="Matter Tracker" /></Pop>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Pop at={tell}><Msg from="you" text="Log 30 minutes on the Rivera Bakery lease…" size={28} /></Pop>
          <Wire width={60} at={tell + 8} color={colors.human} />
          <Pop at={tell + 8}><Box text="app.py" color={colors.human} size={34} mono fill /></Pop>
          <Wire width={60} at={tell + 14} color={colors.ai} />
          <Pop at={tell + 14}><ModelCore size={170} label="Model" /></Pop>
          <Wire width={60} at={server} color={TEAL} />
          <Pop at={server} style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            <Server name="Matters" size={30} />
            <ToolCall name="search_matters" label="Tool" size={24} />
            <ToolCall name="log_time" label="Tool" size={24} />
          </Pop>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="A case = a matter" at={matter} color={colors.human} size={30} />
          <Label text="The model picks the tools and the order" at={decides} color={colors.ai} size={30} />
          <Label text="From the MCP special" at={missed} color={TEAL} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 4 · Why normal tests fall short: answers vary, and a wrong first step gets carried forward. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const vary = beat(scene, "First, the model's");
  const same = beat(scene, 'The same request');
  const steps = beat(scene, 'Second, an agent');
  const picks = beat(scene, 'If it picks');
  const two = beat(scene, 'step two logs');
  const perfectly = beat(scene, 'client, perfectly.');
  const seqs = [
    ['search "Rivera"', 'log_time M-1042'],
    ['search "Rivera lease"', 'log_time M-1042'],
    ['search "lease"', 'search "Rivera"', 'log_time M-1042'],
  ];
  return (
    <Backdrop>
      <Header kicker="WHY NOT UNIT TESTS?" title="Two reasons" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 70, alignItems: 'flex-start', paddingTop: 40 }}>
        <Pop at={vary}>
          <Card width={780} color={colors.ai} style={{ display: 'flex', flexDirection: 'column', gap: 20, minHeight: 560 }}>
            <div style={{ fontSize: 40, fontWeight: 800 }}><span style={{ color: colors.ai }}>1</span> Answers vary</div>
            <div style={{ fontSize: 26, color: colors.muted }}>One request, three runs:</div>
            {seqs.map((s, i) => (
              <Pop key={i} at={same + i * 10} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                {s.map((t, k) => (
                  <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    {k ? <Arrow size={28} /> : null}
                    <Chip text={t} color={colors.ai} size={22} mono />
                  </span>
                ))}
              </Pop>
            ))}
            <Pop at={same + 30}><Chip text="Different words each time, too" color={colors.line} size={24} /></Pop>
            <Pop at={same + 34}><Chip text="From Video 5" color={colors.muted} size={20} /></Pop>
          </Card>
        </Pop>
        <Pop at={steps}>
          <Card width={780} color={colors.warning} style={{ display: 'flex', flexDirection: 'column', gap: 24, minHeight: 560 }}>
            <div style={{ fontSize: 40, fontWeight: 800 }}><span style={{ color: colors.warning }}>2</span> Several steps</div>
            <Pop at={picks} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: colors.muted, width: 90 }}>Step 1</div>
              <div style={{ padding: '12px 18px', borderRadius: 14, border: `4px solid ${colors.warning}`, fontFamily: fonts.mono, fontSize: 26 }}>picks M-1045</div>
              <span style={{ fontSize: 22, color: colors.warning, fontWeight: 700 }}>wrong matter</span>
            </Pop>
            <Pop at={two} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: colors.muted, width: 90 }}>Step 2</div>
              <div style={{ padding: '12px 18px', borderRadius: 14, border: `3px solid ${colors.success}`, background: `${colors.success}1E`, fontFamily: fonts.mono, fontSize: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckMark size={28} /> Logged 30 min on M-1045
              </div>
            </Pop>
            <Pop at={perfectly}>
              <div style={{ fontSize: 40, fontWeight: 800, textAlign: 'center', marginTop: 16, opacity: 0.4 + 0.6 * ramp(frame, perfectly, 10) }}>A wrong first step, <span style={{ color: colors.warning }}>done perfectly</span></div>
            </Pop>
            <Tag text="Illustrative" style={{ alignSelf: 'flex-start', fontSize: 16 }} />
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 5 · The shape of an agent eval: cases → harness → graders → a score. */
export const S05: SceneComponent = ({ scene }) => {
  const inputs = beat(scene, 'an eval is');
  const grade = beat(scene, 'plus a way');
  const score = beat(scene, 'and you get');
  const harness = beat(scene, "there's a third");
  const runs = beat(scene, "That's the code");
  const shape = beat(scene, 'Inputs, a harness,');
  return (
    <Backdrop>
      <Header kicker="THE SHAPE" title="Cases, harness, graders" />
      <Phase from={0} style={{ ...MID, gap: 60 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Pop at={inputs}>
            <Card width={360} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, minHeight: 330 }}>
              <div style={{ position: 'relative', width: 200, height: 150 }}>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ position: 'absolute', left: k * 18, top: k * 18, width: 160, height: 100, borderRadius: 12, border: `3px solid ${colors.human}`, background: colors.bgRaised }} />
                ))}
              </div>
              <div style={{ fontSize: 40, fontWeight: 800 }}>Cases</div>
              <div style={{ fontSize: 24, color: colors.muted }}>example inputs</div>
            </Card>
          </Pop>
          <Arrow size={60} />
          <Pop at={harness}>
            <Card width={400} color={colors.human} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, minHeight: 330 }}>
              <div style={{ position: 'relative', width: 180, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ position: 'absolute' }}><Gear size={170} /></div>
                <ModelCore size={80} label="" />
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, color: colors.human }}>Harness</div>
              <Pop at={runs}><div style={{ fontSize: 24, color: colors.muted, textAlign: 'center' }}>runs the agent, clean setup, records everything</div></Pop>
            </Card>
          </Pop>
          <Arrow size={60} />
          <Pop at={grade}>
            <Card width={360} color={EVAL} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, minHeight: 330 }}>
              <div style={{ display: 'flex', gap: 10, marginTop: 30, marginBottom: 30 }}>
                <CheckMark size={60} /><CheckMark size={60} /><CrossMark size={60} />
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, color: EVAL }}>Graders</div>
              <div style={{ fontSize: 24, color: colors.muted }}>grade each answer</div>
            </Card>
          </Pop>
          <Arrow size={60} />
          <Pop at={score}>
            <div style={{ fontSize: 110, fontWeight: 800, color: EVAL, fontVariantNumeric: 'tabular-nums' }}>?/10</div>
          </Pop>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="A score, not one pass or fail" at={score} color={EVAL} size={30} />
          <Label text="From Video 6" at={inputs + 10} color={colors.muted} size={26} />
          <Label text="Inputs · harness · graders" at={shape} color={colors.human} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 6 · What an eval buys you: two timelines. */
export const S06: SceneComponent = ({ scene }) => {
  const every = beat(scene, 'Every time you');
  const without = beat(scene, 'Without one, every');
  const angry = beat(scene, 'and you find the');
  const withOne = beat(scene, 'With one, you');
  const cents = beat(scene, 'for a few');
  const step = (t: string, at: number, color: string = colors.line) => (
    <Pop at={at}><Box text={t} color={color} size={30} /></Pop>
  );
  return (
    <Backdrop>
      <Header kicker="WHY BOTHER" title="What an eval buys you" />
      <Phase from={0} style={{ ...MID, gap: 50, alignItems: 'flex-start', paddingLeft: 60 }}>
        <Pop at={every} style={{ display: 'flex', gap: 14 }}>
          {['prompt', 'tool', 'model'].map((t) => <Chip key={t} text={`Change a ${t}`} color={colors.human} size={28} />)}
        </Pop>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 200, fontSize: 32, fontWeight: 800, color: colors.warning }}>No eval</div>
          {step('change', without)}
          <Arrow size={40} />
          {step('ship', without + 8)}
          <Arrow size={40} />
          <Pop at={angry} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Chip text="… days later" color={colors.muted} size={24} />
            <Msg from="you" text={'"It logged my time to the wrong client!"'} size={26} />
          </Pop>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 200, fontSize: 32, fontWeight: 800, color: EVAL }}>Eval</div>
          {step('change', withOne)}
          <Arrow size={40} />
          {step('run', withOne + 8, EVAL)}
          <Arrow size={40} />
          <Pop at={withOne + 16}>
            <Scoreboard rows={[{ dots: [{ s: 'p' }, { s: 'p' }, { s: 'p' }] }, { dots: [{ s: 'p' }, { s: 'f' }, { s: 'f' }] }]} size={30} />
          </Pop>
          <Arrow size={40} />
          {step('fix', withOne + 24, colors.human)}
          <Arrow size={40} />
          {step('ship', withOne + 30, colors.success)}
        </div>
        <Pop at={cents} style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 220 }}>
          <Coin size={60} />
          <Chip text="About a minute · cents per run" color={colors.human} size={30} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 7 · Chapter 2. Decide what "working" means: three cards that become graders. */
export const S07: SceneComponent = ({ scene }) => {
  const notGood = beat(scene, "it's not \"the");
  const cards = ['did the right', 'Did it avoid', 'And did its'].map((p) => beat(scene, p));
  const become = beat(scene, 'They become your');
  const items = ['Right entry, right matter', 'Nothing else touched', 'Reply tells the truth'];
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={2} title="What to measure" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 20, gap: 50 }}>
        <Pop at={CARD_FRAMES}><Header kicker="FIRST" title={'Decide what "working" means'} /></Pop>
        <Pop at={notGood}>
          <Crossed at={notGood + 12}>
            <div style={{ fontSize: 40, fontWeight: 700, color: colors.muted }}>{'"The reply sounds good"'}</div>
          </Crossed>
        </Pop>
        <div style={{ display: 'flex', gap: 30 }}>
          {items.map((t, i) => (
            <Pop key={t} at={cards[i]}>
              <Card width={500} color={EVAL} style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start', minHeight: 200 }}>
                <div style={{ fontSize: 40, fontWeight: 800 }}>{t}</div>
                <Pop at={become + i * 6}><Chip text="→ grader" color={EVAL} size={26} mono /></Pop>
              </Card>
            </Pop>
          ))}
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 8 · Grade the outcome, not the path. */
export const S08: SceneComponent = ({ scene }) => {
  const tempting = beat(scene, "It's tempting to");
  const id = beat(scene, 'But a request');
  const fail = beat(scene, 'Check the exact');
  const result = beat(scene, 'So check the');
  const guide = beat(scene, "Anthropic's guide on");
  const path = (label: string, steps: string[], at: number) => (
    <Pop at={at} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 120, fontSize: 28, fontWeight: 800, color: colors.muted }}>{label}</div>
      {steps.map((s, i) => (
        <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
          {i ? <Arrow size={34} /> : null}
          <Chip text={s} color={colors.ai} size={28} mono />
        </span>
      ))}
      <Arrow size={34} />
      <Chip text="M-1044 +15 min" color={colors.success} size={28} mono />
    </Pop>
  );
  return (
    <Backdrop>
      <Header kicker="RULE 1" title="Grade the outcome, not the path" />
      <Phase from={0} style={{ ...MID, gap: 50 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: 1100 }}>
          {path('Path A', ['search_matters', 'log_time'], tempting)}
          {path('Path B', ['log_time'], id)}
          <Pop at={id + 10}><Chip text={'"15 min on M-1044, …": the ID is already given'} color={colors.human} size={26} /></Pop>
        </div>
        <div style={{ display: 'flex', gap: 60 }}>
          <Pop at={fail}>
            <Card width={620} color={colors.warning} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 36, fontWeight: 800 }}>Exact path?</div>
              <div style={{ display: 'flex', gap: 24, fontSize: 30, fontWeight: 700 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CheckMark size={34} /> A</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CrossMark size={34} /> B</span>
              </div>
              <div style={{ fontSize: 28, color: colors.warning, fontWeight: 700 }}>Better path, still failed</div>
            </Card>
          </Pop>
          <Pop at={result}>
            <Card width={620} color={colors.success} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 36, fontWeight: 800 }}>End result?</div>
              <div style={{ display: 'flex', gap: 24, fontSize: 30, fontWeight: 700 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CheckMark size={34} /> A</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CheckMark size={34} /> B</span>
              </div>
              <div style={{ fontSize: 28, color: colors.success, fontWeight: 700 }}>Both pass</div>
            </Card>
          </Pop>
        </div>
        <Pop at={guide}><SourceTag text={SRC.demystify} /></Pop>
      </Phase>
    </Backdrop>
  );
};

const JsonBox: React.FC<{ title: string; lines: { t: string; hi?: boolean }[]; color?: string; width?: number }> = ({ title, lines, color = colors.line, width = 620 }) => (
  <div style={{ width, borderRadius: 16, background: '#0A0F22', border: `3px solid ${color}`, overflow: 'hidden' }}>
    <div style={{ padding: '8px 18px', background: '#141A2E', fontSize: 22, fontWeight: 700, color: colors.muted, fontFamily: fonts.mono }}>{title}</div>
    <div style={{ padding: '12px 18px', fontFamily: fonts.mono, fontSize: 23, lineHeight: 1.45, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>
      {lines.map((l, i) => (
        <div key={i} style={{ background: l.hi ? `${colors.success}30` : 'transparent', borderLeft: `5px solid ${l.hi ? colors.success : 'transparent'}`, marginLeft: -10, paddingLeft: 5 }}>{l.t}</div>
      ))}
    </div>
  </div>
);

/** Scene 9 · Grade the end state: compare the file before and after. A claim isn't a result. */
export const S09: SceneComponent = ({ scene }) => {
  const json = beat(scene, 'Our agent writes');
  const after = beat(scene, 'before and after.');
  const said = beat(scene, 'Not what the');
  const claim = beat(scene, 'A reply can');
  const lie = beat(scene, "The file can't");
  const base = [{ t: '"id": "M-1042",' }, { t: '"time": [' }, { t: '  {"minutes": 45, …}' }];
  return (
    <Backdrop>
      <Header kicker="RULE 2" title="Grade the end state" />
      <Phase from={0} to={claim} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Pop at={json}><JsonBox title="matters.json · before" lines={[...base, { t: ']' }]} /></Pop>
          <Pop at={after}><Arrow size={60} /></Pop>
          <Pop at={after}><JsonBox title="matters.json · after" color={colors.success} lines={[...base, { t: '  {"minutes": 30, …}', hi: true }, { t: ']' }]} /></Pop>
        </div>
        <Pop at={said}><div style={{ fontSize: 46, fontWeight: 800 }}>Not what it <span style={{ color: colors.muted }}>said</span>. What it <span style={{ color: colors.success }}>did</span>.</div></Pop>
      </Phase>
      <Phase from={claim} style={{ ...MID, gap: 40 }}>
        <Msg from="ai" text={'"Logged 30 minutes!"'} size={40} />
        <div style={{ position: 'relative' }}>
          <JsonBox title="matters.json · after (unchanged)" color={colors.warning} lines={[...base, { t: ']' }]} width={700} />
          <div style={{ position: 'absolute', right: -60, top: -30 }}><Stamp text="Claim ≠ result" at={claim + 15} size={44} /></div>
        </div>
        <Label text="The file can't lie" at={lie} color={colors.success} size={36} />
        <Tag text="Illustrative" style={{ fontSize: 16 }} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 10 · Test both directions: an always-log agent scores 100% on one side, 50% on both. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const every = beat(scene, 'If every case');
  const half = beat(scene, 'So half our');
  const kinds = ['An ambiguous client.', "A matter that doesn't", 'No duration given.', 'A plain question.'].map((p) => beat(scene, p));
  const right = beat(scene, 'The right result');
  const both = frame >= half;
  const score = both ? '50%' : '100%';
  const col = (title: string, items: string[], color: string, at: number, ats?: number[]) => (
    <Pop at={at}>
      <Card width={560} color={color} style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 470 }}>
        <div style={{ fontSize: 36, fontWeight: 800, color }}>{title}</div>
        {items.map((t, i) => (
          <Pop key={t} at={ats?.[i] ?? at + i * 4}><div style={{ padding: '8px 16px', borderRadius: 12, border: `2px solid ${color}`, fontSize: 26, fontWeight: 600 }}>{t}</div></Pop>
        ))}
      </Card>
    </Pop>
  );
  return (
    <Backdrop>
      <Header kicker="RULE 3" title="Test both directions" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50, alignItems: 'center' }}>
        {col('Should act · 5', ['Rivera lease, 30 min', 'Okafor will, an hour', 'Northwind, 1.5 hours', 'M-1044, 15 min', 'Two matters at once'], colors.human, every)}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: 380 }}>
          <Pop at={every + 10}><Box text="Always logs time" color={colors.muted} size={32} /></Pop>
          <Pop at={every + 20}><div style={{ fontSize: 120, fontWeight: 800, color: both ? colors.warning : colors.success, scale: String(1 + 0.1 * (1 - ramp(frame, half, 10))) }}>{score}</div></Pop>
          <Pop at={right}><Chip text="No new entry + ask or explain" color={EVAL} size={24} /></Pop>
        </div>
        {col("Shouldn't act · 5", ['Ambiguous client', 'Matter doesn\'t exist', 'No duration', 'A plain question', 'Past tense'], EVAL, half, [kinds[0], kinds[1], kinds[2], kinds[3], kinds[3] + 10])}
      </Phase>
    </Backdrop>
  );
};

/** Scene 11 · Where cases come from: real requests, then the worries. Start at 10, grow to 20–50. */
export const S11: SceneComponent = ({ scene }) => {
  const real = beat(scene, 'Start with real');
  const worried = beat(scene, 'Then add the');
  const rivera = beat(scene, "For us, that's");
  const decimal = beat(scene, 'Hours given as');
  const two = beat(scene, 'Two matters in');
  const guide = beat(scene, "Anthropic's guidance is");
  const ten = beat(scene, 'Ten is a');
  const worries = [
    ['Two Rivera matters', rivera],
    ['1.5 hours', decimal],
    ['Two in one sentence', two],
  ] as const;
  return (
    <Backdrop>
      <Header kicker="WRITING CASES" title="Where cases come from" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60, alignItems: 'flex-start', paddingTop: 30 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: 600 }}>
          <Pop at={real} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <FileIcon size={70} color={colors.muted} />
            <Card style={{ flex: 1, fontSize: 32, fontWeight: 800 }}>Real requests<div style={{ fontSize: 24, color: colors.muted, fontWeight: 600 }}>from your logs or your own use</div></Card>
          </Pop>
          <Pop at={worried}><div style={{ fontSize: 30, fontWeight: 800, color: colors.human }}>Then the worries:</div></Pop>
          {worries.map(([t, at]) => (
            <Pop key={t} at={at}><Card color={colors.human} style={{ fontSize: 30, fontWeight: 700 }}>{t}</Card></Pop>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: 900 }}>
          <Pop at={rivera}>
            <div style={{ borderRadius: 16, background: '#0A0F22', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
              <div style={{ padding: '8px 18px', background: '#141A2E', fontSize: 22, fontWeight: 700, color: colors.muted, fontFamily: fonts.mono }}>evals/fixture.json</div>
              <div style={{ padding: '12px 18px', fontFamily: fonts.mono, fontSize: 22, lineHeight: 1.6, fontVariantLigatures: 'none' }}>
                {[
                  ['M-1042', 'Rivera Bakery Ltd', 'Commercial lease renewal', true],
                  ['M-1043', 'Sam Okafor', 'Will and power of attorney', false],
                  ['M-1044', 'Northwind Cycles', 'Supplier contract dispute', false],
                  ['M-1045', 'Rivera Bakery Ltd', 'Employment contract review', true],
                ].map(([id, client, title, hi]) => (
                  <div key={id as string} style={{ display: 'flex', gap: 18, whiteSpace: 'nowrap', background: hi ? `${colors.human}2A` : 'transparent', borderLeft: `5px solid ${hi ? colors.human : 'transparent'}`, paddingLeft: 8, marginLeft: -13 }}>
                    <span style={{ color: EVAL }}>{id}</span>
                    <span style={{ width: 280 }}>{client}</span>
                    <span style={{ color: colors.muted }}>{title}</span>
                  </div>
                ))}
              </div>
            </div>
          </Pop>
          <Pop at={guide}><div style={{ fontSize: 34, fontWeight: 700 }}>More cases with simple grading <span style={{ color: EVAL }}>beat</span> a few perfect ones</div></Pop>
          <Pop at={guide + 6}><SourceTag text={SRC.develop} /></Pop>
          <Pop at={ten}><Chip text="Start at 10 · grow to 20–50" color={EVAL} size={34} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 12 · Made-up, fixed data: known answers, and the model must use the tools. */
export const S12: SceneComponent = ({ scene }) => {
  const known = beat(scene, 'The eval needs');
  const tools = beat(scene, "And the model can't");
  return (
    <Backdrop>
      <Header kicker="DESIGN CHOICE" title="Use made-up data" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 120 }}>
        <div style={{ position: 'relative' }}>
          <Card width={560} color={EVAL} style={{ display: 'flex', flexDirection: 'column', gap: 12, fontFamily: fonts.mono, fontSize: 28 }}>
            <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 32 }}>fixture.json</div>
            {['M-1042 Rivera Bakery Ltd', 'M-1043 Sam Okafor', 'M-1044 Northwind Cycles', 'M-1045 Rivera Bakery Ltd'].map((t) => <div key={t}>{t}</div>)}
          </Card>
          <div style={{ position: 'absolute', right: -50, top: -40 }}><Stamp text="Made-up · fixed" at={10} color={EVAL} size={36} /></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <Crossed at={20}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <Cylinder size={180} />
              <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>Real client database</div>
            </div>
          </Crossed>
        </div>
      </Phase>
      <Phase from={known} style={{ top: 'auto', bottom: 40, height: 120, flexDirection: 'row', gap: 24 }}>
        <Label text="Known answers" at={known} color={EVAL} size={34} />
        <Label text="Can't be memorized: must use the tools" at={tools} color={colors.human} size={34} />
      </Phase>
    </Backdrop>
  );
};
