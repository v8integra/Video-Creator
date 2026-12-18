import { SceneTimeline, type ChannelProps } from '../../components/SceneTimeline';
import { S01, S02, S03, S04, S05, S06, S07, S08 } from './ScenesA';
import { S09, S10, S11, S12, S13, S14, S15 } from './ScenesB';
import { S16, S17, S18, S19, S20, S21, S22, S23, S24, S25 } from './ScenesC';
import { S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38 } from './ScenesD';
import { S39, S40, S41, S42, S43, S44, S45, S46, S47, S48, S49 } from './ScenesE';

/** Special-Agents · AI Agents From Zero: Build One in 100 Lines (voice-bench clone, imported by scripts/import-voice.mjs). Violet accent. */
export const VideoAgents: React.FC<ChannelProps> = ({ channelName, timingKey }) => (
  <SceneTimeline
    id="special-agents"
    music="audio/music/special-agents.wav"
    channelName={channelName}
    timingKey={timingKey}
    scenes={{
      1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06, 7: S07, 8: S08, 9: S09, 10: S10,
      11: S11, 12: S12, 13: S13, 14: S14, 15: S15, 16: S16, 17: S17, 18: S18, 19: S19, 20: S20,
      21: S21, 22: S22, 23: S23, 24: S24, 25: S25, 26: S26, 27: S27, 28: S28, 29: S29, 30: S30,
      31: S31, 32: S32, 33: S33, 34: S34, 35: S35, 36: S36, 37: S37, 38: S38, 39: S39, 40: S40,
      41: S41, 42: S42, 43: S43, 44: S44, 45: S45, 46: S46, 47: S47, 48: S48, 49: S49,
    }}
    holdLastFrames={10 * 30}
  />
);
