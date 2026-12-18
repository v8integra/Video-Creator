import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Callout } from '../../components/Callout';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { Phase, Pop, Tick } from '../v11/Parts';
import { Big, Header, SorterPage } from '../v13/Parts';
import { HBars, LayerStack, LIVE, PostCard, Quote, SRC, TEAL } from './Parts';
import { MID } from './ScenesA';

/** Scene 8 · It has to run in production: decade growth (AWS, workflow, scalability), then traces, alerts, cost. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const decade = beat(scene, 'Over the last');
  const cloud = beat(scene, 'cloud services like');
  const live = beat(scene, 'In the live');
  const alerts = beat(scene, 'setting alerts,');
  const cost = beat(scene, 'and keeping costs');
  const calls = ['summarize · 412 ms · ok', 'summarize · 388 ms · ok', 'search_docs · 95 ms · ok', 'summarize · 2,140 ms · slow'];
  return (
    <Backdrop>
      <Header kicker="LAYER 3" title="It has to run in production" color={TEAL} />
      <Phase from={0} to={live} style={{ ...MID, gap: 30 }}>
        <div style={{ fontSize: 34, fontWeight: 700, color: colors.muted, opacity: ramp(frame, decade, 8) }}>Growth in AI job postings, 2013–15 → 2025</div>
        <HBars
          width={1500}
          labelWidth={440}
          size={34}
          barH={56}
          max={1400}
          rows={[
            { label: 'Amazon Web Services', value: 1358, text: '+1,358%', color: TEAL, at: cloud },
            { label: 'Workflow management', value: 818, text: '+818%', color: TEAL, at: cloud + 14 },
            { label: 'Scalability', value: 733, text: '+733%', color: TEAL, at: cloud + 28 },
          ]}
        />
        <Pop at={decade}><SourceTag text={`${SRC.index} · Fig. 4.4.4 · US`} /></Pop>
      </Phase>
      <Phase from={live} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <div style={{ width: 1000, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}`, background: colors.bgRaised }}>
          <div style={{ padding: '10px 20px', background: '#1B2340', fontSize: 24, fontWeight: 700, color: colors.muted }}>Model calls · today</div>
          <div style={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 12, fontFamily: fonts.mono, fontSize: 28 }}>
            {calls.map((c, i) => (
              <div key={c} style={{ opacity: ramp(frame, live + 6 + i * 6, 4), color: i === 3 && frame >= alerts ? colors.warning : colors.text }}>{c}</div>
            ))}
            <Tag text="Mock-up · fake numbers" style={{ alignSelf: 'flex-start' }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 520 }}>
          <Pop at={live}><Chip text="Trace every model call" color={TEAL} size={34} /></Pop>
          <Pop at={alerts}><Chip text="Alert: slow call" color={colors.warning} size={34} /></Pop>
          <Pop at={cost}><Chip text="Cost today: $0.42" color={colors.human} size={34} /></Pop>
          <Pop at={live}><Tag text={LIVE} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

const DECODE = [
  { buzz: 'LLM orchestration', task: "Call a model's API, often in a loop", phrase: 'LLM orchestration means' },
  { buzz: 'RAG pipeline', task: 'Search your docs, then ask the model', phrase: 'A RAG pipeline' },
  { buzz: 'Evaluation framework', task: 'Tests for answers that change', phrase: 'An evaluation framework' },
  { buzz: 'LLMOps', task: 'Logs, costs and alerts', phrase: 'And LLMOps means' },
] as const;

/** Scene 9 · How to read a job post: each buzzword flips to its plain task. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const flips = DECODE.map((d) => beat(scene, d.phrase));
  const read = beat(scene, 'Read the tasks,');
  return (
    <Backdrop>
      <Header kicker="DECODER" title="Read a job post by its tasks" color={TEAL} />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <PostCard
          width={1400}
          size={40}
          lines={DECODE.map((d, i) => {
            const flipped = frame >= flips[i] + 10;
            const turn = Math.abs(1 - 2 * ramp(frame, flips[i], 20));
            return {
              at: 4 + i * 6,
              text: (
                <span style={{ display: 'inline-flex', gap: 18, alignItems: 'center', scale: `1 ${Math.max(0.05, turn)}` }}>
                  {flipped ? (
                    <>
                      <span style={{ color: colors.muted, textDecoration: 'line-through', fontSize: 30 }}>{d.buzz}</span>
                      <span style={{ color: TEAL, fontWeight: 800 }}>{`→ ${d.task}`}</span>
                    </>
                  ) : (
                    <span style={{ padding: '2px 14px', borderRadius: 10, border: `3px solid ${colors.ai}` }}>{d.buzz}</span>
                  )}
                </span>
              ),
            };
          })}
        />
        <Pop at={read}><Big size={60} color={TEAL}>Read the tasks, not the title</Big></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 10 · What they didn't ask for: PhD 0 of 4, degree 1 of 4, "don't care about qualifications". */
export const S10: SceneComponent = ({ scene }) => {
  const none = beat(scene, 'None of the');
  const one = beat(scene, 'Only one listed');
  const said = beat(scene, 'and one said');
  const built = beat(scene, 'They cared about');
  return (
    <Backdrop>
      <Header kicker="NOT REQUIRED" title="What didn't show up much" color={TEAL} />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <div style={{ display: 'flex', gap: 40 }}>
          <Pop at={none}><Card width={520} style={{ textAlign: 'center', fontSize: 40, fontWeight: 800 }}>PhD required<br /><span style={{ color: TEAL, fontSize: 72 }}>0 of 4</span></Card></Pop>
          <Pop at={one}><Card width={520} style={{ textAlign: 'center', fontSize: 40, fontWeight: 800 }}>Degree required<br /><span style={{ color: TEAL, fontSize: 72 }}>1 of 4</span></Card></Pop>
        </div>
        <Pop at={said}><Quote text="We don't actually care about qualifications" width={1100} size={44} /></Pop>
        <Pop at={built}><Big size={56}>They cared about <span style={{ color: TEAL }}>what you've built</span></Big></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 11 · Caveats, and Indeed's 71% senior finding (Video 8). */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const entry = beat(scene, 'Also, entry level');
  const indeed = beat(scene, "In Indeed's data,");
  const g = ramp(frame, indeed + 6, 20);
  return (
    <Backdrop>
      <Header kicker="CAVEATS" title="Read this with care" color={colors.human} />
      <Phase from={0} to={entry} style={MID}>
        <Callout text="Postings ≠ hires · one dataset, one year · four live posts = examples, not statistics" delay={6} />
      </Phase>
      <Phase from={entry} style={{ ...MID, gap: 30 }}>
        <Big size={56}>Entry level is still the <span style={{ color: colors.human }}>hardest door</span></Big>
        <Pop at={indeed} style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>Growth in US software development postings</div>
          <div style={{ display: 'flex', width: 1300, height: 90, borderRadius: 14, overflow: 'hidden', border: `3px solid ${colors.line}` }}>
            <div style={{ width: `${71 * g}%`, background: `${colors.ai}88`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800 }}>{g > 0.6 ? '71% senior roles' : ''}</div>
            <div style={{ flex: 1, background: colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: colors.muted, fontWeight: 700 }}>{g > 0.6 ? 'everything else' : ''}</div>
          </div>
          <div style={{ display: 'flex', gap: 14 }}>
            <SourceTag text={SRC.indeed} />
            <Tag text="Video 8" />
          </div>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 12 · One project that shows all three layers; Video 13's ticket sorter + evals + logging. */
export const S12: SceneComponent = ({ scene }) => {
  const solid = beat(scene, 'Solid code around');
  const feature = beat(scene, 'A feature that');
  const tests = beat(scene, 'Then tests for');
  const sorter = beat(scene, 'The ticket sorter');
  const add = beat(scene, 'Add evals and');
  return (
    <Backdrop>
      <Header kicker="WHAT TO BUILD" title="One project, all three layers" color={TEAL} />
      <Phase from={0} to={sorter} style={MID}>
        <LayerStack
          shown={3}
          slideAt={[solid, feature, tests]}
          notes={['Solid code around a model', 'An API call · search your docs', 'Tests · logging · online']}
          tickAt={[solid + 20, feature + 20, tests + 20]}
          width={1300}
          size={42}
        />
      </Phase>
      <Phase from={sorter} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <SorterPage ticket="I was charged twice this month." typeAt={-100} answer="billing - The customer was charged twice this month." answerAt={-100} width={1000} tag="Video 13" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <Pop at={add}><Chip text="+ evals" color={TEAL} size={44} /></Pop>
          <Pop at={add + 10}><Chip text="+ logging" color={TEAL} size={44} /></Pop>
          <Pop at={add + 20}><Chip text="+ online" color={TEAL} size={44} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 13 · Recap on the full stack, then the outro. */
export const S13: SceneComponent = ({ scene }) => {
  const items = ['Companies want a', 'Then someone who', 'Then proof that'].map((p) => beat(scene, p));
  const read = beat(scene, 'Read job posts');
  const next = beat(scene, 'Next,');
  return (
    <Backdrop>
      <Phase from={0} to={next} style={{ top: 0, gap: 40 }}>
        <Big size={72}>What companies want</Big>
        <LayerStack shown={3} tickAt={items} chips={[[], [{ text: 'Agents', at: items[1] + 20 }], [{ text: 'Production', at: items[2] + 20 }]]} width={1200} size={44} />
        <Pop at={read} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: TEAL }}>Read the tasks, not the buzzwords</span>
          <Tick at={read + 6} size={44} />
        </Pop>
      </Phase>
      <Sequence from={next} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Outro
            heading="Watch next"
            cards={[
              { title: 'Adding an AI Feature to an App You Already Have', comingSoon: true },
              { title: 'Your First AI App in an Afternoon', image: 'thumbs/thumb-13.png' },
            ]}
            subscribeLine="Subscribe so you don't miss it"
          />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};
