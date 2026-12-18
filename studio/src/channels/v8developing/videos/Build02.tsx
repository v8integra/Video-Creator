import { AbsoluteFill, useCurrentFrame } from 'remotion';
import clips from '../../../../public/build/build-02/clips.json';
import { Appear, ramp } from '../components/Appear';
import { Backdrop } from '../components/Backdrop';
import { beat } from '../components/beats';
import { codeScene, demoScene, kickoffScene, logScene, problemScene, timeSavedScene, type CodeExcerpt, type LogEntry } from '../components/BuildChapters';
import { footageScene, introScene, outroScene, type ClipMeta, type RecScene } from '../components/BuildEpisode';
import { PlanPeek, type PlanSection } from '../components/PlanPeek';
import { SceneTimeline, type ChannelProps, type SceneComponent } from '../components/SceneTimeline';
import code from '../script/build-data/build-02-code.json';
import script from '../script/build-02.json';
import { colors, fonts, type } from '../theme';

const DIR = 'build/build-02';
const PLAN_FILE = 'snake-with-power-ups-plan.md';
const C = clips as ClipMeta;
const EX = code as Record<string, CodeExcerpt>;

export const SNAKE_SLICES = ['Project setup', 'Core game logic', 'Playable game', 'Scoring and difficulty', 'Power-up logic', 'Power-ups on screen', 'High scores', 'Phone controls', 'Polish', 'Ship'];
const CHANGE_TITLES: Record<string, string> = { '8b': 'Phone pause button', '10b': 'Phone hints', '10c': 'Phone Ready hint', '10d': 'Engineering document' };
const titleOf = (slice: number | string) => (typeof slice === 'number' ? SNAKE_SLICES[slice - 1] : CHANGE_TITLES[slice]);

/** The snake plan as shown on screen: real headings from snake-with-power-ups-plan.md, condensed. */
const SNAKE_PLAN: PlanSection[] = [
  { title: 'Goal', lines: ['A classic snake game in the browser, with three', 'power-ups, walls that appear as you improve,', 'and a local high-score table. No server.'] },
  { title: 'Must have', lines: ['- 20 × 20 grid; arrow keys turn the snake', '- Food scores 10; walls or yourself end the game', '- Speeds up every 5 food; walls appear at 100', '- Boost, Slow-mo and Shrink power-ups', '- Top 5 high scores; phone controls; dark mode'] },
  { title: 'Not in this version', lines: ['- Sound, online leaderboards, accounts', '- More wall layouts, skins, two players'] },
  { title: 'Movement rules', lines: ['- A turn straight back into the neck is ignored', '- Up to 2 turns queue between ticks', '- Following your tail is allowed, unless growing', '- No wrap-around at the edges'] },
  { title: 'Food and power-up rules', lines: ['- Spawn only on free cells; a full board wins', '- Boost: 1.5× speed, 20 points per food', '- Shrink: up to 3 off the tail, never below 3', '- Time counts in ticks, so pausing stops timers'] },
  { title: 'Build slices', lines: ['1. Setup   2. Core logic   3. Playable game', '4. Scoring   5. Power-up logic   6. On screen', '7. High scores   8. Phone   9. Polish   10. Ship'] },
];

type Scene02 = Omit<RecScene, 'slice'> & {
  slice: number | string;
  type: 'intro' | 'demo' | 'plan' | 'footage' | 'kickoff' | 'code' | 'problem' | 'log' | 'doc' | 'docnote' | 'time' | 'outro';
  planLine?: string;
  files?: string[];
  filesPhrase?: string;
  section?: string;
  note?: string;
  notePhrase?: string;
  codeKey?: string;
  problem?: string;
  fix?: string;
  fixPhrase?: string;
  fixWho?: 'me' | 'claude';
  hash?: string;
  glowPhrase?: string;
  log?: LogEntry;
};

const PlanScene: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <PlanPeek
        file={PLAN_FILE}
        sections={SNAKE_PLAN}
        width={1300}
        height={820}
        focus={[
          { section: 'Must have', at: beat(scene, 'what the game must do') },
          { section: 'Not in this version', at: beat(scene, "what's left out") },
          { section: 'Movement rules', at: beat(scene, 'how the snake turns') },
          { section: 'Food and power-up rules', at: beat(scene, 'how the power-ups count') },
          { section: 'Build slices', at: beat(scene, 'Then ten slices') },
        ]}
      />
    </AbsoluteFill>
  </Backdrop>
);

const TOC = ['Overview', 'Tech stack and constraints', 'Project layout', 'Architecture', 'Data model', 'Game rules and tick order', 'Module reference: game core', 'Module reference: browser shell', 'Page structure and styling', 'Accessibility', 'Testing', 'Build and deploy', 'Change history', 'Troubleshooting guide', 'Design decisions and trade-offs', 'Recreating the app step by step', 'Known limitations and future work'];
const HISTORY = [
  ['slice-2', '152a95f', 'Core game logic', 'step(), turn queue, collisions'],
  ['slice-3', 'f6cc2ca', 'Playable game', 'Fixed-timestep loop, canvas'],
  ['slice-5', '7396628', 'Power-up logic', 'Spawn, expiry, effect timers'],
  ['slice-8b', '099e91c', 'Phone pause button', 'Pause/Resume in the pad'],
  ['slice-10c', 'cafac4b', 'Phone Ready hint', '"Tap to start" on phones'],
];
const TROUBLE = [
  ['Snake dies when following its own tail', 'step.ts', 'slice-2'],
  ['Game runs faster on a high-refresh monitor', 'loop.ts', 'slice-3'],
  ['Pausing shortens Boost or Slow-mo', 'powerups.ts', 'slice-5'],
  ['Blank page after deploy', "base: './', Pages source", 'slice-10'],
];

/** The engineering document: its contents, the change history, and the troubleshooting guide. */
const DocScene: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const lit: [number[], number][] = [
    [[4], beat(scene, 'How the game is put together')],
    [[7, 8], beat(scene, 'every module')],
    [[6], beat(scene, 'the exact order')],
    [[13], beat(scene, 'A change history')],
    [[14], beat(scene, 'And a troubleshooting guide')],
  ];
  const histAt = beat(scene, 'A change history');
  const troubleAt = beat(scene, 'And a troubleshooting guide');
  const rowAt = beat(scene, 'like the snake dying');
  const pointAt = beat(scene, 'it points to the file');
  const current = [...lit].reverse().find(([, at]) => frame >= at)?.[0] ?? [];
  const showTrouble = frame >= troubleAt;
  const cell = { padding: '10px 14px', borderTop: `1px solid ${colors.line}` } as const;
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', gap: 50, alignItems: 'center' }}>
        <div style={{ width: 560, borderRadius: 20, overflow: 'hidden', border: `3px solid ${colors.success}`, background: '#0E1428' }}>
          <div style={{ padding: '14px 22px', background: colors.bgRaised, fontFamily: fonts.mono, fontSize: 24, color: colors.muted }}>docs/ENGINEERING.md</div>
          <div style={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {TOC.map((t, i) => {
              const on = current.includes(i + 1);
              return (
                <div key={t} style={{ fontSize: 25, padding: '3px 10px', borderRadius: 8, background: on ? `${colors.human}33` : 'transparent', color: on ? colors.text : colors.muted, fontWeight: on ? 800 : 500 }}>
                  {i + 1}. {t}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ flex: 1, position: 'relative', height: 800 }}>
          <Appear at={0}>
            <div style={{ fontSize: type.title, fontWeight: 700, lineHeight: 1.05 }}>The engineering document</div>
            <div style={{ fontSize: 30, color: colors.muted, marginTop: 8 }}>692 lines · 17 sections · written by Claude, checked against the code</div>
          </Appear>
          <div style={{ position: 'absolute', top: 190, left: 0, right: 0, opacity: ramp(frame, histAt, 10) * (showTrouble ? 0 : 1) }}>
            <div style={{ fontSize: 34, fontWeight: 800, marginBottom: 12, color: colors.human }}>13. Change history</div>
            <div style={{ display: 'grid', gridTemplateColumns: '170px 150px 290px 1fr', fontSize: 24, fontFamily: fonts.mono, background: colors.bgRaised, borderRadius: 14, overflow: 'hidden' }}>
              {['Tag', 'Commit', 'Slice', 'What it added'].map((h) => (
                <div key={h} style={{ padding: '10px 14px', fontFamily: fonts.sans, fontWeight: 800 }}>{h}</div>
              ))}
              {HISTORY.flatMap((r) => r.map((c, j) => <div key={r[0] + j} style={{ ...cell, fontFamily: j >= 2 ? fonts.sans : fonts.mono }}>{c}</div>))}
            </div>
          </div>
          <div style={{ position: 'absolute', top: 190, left: 0, right: 0, opacity: ramp(frame, troubleAt, 10) }}>
            <div style={{ fontSize: 34, fontWeight: 800, marginBottom: 12, color: colors.human }}>14. Troubleshooting guide</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px 170px', fontSize: 26, background: colors.bgRaised, borderRadius: 14, overflow: 'hidden' }}>
              {['Symptom', 'Look at first', 'Introduced in'].map((h) => (
                <div key={h} style={{ padding: '10px 14px', fontWeight: 800 }}>{h}</div>
              ))}
              {TROUBLE.flatMap((r, i) =>
                r.map((c, j) => {
                  const hit = i === 0 && frame >= rowAt;
                  const glow = hit && j > 0 && frame >= pointAt;
                  return (
                    <div key={r[0] + j} style={{ ...cell, fontFamily: j > 0 ? fonts.mono : fonts.sans, fontSize: j > 0 ? 24 : 26, background: hit ? `${colors.human}${glow ? '44' : '22'}` : 'transparent', fontWeight: hit ? 700 : 400 }}>
                      {c}
                    </div>
                  );
                }),
              )}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** "Every build ends with one of these." */
const DocNote: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <Appear at={0}>
        <div style={{ width: 300, padding: 30, borderRadius: 20, background: '#F8FAFC', display: 'flex', flexDirection: 'column', gap: 12, rotate: '-3deg' }}>
          <div style={{ fontFamily: fonts.mono, fontSize: 22, color: '#475569', fontWeight: 700 }}>ENGINEERING.md</div>
          {[85, 60, 90, 70, 80, 55].map((w, i) => (
            <div key={i} style={{ height: 12, width: `${w}%`, borderRadius: 6, background: i % 3 === 0 ? '#3DDC97' : '#CBD5E1' }} />
          ))}
        </div>
      </Appear>
      <Appear at={8} style={{ fontSize: 64, fontWeight: 800, textAlign: 'center', lineHeight: 1.15 }}>
        Every build from now on
        <br />
        ends with <span style={{ color: colors.success }}>an engineering document</span>
      </Appear>
    </AbsoluteFill>
  </Backdrop>
);

// Real time per part (minutes, between checkpoint commits; slice 1 includes the setup check, 8 includes 8b,
// 10 includes 10b–10d) and hand-coding estimates (hours) from the build log. The 10d document has no
// checkpoint entry, so its 3–6 h is my own estimate.
const TIMES = [
  { slice: 1, title: 'Setup', realMin: 6.2, handLow: 0.25, handHigh: 0.5 },
  { slice: 2, title: 'Core logic', realMin: 5.1, handLow: 2, handHigh: 3 },
  { slice: 3, title: 'Playable game', realMin: 6.5, handLow: 2, handHigh: 3 },
  { slice: 4, title: 'Scoring', realMin: 4.6, handLow: 1, handHigh: 2 },
  { slice: 5, title: 'Power-up logic', realMin: 6.7, handLow: 2, handHigh: 3 },
  { slice: 6, title: 'Power-ups on screen', realMin: 5.8, handLow: 1, handHigh: 2 },
  { slice: 7, title: 'High scores', realMin: 9.5, handLow: 2, handHigh: 3 },
  { slice: 8, title: 'Phone + 8b', realMin: 13.6, handLow: 2.33, handHigh: 3.67 },
  { slice: 9, title: 'Polish', realMin: 6.8, handLow: 1.5, handHigh: 2.5 },
  { slice: 10, title: 'Ship + doc', realMin: 24.8, handLow: 3.67, handHigh: 7.25 },
];

const scenes: Record<number, SceneComponent> = {};
for (const s of script.scenes as Scene02[]) {
  const sliceNum = typeof s.slice === 'number' ? s.slice : parseInt(s.slice, 10);
  switch (s.type) {
    case 'intro':
      scenes[s.n] = introScene('Building a Snake Game', 'with Claude Code · 10 slices · the real recording', `${DIR}/app-still.png`, { text: 'Claude writes the code · I make the calls', phrase: 'I make the decisions' });
      break;
    case 'demo':
      scenes[s.n] = demoScene(String(s.n), C, DIR, 'What we’re building');
      break;
    case 'plan':
      scenes[s.n] = PlanScene;
      break;
    case 'footage':
      scenes[s.n] = footageScene({ ...s, slice: sliceNum } as RecScene, C, DIR, SNAKE_SLICES);
      break;
    case 'kickoff':
      scenes[s.n] = kickoffScene(s.slice, titleOf(s.slice), s.planLine!, s.files!, s.filesPhrase!, { planFile: PLAN_FILE, section: s.section, total: typeof s.slice === 'number' ? 10 : undefined });
      break;
    case 'code':
      scenes[s.n] = codeScene(s.slice, EX[s.codeKey!], { text: s.note!, phrase: s.notePhrase! });
      break;
    case 'problem':
      scenes[s.n] = problemScene(s.slice === 0 ? 'Setup' : s.slice, s.problem!, s.fix!, s.fixPhrase!, s.fixWho!);
      break;
    case 'log':
      scenes[s.n] = logScene(s.log!, s.glowPhrase!, s.hash!, { numbered: false });
      break;
    case 'doc':
      scenes[s.n] = DocScene;
      break;
    case 'docnote':
      scenes[s.n] = DocNote;
      break;
    case 'time':
      scenes[s.n] = timeSavedScene(TIMES, 'about ninety minutes', 'TypeScript and canvas games');
      break;
    case 'outro':
      scenes[s.n] = outroScene(
        [
          { value: '10', label: 'slices', phrase: 'ten slices' },
          { value: '127', label: 'tests passing', phrase: 'a hundred and twenty-seven tests' },
          { value: '4', label: 'plan changes', phrase: 'four plan changes' },
        ],
        { phrase: 'Claude did the typing' },
      );
      break;
  }
}

/** Build-Along #2: Snake With Power-Ups, from the real recording, in the chaptered format. */
export const Build02: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline id="build-02" channelName={channelName} timingKey={timingKey} scenes={scenes} holdLastFrames={300} music="audio/music/build-02.wav" />
);
