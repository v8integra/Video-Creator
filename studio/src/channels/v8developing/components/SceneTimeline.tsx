import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { leadFrames, timedScenes, type TimedScene } from "../script/load";
import { colors, fonts, scaleFor } from "../theme";
import { Backdrop } from "./Backdrop";

/** timingKey picks an alternate voice take, e.g. "video-01@0.9". */
export type ChannelProps = { channelName: string; timingKey?: string };
export type SceneComponent = React.FC<{ scene: TimedScene } & ChannelProps>;

type Props = ChannelProps & {
  id: string;
  /** Scene components by scene number. Scenes without one show a storyboard card. */
  scenes: Record<number, SceneComponent>;
  /** Extra frames added to the last scene (for example, so the outro card holds 10–15 s). */
  holdLastFrames?: number;
  /** Music bed in public/ (for example "audio/music/video-01.wav"). */
  music?: string;
};

/** Music level under the voice, and during the voiceless outro hold. */
const MUSIC_UNDER_VOICE = 0.14;
const MUSIC_OUTRO = 0.4;

/** Plays a video's scenes back to back, each with its own voiceover clip. */
export const SceneTimeline: React.FC<Props> = ({
  id,
  scenes,
  holdLastFrames = 0,
  channelName,
  timingKey,
  music,
}) => {
  const { fps } = useVideoConfig();
  const timed = timedScenes(id, fps, timingKey);
  // New long videos open on a quiet beat (backdrop + music) before the first word.
  const lead = leadFrames(id);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      {lead > 0 ? <Backdrop /> : null}
      <Sequence from={lead} name="Scenes" layout="none">
        <Series>
          {timed.map((scene, i) => {
            const Scene = scenes[scene.n] ?? Storyboard;
            const extra = i === timed.length - 1 ? holdLastFrames : 0;
            return (
              <Series.Sequence
                key={scene.n}
                name={`Scene ${scene.n}`}
                durationInFrames={scene.durationInFrames + extra}
              >
                <Scene scene={scene} channelName={channelName} />
                {scene.audio ? <Audio src={staticFile(scene.audio)} /> : null}
              </Series.Sequence>
            );
          })}
        </Series>
      </Sequence>
      {music ? (
        <MusicBed
          src={music}
          holdFrom={lead + timed.reduce((a, s) => a + s.durationInFrames, 0)}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** The music bed: quiet under the narration, lifting once the voice is done. Kept in its own component so only it re-renders per frame. */
const MusicBed: React.FC<{ src: string; holdFrom: number }> = ({
  src,
  holdFrom,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Audio
      name="Music bed"
      src={staticFile(src)}
      volume={interpolate(
        frame,
        [holdFrom - 0.5 * fps, holdFrom + 1.5 * fps],
        [MUSIC_UNDER_VOICE, MUSIC_OUTRO],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )}
    />
  );
};

/** Placeholder for a scene that hasn't been animated yet: shows its number, narration and visual notes. */
const Storyboard: SceneComponent = ({ scene }) => {
  const { width } = useVideoConfig();
  const s = scaleFor(width);
  return (
    <Backdrop>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 30 * s,
          height: "100%",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontSize: 28 * s,
            color: colors.human,
            fontWeight: 700,
            letterSpacing: "0.1em",
          }}
        >
          SCENE {scene.n} · STORYBOARD
        </div>
        <div style={{ fontSize: 38 * s, lineHeight: 1.4 }}>
          {scene.narration}
        </div>
        <div
          style={{
            fontSize: 26 * s,
            lineHeight: 1.4,
            color: colors.muted,
            fontFamily: fonts.mono,
          }}
        >
          {scene.visuals}
        </div>
      </div>
    </Backdrop>
  );
};
