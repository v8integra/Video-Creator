import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { ChatBubble } from '../../components/ChatBubble';
import { CodePanel } from '../../components/CodePanel';
import { CoreSystem, SIX_PARTS } from '../../components/CoreSystem';
import { CalendarIcon, CheckMark, CoinIcon, CrossMark, FileIcon, FlagIcon, SearchIcon, ShieldIcon, StopwatchIcon } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { TermCard } from '../../components/TermCard';
import type { TimedScene } from '../../script/load';
import { colors, fonts, type } from '../../theme';
import { MiniCore } from './ScenesA';

const PANEL = 860;

/**
 * Shared layout for the six-parts scenes: the core and its slots on the left
 * (earlier parts already filled, this one filling now), the detail on the right.
 */
const PartLayout: React.FC<{ scene: TimedScene; index: number; children: React.ReactNode }> = ({ index, children }) => (
  <Backdrop>
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ marginLeft: -40 }}>
        <CoreSystem
          size={540}
          slots={SIX_PARTS}
          delay={-40}
          highlight={index}
          fillAt={SIX_PARTS.map((_, i) => (i < index ? -40 : i === index ? 8 : undefined)) as number[]}
        />
      </div>
      <div style={{ width: PANEL, display: 'flex', flexDirection: 'column', gap: 34 }}>
        <Appear at={4} style={{ display: 'flex', alignItems: 'baseline', gap: 22, fontSize: type.title, fontWeight: 700 }}>
          <span style={{ color: colors.human }}>{index + 1}</span>
          {SIX_PARTS[index]}
        </Appear>
        {children}
      </div>
    </AbsoluteFill>
  </Backdrop>
);

const Tag: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color }}>{children}</span>
);

/** Scene 8 · Instructions: a vague prompt crossed out, a clear one typed. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const vagueAt = beat(scene, 'is vague');
  // Start typing as the voice begins reading the clear prompt aloud.
  const clearAt = beat(scene, 'Read this receipt');
  const strike = ramp(frame, vagueAt + 10, 12);
  return (
    <PartLayout scene={scene} index={0}>
      <Appear at={vagueAt - 6} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Tag color={colors.warning}>Vague</Tag>
        <div style={{ position: 'relative', alignSelf: 'flex-start', fontFamily: fonts.mono, fontSize: type.code + 4, color: colors.muted }}>
          "Help with receipts"
          <div style={{ position: 'absolute', left: 0, top: '52%', height: 4, width: `${strike * 100}%`, background: colors.warning }} />
        </div>
      </Appear>
      <Appear at={clearAt - 4} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Tag color={colors.success}>Clear</Tag>
      </Appear>
      {frame >= clearAt ? (
        <CodePanel
          title="instructions.txt"
          width={PANEL}
          delay={clearAt}
          charsPerSecond={45}
          lines={['You read receipts.', 'Reply only in JSON with', 'store, date, items and total.']}
        />
      ) : null}
    </PartLayout>
  );
};

const DOCS = ['Shipping', 'Returns policy', 'Warranty', 'FAQ'];

/** Scene 9 · Context and data: the returns policy gets pulled into the prompt, then the RAG term. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const askAt = beat(scene, 'If a customer asks');
  const findAt = beat(scene, 'your app finds');
  const handAt = beat(scene, 'hands it to the model');
  const answerAt = beat(scene, 'Now the answer comes');
  const ragAt = beat(scene, 'Pulling in relevant');
  const out = interpolate(frame, [ragAt - 8, ragAt], [1, 0], clamp);
  const pick = ramp(frame, findAt + 18, 10);
  const slide = ramp(frame, handAt, 18);
  return (
    <PartLayout scene={scene} index={1}>
      {out > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, opacity: out }}>
          <ChatBubble from="user" text="Can I return something I bought?" delay={askAt} />
          <Appear at={findAt} style={{ display: 'flex', gap: 16 }}>
            {DOCS.map((d, i) => {
              const isPick = i === 1;
              return (
                <div
                  key={d}
                  style={{
                    width: 196,
                    height: 120,
                    borderRadius: 12,
                    padding: 16,
                    border: `2px solid ${isPick && pick > 0.5 ? colors.human : colors.line}`,
                    background: isPick ? `rgba(255,181,71,${0.2 * pick})` : colors.bgRaised,
                    boxShadow: isPick ? `0 0 ${36 * pick}px ${colors.human}66` : 'none',
                    translate: isPick ? `0px ${slide * 150}px` : undefined,
                    opacity: isPick ? 1 : 1 - slide * 0.6,
                    fontSize: 24,
                    fontWeight: 600,
                    color: isPick && pick > 0.5 ? colors.text : colors.muted,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {d}
                  <div style={{ height: 8, width: '80%', borderRadius: 4, background: colors.line }} />
                  <div style={{ height: 8, width: '60%', borderRadius: 4, background: colors.line }} />
                </div>
              );
            })}
          </Appear>
          <Appear at={handAt - 4}>
            <div style={{ height: 150, marginTop: -6, borderRadius: 16, border: `3px dashed ${colors.ai}`, display: 'flex', alignItems: 'flex-end', padding: 16, fontSize: 24, color: colors.ai, fontWeight: 600 }}>
              To the model: the question + the returns policy
            </div>
          </Appear>
          <ChatBubble from="ai" text="Here's what our returns policy says…" delay={answerAt} />
        </div>
      ) : null}
      {frame >= ragAt ? (
        <Appear at={ragAt}>
          <TermCard term="RAG" definition="Look up relevant info first, then let the model answer with it." />
        </Appear>
      ) : null}
    </PartLayout>
  );
};

/** Scene 10 · Tools: a request goes out through your code to a tool and back, then the agent term. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const toolsAt = beat(scene, 'like searching the web');
  const askAt = beat(scene, 'The model asks');
  const runAt = beat(scene, 'your code runs it');
  const backAt = beat(scene, 'the result goes back');
  const controlAt = beat(scene, 'You stay in control');
  const agentAt = beat(scene, 'When a model can plan');
  const out = interpolate(frame, [agentAt - 8, agentAt], [1, 0], clamp);

  // Packet path: core (80,250) → waits at the gate's edge (285,250) → search tool (730,90) → back to core.
  const p1 = ramp(frame, askAt, 18);
  const p2 = ramp(frame, runAt + 6, 18);
  const p3 = ramp(frame, backAt, 24);
  const x = frame < backAt ? 80 + 205 * p1 + 445 * p2 : 730 - 650 * p3;
  const y = frame < backAt ? 250 - 160 * p2 : 90 + 160 * p3;
  const packetVis = frame >= askAt && !(frame >= backAt + 24) ? 1 : 0;
  const gate = ramp(frame, runAt, 8);
  const tools = [
    { Icon: SearchIcon, label: 'Search the web', y: 90 },
    { Icon: FileIcon, label: 'Read a file', y: 250 },
    { Icon: CalendarIcon, label: 'Another app', y: 410 },
  ];
  return (
    <PartLayout scene={scene} index={2}>
      {out > 0 ? (
        <div style={{ position: 'relative', width: PANEL, height: 500, opacity: out }}>
          <svg width={PANEL} height={500} style={{ position: 'absolute', inset: 0 }}>
            <line x1={80} y1={250} x2={390} y2={250} stroke={colors.line} strokeWidth={4} />
            {tools.map((t) => (
              <line key={t.label} x1={390} y1={250} x2={700} y2={t.y} stroke={colors.line} strokeWidth={4} opacity={ramp(frame, toolsAt)} />
            ))}
          </svg>
          <div style={{ position: 'absolute', left: 80 - 55, top: 250 - 55 }}>
            <MiniCore size={110} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 390 - 95,
              top: 250 - 60,
              width: 190,
              height: 120,
              borderRadius: 16,
              border: `3px solid ${colors.human}`,
              background: `rgba(255,181,71,${0.12 + 0.25 * gate})`,
              boxShadow: `0 0 ${40 * gate}px ${colors.human}88`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            Your code
          </div>
          <Appear at={controlAt} style={{ position: 'absolute', left: 390 - 160, top: 390, width: 320, textAlign: 'center', fontSize: 26, color: colors.human, fontWeight: 600 }}>
            You decide what it can touch
          </Appear>
          {tools.map(({ Icon, label, y: ty }, i) => (
            <div key={label} style={{ position: 'absolute', left: 700, top: ty - 45 }}>
              <Appear at={toolsAt + i * 8} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ padding: 10, borderRadius: 14, background: colors.bgRaised, border: `2px solid ${colors.line}` }}>
                  <Icon size={64} color={colors.human} />
                </div>
                <div style={{ fontSize: 24, fontWeight: 600, color: colors.muted, width: 120 }}>{label}</div>
              </Appear>
            </div>
          ))}
          <div
            style={{
              position: 'absolute',
              left: x,
              top: y,
              translate: '-50% -50%',
              width: 30,
              height: 30,
              borderRadius: '50%',
              opacity: packetVis,
              background: frame < backAt ? colors.ai : colors.success,
              boxShadow: `0 0 24px ${frame < backAt ? colors.ai : colors.success}`,
            }}
          />
        </div>
      ) : null}
      {frame >= agentAt ? (
        <Appear at={agentAt}>
          <TermCard term="Agent" definition="A model that plans steps and uses tools to finish a task." />
        </Appear>
      ) : null}
    </PartLayout>
  );
};

const EXAMPLES = ['Coffee shop receipt', 'Grocery receipt', 'Taxi receipt', 'Hardware store receipt', 'Restaurant receipt'];

/** Scene 11 · Evals: a checklist runs with one failure; after a prompt change it reruns clean. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const listAt = beat(scene, 'you collect examples');
  const run1 = beat(scene, 'you check the model');
  const changeAt = beat(scene, 'Change a prompt');
  const run2 = beat(scene, 'run the evals again');
  const knowAt = beat(scene, 'Now you know');
  return (
    <PartLayout scene={scene} index={3}>
      <Appear at={listAt} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {EXAMPLES.map((ex, i) => {
          const second = frame >= run2;
          const shown = second ? frame >= run2 + 4 + i * 6 : frame >= run1 + i * 8;
          const fail = !second && i === 3;
          return (
            <div
              key={ex}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 24px',
                borderRadius: 14,
                background: colors.bgRaised,
                border: `2px solid ${shown ? (fail ? colors.warning : colors.success) : colors.line}`,
                fontSize: 30,
                fontWeight: 600,
              }}
            >
              <span>{ex}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <span style={{ fontSize: 22, color: colors.muted, fontWeight: 400 }}>known answer</span>
                <span style={{ width: 40, height: 40 }}>{shown ? fail ? <CrossMark /> : <CheckMark /> : null}</span>
              </span>
            </div>
          );
        })}
      </Appear>
      <div style={{ display: 'flex', gap: 20, height: 56 }}>
        <Appear at={changeAt}>
          <div style={{ padding: '10px 22px', borderRadius: 999, border: `2px solid ${colors.human}`, color: colors.human, fontSize: 26, fontWeight: 700 }}>Prompt changed</div>
        </Appear>
        <Appear at={knowAt}>
          <div style={{ padding: '10px 22px', borderRadius: 999, background: colors.human, color: colors.bg, fontSize: 26, fontWeight: 700 }}>Measured, not guessed</div>
        </Appear>
      </div>
    </PartLayout>
  );
};

/** Scene 12 · Guardrails, cost, speed. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const guardAt = beat(scene, 'Guardrails are the rules');
  const rulesAt = beat(scene, 'like share private data');
  const costAt = beat(scene, "Then there's cost");
  const pickAt = beat(scene, 'you pick the smallest');
  const speedAt = beat(scene, 'And speed');
  const waitAt = beat(scene, 'keep users from waiting');
  const bar = interpolate(frame, [speedAt + 10, waitAt + 10], [0, 1], clamp);
  const card: React.CSSProperties = {
    width: 270,
    height: 420,
    borderRadius: 20,
    padding: 24,
    background: colors.bgRaised,
    border: `2px solid ${colors.line}`,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 18,
  };
  const head: React.CSSProperties = { fontSize: 32, fontWeight: 700 };
  return (
    <PartLayout scene={scene} index={4}>
      <div style={{ display: 'flex', gap: 24 }}>
        <Appear at={guardAt}>
          <div style={card}>
            <ShieldIcon size={100} />
            <div style={head}>Guardrails</div>
            <Appear at={rulesAt} style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 24, color: colors.muted, textAlign: 'center' }}>
              <span>Never share private data</span>
              <span>Stay on the job</span>
            </Appear>
          </div>
        </Appear>
        <Appear at={costAt}>
          <div style={card}>
            <CoinIcon size={100} />
            <div style={head}>Cost</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 22, marginTop: 20 }}>
              {[44, 64, 88].map((d, i) => (
                <div key={d} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <div style={{ height: 40 }}>{i === 0 && frame >= pickAt ? <CheckMark color={colors.human} /> : null}</div>
                  <div style={{ width: d, height: d, borderRadius: '50%', background: `${colors.ai}${i === 0 ? 'CC' : '55'}`, border: `3px solid ${colors.ai}` }} />
                  <div style={{ fontSize: 20, color: colors.muted }}>{['Small', 'Medium', 'Large'][i]}</div>
                </div>
              ))}
            </div>
          </div>
        </Appear>
        <Appear at={speedAt}>
          <div style={card}>
            <StopwatchIcon size={100} />
            <div style={head}>Speed</div>
            <div style={{ width: '100%', height: 18, borderRadius: 9, background: colors.line, marginTop: 40, overflow: 'hidden' }}>
              <div style={{ width: `${bar * 100}%`, height: '100%', background: colors.human }} />
            </div>
            <div style={{ height: 40 }}>{bar >= 1 ? <CheckMark color={colors.human} /> : null}</div>
          </div>
        </Appear>
      </div>
    </PartLayout>
  );
};

/** Scene 13 · Interface: a simple app window with a slow state and a flagged row. */
export const S13: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const appAt = beat(scene, 'The screen, button');
  const slowAt = beat(scene, 'like a slow answer');
  const wrongAt = beat(scene, 'or a wrong one');
  const confusingAt = beat(scene, "If it's confusing");
  const working = frame >= slowAt && frame < wrongAt + 10;
  const progress = interpolate(frame, [slowAt, wrongAt + 10], [0.1, 0.95], clamp);
  const glow = ramp(frame, confusingAt, 15);
  const rows = ['Corner Café', 'Fresh Market', 'City Hardware'];
  return (
    <PartLayout scene={scene} index={5}>
      <Appear at={appAt}>
        <div
          style={{
            width: PANEL,
            borderRadius: 20,
            overflow: 'hidden',
            border: `3px solid ${glow > 0.5 ? colors.human : colors.line}`,
            boxShadow: `0 0 ${60 * glow}px ${colors.human}66, 0 30px 80px rgba(0,0,0,0.45)`,
            background: '#0E1530',
          }}
        >
          <div style={{ padding: '18px 26px', borderBottom: `2px solid ${colors.line}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 30, fontWeight: 700 }}>My receipts</span>
            <span style={{ padding: '8px 18px', borderRadius: 10, background: colors.human, color: colors.bg, fontSize: 22, fontWeight: 700 }}>Upload</span>
          </div>
          <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 300 }}>
            {working ? (
              <div style={{ padding: '14px 20px', borderRadius: 12, background: `${colors.ai}1F`, border: `2px solid ${colors.ai}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ fontSize: 24, fontWeight: 600 }}>Still working… reading your receipt</span>
                <div style={{ height: 10, borderRadius: 5, background: colors.line, overflow: 'hidden' }}>
                  <div style={{ width: `${progress * 100}%`, height: '100%', background: colors.ai }} />
                </div>
              </div>
            ) : null}
            {rows.map((r, i) => {
              const flagged = i === 1 && frame >= wrongAt;
              return (
                <div
                  key={r}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 20px',
                    borderRadius: 12,
                    background: colors.bgRaised,
                    border: `2px solid ${flagged ? colors.human : 'transparent'}`,
                    fontSize: 26,
                  }}
                >
                  <span>{r}</span>
                  {flagged ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10, color: colors.human, fontWeight: 700, fontSize: 22 }}>
                      <FlagIcon size={30} /> Check this one
                    </span>
                  ) : (
                    <span style={{ width: 90, height: 10, borderRadius: 5, background: colors.line }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Appear>
    </PartLayout>
  );
};
