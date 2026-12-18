import clips from '../../../../public/build/build-rec2/clips.json';
import { codeScene, demoScene, kickoffScene, logScene, problemScene, timeSavedScene, type CodeExcerpt, type LogEntry } from '../components/BuildChapters';
import { footageScene, introScene, outroScene, type ClipMeta, type RecScene } from '../components/BuildEpisode';
import { PlanPeek } from '../components/PlanPeek';
import { Backdrop } from '../components/Backdrop';
import { beat } from '../components/beats';
import { SceneTimeline, type ChannelProps, type SceneComponent } from '../components/SceneTimeline';
import code from '../script/build-data/build-rec2-code.json';
import script from '../script/build-rec2.json';
import { AbsoluteFill } from 'remotion';
import { SLICE_TITLES, TIP_PLAN } from './bt/tipPlan';

const DIR = 'build/build-rec2';
const C = clips as ClipMeta;
const EX = code as Record<string, CodeExcerpt>;

type Rec2Scene = RecScene & {
  type: 'intro' | 'demo' | 'plan' | 'footage' | 'kickoff' | 'code' | 'problem' | 'log' | 'time' | 'outro';
  planLine?: string;
  files?: string[];
  filesPhrase?: string;
  note?: string;
  notePhrase?: string;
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
        file="tip-calculator-plan.md"
        sections={TIP_PLAN}
        width={1300}
        height={820}
        focus={[
          { section: 'Must have', at: beat(scene, 'lists the features') },
          { section: 'Not in this version', at: beat(scene, "what's left out") },
          { section: 'Tricky rules: money', at: beat(scene, 'the money rules') },
          { section: 'Build slices', at: beat(scene, 'and six slices') },
        ]}
      />
    </AbsoluteFill>
  </Backdrop>
);

// Real build time per slice (minutes, from the recording) and hand-coding estimates (hours).
const TIMES = [
  { slice: 1, title: 'Setup', realMin: 2.6, handLow: 0.25, handHigh: 0.5 },
  { slice: 2, title: 'Math + tests', realMin: 2.6, handLow: 1.5, handHigh: 2.5 },
  { slice: 3, title: 'Input form', realMin: 4.1, handLow: 1, handHigh: 1.5 },
  { slice: 4, title: 'Results view', realMin: 3.2, handLow: 0.75, handHigh: 1.5 },
  { slice: 5, title: 'Rounding up', realMin: 3.1, handLow: 0.5, handHigh: 1 },
  { slice: 6, title: 'Polish and ship', realMin: 4.9, handLow: 0.75, handHigh: 1.25 },
];

const buildScenes = (header: boolean): Record<number, SceneComponent> => {
const scenes: Record<number, SceneComponent> = {};
for (const s of script.scenes as Rec2Scene[]) {
  switch (s.type) {
    case 'intro':
      scenes[s.n] = introScene('Building a Tip Calculator', 'with Claude Code · 6 slices · the real recording', `build/build-rec/app-still.png`, { text: 'Claude writes the code · I make the calls', phrase: 'I make the decisions' });
      break;
    case 'demo':
      scenes[s.n] = demoScene(String(s.n), C, DIR, 'What we’re building');
      break;
    case 'plan':
      scenes[s.n] = PlanScene;
      break;
    case 'footage':
      scenes[s.n] = footageScene(s, C, DIR, SLICE_TITLES, { header });
      break;
    case 'kickoff':
      scenes[s.n] = kickoffScene(s.slice, SLICE_TITLES[s.slice - 1], s.planLine!, s.files!, s.filesPhrase!);
      break;
    case 'code':
      scenes[s.n] = codeScene(s.slice, EX[String(s.slice)], { text: s.note!, phrase: s.notePhrase! });
      break;
    case 'problem':
      scenes[s.n] = problemScene(s.slice, s.problem!, s.fix!, s.fixPhrase!, s.fixWho!);
      break;
    case 'log':
      scenes[s.n] = logScene(s.log!, s.glowPhrase!, s.hash!);
      break;
    case 'time':
      scenes[s.n] = timeSavedScene(TIMES, 'about twenty minutes');
      break;
    case 'outro':
      scenes[s.n] = outroScene(
        [
          { value: '6', label: 'slices', phrase: 'six slices' },
          { value: '34', label: 'tests passing', phrase: 'thirty-four tests' },
          { value: '6', label: 'problems fixed', phrase: 'six problems' },
        ],
        { phrase: 'Claude did the typing' },
      );
      break;
  }
}
return scenes;
};
const plain = buildScenes(false);
const withHeader = buildScenes(true);

/** Chaptered build-along rough cut: the Tip Calculator, recut in the v2 format. */
export const BuildRec2: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline id="build-rec2" channelName={channelName} timingKey={timingKey} scenes={plain} music="audio/music/build-rec2.wav" />
);

/** The same cut, with a "Slice N of 6" header on every footage scene. */
export const BuildRec2Header: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline id="build-rec2" channelName={channelName} timingKey={timingKey} scenes={withHeader} music="audio/music/build-rec2.wav" />
);
