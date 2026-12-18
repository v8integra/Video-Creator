import { Easing, interpolate } from 'remotion';

export type Point = { x: number; y: number };
export type Expression = 'neutral' | 'happy' | 'surprised';

/**
 * One instruction for the avatar. Cues may overlap: a `talk` cue drives the mouth
 * while a `point` or `type` cue drives the arms at the same time.
 */
export type Cue =
  /** `mouth` is the clip's loudness per frame (0..1) from the start of the cue; without it the mouth follows a generic speech pattern. */
  | { kind: 'talk'; start: number; end: number; text: string; mouth?: number[] }
  | { kind: 'point'; start: number; end: number; target: Point }
  | { kind: 'type'; start: number; end: number; text: string; framesPerChar: number }
  | { kind: 'wave'; start: number; end: number }
  | { kind: 'express'; start: number; end: number; expression: Expression };

/** Blend weight for a cue: eases in over `ramp` frames at the start and out at the end. */
export const cueWeight = (cue: { start: number; end: number }, frame: number, ramp = 8): number => {
  if (frame < cue.start || frame > cue.end) return 0;
  const inW = interpolate(frame, [cue.start, cue.start + ramp], [0, 1], { extrapolateRight: 'clamp' });
  const outW = interpolate(frame, [cue.end - ramp, cue.end], [1, 0], { extrapolateLeft: 'clamp' });
  return Easing.inOut(Easing.ease)(Math.min(inW, outW));
};

export const activeCues = <K extends Cue['kind']>(cues: Cue[], kind: K, frame: number) =>
  cues.filter((c): c is Extract<Cue, { kind: K }> => c.kind === kind && frame >= c.start && frame <= c.end);

/** How many characters of a `type` cue are on screen at this frame. */
export const typedChars = (cue: Extract<Cue, { kind: 'type' }>, frame: number) =>
  Math.max(0, Math.min(cue.text.length, Math.floor((frame - cue.start - 6) / cue.framesPerChar)));

/** True while the avatar is actually pressing keys for this cue (not during its ease in/out). */
export const isPressingKeys = (cue: Extract<Cue, { kind: 'type' }>, frame: number) => {
  const n = typedChars(cue, frame);
  return frame >= cue.start + 6 && n < cue.text.length;
};

export const mix = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
