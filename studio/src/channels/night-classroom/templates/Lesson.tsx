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
import { Appear, clamp } from "../components/Appear";
import { Backdrop } from "../components/Backdrop";
import { beat } from "../components/beats";
import { Icon } from "../components/Icons";
import {
  AITieInCard,
  BrowserMock,
  Callout,
  CodeEditor,
  ConceptCard,
  DiagramBuilder,
  GoalsCard,
  LessonTitleCard,
  LowerThird,
  NextLessonCard,
  PracticeCard,
  ProgressMap,
  RealWorldCard,
  RecapCard,
  RuleCard,
  Terminal,
} from "../components/Series";
import { getScript, timedScenes, type TimedScene } from "../script/load";
import { colors, fonts, toneColor, type } from "../theme";
import type { Block, LessonData, SceneSpec } from "./blocks";

/** Seconds the last scene (the next-lesson card) holds after the voice ends. */
export const END_HOLD_SECONDS = 10;
/** Quiet beat (music only) before the first word, so the lesson doesn't start abruptly. */
export const LEAD_IN_SECONDS = 0.75;
const MUSIC_UNDER_VOICE = 0.12;
const MUSIC_END = 0.35;

export type CustomScene = React.FC<{ scene: TimedScene; lesson: LessonData }>;

type Props = { lesson: LessonData; custom?: Record<string, CustomScene> };

/**
 * The Night Classroom · Learn to Code lesson template: plays every scene with its voice clip, renders each
 * scene's blocks on cue, adds a lower third at the start of each part, and holds the
 * next-lesson card at the end.
 */
export const Lesson: React.FC<Props> = ({ lesson, custom = {} }) => {
  const { fps } = useVideoConfig();
  const timed = timedScenes(lesson.id, fps);
  const parts = getScript(lesson.id).parts ?? [];
  const hold = END_HOLD_SECONDS * fps;
  const lead = Math.round(LEAD_IN_SECONDS * fps);
  const voiceFrames = timed.reduce((a, s) => a + s.durationInFrames, 0);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      <Backdrop />
      <Sequence from={lead} name="Lesson">
        <Series>
          {timed.map((scene, i) => {
            const spec = lesson.scenes[scene.n];
            const firstOfPart = i > 0 && timed[i - 1].part !== scene.part;
            const part = parts.find((p) => p.n === scene.part);
            return (
              <Series.Sequence
                key={scene.n}
                name={`Scene ${scene.n}`}
                durationInFrames={
                  scene.durationInFrames + (i === timed.length - 1 ? hold : 0)
                }
              >
                <Backdrop>
                  {spec ? (
                    <SceneBlocks
                      scene={scene}
                      spec={spec}
                      lesson={lesson}
                      custom={custom}
                    />
                  ) : (
                    <Storyboard scene={scene} />
                  )}
                  {firstOfPart && part ? (
                    <LowerThird label={`Part ${part.n} · ${part.title}`} />
                  ) : null}
                </Backdrop>
                {scene.audio ? <Audio src={staticFile(scene.audio)} /> : null}
              </Series.Sequence>
            );
          })}
        </Series>
      </Sequence>
      <MusicBed
        src={`audio/music/${lesson.id}.wav`}
        endFrom={lead + voiceFrames}
      />
    </AbsoluteFill>
  );
};

const MusicBed: React.FC<{ src: string; endFrom: number }> = ({
  src,
  endFrom,
}) => {
  const frame = useCurrentFrame();
  return (
    <Audio
      name="Music bed"
      src={staticFile(src)}
      volume={interpolate(
        frame,
        [endFrom - 15, endFrom + 30],
        [MUSIC_UNDER_VOICE, MUSIC_END],
        clamp,
      )}
    />
  );
};

const SceneBlocks: React.FC<{
  scene: TimedScene;
  spec: SceneSpec;
  lesson: LessonData;
  custom: Record<string, CustomScene>;
}> = ({ scene, spec, lesson, custom }) => {
  const at = (phrase?: string) => (phrase ? beat(scene, phrase) : 0);
  const render = (b: Block, i: number) => (
    <Appear key={i} at={at(b.at)} outAt={b.until ? at(b.until) : undefined}>
      <BlockView
        block={b}
        scene={scene}
        lesson={lesson}
        custom={custom}
        at={at}
      />
    </Appear>
  );
  if (spec.layout === "split") {
    return (
      <AbsoluteFill
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 60,
        }}
      >
        {[0, 1].map((c) => (
          <div
            key={c}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 30,
              alignItems: c === 0 ? "flex-start" : "flex-end",
              flex: 1,
            }}
          >
            {spec.blocks.map((b, i) =>
              (b.col ?? 0) === c ? render(b, i) : null,
            )}
          </div>
        ))}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", gap: 34 }}
    >
      {spec.blocks.map(render)}
    </AbsoluteFill>
  );
};

const markColor = (m?: "good" | "bad") =>
  m === "good" ? colors.success : m === "bad" ? colors.warning : undefined;

const BlockView: React.FC<{
  block: Block;
  scene: TimedScene;
  lesson: LessonData;
  custom: Record<string, CustomScene>;
  at: (p?: string) => number;
}> = ({ block: b, scene, lesson, custom, at }) => {
  const frame = useCurrentFrame();
  switch (b.kind) {
    case "title":
      return (
        <LessonTitleCard
          stage={lesson.stage}
          lesson={lesson.number}
          title={lesson.title}
        />
      );
    case "heading":
      return (
        <div
          style={{
            fontSize: b.size ?? type.title,
            fontWeight: 700,
            color: b.tone ? toneColor(b.tone) : colors.text,
            textAlign: "center",
          }}
        >
          {b.text}
        </div>
      );
    case "progress":
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <ProgressMap
            current={b.current}
            stageAt={b.stagesAt?.map(at)}
            chips={b.chips}
            flagsAt={b.flagsAt ? at(b.flagsAt) : undefined}
            highlight={b.highlight}
            link={b.link ? { ...b.link, at: at(b.link.at) } : undefined}
            dimRest={b.dimRest}
          />
          {b.note ? (
            <Appear
              at={at(b.note.at)}
              style={{
                fontSize: type.label,
                color: colors.muted,
                fontWeight: 600,
              }}
            >
              {b.note.text}
            </Appear>
          ) : null}
        </div>
      );
    case "goals":
      return (
        <GoalsCard
          goals={b.goals}
          at={b.itemsAt?.map(at)}
          tickAt={
            b.ticksAt
              ? b.ticksAt.map(at)
              : b.tickFrom
                ? b.goals.map((_, i) => at(b.tickFrom) + 10 + i * 12)
                : undefined
          }
        />
      );
    case "concept":
      return <ConceptCard term={b.term} def={b.def} />;
    case "callout":
      return <Callout variant={b.variant} text={b.text} />;
    case "rule":
      return <RuleCard n={b.n} title={b.title} />;
    case "code":
      return (
        <CodeEditor
          title={b.title}
          lines={b.lines}
          charsPerSecond={b.cps}
          diff={b.diff}
          width={b.width}
          output={b.output ? { ...b.output, at: at(b.output.at) } : undefined}
          delay={at(b.at)}
        />
      );
    case "terminal":
      return <Terminal lines={b.lines.map((l) => ({ ...l, at: at(l.at) }))} />;
    case "browserForm":
      return (
        <BrowserMock url={b.url} width={1150} height={700}>
          <div style={{ fontSize: 40, fontWeight: 700, marginBottom: 26 }}>
            {b.heading}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {b.fields.map((f) => {
              const lit = f.at !== undefined && frame >= at(f.at);
              return (
                <div
                  key={f.label}
                  style={{ display: "flex", alignItems: "center", gap: 24 }}
                >
                  <div
                    style={{
                      width: 230,
                      fontSize: 26,
                      fontWeight: 600,
                      color: "#334155",
                    }}
                  >
                    {f.label}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      minHeight: 58,
                      padding: "12px 18px",
                      borderRadius: 10,
                      fontSize: 26,
                      fontFamily:
                        f.type === "text" || !f.type ? fonts.mono : fonts.sans,
                      border: `3px solid ${lit ? "#0D9488" : "#CBD5E1"}`,
                      background: lit ? "#CCFBF1" : "#FFFFFF",
                      color: "#0F172A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    {f.type === "toggle" ? (
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        <span
                          style={{
                            width: 52,
                            height: 28,
                            borderRadius: 14,
                            background: lit ? "#0D9488" : "#CBD5E1",
                            position: "relative",
                          }}
                        >
                          <span
                            style={{
                              position: "absolute",
                              top: 3,
                              left: lit ? 27 : 3,
                              width: 22,
                              height: 22,
                              borderRadius: "50%",
                              background: "#fff",
                            }}
                          />
                        </span>
                        {f.value}
                      </span>
                    ) : (
                      <span>{lit || f.type === "choice" ? f.value : ""}</span>
                    )}
                    {f.mark ? (
                      <span
                        style={{ color: markColor(f.mark), fontWeight: 700 }}
                      >
                        {f.mark === "good" ? "✓" : "✗"}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
          {b.button ? (
            <div
              style={{
                marginTop: 30,
                display: "inline-block",
                padding: "14px 30px",
                borderRadius: 10,
                background: "#0D9488",
                color: "#fff",
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {b.button}
            </div>
          ) : null}
        </BrowserMock>
      );
    case "diagram":
      return (
        <DiagramBuilder steps={b.steps} at={b.steps.map((s) => at(s.at))} />
      );
    case "realWorld":
      return (
        <RealWorldCard title={b.title}>
          <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
            {b.icon ? (
              <Icon name={b.icon} size={150} color={colors.action} />
            ) : null}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {(b.lines ?? []).map((l) => (
                <div key={l} style={{ fontSize: type.body, lineHeight: 1.3 }}>
                  {l}
                </div>
              ))}
            </div>
          </div>
        </RealWorldCard>
      );
    case "aiTieIn":
      return (
        <AITieInCard>
          {b.examples ? (
            <div style={{ display: "flex", gap: 20 }}>
              {b.examples.map((e) => (
                <Appear key={e.text} at={at(e.at)}>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "14px 24px",
                      borderRadius: 14,
                      background: `${colors.ai}26`,
                      fontSize: type.body,
                      fontWeight: 600,
                    }}
                  >
                    {e.text}
                  </span>
                </Appear>
              ))}
            </div>
          ) : null}
          {b.good || b.bad ? (
            <div style={{ display: "flex", gap: 60 }}>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                {(b.good ?? []).map((g) => (
                  <Appear
                    key={g.text}
                    at={at(g.at)}
                    style={{ fontSize: type.body, fontWeight: 600 }}
                  >
                    <span style={{ color: colors.success }}>✓ </span>
                    {g.text}
                  </Appear>
                ))}
              </div>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                {(b.bad ?? []).map((g) => (
                  <Appear
                    key={g.text}
                    at={at(g.at)}
                    style={{ fontSize: type.body, fontWeight: 600 }}
                  >
                    <span style={{ color: colors.warning }}>✗ </span>
                    {g.text}
                  </Appear>
                ))}
              </div>
            </div>
          ) : null}
        </AITieInCard>
      );
    case "practice":
      return (
        <PracticeCard
          tasks={b.tasks}
          time={b.time}
          note={b.note}
          at={b.tasksAt?.map(at)}
        />
      );
    case "recap":
      return <RecapCard points={b.points} at={b.pointsAt?.map(at)} />;
    case "next":
      return (
        <NextLessonCard lesson={lesson.next.lesson} title={lesson.next.title} />
      );
    case "chips":
      return (
        <div
          style={{
            display: "flex",
            flexDirection: b.direction ?? "row",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 18,
            maxWidth: 1600,
          }}
        >
          {b.items.map((c) => {
            const col = markColor(c.mark) ?? toneColor(c.tone ?? "concept");
            return (
              <Appear key={c.text} at={at(c.at)}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "14px 26px",
                    borderRadius: 14,
                    border: `3px solid ${col}`,
                    background: `${col}1A`,
                    fontSize: b.size ?? type.body,
                    fontWeight: 600,
                    fontFamily: c.mono ? fonts.mono : fonts.sans,
                  }}
                >
                  {c.mark ? (
                    <span style={{ color: col, fontWeight: 700 }}>
                      {c.mark === "good" ? "✓" : "✗"}
                    </span>
                  ) : null}
                  {c.text}
                </span>
              </Appear>
            );
          })}
        </div>
      );
    case "compare":
      return (
        <div style={{ display: "flex", gap: 50 }}>
          {[b.left, b.right].map((side, i) => {
            const col = toneColor(side.tone ?? "concept");
            const card = (
              <div
                style={{
                  width: 720,
                  padding: "34px 40px",
                  borderRadius: 22,
                  background: colors.bgRaised,
                  border: `3px solid ${col}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                }}
              >
                <div
                  style={{
                    fontSize: type.title - 12,
                    fontWeight: 700,
                    color: col,
                  }}
                >
                  {side.title}
                </div>
                {side.lines.map((l) => (
                  <div key={l} style={{ fontSize: type.body }}>
                    {l}
                  </div>
                ))}
              </div>
            );
            return i === 1 && b.right.at ? (
              <Appear key={i} at={at(b.right.at)}>
                {card}
              </Appear>
            ) : (
              <div key={i}>{card}</div>
            );
          })}
        </div>
      );
    case "timeline":
      return (
        <div style={{ display: "flex", alignItems: "center" }}>
          {b.items.map((it, i) => (
            <Appear
              key={it.text}
              at={at(it.at)}
              style={{ display: "flex", alignItems: "center" }}
            >
              {i > 0 ? (
                <div
                  style={{ width: 50, height: 4, background: colors.line }}
                />
              ) : null}
              <div
                style={{
                  padding: "18px 24px",
                  borderRadius: 16,
                  border: `3px solid ${toneColor(b.tone ?? "concept")}`,
                  background: colors.bgRaised,
                  fontSize: 32,
                  fontWeight: 600,
                  maxWidth: 320,
                  textAlign: "center",
                  lineHeight: 1.25,
                }}
              >
                {it.text}
              </div>
            </Appear>
          ))}
        </div>
      );
    case "icons":
      return (
        <div style={{ display: "flex", gap: 70, alignItems: "flex-end" }}>
          {b.items.map((it) => (
            <Appear
              key={it.icon + (it.label ?? "")}
              at={at(it.at)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 16,
              }}
            >
              <Icon
                name={it.icon}
                size={b.size ?? 150}
                color={toneColor(it.tone ?? "concept")}
              />
              {it.label ? (
                <div
                  style={{
                    fontSize: type.label,
                    fontWeight: 600,
                    color: colors.muted,
                  }}
                >
                  {it.label}
                </div>
              ) : null}
            </Appear>
          ))}
        </div>
      );
    case "custom": {
      const C = custom[b.name];
      if (!C)
        throw new Error(
          `No custom scene "${b.name}" registered for ${lesson.id}`,
        );
      return <C scene={scene} lesson={lesson} />;
    }
  }
};

/** Placeholder for a scene with no spec yet: number, narration and visual notes. */
const Storyboard: React.FC<{ scene: TimedScene }> = ({ scene }) => (
  <AbsoluteFill style={{ justifyContent: "center", gap: 26 }}>
    <div
      style={{
        fontSize: 28,
        color: colors.action,
        fontWeight: 700,
        letterSpacing: "0.1em",
      }}
    >
      SCENE {scene.n} · STORYBOARD
    </div>
    <div style={{ fontSize: 36, lineHeight: 1.4 }}>{scene.narration}</div>
    <div
      style={{
        fontSize: 24,
        lineHeight: 1.4,
        color: colors.muted,
        fontFamily: fonts.mono,
      }}
    >
      {scene.visuals}
    </div>
  </AbsoluteFill>
);
