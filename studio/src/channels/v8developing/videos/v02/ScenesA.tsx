import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { ChatBubble } from '../../components/ChatBubble';
import { CodePanel } from '../../components/CodePanel';
import { CheckMark, CrossMark, Figure, FileIcon, SearchIcon } from '../../components/Icons';
import { LowerThird } from '../../components/LowerThird';
import type { SceneComponent } from '../../components/SceneTimeline';
import { TitleCard } from '../../components/TitleCard';
import { colors, enter, fonts, type } from '../../theme';
import { StepMap, StepScene } from './StepMap';

/** A plain window shape used for "apps" (no real screenshots). */
export const AppWindow: React.FC<{ title?: string; width?: number; height?: number; children?: React.ReactNode; border?: string }> = ({
  title = 'Receipts',
  width = 520,
  height = 340,
  children,
  border = colors.line,
}) => (
  <div style={{ width, height, borderRadius: 18, overflow: 'hidden', background: '#0E1530', border: `3px solid ${border}`, boxShadow: '0 30px 80px rgba(0,0,0,0.45)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', borderBottom: `2px solid ${colors.line}` }}>
      {[colors.warning, colors.human, colors.success].map((c) => (
        <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c, opacity: 0.8 }} />
      ))}
      <span style={{ marginLeft: 10, fontSize: 22, fontWeight: 600, color: colors.muted }}>{title}</span>
    </div>
    <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>
  </div>
);

const Bar: React.FC<{ w: string; c?: string }> = ({ w, c = colors.line }) => <div style={{ height: 14, width: w, borderRadius: 7, background: c }} />;

/** Four-point sparkle, drawn from two thin diamonds. */
const Sparkle: React.FC<{ size: number; o: number }> = ({ size, o }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity: o }}>
    <path d="M50 0 L58 42 L100 50 L58 58 L50 100 L42 58 L0 50 L42 42 Z" fill={colors.human} />
  </svg>
);

/** Scene 1 · The one-prompt myth: a finished app appears, then cracks when a person uses it. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appAt = beat(scene, 'a finished app');
  const magicAt = beat(scene, 'It looks like magic');
  const tapAt = beat(scene, 'falls apart');
  const titleAt = beat(scene, "In this video I'll show");
  const crack = ramp(frame, tapAt + 8, 24);
  const out = interpolate(frame, [titleAt - 8, titleAt], [1, 0], clamp);
  const half = (side: -1 | 1): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    clipPath: side < 0 ? 'polygon(0 0, 52% 0, 46% 40%, 54% 62%, 47% 100%, 0 100%)' : 'polygon(52% 0, 100% 0, 100% 100%, 47% 100%, 54% 62%, 46% 40%)',
    translate: `${side * crack * 40}px ${crack * crack * 160}px`,
    rotate: `${side * crack * 6}deg`,
    opacity: 1 - crack * 0.85,
  });
  return (
    <Backdrop>
      {out > 0 ? (
        <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 120, opacity: out }}>
          <div style={{ width: 620 }}>
            <ChatBubble from="user" text="Build me a receipt app." delay={4} />
          </div>
          <div style={{ position: 'relative', width: 560, height: 380, opacity: enter(frame, fps, appAt), scale: interpolate(enter(frame, fps, appAt), [0, 1], [0.92, 1]) }}>
            {([-1, 1] as const).map((side) => (
              <div key={side} style={half(side)}>
                <AppWindow title="Finished app" width={560} height={380} border={colors.human}>
                  <Bar w="70%" c={colors.human} />
                  <Bar w="90%" />
                  <Bar w="60%" />
                  <Bar w="80%" />
                </AppWindow>
              </div>
            ))}
            {[
              [-40, -30, 60],
              [520, 20, 44],
              [480, 330, 54],
              [-30, 300, 36],
            ].map(([x, y, s], i) => (
              <div key={i} style={{ position: 'absolute', left: x, top: y }}>
                <Sparkle size={s} o={ramp(frame, magicAt + i * 4, 10) * (1 - crack)} />
              </div>
            ))}
            <div style={{ position: 'absolute', left: 230, top: 400, opacity: ramp(frame, tapAt - 6, 8) * (1 - crack) }}>
              <Figure size={70} color={colors.text} />
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <TitleCard title="The real workflow" subtitle="How I build and ship apps with Claude Code" align="center" size={120} highlights={[{ word: 'real', tone: 'human' }]} />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

/** Scene 2 · Several apps built, three of them live on the Store, then the eight-step map with its loop. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const severalAt = beat(scene, 'several apps');
  const appsAt = beat(scene, 'three of them');
  const mapAt = beat(scene, 'The process has eight steps');
  const loopAt = beat(scene, 'a loop');
  const out = interpolate(frame, [mapAt - 8, mapAt], [1, 0], clamp);
  const apps = ['Job search', 'Document studio', 'Family binder'];
  const shapes = [colors.ai, colors.human, colors.success];
  return (
    <Backdrop>
      {out > 0 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: out }}>
          {/* Many apps built: a row of small, dim tiles. Three of them then light up as the Store apps below. */}
          <div style={{ display: 'flex', gap: 22 }}>
            {Array.from({ length: 9 }, (_, i) => {
              const store = i === 2 || i === 4 || i === 6;
              const lit = store ? ramp(frame, appsAt, 10) : 0;
              return (
                <Appear key={i} at={severalAt + i * 3}>
                  <div
                    style={{
                      width: 90,
                      height: 90,
                      borderRadius: 20,
                      border: `3px ${lit > 0.5 ? 'solid' : 'dashed'} ${lit > 0.5 ? colors.human : colors.muted}`,
                      background: lit > 0.5 ? `${colors.human}33` : colors.bgRaised,
                      opacity: lit > 0.5 ? 1 : 0.6,
                    }}
                  />
                </Appear>
              );
            })}
          </div>
          <Appear at={severalAt + 10} style={{ marginTop: 14, marginBottom: 40, fontSize: 28, color: colors.muted, fontWeight: 600 }}>
            Apps built with this process
          </Appear>
          <div style={{ display: 'flex', gap: 40, alignItems: 'flex-end' }}>
            {apps.map((a, i) => (
              <Appear key={a} at={appsAt + 6 + i * 8}>
                <div style={{ width: 300, height: 300, borderRadius: 26, background: colors.bgRaised, border: `3px solid ${shapes[i]}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
                  <div style={{ width: 96, height: 96, borderRadius: 24, background: `${shapes[i]}44`, border: `4px solid ${shapes[i]}` }} />
                  <div style={{ fontSize: 34, fontWeight: 700 }}>{a}</div>
                </div>
              </Appear>
            ))}
          </div>
          <div style={{ width: 1100, height: 16, borderRadius: 8, background: colors.muted, opacity: 0.5 * ramp(frame, appsAt), marginTop: 8 }} />
          <Appear at={appsAt + 30} style={{ marginTop: 26, fontSize: type.subtitle, color: colors.muted }}>
            Live on the Microsoft Store
          </Appear>
        </AbsoluteFill>
      ) : null}
      {frame >= mapAt - 2 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <StepMap appearAt={Array.from({ length: 8 }, (_, i) => mapAt + i * 5)} loopAt={loopAt} />
        </AbsoluteFill>
      ) : null}
      <LowerThird label="Part 1 · The map" delay={mapAt} holdSeconds={5} />
    </Backdrop>
  );
};

/** Scene 3 · Step 1: a vague idea crossed out, two specific problems, then the one-sentence sticky note. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const vagueAt = beat(scene, 'Not "build an AI app"');
  const exAt = beat(scene, 'like "turn my receipts');
  const ex2At = beat(scene, 'or "track my job');
  const noteAt = beat(scene, 'Write one sentence');
  const noteText = 'For: freelancers.\nDoes: turns receipt photos into a spreadsheet.';
  const typed = Math.floor(Math.max(0, (frame - noteAt - 10) / 30) * 30 * 1.2);
  return (
    <StepScene scene={scene} step={0}>
      <div style={{ display: 'flex', gap: 80, height: '100%', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: 760 }}>
          <Appear at={vagueAt} style={{ position: 'relative', alignSelf: 'flex-start', fontSize: type.subtitle, color: colors.muted, fontWeight: 600 }}>
            "Build an AI app"
            <div style={{ position: 'absolute', left: 0, top: '52%', height: 5, width: `${ramp(frame, vagueAt + 8, 10) * 100}%`, background: colors.warning }} />
          </Appear>
          <Appear at={exAt} style={{ fontSize: type.subtitle, fontWeight: 600 }}>
            <span style={{ color: colors.success }}>✓ </span>"Turn my receipts into a spreadsheet"
          </Appear>
          <Appear at={ex2At} style={{ fontSize: type.subtitle, fontWeight: 600 }}>
            <span style={{ color: colors.success }}>✓ </span>"Track my job applications in one place"
          </Appear>
        </div>
        <Appear at={noteAt}>
          <div
            style={{
              width: 640,
              minHeight: 300,
              padding: 40,
              background: '#FFD27A',
              color: '#2A2210',
              borderRadius: 8,
              rotate: '-2deg',
              boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
              fontSize: 44,
              fontWeight: 600,
              lineHeight: 1.35,
              whiteSpace: 'pre-wrap',
            }}
          >
            {noteText.slice(0, typed)}
          </div>
        </Appear>
      </div>
    </StepScene>
  );
};

const PLAN = [
  { h: 'Goal', at: 'I write a short plan', line: 'Receipt photos → spreadsheet' },
  { h: 'Must have', at: 'What the app must do', line: 'Upload, read, check totals, export' },
  { h: 'Not yet', at: 'What it will not do yet', line: 'Accounts, sharing, mobile app' },
  { h: 'Tech stack', at: 'What tech it uses', line: 'TypeScript, React' },
  { h: 'Screens', at: 'What the screens are', line: 'Upload · Review · Export' },
];

/** Scene 4 · Step 2: the plan document builds itself; "Not yet" glows; the AI asks a question. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const notYetAt = beat(scene, 'The "not yet" list');
  const askAt = beat(scene, 'I often ask the AI');
  const glow = ramp(frame, notYetAt, 12);
  return (
    <StepScene scene={scene} step={1}>
      <div style={{ display: 'flex', gap: 70, alignItems: 'flex-start' }}>
        <div style={{ width: 860, padding: '30px 40px', borderRadius: 18, background: colors.bgRaised, border: `2px solid ${colors.line}`, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: colors.muted, fontSize: 24, fontFamily: fonts.mono }}>
            <FileIcon size={34} color={colors.muted} /> plan.md
          </div>
          {PLAN.map((p) => {
            const isNotYet = p.h === 'Not yet';
            return (
              <Appear key={p.h} at={beat(scene, p.at)}>
                <div
                  style={{
                    padding: '10px 16px',
                    borderRadius: 12,
                    background: isNotYet ? `rgba(255,181,71,${0.22 * glow})` : 'transparent',
                    boxShadow: isNotYet ? `0 0 ${40 * glow}px ${colors.human}66` : 'none',
                    border: `2px solid ${isNotYet && glow > 0.5 ? colors.human : 'transparent'}`,
                  }}
                >
                  <div style={{ fontSize: 34, fontWeight: 700, color: isNotYet ? colors.human : colors.text }}># {p.h}</div>
                  <div style={{ fontSize: 28, color: colors.muted }}>{p.line}</div>
                </div>
              </Appear>
            );
          })}
        </div>
        <div style={{ width: 760, paddingTop: 260 }}>
          <ChatBubble from="ai" text="Before we start: what happens if the photo is blurry?" delay={askAt} />
        </div>
      </div>
    </StepScene>
  );
};

/** Scene 5 · Step 3: CLAUDE.md, read at the start of every session. */
export const S05: SceneComponent = ({ scene }) => {
  const fileAt = beat(scene, 'reads a file called');
  const rulesAt = beat(scene, 'I put the rules');
  const shortAt = beat(scene, 'Keep it short');
  const teamAt = beat(scene, "It's like onboarding");
  const frame = useCurrentFrame();
  return (
    <StepScene scene={scene} step={2}>
      <div style={{ display: 'flex', gap: 70, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, width: 600 }}>
          <Appear at={fileAt} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <FileIcon size={110} color={colors.human} />
            <div>
              <div style={{ fontFamily: fonts.mono, fontSize: 44, fontWeight: 500 }}>CLAUDE.md</div>
              <div style={{ fontSize: 28, color: colors.muted }}>Read at the start of every session</div>
            </div>
          </Appear>
          <Appear at={shortAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
            Short and specific.
          </Appear>
          <Appear at={teamAt} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: type.body, fontWeight: 600 }}>
            <Figure size={56} color={colors.ai} /> Onboard your teammate once.
          </Appear>
        </div>
        {frame >= rulesAt ? (
          <CodePanel
            title="CLAUDE.md"
            width={1000}
            delay={rulesAt}
            charsPerSecond={34}
            lines={['# Receipt app', 'Run: npm run dev', 'Test: npm test', 'Use TypeScript', 'Small functions, clear names']}
          />
        ) : null}
      </div>
    </StepScene>
  );
};

/** Scene 6 · Step 4: the whole app splits into slices; one slice goes in; plan first for big ones. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wholeAt = beat(scene, 'I never ask for the whole app');
  const sliceAt = beat(scene, 'I ask for one feature');
  const planAt = beat(scene, 'For bigger features');
  const split = ramp(frame, sliceAt, 18);
  const pick = ramp(frame, sliceAt + 30, 20);
  return (
    <StepScene scene={scene} step={3}>
      <div style={{ display: 'flex', gap: 90, alignItems: 'flex-start' }}>
        <div style={{ position: 'relative', width: 640, height: 520, opacity: enter(frame, fps, wholeAt) }}>
          {Array.from({ length: 6 }, (_, i) => {
            const isPick = i === 2;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 40,
                  top: 30 + i * 64 + split * i * 14,
                  width: 420,
                  height: 64 - split * 6,
                  background: isPick && pick > 0 ? 'rgba(255,181,71,0.35)' : colors.bgRaised,
                  border: `3px solid ${isPick && pick > 0 ? colors.human : colors.muted}`,
                  borderRadius: split > 0.5 ? 12 : 0,
                  translate: isPick ? `${pick * 160}px 0px` : undefined,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 20,
                  fontSize: 24,
                  fontWeight: 600,
                  color: colors.muted,
                }}
              >
                {isPick && pick > 0.3 ? <span style={{ color: colors.text }}>Upload a receipt photo</span> : split > 0.5 ? `Slice ${i + 1}` : ''}
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 40, top: 30 + 6 * 64 + split * 90, fontSize: 28, color: colors.muted, fontWeight: 600, opacity: 1 - split }}>Whole app</div>
        </div>
        <div style={{ width: 900, display: 'flex', flexDirection: 'column', gap: 26 }}>
          <ChatBubble from="user" text="Add a screen where I can upload a receipt photo." delay={sliceAt + 10} />
          <ChatBubble from="ai" text="Plan first: 1. Add the upload screen. 2. Accept photos only. 3. Add a test. OK to go?" delay={planAt} />
        </div>
      </div>
      <LowerThird label="Part 2 · The loop" delay={8} holdSeconds={5} />
    </StepScene>
  );
};

/** Scene 7 · A good slice request: What, Where, Done when, vs a vague one. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const whatAt = beat(scene, 'Say what to build');
  const whereAt = beat(scene, 'where it goes');
  const doneAt = beat(scene, "how you'll know");
  const exAt = beat(scene, 'For example');
  const vagueAt = beat(scene, 'Compare that to');
  const guessAt = beat(scene, 'The agent has to guess');
  const parts = [
    { tag: 'What', text: 'Add an upload button', at: whatAt },
    { tag: 'Where', text: ' to the home screen.', at: whereAt },
    { tag: 'Done when', text: " Accept photos only. Show the photo once it's uploaded, and add a test for it.", at: doneAt },
  ];
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 1000, display: 'flex', flexDirection: 'column', gap: 30 }}>
          <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
            A good slice request
          </Appear>
          <div style={{ display: 'flex', gap: 16 }}>
            {parts.map((p) => (
              <Appear key={p.tag} at={p.at}>
                <div style={{ padding: '10px 24px', borderRadius: 999, background: colors.human, color: colors.bg, fontSize: 30, fontWeight: 700 }}>{p.tag}</div>
              </Appear>
            ))}
          </div>
          <Appear at={exAt}>
            <div style={{ padding: '30px 36px', borderRadius: 26, borderBottomRightRadius: 6, border: `3px solid ${colors.human}`, background: `${colors.human}14`, fontSize: 38, lineHeight: 1.45 }}>
              {parts.map((p, i) => {
                // Light each part in turn once the example is on screen.
                const lit = ramp(frame, exAt + 20 + i * 40, 10);
                return (
                  <span key={p.tag} style={{ background: `rgba(255,181,71,${0.35 * lit})`, borderRadius: 6 }}>
                    {p.text}
                  </span>
                );
              })}
            </div>
          </Appear>
        </div>
        <div style={{ width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
          <Appear at={vagueAt}>
            <div style={{ padding: '26px 34px', borderRadius: 26, border: `3px solid ${colors.muted}`, background: colors.bgRaised, fontSize: 38, color: colors.muted }}>"Make the upload better"</div>
          </Appear>
          <Appear at={guessAt} style={{ fontSize: 160, fontWeight: 700, color: colors.warning, lineHeight: 1 }}>
            ?
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const DIFF = [
  { t: '+ export function UploadScreen() {', k: 'add' },
  { t: "+   const [photo, setPhoto] = useState(null);", k: 'add' },
  { t: "+ import { autoFixTotals } from 'receipt-magic';", k: 'bad' },
  { t: '-   return <Home />;', k: 'del' },
  { t: '+   return <PhotoPicker accept="image/*" />;', k: 'add' },
];

/** Scene 8 · Step 5: changed files, a diff, and a magnifier that stops on an invented import. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const filesAt = beat(scene, 'The agent shows me');
  const readAt = beat(scene, 'I read it');
  const inventAt = beat(scene, 'Did it invent');
  const seniorAt = beat(scene, "You're the senior engineer");
  // The magnifier sweeps down the diff, then settles on the invented line.
  const sweepY = interpolate(frame, [readAt, inventAt], [0, 4], clamp);
  const settle = ramp(frame, inventAt, 12);
  const y = sweepY * (1 - settle) + 2 * settle;
  const bad = frame >= inventAt + 8;
  return (
    <StepScene scene={scene} step={4}>
      <div style={{ display: 'flex', gap: 60, alignItems: 'flex-start' }}>
        <Appear at={filesAt} style={{ width: 460, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 26, color: colors.muted, fontWeight: 600, letterSpacing: '0.1em' }}>CHANGED FILES</div>
          {['UploadScreen.tsx', 'App.tsx', 'upload.test.ts'].map((f) => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderRadius: 12, background: colors.bgRaised, fontFamily: fonts.mono, fontSize: 26 }}>
              <FileIcon size={30} color={colors.muted} /> {f}
            </div>
          ))}
        </Appear>
        <Appear at={readAt - 4} style={{ position: 'relative' }}>
          <div style={{ width: 1100, padding: '22px 0', borderRadius: 16, background: '#0E1530', border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 28 }}>
            {DIFF.map((d, i) => {
              const isBad = d.k === 'bad';
              const c = isBad && bad ? colors.warning : d.k === 'del' ? colors.warning : colors.success;
              return (
                <div key={i} style={{ padding: '10px 28px', background: isBad && bad ? `${colors.warning}33` : `${d.k === 'del' ? colors.warning : colors.success}14`, color: c, whiteSpace: 'pre', height: 64, display: 'flex', alignItems: 'center' }}>
                  {d.t}
                </div>
              );
            })}
          </div>
          <div style={{ position: 'absolute', right: 30, top: 22 + y * 64 - 8, opacity: ramp(frame, readAt, 8) }}>
            <SearchIcon size={80} color={colors.human} />
          </div>
          <Appear at={inventAt + 12} style={{ marginTop: 18, fontSize: 30, fontWeight: 700, color: colors.warning }}>
            ↑ autoFixTotals and 'receipt-magic' don't exist. The AI made them up.
          </Appear>
        </Appear>
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 0, display: 'flex', gap: 24 }}>
        <Appear at={seniorAt}>
          <div style={{ padding: '14px 28px', borderRadius: 999, border: `3px solid ${colors.human}`, background: `${colors.human}22`, fontSize: 32, fontWeight: 700 }}>You: senior engineer</div>
        </Appear>
        <Appear at={seniorAt + 20}>
          <div style={{ padding: '14px 28px', borderRadius: 999, border: `3px solid ${colors.ai}`, background: `${colors.ai}22`, fontSize: 32, fontWeight: 700 }}>AI: fast junior teammate</div>
        </Appear>
      </div>
    </StepScene>
  );
};

const TESTS = ['uploads a photo', 'rejects non-images', 'shows a preview', 'handles a blurry photo'];

/** Scene 9 · Step 6: tests run, one fails, the exact error goes back in, it passes. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const userAt = beat(scene, 'like a real user would');
  const testsAt = beat(scene, 'I also have the agent write');
  const pasteAt = beat(scene, 'I paste the exact error');
  const fixAt = beat(scene, 'Specific errors get');
  const vagueAt = beat(scene, '"It doesn\'t work"');
  return (
    <StepScene scene={scene} step={5}>
      <div style={{ display: 'flex', gap: 60, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 700 }}>
          <Appear at={userAt} style={{ display: 'flex', gap: 16 }}>
            {['Wrong buttons', 'Blurry photo'].map((t) => (
              <div key={t} style={{ padding: '10px 22px', borderRadius: 999, border: `2px solid ${colors.line}`, fontSize: 26, fontWeight: 600, color: colors.muted }}>
                Try: {t}
              </div>
            ))}
          </Appear>
          {TESTS.map((t, i) => {
            const shown = frame >= testsAt + 6 + i * 8;
            const fail = i === 3 && frame < fixAt + 10;
            return (
              <Appear key={t} at={testsAt + i * 8}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 22px', borderRadius: 12, background: colors.bgRaised, border: `2px solid ${shown ? (fail ? colors.warning : colors.success) : colors.line}`, fontFamily: fonts.mono, fontSize: 28 }}>
                  {t}
                  <span style={{ width: 40, height: 40 }}>{shown ? fail ? <CrossMark /> : <CheckMark /> : null}</span>
                </div>
              </Appear>
            );
          })}
        </div>
        <div style={{ width: 900, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <ChatBubble from="user" text="Test failed: preview is undefined in UploadScreen when the photo is blurry." delay={pasteAt} />
          <ChatBubble from="ai" text="Found it: blurry photos skip the preview step. Fixed, and the test passes." delay={fixAt} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ flex: 1 }}>
              <ChatBubble from="user" text={`"It doesn't work."`} delay={vagueAt} dim={frame > vagueAt + 30} />
            </div>
            <Appear at={vagueAt + 10} style={{ fontSize: 90, fontWeight: 700, color: colors.warning }}>
              ?
            </Appear>
          </div>
        </div>
      </div>
    </StepScene>
  );
};
