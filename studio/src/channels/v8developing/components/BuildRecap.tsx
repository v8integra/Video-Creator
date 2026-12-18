import { Video } from '@remotion/media';
import { Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ramp } from './Appear';
import { colors, enter, enterStyle, fonts } from '../theme';

/**
 * Building blocks for recap-from-build episodes. Everything they show comes from the
 * real build: screenshots and clips (scripts/capture-build.mjs) and the prompts, notes,
 * tests and diffs (scripts/gather-build.mjs).
 */

// ---------- AppShot: the app in a light browser frame ----------

export type Shot = {
  /** Path under public/, e.g. build/build-test/slice-4/uneven.png or …/clip.mp4 */
  src: string;
  at: number;
  /** For clips: length in frames; after it, `holdSrc` (the clip's final state) is shown. */
  clipFrames?: number;
  holdSrc?: string;
};

/** A box in the app's own CSS pixels (480 × 900 viewport) that glows amber. */
export type Glow = { x: number; y: number; w: number; h: number; at: number; until?: number };

const APP_W = 480;
const APP_H = 900;

export const AppShot: React.FC<{ shots: Shot[]; height?: number; glow?: Glow[]; url?: string; delay?: number }> = ({ shots, height = 820, glow = [], url = 'localhost:5173', delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bar = 46;
  const inner = height - bar;
  const scale = inner / APP_H;
  const width = APP_W * scale;
  const p = enter(frame, fps, delay);
  return (
    <div style={{ ...enterStyle(p), width, height, borderRadius: 18, overflow: 'hidden', background: '#F6F6F4', border: `3px solid ${colors.line}`, boxShadow: '0 30px 80px rgba(0,0,0,0.5)', flexShrink: 0 }}>
      <div style={{ height: bar, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: '#E4E6EA' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
        ))}
        <div style={{ marginLeft: 10, flex: 1, height: 28, borderRadius: 8, background: '#fff', fontFamily: fonts.mono, fontSize: 16, color: '#475569', display: 'flex', alignItems: 'center', padding: '0 12px' }}>{url}</div>
      </div>
      <div style={{ position: 'relative', width, height: inner, overflow: 'hidden' }}>
        {shots.map((s, i) => {
          const next = shots[i + 1]?.at ?? Infinity;
          if (frame < s.at - 1 || frame >= next + 8) return null;
          const o = i === 0 ? 1 : ramp(frame, s.at, 8);
          const isClip = s.src.endsWith('.mp4');
          return (
            <div key={i} style={{ position: 'absolute', inset: 0, opacity: o }}>
              {isClip ? (
                <>
                  <Sequence from={s.at} durationInFrames={s.clipFrames} layout="none">
                    <Video src={staticFile(s.src)} muted style={{ width, height: inner }} />
                  </Sequence>
                  {s.holdSrc && frame >= s.at + (s.clipFrames ?? 0) && <Img src={staticFile(s.holdSrc)} style={{ position: 'absolute', inset: 0, width, height: inner }} />}
                </>
              ) : (
                <Img src={staticFile(s.src)} style={{ width, height: inner }} />
              )}
            </div>
          );
        })}
        {glow.map((g, i) => {
          const o = ramp(frame, g.at, 10) * (g.until === undefined ? 1 : 1 - ramp(frame, g.until, 10));
          return <div key={i} style={{ position: 'absolute', left: g.x * scale - 6, top: g.y * scale - 6, width: g.w * scale + 12, height: g.h * scale + 12, borderRadius: 12, border: `4px solid ${colors.human}`, boxShadow: `0 0 24px ${colors.human}`, opacity: o }} />;
        })}
      </div>
    </div>
  );
};

// ---------- PromptCard: a real prompt (mine) or reply (Claude's) ----------

export const PromptCard: React.FC<{ from: 'me' | 'claude'; text: string; label?: string; delay?: number; width?: number; size?: number; typed?: boolean; highlight?: string; highlightAt?: number }> = ({ from, text, label, delay = 0, width = 900, size = 34, typed = false, highlight, highlightAt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, delay);
  const color = from === 'me' ? colors.human : colors.ai;
  const count = typed ? Math.floor(Math.max(0, ((frame - delay - 6) / fps) * 28)) : text.length;
  const shown = text.slice(0, count);
  const hidden = text.slice(count);
  let body: React.ReactNode = shown;
  if (highlight && shown.includes(highlight)) {
    const i = shown.indexOf(highlight);
    const h = ramp(frame, highlightAt, 10);
    body = (
      <>
        {shown.slice(0, i)}
        <span style={{ background: `rgba(255,181,71,${0.28 * h})`, boxShadow: `0 0 0 4px rgba(255,181,71,${0.28 * h})`, borderRadius: 6 }}>{highlight}</span>
        {shown.slice(i + highlight.length)}
      </>
    );
  }
  if (frame < delay - 1) return null;
  return (
    <div style={{ ...enterStyle(p), width, borderRadius: 18, background: colors.bgRaised, border: `3px solid ${color}66`, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 24px', borderBottom: `2px solid ${colors.line}`, fontSize: 24, fontWeight: 700, color }}>
        <div style={{ width: 14, height: 14, borderRadius: '50%', background: color }} />
        {label ?? (from === 'me' ? 'My prompt' : 'Claude')}
      </div>
      <div style={{ padding: '22px 28px', fontFamily: from === 'me' ? fonts.mono : fonts.sans, fontSize: size, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>
        {body}
        <span style={{ opacity: 0 }}>{hidden}</span>
      </div>
    </div>
  );
};

// ---------- SliceStrip: the six slices, lit as they're built ----------

export const SliceStrip: React.FC<{ titles: string[]; lit: { n: number; at: number }[]; current?: number; delay?: number }> = ({ titles, lit, current, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, delay);
  return (
    <div style={{ ...enterStyle(p), display: 'flex', gap: 14, width: '100%' }}>
      {titles.map((t, i) => {
        const n = i + 1;
        const at = lit.find((l) => l.n === n)?.at;
        const on = at === undefined ? 0 : ramp(frame, at, 10);
        const isCurrent = current === n && on > 0;
        return (
          <div key={n} style={{ flex: 1, padding: '14px 18px', borderRadius: 14, border: `3px solid ${on ? (isCurrent ? colors.human : colors.success) : colors.line}`, background: on ? `${isCurrent ? colors.human : colors.success}${isCurrent ? '26' : '18'}` : 'transparent', opacity: 0.45 + 0.55 * on }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 20, color: colors.muted }}>slice-{n}</div>
            <div style={{ fontSize: 26, fontWeight: 700, whiteSpace: 'nowrap' }}>{t}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- TestCounter: passing tests, counting up between steps ----------

export const TestCounter: React.FC<{ steps: { value: number; at: number }[]; delay?: number }> = ({ steps, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, delay);
  let value = steps[0]?.value ?? 0;
  for (let i = 1; i < steps.length; i++) {
    const s = steps[i];
    if (frame >= s.at) value = Math.round(interpolate(frame, [s.at, s.at + 18], [steps[i - 1].value, s.value], clamp));
  }
  return (
    <div style={{ ...enterStyle(p), display: 'flex', alignItems: 'center', gap: 22, padding: '18px 30px', borderRadius: 18, background: colors.bgRaised, border: `3px solid ${colors.success}66` }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 72, fontWeight: 500, color: colors.success, minWidth: 90, textAlign: 'right' }}>{value}</div>
      <div style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.2 }}>
        tests
        <br />
        <span style={{ color: colors.muted }}>passing</span>
      </div>
    </div>
  );
};

// ---------- DiffStat: files a slice added, with line counts ----------

export const DiffStat: React.FC<{ files: { file: string; add: number }[]; delay?: number; stagger?: number; width?: number }> = ({ files, delay = 0, stagger = 6, width = 760 }) => {
  const frame = useCurrentFrame();
  const max = Math.max(...files.map((f) => f.add));
  return (
    <div style={{ width, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {files.map((f, i) => {
        const o = ramp(frame, delay + i * stagger, 10);
        return (
          <div key={f.file} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: o }}>
            <div style={{ width: 300, fontFamily: fonts.mono, fontSize: 26 }}>{f.file}</div>
            <div style={{ height: 22, borderRadius: 11, background: colors.success, width: ((width - 440) * f.add) / max * o }} />
            <div style={{ fontFamily: fonts.mono, fontSize: 26, color: colors.success }}>+{f.add}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- NoteCard: my /checkpoint note, as it sits in build-log.md ----------

export const NoteCard: React.FC<{ slice: number; title: string; note: string; delay?: number; width?: number }> = ({ slice, title, note, delay = 0, width = 900 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, delay);
  if (frame < delay - 1) return null;
  return (
    <div style={{ ...enterStyle(p), width, borderRadius: 16, background: '#F8FAFC', color: '#0F172A', padding: '24px 32px', boxShadow: '0 24px 60px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 20, color: '#64748B' }}>build-log.md</div>
      <div style={{ fontSize: 32, fontWeight: 700 }}>
        Slice {slice} · {title}
      </div>
      <div style={{ fontSize: 30, lineHeight: 1.4 }}>
        <b>My note:</b> {note}
      </div>
    </div>
  );
};

/** Fades a block in at `at` and (optionally) out at `outAt`, without the rise; for swaps in place. */
export const fadeWindow = (frame: number, at: number, outAt?: number) => ramp(frame, at, 10) * (outAt === undefined ? 1 : 1 - ramp(frame, outAt, 10));
