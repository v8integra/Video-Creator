import leadIn from '../lead-in.json';
import video01 from './video-01.json';
import video02 from './video-02.json';
import video03 from './video-03.json';
import video04 from './video-04.json';
import video05 from './video-05.json';
import video06 from './video-06.json';
import video07 from './video-07.json';
import video08 from './video-08.json';
import video09 from './video-09.json';
import video10 from './video-10.json';
import video11 from './video-11.json';
import video12 from './video-12.json';
import video13 from './video-13.json';
import video14 from './video-14.json';
import video15 from './video-15.json';
import video16 from './video-16.json';
import short01 from './short-01.json';
import short02 from './short-02.json';
import short03 from './short-03.json';
import short04 from './short-04.json';
import short05 from './short-05.json';
import short06 from './short-06.json';
import short07 from './short-07.json';
import short08 from './short-08.json';
import short09 from './short-09.json';
import short10 from './short-10.json';
import short11 from './short-11.json';
import short12 from './short-12.json';
import short13 from './short-13.json';
import short14 from './short-14.json';
import short15 from './short-15.json';
import short16 from './short-16.json';
import short17 from './short-17.json';
import short18 from './short-18.json';
import short19 from './short-19.json';
import short20 from './short-20.json';
import short21 from './short-21.json';
import short22 from './short-22.json';
import short23 from './short-23.json';
import short24 from './short-24.json';
import short25 from './short-25.json';
import short26 from './short-26.json';
import short27 from './short-27.json';
import short28 from './short-28.json';
import short29 from './short-29.json';
import short30 from './short-30.json';
import short31 from './short-31.json';
import short32 from './short-32.json';
import short33 from './short-33.json';
import short34 from './short-34.json';
import short35 from './short-35.json';
import short36 from './short-36.json';
import short37 from './short-37.json';
import short38 from './short-38.json';
import short39 from './short-39.json';
import short40 from './short-40.json';
import short41 from './short-41.json';
import build00 from './build-00.json';
import build00Short01 from './build-00-short-01.json';
import build00Short02 from './build-00-short-02.json';
import build01Short01 from './build-01-short-01.json';
import build01Short02 from './build-01-short-02.json';
import build02Short01 from './build-02-short-01.json';
import build02Short02 from './build-02-short-02.json';
import build03Short01 from './build-03-short-01.json';
import build03Short02 from './build-03-short-02.json';
import buildTest from './build-test.json';
import buildSample from './build-sample.json';
import buildRec from './build-rec.json';
import buildRec2 from './build-rec2.json';
import build01 from './build-01.json';
import build02 from './build-02.json';
import build03 from './build-03.json';
import specialMcp from './special-mcp.json';
import specialEvals from './special-evals.json';
import shortMcp1 from './short-mcp-1.json';
import shortMcp2 from './short-mcp-2.json';
import shortEvals1 from './short-evals-1.json';
import shortEvals2 from './short-evals-2.json';
import specialClaudeCode from './special-claude-code.json';
import specialAgents from './special-agents.json';
import shortAgents1 from './short-agents-1.json';
import shortAgents2 from './short-agents-2.json';
import shortCc1 from './short-cc-1.json';
import shortCc2 from './short-cc-2.json';
import timingsJson from './timings.json';

export type SceneScript = { n: number; narration: string; visuals: string; part?: number };
export type Script = { id: string; title: string; scenes: SceneScript[]; hook?: string; pointsTo?: string; parts?: { n: number; title: string }[] };
type Timing = { n: number; file: string; seconds: number };

const scripts: Record<string, Script> = {
  'video-01': video01,
  'video-02': video02,
  'video-03': video03,
  'video-04': video04,
  'video-05': video05,
  'video-06': video06,
  'video-07': video07,
  'video-08': video08,
  'video-09': video09,
  'video-10': video10,
  'video-11': video11,
  'video-12': video12,
  'video-13': video13,
  'video-14': video14,
  'video-15': video15,
  'video-16': video16,
  'short-01': short01,
  'short-02': short02,
  'short-03': short03,
  'short-04': short04,
  'short-05': short05,
  'short-06': short06,
  'short-07': short07,
  'short-08': short08,
  'short-09': short09,
  'short-10': short10,
  'short-11': short11,
  'short-12': short12,
  'short-13': short13,
  'short-14': short14,
  'short-15': short15,
  'short-16': short16,
  'short-17': short17,
  'short-18': short18,
  'short-19': short19,
  'short-20': short20,
  'short-21': short21,
  'short-22': short22,
  'short-23': short23,
  'short-24': short24,
  'short-25': short25,
  'short-26': short26,
  'short-27': short27,
  'short-28': short28,
  'short-29': short29,
  'short-30': short30,
  'short-31': short31,
  'short-32': short32,
  'short-33': short33,
  'short-34': short34,
  'short-35': short35,
  'short-36': short36,
  'short-37': short37,
  'short-38': short38,
  'short-39': short39,
  'short-40': short40,
  'short-41': short41,
  'build-00': build00,
  'build-00-short-01': build00Short01,
  'build-00-short-02': build00Short02,
  'build-01-short-01': build01Short01,
  'build-01-short-02': build01Short02,
  'build-02-short-01': build02Short01,
  'build-02-short-02': build02Short02,
  'build-03-short-01': build03Short01,
  'build-03-short-02': build03Short02,
  'build-test': buildTest,
  'build-sample': buildSample,
  'build-rec': buildRec as Script,
  'build-rec2': buildRec2 as unknown as Script,
  'build-01': build01 as unknown as Script,
  'build-02': build02 as unknown as Script,
  'build-03': build03 as unknown as Script,
  'special-mcp': specialMcp,
  'special-evals': specialEvals,
  'short-mcp-1': shortMcp1,
  'short-mcp-2': shortMcp2,
  'short-evals-1': shortEvals1,
  'short-evals-2': shortEvals2,
  'special-claude-code': specialClaudeCode,
  'special-agents': specialAgents,
  'short-agents-1': shortAgents1,
  'short-agents-2': shortAgents2,
  'short-cc-1': shortCc1,
  'short-cc-2': shortCc2,
};
const timings = timingsJson as Record<string, Timing[] | undefined>;

/** Silence after each scene's narration, so ideas have room to land. */
export const SCENE_PAD_SECONDS = 0.5;
/** Used until the voiceover exists: about 150 words per minute. */
const WORDS_PER_SECOND = 2.5;

export type TimedScene = SceneScript & {
  /** Voiceover clip in public/, or null before the voice has been generated. */
  audio: string | null;
  durationInFrames: number;
};

/** Each scene's length comes from its voice clip; before the voice exists, from a word-count estimate. */
export const timedScenes = (id: string, fps: number, timingKey: string = id): TimedScene[] => {
  const script = scripts[id];
  if (!script) throw new Error(`No script for ${id}. Run: npm run script`);
  const t = timings[timingKey];
  return script.scenes.map((scene) => {
    const clip = t?.find((x) => x.n === scene.n);
    const seconds = clip ? clip.seconds : scene.narration.split(/\s+/).length / WORDS_PER_SECOND;
    return {
      ...scene,
      audio: clip ? clip.file : null,
      durationInFrames: Math.ceil((seconds + SCENE_PAD_SECONDS) * fps),
    };
  });
};

/** Quiet frames before the first word of a long video (see src/lead-in.json). 0 for Shorts and finished videos. */
export const leadFrames = (id: string): number => (id.includes('short') || leadIn.finished.includes(id) ? 0 : leadIn.frames);

export const totalFrames = (id: string, fps: number, extraFrames = 0, timingKey: string = id) =>
  leadFrames(id) + timedScenes(id, fps, timingKey).reduce((a, s) => a + s.durationInFrames, 0) + extraFrames;

export const getScript = (id: string) => scripts[id];
