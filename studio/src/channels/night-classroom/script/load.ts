import lesson01Short01 from './lesson-01-short-01.json';
import lesson01 from './lesson-01.json';
import lesson02Short01 from './lesson-02-short-01.json';
import lesson02 from './lesson-02.json';
import lesson03Short01 from './lesson-03-short-01.json';
import lesson03 from './lesson-03.json';
import timingsJson from './timings.json';

export type SceneScript = { n: number; part: number; narration: string; visuals: string };
export type Script = {
  id: string;
  title: string;
  scenes: SceneScript[];
  number?: number;
  parts?: { n: number; title: string }[];
  hook?: string;
  pointsTo?: string;
};
type Timing = { n: number; file: string; seconds: number; sentences?: { text: string; start: number; end: number }[] };

// Add each new lesson's JSON here after `npm run script`.
const scripts: Record<string, Script> = {
  'lesson-01': lesson01,
  'lesson-01-short-01': lesson01Short01,
  'lesson-02': lesson02,
  'lesson-02-short-01': lesson02Short01,
  'lesson-03': lesson03,
  'lesson-03-short-01': lesson03Short01,
};
const timings = timingsJson as Record<string, Timing[] | undefined>;

/** Silence after each scene's narration, so ideas have room to land. */
export const SCENE_PAD_SECONDS = 0.5;
/** Used until the voiceover exists. Measured on Lesson 1 in your voice-bench voice: 2,014 words in 626 s, about 193 words a minute. */
const WORDS_PER_SECOND = 3.2;

export type TimedScene = SceneScript & {
  /** Voiceover clip in public/, or null before the voice has been generated. */
  audio: string | null;
  durationInFrames: number;
  /** Real sentence timings from the voice (in frames), used to place cues exactly. */
  sentences?: { text: string; from: number; to: number }[];
};

/** Each scene's length comes from its voice clip; before the voice exists, from a word-count estimate. */
export const timedScenes = (id: string, fps: number): TimedScene[] => {
  const script = scripts[id];
  if (!script) throw new Error(`No script for ${id}. Run: npm run script`);
  const t = timings[id];
  return script.scenes.map((scene) => {
    const clip = t?.find((x) => x.n === scene.n);
    const seconds = clip ? clip.seconds : scene.narration.split(/\s+/).length / WORDS_PER_SECOND;
    const sentences = clip?.sentences?.map((x) => ({ text: x.text, from: x.start * fps, to: x.end * fps }));
    return { ...scene, audio: clip ? clip.file : null, durationInFrames: Math.ceil((seconds + SCENE_PAD_SECONDS) * fps), sentences };
  });
};

export const totalFrames = (id: string, fps: number, extraFrames = 0) =>
  timedScenes(id, fps).reduce((a, s) => a + s.durationInFrames, 0) + extraFrames;

export const getScript = (id: string) => scripts[id];
