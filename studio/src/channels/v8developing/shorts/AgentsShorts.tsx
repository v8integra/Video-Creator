import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { LineChart } from '../components/Stats';
import type { TimedScene } from '../script/load';
import wordsAg1 from '../script/words/short-agents-1.json';
import wordsAg2 from '../script/words/short-agents-2.json';
import { colors, fonts } from '../theme';
import { Chip } from '../videos/v07/Roadmap';
import { ModelCore } from '../videos/v09/Parts';
import { Pop } from '../videos/v11/Parts';
import { Crossed, Pane } from '../videos/vMCP/Parts';
import { AGENT_PY, TASK } from '../videos/vAgents/code';
import { LoopRing, REAL, REAL_FILE, TOKENS_IN, VIO, mk, span } from '../videos/vAgents/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Shows its children between two frames, with short fades. */
const Window: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = 1e9, children }) => {
  const frame = useCurrentFrame();
  const o = ramp(frame, from, 8) * (1 - ramp(frame, to - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, opacity: o }}>{children}</div>;
};

/** Short Agents-1 · an AI agent is just a loop (scenes 5 + 25 audio, the real agent.py loop). */
const V1: React.FC<VisualProps> = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const once = b('Do that once,');
  const loop = b('Do it in');
  const steps = [b('Read a file,'), b('notice something,'), b('read another,'), b('make a change,'), b('run the tests,'), b('look at what'), b('fix it.')];
  const decides = b('The model, not');
  const notice = b("Notice what's not");
  const not = [b('No memory system,'), b('no planner,'), b('no task list,'), b('no framework.')];
  const twenty = b('Everything that makes');
  const names = ['read', 'notice', 'read', 'edit', 'test', 'look', 'fix'];
  const frame = useCurrentFrame();
  const shown = steps.filter((s) => frame >= s).length;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Window from={0} to={loop}>
        <Pop at={once} style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 120 }}>
          <ModelCore size={200} label="Model" />
          <div style={{ fontSize: 60, color: VIO }}>→</div>
          <div style={{ padding: '14px 20px', borderRadius: 14, border: `4px solid ${VIO}`, background: `${VIO}22`, fontFamily: fonts.mono, fontSize: 32 }}>one tool call</div>
        </Pop>
        <Pop at={once + 15}><Chip text="Once = a tool call" color={colors.muted} size={34} /></Pop>
      </Window>
      <Window from={loop} to={notice}>
        <div style={{ flexShrink: 0 }}><LoopRing size={460} turns={steps} spin={{ from: steps[0], to: decides + 40, period: 34 }} /></div>
        <Pop at={steps[0]} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, width: 756, justifyContent: 'center', marginTop: 24 }}>
          {names.slice(0, Math.max(1, shown)).map((n, i) => <Chip key={i} text={`${i + 1} · ${n}`} color={i % 2 ? colors.human : VIO} size={26} />)}
        </Pop>
        <Pop at={decides}><Chip text="The model decides the steps" color={colors.ai} size={32} /></Pop>
      </Window>
      <Window from={notice}>
        <div style={{ flexShrink: 0 }}>
          <Pane file="agent.py · the loop" tag={REAL_FILE} lines={AGENT_PY} from={87} to={110} size={12} width={756} color={VIO} marks={[mk(span(88, 108), twenty)]} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, width: 756, justifyContent: 'center' }}>
          {['Memory system', 'Planner', 'Task list', 'Framework'].map((t, i) => (
            <Pop key={t} at={not[i]}><Crossed at={not[i] + 6}><Chip text={t} color={colors.line} size={24} /></Crossed></Pop>
          ))}
        </div>
        <Pop at={twenty}><Chip text="The agent part: about 20 lines" color={VIO} size={34} /></Pop>
      </Window>
    </div>
  );
};

/** Short Agents-2 · it gets dumber the longer it runs (scenes 40 + 41 audio, the real token counts). */
const V2: React.FC<VisualProps> = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const first = b('The first call');
  const last = b('The last one');
  const ten = b('Ten times as');
  const jump = b('The big jump');
  const pay = b('And we pay');
  const more = b('And more context');
  const old = b('Old file contents,');
  const longRuns = b('Long runs get');
  const name = b("That's context pollution.");
  const pts = TOKENS_IN.map((v, i) => ({ x: i / 5, value: v, label: v.toLocaleString('en-US'), color: i === 3 ? colors.warning : VIO }));
  const bury = ramp(frame, old, Math.max(30, name - old));
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Window from={0} to={more}>
        <div style={{ fontSize: 28, fontWeight: 800, color: colors.muted, letterSpacing: '0.1em' }}>TOKENS SENT PER CALL</div>
        <LineChart points={pts} width={756} height={480} min={0} max={9800} drawAt={first} drawFrames={Math.max(40, last - first)} xLabels={TOKENS_IN.map((_, i) => ({ x: i / 5, text: `${i + 1}` }))} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, width: 756, justifyContent: 'center' }}>
          <Pop at={ten}><Chip text="×10 in six calls" color={colors.warning} size={30} /></Pop>
          <Pop at={jump}><Chip text="Jump: after reading 4 files" color={colors.warning} size={30} /></Pop>
          <Pop at={pay}><Chip text="Paid: 27,125 tokens in total" color={colors.ai} size={30} /></Pop>
        </div>
        <div style={{ fontSize: 20, color: colors.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{REAL}</div>
      </Window>
      <Window from={more}>
        <div style={{ flexShrink: 0 }}><LoopRing size={420} fill={{ from: 0.05, to: 0.85, at: old, len: Math.max(30, name - old) }} spin={{ from: more, period: 40 + Math.round(bury * 40) }} /></div>
        <div style={{ flexShrink: 0, width: 640, padding: '12px 16px', borderRadius: 12, border: `3px solid ${colors.human}`, background: '#1A1A2E', fontSize: 24, fontWeight: 700, opacity: 1 - 0.7 * bury, filter: `blur(${bury * 3}px)` }}>{`Task: ${TASK}`}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, width: 756, justifyContent: 'center' }}>
          <Pop at={old}><Chip text="Old files · failed tries · stale output" color={colors.muted} size={26} /></Pop>
          <Pop at={longRuns}><Chip text="Slower · pricier · less focused" color={colors.warning} size={28} /></Pop>
          <Pop at={name}><Chip text="= context pollution" color={VIO} size={34} /></Pop>
        </div>
      </Window>
    </div>
  );
};

export const ShortAgents1: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-agents-1" words={wordsAg1 as Caption[]} channelName={channelName} Visual={V1} visualTop={640} hookSize={84} />;
export const ShortAgents2: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-agents-2" words={wordsAg2 as Caption[]} channelName={channelName} Visual={V2} visualTop={640} hookSize={84} />;
