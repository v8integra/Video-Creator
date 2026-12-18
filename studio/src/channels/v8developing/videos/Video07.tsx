import { SceneTimeline, type ChannelProps } from '../components/SceneTimeline';
import { S01, S02, S03, S04, S05, S06, S07 } from './v07/ScenesA';
import { S08, S09, S10, S11, S12, S13, S14 } from './v07/ScenesB';

/** Video 7 · How I'd Become an AI Engineer From Zero (Roadmap) (ElevenLabs clone, re-voiced 2026-12-02, imported by scripts/import-voice.mjs) */
export const Video07: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline
    id="video-07"
    music="audio/music/video-07.wav"
    channelName={channelName}
    timingKey={timingKey}
    scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14 }}
    holdLastFrames={10 * 30}
  />
);
