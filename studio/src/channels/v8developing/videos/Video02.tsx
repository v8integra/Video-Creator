import { SceneTimeline, type ChannelProps } from '../components/SceneTimeline';
import { S01, S02, S03, S04, S05, S06, S07, S08, S09 } from './v02/ScenesA';
import { S10, S11, S12, S13, S14, S15, S16, S17 } from './v02/ScenesB';

/** Video 2 · How I Build Apps With AI Tools (The Real Workflow). */
export const Video02: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline
    id="video-02"
    music="audio/music/video-02.wav"
    channelName={channelName}
    timingKey={timingKey}
    scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14, 15: S15, 16: S16, 17: S17 }}
    holdLastFrames={10 * 30}
  />
);
