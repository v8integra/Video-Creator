import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts } from '../../theme';
import { Card } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Phase, Pop } from '../v11/Parts';
import { Crossed, Label, Pane, Person } from '../vMCP/Parts';
import { AGENT_PY } from './code';
import { CARD_FRAMES, CC_ORANGE, ChapterCard, HEAD, Header, LoopRing, MID, Roadmap, SRC, VIO, mk, span } from './Parts';

/** Scene 1 · Buzzwords collapse into a loop; the real agent.py scrolls; title. */
export const S01: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const words = [b('Agent frameworks,'), b('agent platforms,'), b('agent startups.')];
  const secret = b('It can sound');
  const isnt = b("There isn't.");
  const loop = b('Strip all of');
  const parts = [b('A model, a'), b('a few tools,'), b('and a while')];
  const video = b('In this video');
  const hundred = b('about a hundred');
  const bug = b('point it at');
  const breaks = b('where loops like');
  const collapse = ramp(frame, isnt, 20);
  const buzz = ['Agent frameworks', 'Agent platforms', 'Agent startups', 'Secret machinery?'];
  const buzzAt = [...words, secret];
  const scroll = Math.max(0, Math.min(AGENT_PY.length - 22, Math.floor((frame - hundred) / 3)));
  return (
    <Backdrop>
      <Phase from={0} to={video} style={{ top: 40, gap: 30 }}>
        <div style={{ position: 'relative', width: 1700, height: 300 }}>
          {buzz.map((t, i) => (
            <div key={t} style={{ position: 'absolute', left: 120 + (i % 2) * 760 * (1 - collapse) + 380 * collapse, top: 20 + Math.floor(i / 2) * 140 * (1 - collapse) + 60 * collapse, opacity: ramp(frame, buzzAt[i], 8) * (1 - collapse), scale: String(1 - 0.5 * collapse) }}>
              <Box text={t} size={52} width={700} color={i === 3 ? colors.muted : colors.line} />
            </div>
          ))}
        </div>
        <Pop at={loop}>
          <LoopRing size={520} center="a loop" tools={[]} spin={{ from: loop + 10, period: 40 }} />
        </Pop>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="A model" at={parts[0]} color={colors.ai} size={34} />
          <Label text="A few tools" at={parts[1]} color={VIO} size={34} />
          <Label text="A while loop" at={parts[2]} color={colors.human} size={34} mono />
        </div>
      </Phase>
      <Phase from={video} style={{ top: 30, gap: 30 }}>
        <TitleCard title="AI Agents From Zero" subtitle="Build one in about 100 lines of Python" align="center" size={108} highlights={[{ word: 'Zero', tone: 'human' }]} />
        <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          <Pop at={hundred}>
            <Pane file="agent.py" lines={AGENT_PY} from={scroll} to={scroll + 14} size={20} width={1000} tag={`${AGENT_PY.length} lines`} color={VIO} marks={[mk(span(87, 109), hundred)]} />
          </Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 20 }}>
            <Label text="From zero" at={video + 6} color={VIO} size={32} />
            <Label text="About 100 lines" at={hundred} color={VIO} size={32} />
            <Label text="A real bug" at={bug} color={colors.human} size={32} />
            <Label text="Every step it takes" at={bug + 20} color={colors.human} size={32} />
            <Label text="Where it breaks" at={breaks} color={colors.warning} size={32} />
          </div>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · The plan: seven chapters lit as they're named. */
export const S02: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const lit = [b('What an agent'), b('How tools work,'), b('Building the agent,'), b('Running it on'), b('Making it stop,'), b('Why agents get'), b('And when a')];
  const notes = ['A loop', 'Tools · structured output', 'Line by line', 'A real bug', 'Limits · safety', 'Why they get dumber', 'When it’s worth it'];
  return (
    <Backdrop>
      <Header kicker="THE PLAN" title="Seven chapters" />
      <Phase from={0} style={{ ...MID, gap: 56 }}>
        <Roadmap lit={lit} at={4} size={26} />
        <div style={{ display: 'flex', gap: 10, width: 1720 }}>
          {notes.map((t, i) => (
            <Pop key={t} at={lit[i] + 4} style={{ flex: `${t.length + 6} 1 0`, textAlign: 'center', fontSize: 22, fontWeight: 700, color: i === 3 ? colors.human : colors.muted }}>{t}</Pop>
          ))}
        </div>
        <Label text="Chapters in the description" at={lit[6] + 20} color={colors.line} size={32} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 3 · Chapter 1. A plain call: text in, text out, one shot. */
export const S03: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const start = Math.max(CARD_FRAMES, b('Start with a'));
  const send = b('You send text,');
  const useful = b("That's useful for");
  const cant = [b("can't look anything"), b("can't open your"), b("can't run your"), b("can't check whether")];
  const knew = b('Whatever it knew');
  const shot = b("It's one shot.");
  const limits = ['Look things up', 'Open your files', 'Run your tests', 'Check its answer'];
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={1} title="What an agent actually is" />
      </Phase>
      <Phase from={start} style={HEAD}>
        <Header kicker="A PLAIN MODEL CALL" title="Text in, text out" />
      </Phase>
      <Phase from={start} style={{ ...MID, gap: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Pop at={send}><Box text="Your text" size={40} width={300} color={colors.human} /></Pop>
          <Pop at={send + 6}><Arrow size={60} /></Pop>
          <Pop at={start}><ModelCore size={240} label="Model" /></Pop>
          <Pop at={send + 14}><Arrow size={60} /></Pop>
          <Pop at={send + 20}><Box text="A reply" size={40} width={300} color={colors.ai} /></Pop>
        </div>
        <div style={{ display: 'flex', gap: 14 }}>
          {['Summaries', 'Drafts', 'Explanations'].map((t, i) => <Label key={t} text={t} at={useful + 8 + i * 8} color={colors.success} size={30} />)}
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          {limits.map((t, i) => (
            <Pop key={t} at={cant[i]}>
              <Crossed at={cant[i] + 8}><Box text={t} size={32} color={colors.line} /></Crossed>
            </Pop>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Only what it knew when you hit send" at={knew} color={colors.muted} size={30} />
          <Label text="One shot" at={shot} color={colors.warning} size={34} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 4 · Give it tools: the model asks, your code runs, the result goes back. */
export const S04: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const give = b('Now give it');
  const fn = b('A tool is');
  const ex = [b('Read a file.'), b('Search the database.'), b('Send a message.')];
  const cant = b("The model can't");
  const never = b('It never touches');
  const ask = b('But it can');
  const says = b('Its reply says,');
  const runs = b('Your code runs');
  const reads = b('The model reads');
  return (
    <Backdrop>
      <Header kicker="GIVE IT TOOLS" title="It asks. Your code runs it." />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', gap: 18 }}>
          {['read_file(path)', 'search_db(query)', 'send_message(to, text)'].map((t, i) => (
            <Pop key={t} at={i === 0 ? fn : ex[i]}><Box text={t} size={34} mono color={VIO} fill={i === 0} /></Pop>
          ))}
          <Label text="Name + description" at={fn + 10} color={VIO} size={28} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Pop at={give}><ModelCore size={220} label="Model" /></Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
            <Pop at={says}>
              <div style={{ padding: '12px 22px', borderRadius: 14, border: `3px solid ${VIO}`, background: `${VIO}1E`, fontFamily: fonts.mono, fontSize: 28 }}>{'call read_file("app.py")'}</div>
            </Pop>
            <Pop at={says + 6}><Arrow size={70} color={VIO} /></Pop>
            <Pop at={runs + 10}><div style={{ fontSize: 70, fontWeight: 800, color: colors.human, lineHeight: 0.8 }}>←</div></Pop>
            <Pop at={runs + 10}>
              <div style={{ padding: '12px 22px', borderRadius: 14, border: `3px solid ${colors.human}`, background: `${colors.human}1E`, fontFamily: fonts.mono, fontSize: 28 }}>result: the file’s text</div>
            </Pop>
          </div>
          <Pop at={runs}>
            <div style={{ width: 300, height: 220, borderRadius: 22, border: `4px solid ${colors.human}`, background: '#1A1A2E', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <Person size={70} />
              <span style={{ fontSize: 34, fontWeight: 800, color: colors.human }}>Your code</span>
            </div>
          </Pop>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="The model can’t run it" at={cant} color={colors.warning} size={30} />
          <Label text="Never touches your computer" at={never} color={colors.warning} size={30} />
          <Label text="It can ask" at={ask} color={VIO} size={30} />
          <Label text="Result = the next message" at={reads} color={colors.human} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 5 · Once is a tool call; a loop is an agent. */
export const S05: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const once = b('Do that once,');
  const loop = b('Do it in');
  const steps = [b('Read a file,'), b('notice something,'), b('read another,'), b('make a change,'), b('run the tests,'), b('look at what'), b('fix it.')];
  const decides = b('The model, not');
  const whole = b("That's the whole");
  const names = ['read', 'notice', 'read', 'edit', 'test', 'look', 'fix'];
  return (
    <Backdrop>
      <Header kicker="THE DIFFERENCE" title="Once is a call. A loop is an agent." />
      <Phase from={0} to={loop} style={{ ...MID, gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Pop at={once}><ModelCore size={200} label="Model" /></Pop>
          <Arrow size={60} color={VIO} />
          <Box text="one tool call" size={40} mono color={VIO} />
          <Arrow size={60} color={colors.human} />
          <Box text="done" size={40} color={colors.line} />
        </div>
        <Label text="A single tool call" at={once + 10} color={colors.muted} size={32} />
      </Phase>
      <Phase from={loop} style={{ ...MID, flexDirection: 'row', gap: 40 }}>
        <LoopRing size={560} turns={steps} spin={{ from: steps[0], to: decides, period: 36 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {names.map((n, i) => <Label key={i} text={`${i + 1}. ${n}`} at={steps[i]} color={i % 2 ? colors.human : VIO} size={28} mono />)}
          <Label text="The model decides the steps" at={decides} color={colors.ai} size={30} />
          <Label text="…and when it’s finished" at={decides + 30} color={colors.ai} size={30} />
          <Label text="= an agent" at={whole} color={VIO} size={36} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 6 · Workflow vs agent. */
export const S06: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const steps = [b('summarize the email,'), b('then classify it,'), b('then draft a')];
  const fixed = b('but the path');
  const cheaper = b('Workflows are cheaper,');
  const agents = b('Agents are for');
  const bug = b('like fixing a');
  return (
    <Backdrop>
      <Header kicker="WORKFLOW VS AGENT" title="Who decides the path?" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60, alignItems: 'flex-start' }}>
        <Card width={880} color={colors.human} style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center', minHeight: 700 }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>Workflow</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {['Summarize', 'Classify', 'Draft reply'].map((t, i) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {i ? <Arrow size={40} /> : null}
                <Pop at={steps[i]}><Box text={t} size={30} color={colors.human} /></Pop>
              </div>
            ))}
          </div>
          <Label text="Your code decides the path" at={fixed} color={colors.human} size={30} />
          <div style={{ display: 'flex', gap: 12 }}>
            {['Cheaper', 'Faster', 'Predictable'].map((t, i) => <Label key={t} text={t} at={cheaper + i * 8} color={colors.success} size={28} />)}
          </div>
          <Label text="Plenty of AI features should be workflows" at={cheaper + 40} color={colors.muted} size={26} />
        </Card>
        <Pop at={agents}>
          <Card width={760} color={VIO} style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', minHeight: 700 }}>
            <div style={{ fontSize: 44, fontWeight: 800 }}>Agent</div>
            <div style={{ scale: '0.62', margin: '-90px 0' }}><LoopRing size={520} spin={{ from: agents + 6, period: 40 }} center="?" /></div>
            <Label text="The model decides the path" at={agents + 10} color={VIO} size={30} />
            <Label text="For steps you can’t write down" at={bug - 20} color={VIO} size={28} />
            <Label text="e.g. a bug you haven’t seen" at={bug} color={colors.human} size={28} />
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 7 · Four questions before you build an agent. */
export const S07: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const q = [b('Is the task'), b('Is the result'), b('Can a model'), b('And can you')];
  const no = b('If any answer');
  const items = [
    ['Complex', 'Hard to spell out step by step?'],
    ['Worth it', 'Worth the cost? Many calls, not one'],
    ['Doable', 'Can a model do it well?'],
    ['Recoverable', 'Tests, review, or an undo?'],
  ];
  return (
    <Backdrop>
      <Header kicker="SHOULD YOU BUILD ONE?" title="Four questions" />
      <Phase from={0} style={{ ...MID, gap: 28 }}>
        {items.map(([t, d], i) => (
          <Pop key={t} at={q[i]}>
            <div style={{ width: 1300, display: 'flex', alignItems: 'center', gap: 28, padding: '18px 30px', borderRadius: 18, border: `3px solid ${VIO}`, background: `${VIO}14` }}>
              <div style={{ width: 54, height: 54, borderRadius: 12, border: `4px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: VIO }}>?</div>
              <span style={{ fontSize: 44, fontWeight: 800, width: 330 }}>{t}</span>
              <span style={{ fontSize: 34, color: colors.muted, fontWeight: 600 }}>{d}</span>
            </div>
          </Pop>
        ))}
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Label text="Any “no” → a workflow, or a single call" at={no} color={colors.human} size={34} />
          <SourceTag text={SRC.agent} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 8 · Coding is the classic yes. */
export const S08: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const yes = [b('Every bug is'), b('A fix is'), b('Models are good'), b('And tests catch')];
  const cc = b("That's why tools");
  const ours = b("it's why the");
  const items = ['Complex', 'Worth it', 'Doable', 'Recoverable'];
  const why = ['Every bug is different', 'A fix is worth a lot', 'Models read and write code well', 'Tests + version control = undo'];
  return (
    <Backdrop>
      <Header kicker="CODING" title="The classic yes" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        {items.map((t, i) => (
          <Pop key={t} at={yes[i]}>
            <div style={{ width: 1300, display: 'flex', alignItems: 'center', gap: 28, padding: '16px 30px', borderRadius: 18, border: `3px solid ${colors.success}`, background: `${colors.success}14` }}>
              <div style={{ opacity: ramp(frame, yes[i] + 6, 6) }}><CheckMark size={54} /></div>
              <span style={{ fontSize: 44, fontWeight: 800, width: 330 }}>{t}</span>
              <span style={{ fontSize: 34, color: colors.muted, fontWeight: 600 }}>{why[i]}</span>
            </div>
          </Pop>
        ))}
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Why Claude Code exists" at={cc} color={CC_ORANGE} size={32} />
          <Label text="Today: a coding agent" at={ours} color={VIO} size={36} />
        </div>
      </Phase>
    </Backdrop>
  );
};

