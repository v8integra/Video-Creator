import { AbsoluteFill, useCurrentFrame } from 'remotion';
import clips from '../../../../public/build/build-03/clips.json';
import { Appear, ramp } from '../components/Appear';
import { Backdrop } from '../components/Backdrop';
import { beat } from '../components/beats';
import { codeScene, demoScene, kickoffScene, logScene, problemScene, timeSavedScene, type CodeExcerpt, type LogEntry } from '../components/BuildChapters';
import { footageScene, introScene, outroScene, type ClipMeta, type RecScene } from '../components/BuildEpisode';
import { PlanPeek, type PlanSection } from '../components/PlanPeek';
import { SceneTimeline, type ChannelProps, type SceneComponent } from '../components/SceneTimeline';
import code from '../script/build-data/build-03-code.json';
import script from '../script/build-03.json';
import { colors, fonts, type } from '../theme';

const DIR = 'build/build-03';
const PLAN_FILE = 'expense-splitter-plan.md';
const C = clips as ClipMeta;
const EX = code as Record<string, CodeExcerpt>;

export const EXPENSE_SLICES = ['Project setup', 'Money and split logic', 'Balances and settle-up logic', 'Storage', 'Groups and members', 'Add expense (equal split)', 'Exact and percent splits', 'Balances and settle up', 'Settings', 'Polish', 'Ship', 'Engineering document'];
const CHANGE_TITLES: Record<string, string> = { '6b': 'Currency symbol without digits' };
const titleOf = (slice: number | string) => (typeof slice === 'number' ? EXPENSE_SLICES[slice - 1] : CHANGE_TITLES[slice]);

/** The expense plan as shown on screen: real headings from expense-splitter-plan.md, condensed. */
const PLAN: PlanSection[] = [
  { title: 'Goal', lines: ['A group adds shared expenses, picks how each', 'one is split, and sees who owes whom, with the', 'fewest payments to settle up. No server.'] },
  { title: 'Must have', lines: ['- Groups with 2–20 members', '- Expenses split equally, by exact amounts, or by %', '- Balances and suggested settle-up payments', '- Record payments; export and import a backup', '- Phone and desktop; light and dark mode'] },
  { title: 'Not in this version', lines: ['- Accounts, sync, sharing a group link', '- More than one currency per group', '- Receipt scanning, recurring expenses, charts'] },
  { title: 'Data model', lines: ['- Amounts are whole cents, never decimal dollars', '- One localStorage key: expense-splitter:v1', '- currency: display symbol only, e.g. "$"'] },
  { title: 'Money and split rules', lines: ['- $10.00 three ways = 334, 333, 333 cents', '- Percent: leftover cents to biggest remainders', '- All balances in a group add up to exactly 0', '- Settle up: at most (members − 1) payments'] },
  { title: 'Build slices', lines: ['1. Setup  2. Money  3. Balances  4. Storage', '5. Groups  6. Add expense  7. Exact and percent', '8. Settle up  9. Settings  10. Polish', '11. Ship  12. Engineering document'] },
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
        sections={PLAN}
        width={1300}
        height={820}
        focus={[
          { section: 'Must have', at: beat(scene, 'what the app must do') },
          { section: 'Not in this version', at: beat(scene, "what's left out") },
          { section: 'Data model', at: beat(scene, 'how the data is stored') },
          { section: 'Money and split rules', at: beat(scene, 'the exact money rules') },
          { section: 'Build slices', at: beat(scene, 'And slice twelve') },
        ]}
      />
    </AbsoluteFill>
  </Backdrop>
);

const TOC = ['Overview', 'Tech stack and constraints', 'Project layout', 'Architecture', 'Data model', 'Money rules, in order', 'Module reference: logic', 'Module reference: app shell', 'Styling', 'Accessibility', 'Testing', 'Build and deploy', 'Change history', 'Troubleshooting guide', 'Design decisions and trade-offs', 'Recreating the app step by step', 'Known limitations and future work'];
const HISTORY = [
  ['slice-2', 'f460e72', 'Money and split logic', 'parse, format, splits'],
  ['slice-3', 'd9146b4', 'Balances, settle-up', 'computeBalances, settleUp'],
  ['slice-6', '3df2fa3', 'Add expense', 'Form, preview, list, tabs'],
  ['slice-6b', '1b7c55b', 'Currency without digits', 'validateCurrency'],
  ['slice-11', 'c34ed96', 'Ship', 'Pages workflow, README'],
];
const TROUBLE = [
  ['Totals look concatenated ($150025.00)', 'validateCurrency', 'slice-6b'],
  ["Shares don't add up to the total", 'splits.ts', 'slice-2'],
  ["Balances don't sum to 0", 'computeBalances', 'slice-3'],
  ['Import refuses a file that looks fine', 'parseBackup', 'slice-9'],
];

/** The engineering document: its contents, the change history, and the troubleshooting guide. */
const DocScene: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const lit: [number[], number][] = [
    [[4], beat(scene, 'How the app is put together')],
    [[6], beat(scene, 'the money rules')],
    [[7, 8], beat(scene, 'and every module')],
    [[13], beat(scene, 'A change history')],
    [[14], beat(scene, 'And a troubleshooting guide')],
  ];
  const histAt = beat(scene, 'A change history');
  const troubleAt = beat(scene, 'And a troubleshooting guide');
  const rowAt = beat(scene, 'Look at this row');
  const pointAt = beat(scene, 'check the currency symbol');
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
            <div style={{ fontSize: 30, color: colors.muted, marginTop: 8 }}>566 lines · 17 sections · 51 signatures checked by a script</div>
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

// Real time per part (minutes, between checkpoint commits; slice 1 includes the setup commit) and
// hand-coding estimates (hours), all from the build log's own "Hand-coding estimate" lines.
const TIMES = [
  { slice: 1, title: 'Setup', realMin: 8.3, handLow: 0.25, handHigh: 0.5 },
  { slice: 2, title: 'Money + splits', realMin: 4.3, handLow: 2, handHigh: 3 },
  { slice: 3, title: 'Balances + storage', realMin: 9.1, handLow: 3, handHigh: 5 },
  { slice: 5, title: 'Groups and members', realMin: 13.3, handLow: 4, handHigh: 6 },
  { slice: 6, title: 'Add expense + 6b', realMin: 21.1, handLow: 3.5, handHigh: 6 },
  { slice: 7, title: 'Exact and percent', realMin: 10.8, handLow: 4, handHigh: 6 },
  { slice: 8, title: 'Settle up', realMin: 7.1, handLow: 2, handHigh: 3 },
  { slice: 9, title: 'Settings', realMin: 7.0, handLow: 1.5, handHigh: 2.5 },
  { slice: 10, title: 'Polish', realMin: 5.7, handLow: 2, handHigh: 4 },
  { slice: 11, title: 'Ship + doc', realMin: 10.6, handLow: 4, handHigh: 6.5 },
];

const scenes: Record<number, SceneComponent> = {};
for (const s of script.scenes as Scene02[]) {
  const sliceNum = typeof s.slice === 'number' ? s.slice : parseInt(s.slice, 10);
  switch (s.type) {
    case 'intro':
      scenes[s.n] = introScene('Building an Expense Splitter', 'with Claude Code · 12 slices · the real recording', `${DIR}/app-still.png`, { text: 'Claude writes the code · I make the calls', phrase: 'I make the decisions' });
      break;
    case 'demo':
      scenes[s.n] = demoScene(String(s.n), C, DIR, 'What we’re building');
      break;
    case 'plan':
      scenes[s.n] = PlanScene;
      break;
    case 'footage':
      scenes[s.n] = footageScene({ ...s, slice: sliceNum } as RecScene, C, DIR, EXPENSE_SLICES);
      break;
    case 'kickoff':
      scenes[s.n] = kickoffScene(s.slice, titleOf(s.slice), s.planLine!, s.files!, s.filesPhrase!, { planFile: PLAN_FILE, section: s.section, total: typeof s.slice === 'number' ? 12 : undefined });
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
      scenes[s.n] = timeSavedScene(TIMES, 'about ninety-seven minutes', 'React and TypeScript');
      break;
    case 'outro':
      scenes[s.n] = outroScene(
        [
          { value: '12', label: 'slices', phrase: 'twelve slices' },
          { value: '1', label: 'bug I found', phrase: 'one bug I found' },
          { value: '219', label: 'tests passing', phrase: 'two hundred nineteen tests' },
        ],
        { phrase: 'Claude did the typing' },
      );
      break;
  }
}

/** Build-Along #3: Expense Splitter, from the real recording, in the chaptered format. */
export const Build03: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline id="build-03" channelName={channelName} timingKey={timingKey} scenes={scenes} holdLastFrames={300} music="audio/music/build-03.wav" />
);
