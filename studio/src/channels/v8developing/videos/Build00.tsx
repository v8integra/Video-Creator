import { SceneTimeline, type ChannelProps } from '../components/SceneTimeline';
import { S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18 } from './b00/ScenesA';
import { S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34 } from './b00/ScenesB';

/** Build-Along #0 · Plan Before You Prompt. */
export const Build00: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline
    id="build-00"
    music="audio/music/build-00.wav"
    channelName={channelName}
    timingKey={timingKey}
    scenes={{ 1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12, 13: S13, 14: S14, 15: S15, 16: S16, 17: S17, 18: S18, 19: S19, 20: S20, 21: S21, 22: S22, 23: S23, 24: S24, 25: S25, 26: S26, 27: S27, 28: S28, 29: S29, 30: S30, 31: S31, 32: S32, 33: S33, 34: S34 }}
    holdLastFrames={10 * 30}
  />
);
