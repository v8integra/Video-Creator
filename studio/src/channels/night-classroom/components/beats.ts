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
  // With the real voice, place the cue inside its sentence (by character position), so
  // pauses between sentences don't push cues early or late.
  const sents = scene.sentences;
  if (sents?.length && sents.reduce((a, x) => a + x.text.split(/\s+/).length, 0) === words.length) {
    let first = 0;
    for (const s of sents) {
      const ws = s.text.split(/\s+/);
      if (idx < first + ws.length) {
        const before = ws.slice(0, idx - first).join(' ').length;
        const frac = before === 0 ? 0 : (before + 1) / (s.text.length + 1);
        return Math.round(s.from + frac * (s.to - s.from)) + offsetFrames;
      }
      first += ws.length;
    }
  }
  // The narration fills the scene minus its trailing pad (~0.5 s at 30 fps).
  const spoken = scene.durationInFrames - 15;
  return Math.round((idx / words.length) * spoken) + offsetFrames;
};
