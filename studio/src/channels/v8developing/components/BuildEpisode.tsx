import { Video } from '@remotion/media';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Appear, ramp } from './Appear';
import { Backdrop } from './Backdrop';
import { beat } from './beats';
import { TestCounter } from './BuildRecap';
import { CheckMark } from './Icons';
import type { SceneComponent } from './SceneTimeline';
import { TitleCard } from './TitleCard';
import { colors, fonts } from '../theme';

/** One scene of a recorded build-along, as written in src/script/<id>.json. */
export type RecScene = {
  n: number;
  narration: string;
  slice: number;
  who: 'me' | 'claude';
  label: string;
  fact?: string;
  tests?: number;
  done?: boolean;
  footage: { from: number; to: number; kind: 'chat' | 'app' | 'code' | 'demo'; crop: number[] } | null;
  /** A band over the footage (recording pixels, within the crop) that lights up when the phrase is spoken. */
  highlight?: { y: number; h: number; phrase: string };
};
/** Written by scripts/cut-scenes.mjs. */
export type ClipMeta = Record<string, { file: string; w: number; h: number; speed: number; real: number }>;

const SIDE_GAP = 56;

const SliceList: React.FC<{ titles: string[]; current: number; done: boolean; columns: number }> = ({ titles, current, done, columns }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 10 }}>
    {titles.map((t, i) => {
      const n = i + 1;
      const state = n < current || (n === current && done) ? 'done' : n === current ? 'now' : 'todo';
      const c = state === 'done' ? colors.success : state === 'now' ? colors.human : colors.line;
      return (
        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 14px', borderRadius: 10, border: `2px solid ${c}`, background: state === 'todo' ? 'transparent' : `${c}1F`, opacity: state === 'todo' ? 0.5 : 1, fontSize: 24, fontWeight: 700, whiteSpace: 'nowrap' }}>
          <span style={{ fontFamily: fonts.mono, color: colors.muted, fontSize: 20 }}>{n}</span>
          {t}
          {state === 'done' ? (
            <span style={{ marginLeft: 'auto' }}>
              <CheckMark size={24} />
            </span>
          ) : null}
        </div>
      );
    })}
  </div>
);

/** Makes the scene component for a footage scene: the clip in a window, and a side column. */
export const footageScene = (s: RecScene, clips: ClipMeta, dir: string, titles: string[], opts: { header?: boolean } = { header: true }): SceneComponent => {
  const Scene: SceneComponent = ({ scene }) => {
    const frame = useCurrentFrame();
    const clip = clips[String(s.n)];
    const color = s.who === 'me' ? colors.human : colors.ai;
    const sideW = 1728 - clip.w - SIDE_GAP;
    const factAt = Math.min(20, Math.round(scene.durationInFrames * 0.25));
    return (
      <Backdrop>
        <AbsoluteFill style={{ flexDirection: 'row', gap: SIDE_GAP, alignItems: 'center' }}>
          <div style={{ position: 'relative', width: clip.w, height: clip.h, borderRadius: 22, overflow: 'hidden', border: `4px solid ${color}`, boxShadow: `0 0 50px ${color}33`, flexShrink: 0 }}>
            <Video src={staticFile(`${dir}/${clip.file}`)} muted style={{ width: '100%', height: '100%' }} />
            {s.highlight && s.footage ? (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: s.highlight.y * (clip.w / s.footage.crop[0]),
                  height: s.highlight.h * (clip.w / s.footage.crop[0]),
                  background: `${colors.human}30`,
                  borderLeft: `8px solid ${colors.human}`,
                  opacity: ramp(frame, beat(scene, s.highlight.phrase), 10),
                }}
              />
            ) : null}
          </div>
          <div style={{ width: sideW, display: 'flex', flexDirection: 'column', gap: 26 }}>
            {opts.header && s.slice >= 1 && s.slice <= titles.length ? (
              <div style={{ paddingBottom: 18, borderBottom: `2px solid ${colors.line}` }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: colors.human, letterSpacing: 3 }}>
                  SLICE {s.slice} OF {titles.length}
                </div>
                <div style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.05, marginTop: 4 }}>{titles[s.slice - 1]}</div>
              </div>
            ) : null}
            <SliceList titles={titles} current={s.slice} done={!!s.done} columns={sideW > 760 ? 2 : 1} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              <div style={{ padding: '8px 18px', borderRadius: 10, background: `${color}26`, border: `2px solid ${color}`, fontSize: 28, fontWeight: 700, color }}>{s.who === 'me' ? 'Me' : 'Claude'}</div>
              <div style={{ fontSize: 44, fontWeight: 700 }}>{s.label}</div>
            </div>
            {clip.speed > 1.2 ? (
              <div style={{ alignSelf: 'flex-start', padding: '8px 20px', borderRadius: 12, background: colors.bgRaised, border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 30, opacity: ramp(frame, 4, 8) }}>
                ⏩ ×{clip.speed.toFixed(1)} · {Math.round(clip.real)} s real
              </div>
            ) : null}
            {s.tests !== undefined ? (
              <Appear at={factAt}>
                <div style={{ display: 'inline-flex' }}>
                  <TestCounter steps={[{ value: s.tests, at: 0 }]} />
                </div>
              </Appear>
            ) : null}
            {s.fact ? (
              <Appear at={factAt + 6}>
                <div style={{ padding: '18px 24px', borderRadius: 16, borderLeft: `6px solid ${s.done ? colors.success : color}`, background: colors.bgRaised, fontSize: 32, lineHeight: 1.35, fontFamily: /^[0-9a-f]{7} ·/.test(s.fact) || s.footage?.kind === 'code' ? fonts.mono : fonts.sans }}>{s.fact}</div>
              </Appear>
            ) : null}
          </div>
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};

/** Title scene: blurred app still behind a title. */
export const introScene = (title: string, subtitle: string, still: string, tagline?: { text: string; phrase: string }): SceneComponent => {
  const Scene: SceneComponent = ({ scene }) => {
    const frame = useCurrentFrame();
    return (
      <Backdrop padded={false}>
        <Img src={staticFile(still)} style={{ position: 'absolute', left: 460, top: 60, width: 1000, height: 960, objectFit: 'cover', opacity: 0.16, filter: 'blur(3px)' }} />
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <TitleCard title={title} subtitle={subtitle} align="center" size={96} highlights={[{ word: 'test', tone: 'human' }]} />
          {tagline ? <div style={{ fontSize: 30, color: colors.muted, opacity: ramp(frame, beat(scene, tagline.phrase), 10) }}>{tagline.text}</div> : null}
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};

/** Closing scene: the numbers of the build, then who did what. */
export const outroScene = (stats: { value: string; label: string; phrase: string }[], split: { phrase: string }): SceneComponent => {
  const Scene: SceneComponent = ({ scene }) => {
    const frame = useCurrentFrame();
    const splitAt = beat(scene, split.phrase);
    return (
      <Backdrop>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 70 }}>
          <div style={{ display: 'flex', gap: 40 }}>
            {stats.map((st) => (
              <Appear key={st.label} at={beat(scene, st.phrase)}>
                <div style={{ width: 400, padding: '34px 30px', borderRadius: 24, background: colors.bgRaised, border: `3px solid ${colors.success}66`, textAlign: 'center' }}>
                  <div style={{ fontSize: 96, fontWeight: 700, color: colors.success, lineHeight: 1 }}>{st.value}</div>
                  <div style={{ fontSize: 32, color: colors.muted, marginTop: 10 }}>{st.label}</div>
                </div>
              </Appear>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 40, opacity: ramp(frame, splitAt, 12) }}>
            <div style={{ padding: '20px 34px', borderRadius: 18, border: `3px solid ${colors.ai}`, background: `${colors.ai}1A`, fontSize: 40, fontWeight: 700 }}>
              <span style={{ color: colors.ai }}>Claude</span> did the typing
            </div>
            <div style={{ padding: '20px 34px', borderRadius: 18, border: `3px solid ${colors.human}`, background: `${colors.human}1A`, fontSize: 40, fontWeight: 700 }}>
              <span style={{ color: colors.human }}>I</span> made the calls
            </div>
          </div>
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};
