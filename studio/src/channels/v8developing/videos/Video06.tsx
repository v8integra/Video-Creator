import { SceneTimeline, type ChannelProps } from '../components/SceneTimeline';
import { S01, S02, S03, S04, S05, S06, S07 } from './v06/ScenesA';
import { S08, S09, S10, S11, S12, S13, S14 } from './v06/ScenesB';

/** Video 6 · Unit Tests vs Evals: How to Test Something That Changes Its Answers. */
export const Video06: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline
    id="video-06"
    music="audio/music/video-06.wav"
    channelName={channelName}
    timingKey={timingKey}
    scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14 }}
    holdLastFrames={10 * 30}
  />
);
