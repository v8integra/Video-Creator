import type { Caption } from '@remotion/captions';
import { Audio } from '@remotion/media';
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ramp } from '../components/Appear';
import { Captions } from '../components/Captions';
import { getScript, timedScenes, type TimedScene } from '../script/load';
import { colors, enter, enterStyle, fonts } from '../theme';

/** Seconds the end card holds after the narration. Must match holdFor() in scripts/music.mjs. */
export const SHORT_END_SECONDS = 2.5;

const LONG_TITLES: Record<string, string> = {
  'Video 1': 'What Is AI Engineering?',
  'Video 2': 'How I Build Apps With AI Tools',
  'Video 3': 'AI Engineer vs ML Engineer vs Software Engineer',
  'Video 4': 'The Software Job Market Right Now',
  'Video 5': 'Same Input, Same Output?',
  'Video 6': 'Unit Tests vs Evals',
  'Video 7': "How I'd Become an AI Engineer From Zero",
  'Video 8': 'Are AI Jobs Growing While Software Jobs Shrink?',
  'Video 9': 'Bugs vs Hallucinations',
  'build-00': 'Plan Before You Prompt',
  'build-01': 'Building a Habit Tracker',
  'build-02': 'Building a Snake Game',
  'build-03': 'Building an Expense Splitter',
  'Special-MCP': 'MCP From Zero',
  'Special-Evals': 'How to Test Your AI Agent: Evals From Zero',
  'Special-ClaudeCode': 'Claude Code From Zero: The Full Setup',
  'Special-Agents': 'AI Agents From Zero',
};

/** Safe content box for a 1080 × 1920 Short: the middle 70% horizontally. */
export const SHORT = { left: 162, width: 756, visualTop: 560, visualHeight: 720 } as const;

type Props = {
  id: string;
  words: Caption[];
  channelName: string;
  /** The animated visual for the middle of the frame. */
  Visual: React.FC<{ scene: TimedScene }>;
  /** Top of the visual area. 640 leaves room for a three-line hook (used from Build-Along #0 on). */
  visualTop?: number;
  /** Hook size before it settles; smaller keeps long hooks to two lines. */
  hookSize?: number;
};

/**
 * A vertical Short: hook on screen from frame 0, the visual in the middle,
 * word-by-word captions burned in, and an end card pointing to the long video.
 */
export const ShortFrame: React.FC<Props> = ({ id, words, channelName, Visual, visualTop = SHORT.visualTop, hookSize = 92 }) => {
  const { fps } = useVideoConfig();
  const script = getScript(id);
  const scene = timedScenes(id, fps)[0];
  const narr = scene.durationInFrames;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        backgroundImage: `radial-gradient(${colors.dot} 1.6px, transparent 1.6px)`,
        backgroundSize: '36px 36px',
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      <Sequence durationInFrames={narr} layout="none">
        <Hook text={script.hook ?? ''} size={hookSize} />
        <div style={{ position: 'absolute', left: SHORT.left, top: visualTop, width: SHORT.width, height: SHORT.visualHeight - (visualTop - SHORT.visualTop) }}>
          <Visual scene={scene} />
        </div>
        <Captions captions={words} />
        {scene.audio ? <Audio src={staticFile(scene.audio)} /> : null}
      </Sequence>
      <Sequence from={narr} layout="none">
        <EndCard pointsTo={script.pointsTo ?? 'Video 1'} channelName={channelName} />
      </Sequence>
      <ShortMusic src={`audio/music/${id}.wav`} endFrom={narr} />
    </AbsoluteFill>
  );
};

/** The hook: large on screen from the very first frame, then it settles a little smaller. */
const Hook: React.FC<{ text: string; size: number }> = ({ text, size }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const settle = ramp(frame, 2 * fps, 12);
  return (
    <div
      style={{
        position: 'absolute',
        left: SHORT.left,
        width: SHORT.width,
        top: interpolate(settle, [0, 1], [330, 300]),
        textAlign: 'center',
        fontSize: interpolate(settle, [0, 1], [size, Math.min(76, size - 10)]),
        fontWeight: 700,
        lineHeight: 1.08,
        letterSpacing: '-0.02em',
      }}
    >
      {text}
      <div style={{ margin: '24px auto 0', width: 180, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${colors.ai}, ${colors.human})` }} />
    </div>
  );
};

/** End card: points to the matching long video on the channel. */
const EndCard: React.FC<{ pointsTo: string; channelName: string }> = ({ pointsTo, channelName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40, padding: `0 ${SHORT.left}px` }}>
      <div style={{ ...enterStyle(enter(frame, fps, 0)), fontSize: 40, fontWeight: 700, color: colors.muted, letterSpacing: '0.12em' }}>FULL VIDEO</div>
      <div
        style={{
          ...enterStyle(enter(frame, fps, 4)),
          width: SHORT.width,
          padding: '50px 40px',
          borderRadius: 28,
          border: `4px solid ${colors.human}`,
          background: colors.bgRaised,
          textAlign: 'center',
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1.12,
        }}
      >
        {LONG_TITLES[pointsTo] ?? pointsTo}
      </div>
      <div style={{ ...enterStyle(enter(frame, fps, 10)), display: 'flex', alignItems: 'center', gap: 18, padding: '18px 36px', borderRadius: 999, background: colors.human, color: colors.bg, fontSize: 44, fontWeight: 700 }}>
        ▶ On {channelName}
      </div>
    </AbsoluteFill>
  );
};

const ShortMusic: React.FC<{ src: string; endFrom: number }> = ({ src, endFrom }) => {
  const frame = useCurrentFrame();
  return <Audio name="Music bed" src={staticFile(src)} volume={interpolate(frame, [endFrom - 10, endFrom + 15], [0.14, 0.4], clamp)} />;
};
