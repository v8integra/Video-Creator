import { AbsoluteFill } from 'remotion';
import clips from '../../../../public/build/build-01/clips.json';
import { Backdrop } from '../components/Backdrop';
import { beat } from '../components/beats';
import { codeScene, demoScene, kickoffScene, logScene, problemScene, timeSavedScene, type CodeExcerpt, type LogEntry } from '../components/BuildChapters';
import { footageScene, introScene, outroScene, type ClipMeta, type RecScene } from '../components/BuildEpisode';
import { PlanPeek, type PlanSection } from '../components/PlanPeek';
import { SceneTimeline, type ChannelProps, type SceneComponent } from '../components/SceneTimeline';
import code from '../script/build-data/build-01-code.json';
import script from '../script/build-01.json';

const DIR = 'build/build-01';
const PLAN_FILE = 'habit-tracker-plan.md';
const C = clips as ClipMeta;
const EX = code as Record<string, CodeExcerpt>;

export const HABIT_SLICES = ['Project setup', 'Date and streak logic', 'Storage', 'Today view', 'Streaks on cards', 'Habit detail + heatmap', 'Edit and delete', 'Settings', 'Polish', 'Ship'];

/** The habit tracker plan as shown on screen: real headings from habit-tracker-plan.md, condensed. */
const HABIT_PLAN: PlanSection[] = [
  { title: 'Goal', lines: ['Add daily habits, check them off each day,', 'see streaks and a calendar heatmap.', 'Runs in the browser, saves locally.', 'No accounts, no server.'] },
  { title: 'Must have', lines: ['- Add, rename and delete habits (name + color)', '- Check off today with one click; click again to undo', '- Current and best streak for each habit', '- A 12-week calendar heatmap per habit', '- Export and import as a JSON file', '- Light and dark mode, desktop and phone'] },
  { title: 'Not in this version', lines: ['- Accounts, cloud sync or a backend', '- Weekly habits, reminders, notifications', '- Editing days older than 7 days'] },
  { title: 'Data model', lines: ['- One localStorage key: habit-tracker:v1', '- Dates are local "YYYY-MM-DD" strings', '- Broken data: start fresh, show a notice'] },
  { title: 'Streak rules', lines: ['- Count back from today, or from yesterday', '  if today is not done yet', '- Days before createdAt never count', '- Duplicate dates are ignored'] },
  { title: 'Build slices', lines: ['1. Project setup   2. Date and streak logic', '3. Storage   4. Today view   5. Streaks on cards', '6. Habit detail + heatmap   7. Edit and delete', '8. Settings   9. Polish   10. Ship'] },
];

type Scene01 = Omit<RecScene, 'slice'> & {
  slice: number | string;
  type: 'intro' | 'demo' | 'plan' | 'footage' | 'kickoff' | 'code' | 'problem' | 'log' | 'time' | 'outro';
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
  lesson?: string;
  lessonPhrase?: string;
  log?: LogEntry;
};

const PlanScene: SceneComponent = ({ scene }) => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <PlanPeek
        file={PLAN_FILE}
        sections={HABIT_PLAN}
        width={1300}
        height={820}
        focus={[
          { section: 'Must have', at: beat(scene, 'what the app must do') },
          { section: 'Not in this version', at: beat(scene, "what's left out") },
          { section: 'Data model', at: beat(scene, 'how the data') },
          { section: 'Streak rules', at: beat(scene, 'the exact rules') },
          { section: 'Build slices', at: beat(scene, 'and ten slices') },
        ]}
      />
    </AbsoluteFill>
  </Backdrop>
);

// Real time per slice (minutes, from commit times in the recording; slice 1 includes the plan review,
// slice 3 includes 3b) and hand-coding estimates (hours) for a developer who knows React and TypeScript.
const TIMES = [
  { slice: 1, title: 'Setup + plan review', realMin: 8.5, handLow: 0.5, handHigh: 1 },
  { slice: 2, title: 'Dates and streaks', realMin: 5.8, handLow: 2, handHigh: 4 },
  { slice: 3, title: 'Storage + 3b', realMin: 5.8, handLow: 2, handHigh: 3 },
  { slice: 4, title: 'Today view', realMin: 10.5, handLow: 4, handHigh: 6 },
  { slice: 5, title: 'Streaks on cards', realMin: 6.6, handLow: 0.5, handHigh: 1 },
  { slice: 6, title: 'Detail + heatmap', realMin: 8.9, handLow: 4, handHigh: 6 },
  { slice: 7, title: 'Edit and delete', realMin: 6.0, handLow: 2, handHigh: 3 },
  { slice: 8, title: 'Settings', realMin: 9.6, handLow: 3, handHigh: 5 },
  { slice: 9, title: 'Polish', realMin: 7.7, handLow: 2, handHigh: 4 },
  { slice: 10, title: 'Ship', realMin: 4.0, handLow: 1, handHigh: 2 },
];

const scenes: Record<number, SceneComponent> = {};
for (const s of script.scenes as Scene01[]) {
  switch (s.type) {
    case 'intro':
      scenes[s.n] = introScene('Building a Habit Tracker', 'with Claude Code · 10 slices · the real recording', `${DIR}/app-still.png`, { text: 'Claude writes the code · I make the calls', phrase: 'I make the decisions' });
      break;
    case 'demo':
      scenes[s.n] = demoScene(String(s.n), C, DIR, 'What we’re building');
      break;
    case 'plan':
      scenes[s.n] = PlanScene;
      break;
    case 'footage':
      scenes[s.n] = footageScene({ ...s, slice: Number(s.slice) } as RecScene, C, DIR, HABIT_SLICES);
      break;
    case 'kickoff': {
      const title = typeof s.slice === 'number' ? HABIT_SLICES[s.slice - 1] : 'Back up broken data';
      scenes[s.n] = kickoffScene(s.slice, title, s.planLine!, s.files!, s.filesPhrase!, { planFile: PLAN_FILE, section: s.section, total: typeof s.slice === 'number' ? 10 : undefined });
      break;
    }
    case 'code':
      scenes[s.n] = codeScene(s.slice, EX[s.codeKey!], { text: s.note!, phrase: s.notePhrase! });
      break;
    case 'problem':
      scenes[s.n] = problemScene(s.slice === 0 ? 'Plan review' : s.slice, s.problem!, s.fix!, s.fixPhrase!, s.fixWho!);
      break;
    case 'log':
      scenes[s.n] = logScene(s.log!, s.glowPhrase!, s.hash!, { lesson: s.lesson, lessonPhrase: s.lessonPhrase, numbered: false });
      break;
    case 'time':
      scenes[s.n] = timeSavedScene(TIMES, 'seventy-three minutes');
      break;
    case 'outro':
      scenes[s.n] = outroScene(
        [
          { value: '10', label: 'slices', phrase: 'ten slices' },
          { value: '243', label: 'tests passing', phrase: 'two hundred forty-three tests' },
          { value: '10', label: 'problems fixed', phrase: 'ten problems' },
        ],
        { phrase: 'Claude did the typing' },
      );
      break;
  }
}

/** Build-Along #1: the Habit Tracker, from the real recording, in the chaptered format. */
export const Build01: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline id="build-01" channelName={channelName} timingKey={timingKey} scenes={scenes} holdLastFrames={300} music="audio/music/build-01.wav" />
);
