import { Point } from './cues';

/**
 * Where everything sits in the 1920x1080 prototype frame. The panels draw from these
 * numbers and the cues aim at them, so "point at line 4" always lands on line 4.
 */
export const editor = {
  x: 110,
  y: 120,
  width: 1080,
  header: 60,
  padTop: 28,
  lineHeight: 56,
  fontSize: 34,
  gutter: 80,
  padLeft: 32,
};

export const terminal = {
  x: 110,
  y: 570,
  width: 1080,
  height: 400,
  header: 52,
  padTop: 24,
  lineHeight: 50,
  fontSize: 30,
  padLeft: 32,
};

/** Monospace glyphs are ~0.6 em wide in JetBrains Mono. */
const CHAR_W = 0.6;

/** Middle of the end of an editor line (1-based), a little past the last character. */
export const editorLineEnd = (line: number, text: string): Point => ({
  x: editor.x + editor.padLeft + editor.gutter + text.length * editor.fontSize * CHAR_W + 24,
  y: editor.y + editor.header + editor.padTop + (line - 1) * editor.lineHeight + editor.lineHeight / 2,
});

export const terminalLineEnd = (line: number, text: string): Point => ({
  x: terminal.x + terminal.padLeft + text.length * terminal.fontSize * CHAR_W + 24,
  y: terminal.y + terminal.header + terminal.padTop + (line - 1) * terminal.lineHeight + terminal.lineHeight / 2,
});

/** The avatar's rig, in frame coordinates. */
export const rig = {
  cx: 1540,
  headY: 430,
  headR: 96,
  shoulderY: 600,
  shoulderHalf: 78,
  upperArm: 112,
  forearm: 104,
  deskTop: 812,
  keyboard: { x: 1420, y: 790, width: 240, height: 34 },
};
