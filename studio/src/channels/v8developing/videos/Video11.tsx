import { SceneTimeline, type ChannelProps } from '../components/SceneTimeline';
import { S01, S02, S03, S04, S05, S06, S07 } from './v11/ScenesA';
import { S08, S09, S10, S11, S12, S13 } from './v11/ScenesB';

/** Video 11 · Software Engineer to AI Engineer: What Transfers and What's New (ElevenLabs clone, imported by scripts/import-voice.mjs) */
export const Video11: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline
    id="video-11"
    music="audio/music/video-11.wav"
    channelName={channelName}
    timingKey={timingKey}
    scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13 }}
    holdLastFrames={10 * 30}
  />
);
