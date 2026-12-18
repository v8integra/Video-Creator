import clips from '../../../../public/build/build-rec/clips.json';
import { footageScene, introScene, outroScene, type ClipMeta, type RecScene } from '../components/BuildEpisode';
import { SceneTimeline, type ChannelProps, type SceneComponent } from '../components/SceneTimeline';
import script from '../script/build-rec.json';
import { SLICE_TITLES } from './bt/tipPlan';

const DIR = 'build/build-rec';
const scenes: Record<number, SceneComponent> = {};
for (const s of script.scenes as RecScene[]) {
  if (s.footage) scenes[s.n] = footageScene(s, clips as ClipMeta, DIR, SLICE_TITLES);
}
scenes[1] = introScene('Build-along format test', 'Tip Calculator · the real recording · 6 slices', `${DIR}/app-still.png`, {
  text: 'Recorded start to finish · the speed is always on screen',
  phrase: 'Everything',
});
scenes[24] = outroScene(
  [
    { value: '6', label: 'slices', phrase: 'six slices' },
    { value: '34', label: 'tests passing', phrase: 'thirty-four tests' },
    { value: '24 min', label: 'of real time', phrase: 'about twenty-four' },
  ],
  { phrase: 'Claude did the typing' },
);

/** Build-along test episode, made from the real recording of the Tip Calculator build. */
export const BuildRec: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline id="build-rec" channelName={channelName} timingKey={timingKey} scenes={scenes} music="audio/music/build-rec.wav" />
);
