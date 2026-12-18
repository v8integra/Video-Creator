import type { Caption } from '@remotion/captions';
import { Audio } from '@remotion/media';
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ramp } from '../components/Appear';
import { Captions } from '../components/Captions';
import { getScript, timedScenes, type TimedScene } from '../script/load';
import { colors, enter, enterStyle, fonts } from '../theme';

/** Seconds the end card holds after the narration. Must match holdFor() in scripts/music.mjs. */
export const SHORT_END_SECONDS = 2.5;

/** Safe content box for a 1080 × 1920 Short: the middle 70% horizontally. */
export const SHORT = { left: 162, width: 756, visualTop: 640, visualHeight: 660 } as const;

type Props = { id: string; words: Caption[]; Visual: React.FC<{ scene: TimedScene }> };

/** A vertical Learn to Code Short (The Night Classroom): hook from frame 0, visual, word captions, end card pointing to the lesson. */
export const ShortFrame: React.FC<Props> = ({ id, words, Visual }) => {
  const { fps } = useVideoConfig();
  const script = getScript(id);
  const scene = timedScenes(id, fps)[0];
  const lesson = getScript(script.pointsTo ?? 'lesson-01');
  const narr = scene.durationInFrames;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        backgroundImage: `linear-gradient(${colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${colors.grid} 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      <Sequence durationInFrames={narr} layout="none">
        <Hook text={script.hook ?? ''} />
        <div style={{ position: 'absolute', left: SHORT.left, top: SHORT.visualTop, width: SHORT.width, height: SHORT.visualHeight }}>
          <Visual scene={scene} />
        </div>
        <Captions captions={words} />
        {scene.audio ? <Audio src={staticFile(scene.audio)} /> : null}
      </Sequence>
      <Sequence from={narr} layout="none">
        <EndCard lessonNumber={lesson.number ?? 1} lessonTitle={lesson.title} />
      </Sequence>
      <ShortMusic src={`audio/music/${id}.wav`} endFrom={narr} />
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const settle = ramp(frame, 2 * fps, 12);
  return (
    <div style={{ position: 'absolute', left: SHORT.left, width: SHORT.width, top: interpolate(settle, [0, 1], [330, 300]), textAlign: 'center', fontSize: interpolate(settle, [0, 1], [80, 70]), fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.02em' }}>
      {text}
      <div style={{ margin: '24px auto 0', width: 180, height: 8, borderRadius: 4, background: colors.concept }} />
    </div>
  );
};

const EndCard: React.FC<{ lessonNumber: number; lessonTitle: string }> = ({ lessonNumber, lessonTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40, padding: `0 ${SHORT.left}px` }}>
      <div style={{ ...enterStyle(enter(frame, fps, 0)), fontSize: 40, fontWeight: 700, color: colors.concept, letterSpacing: '0.18em' }}>LEARN TO CODE</div>
      <div style={{ ...enterStyle(enter(frame, fps, 4)), width: SHORT.width, padding: '50px 40px', borderRadius: 28, border: `4px solid ${colors.concept}`, background: colors.bgRaised, textAlign: 'center' }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: colors.action }}>Lesson {lessonNumber}</div>
        <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.12, marginTop: 12 }}>{lessonTitle}</div>
      </div>
      <div style={{ ...enterStyle(enter(frame, fps, 10)), padding: '18px 36px', borderRadius: 999, background: colors.action, color: colors.bg, fontSize: 42, fontWeight: 700 }}>▶ Full lesson on the channel</div>
    </AbsoluteFill>
  );
};

const ShortMusic: React.FC<{ src: string; endFrom: number }> = ({ src, endFrom }) => {
  const frame = useCurrentFrame();
  return <Audio name="Music bed" src={staticFile(src)} volume={interpolate(frame, [endFrom - 10, endFrom + 15], [0.12, 0.35], clamp)} />;
};
