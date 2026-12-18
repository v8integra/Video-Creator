import { SceneTimeline, type ChannelProps } from '../components/SceneTimeline';
import { S01, S02, S03, S04, S05, S06 } from './v16/ScenesA';
import { S07, S08, S09, S10, S11 } from './v16/ScenesB';

/** Video 16 · What AI Actually Changes About a Software Engineer's Job (ElevenLabs clone, imported by scripts/import-voice.mjs) */
export const Video16: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline
    id="video-16"
    music="audio/music/video-16.wav"
    channelName={channelName}
    timingKey={timingKey}
    scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11 }}
    holdLastFrames={10 * 30}
  />
);
