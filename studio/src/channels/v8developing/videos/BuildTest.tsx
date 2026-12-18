import { SceneTimeline, type ChannelProps } from '../components/SceneTimeline';
import { S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15 } from './bt/Scenes';

/** Build-along test episode · Tip Calculator, recapped from the real build. */
export const BuildTest: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline
    id="build-test"
    music="audio/music/build-test.wav"
    channelName={channelName}
    timingKey={timingKey}
    scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14, 15: S15 }}
    holdLastFrames={10 * 30}
  />
);
