import type { TimedScene } from '../script/load';

/**
 * Frame at which a phrase is spoken in a scene, estimated from its word position.
 * It keeps visuals in step with the narration whatever the voice's pace, without
 * needing word timestamps.
 */
export const beat = (scene: TimedScene, phrase: string, offsetFrames = 0): number => {
  const words = scene.narration.split(/\s+/);
  const target = phrase.toLowerCase().split(/\s+/);
  // Keep inner dots (CLAUDE.md) but drop sentence punctuation.
  const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/\.+$/, '');
  const idx = words.findIndex((_, i) => target.every((t, j) => clean(words[i + j] ?? '') === clean(t)));
  if (idx < 0) throw new Error(`Phrase "${phrase}" not found in scene ${scene.n}`);
  // The narration fills the scene minus its trailing pad (~0.5 s at 30 fps).
  const spoken = scene.durationInFrames - 15;
  return Math.round((idx / words.length) * spoken) + offsetFrames;
};
