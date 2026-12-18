import { Audio } from '@remotion/media';
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { colors, fonts } from '../theme';
import { Avatar } from './Avatar';
import { activeCues, Cue, cueWeight, typedChars } from './cues';
import { editor, editorLineEnd, terminal, terminalLineEnd } from './layout';
import lines from './proto-lines.json';
import voice from './proto-voice.json';

/**
 * Prototype scene for the bootcamp channel's avatar teacher.
 * Placeholder narration (shown as captions), placeholder character, mock code.
 */

const CODE = [
  'function averageScore(scores) {',
  '  let total = 0;',
  '  for (const s of scores) total += s;',
  '  return total / scores.length;',
  '}',
];

const COMMAND = 'npm test';
const OUTPUT: { text: string; color: string }[] = [
  { text: '✓ averages three scores', color: colors.success },
  { text: '✗ handles an empty list', color: colors.warning },
  { text: '    Expected 0, received NaN', color: colors.warning },
  { text: 'Tests: 1 failed, 1 passed', color: colors.muted },
];

// Every talk cue lasts exactly as long as its voice clip (see scripts/avatar-proto-voice.mjs),
// and the rest of the timeline is laid out from those real lengths.
type LineId = keyof typeof lines;
const talkCue = (id: LineId, start: number): Extract<Cue, { kind: 'talk' }> => {
  const mouth = voice.lines[id].mouth;
  return { kind: 'talk', start, end: start + mouth.length, text: lines[id], mouth };
};

const FRAMES_PER_CHAR = 6;

const hello = talkCue('hello', 16);
const pointEditorStart = hello.end + 8;
const line = talkCue('line', pointEditorStart + 10);
const pointEditorEnd = line.end + 8;
const run = talkCue('run', pointEditorEnd + 6);
const TYPE_START = run.end - 6;
const ENTER_AT = TYPE_START + 6 + COMMAND.length * FRAMES_PER_CHAR + 8;
const OUTPUT_AT = ENTER_AT + 14;
const surprisedStart = OUTPUT_AT + 26;
const there = talkCue('there', surprisedStart + 4);
const pointTermStart = there.end + 16;
const nan = talkCue('nan', pointTermStart + 8);
const next = talkCue('next', nan.end + 18);

export const TALKS: { id: LineId; cue: Extract<Cue, { kind: 'talk' }> }[] = [
  { id: 'hello', cue: hello },
  { id: 'line', cue: line },
  { id: 'run', cue: run },
  { id: 'there', cue: there },
  { id: 'nan', cue: nan },
  { id: 'next', cue: next },
];

export const CUES: Cue[] = [
  ...TALKS.map((t) => t.cue),
  { kind: 'wave', start: 10, end: hello.end },
  { kind: 'express', start: 0, end: hello.end + 6, expression: 'happy' },
  { kind: 'point', start: pointEditorStart, end: pointEditorEnd, target: editorLineEnd(4, CODE[3]) },
  { kind: 'type', start: TYPE_START, end: ENTER_AT + 10, text: COMMAND, framesPerChar: FRAMES_PER_CHAR },
  { kind: 'express', start: surprisedStart, end: there.end + 14, expression: 'surprised' },
  { kind: 'point', start: pointTermStart, end: nan.end + 8, target: terminalLineEnd(4, OUTPUT[2].text) },
  { kind: 'express', start: next.start - 4, end: next.end + 40, expression: 'happy' },
  { kind: 'wave', start: next.end - 10, end: next.end + 40 },
];

export const AVATAR_PROTOTYPE_FRAMES = next.end + 50;

const Window: React.FC<{ x: number; y: number; width: number; height?: number; title: string; children: React.ReactNode }> = ({
  x,
  y,
  width,
  height,
  title,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width,
      height,
      borderRadius: 18,
      overflow: 'hidden',
      background: '#0E1530',
      border: `2px solid ${colors.line}`,
      boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 56, padding: '0 22px', borderBottom: `2px solid ${colors.line}`, boxSizing: 'border-box' }}>
      {[colors.warning, colors.human, colors.success].map((c) => (
        <div key={c} style={{ width: 16, height: 16, borderRadius: '50%', background: c, opacity: 0.8 }} />
      ))}
      <div style={{ marginLeft: 14, fontFamily: fonts.mono, fontSize: 24, color: colors.muted }}>{title}</div>
    </div>
    {children}
  </div>
);

/** A soft highlight bar behind a line, shown while the avatar points at it. */
const Highlight: React.FC<{ y: number; x: number; width: number; height: number; strength: number }> = ({ x, y, width, height, strength }) =>
  strength > 0.01 ? (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        borderRadius: 10,
        background: `rgba(255, 181, 71, ${0.16 * strength})`,
        border: `2px solid rgba(255, 181, 71, ${0.7 * strength})`,
      }}
    />
  ) : null;

export const AvatarPrototype: React.FC<{ debug?: boolean }> = ({ debug = true }) => {
  const frame = useCurrentFrame();

  const points = activeCues(CUES, 'point', frame);
  const pointStrength = (target: { y: number }) =>
    points.filter((c) => c.target.y === target.y).reduce((m, c) => Math.max(m, cueWeight(c, frame, 10)), 0);

  const typeCue = CUES.find((c) => c.kind === 'type') as Extract<Cue, { kind: 'type' }>;
  const typed = frame >= typeCue.start ? COMMAND.slice(0, typedChars(typeCue, frame)) : '';
  const cursorOn = Math.floor(frame / 15) % 2 === 0;

  const talk = activeCues(CUES, 'talk', frame)[0];
  const capOpacity = talk ? interpolate(frame, [talk.start, talk.start + 6, talk.end - 6, talk.end], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;

  const editorTarget = editorLineEnd(4, CODE[3]);
  const termTarget = terminalLineEnd(4, OUTPUT[2].text);
  const lineTop = (line: number) => editor.y + editor.header + editor.padTop + (line - 1) * editor.lineHeight;
  const termTop = (line: number) => terminal.y + terminal.header + terminal.padTop + (line - 1) * terminal.lineHeight;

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
      {/* Editor */}
      <Window x={editor.x} y={editor.y} width={editor.width} title="average.js">
        <div style={{ padding: `${editor.padTop}px ${editor.padLeft}px`, fontFamily: fonts.mono, fontSize: editor.fontSize, fontVariantLigatures: 'none' }}>
          {CODE.map((line, i) => (
            <div key={i} style={{ display: 'flex', height: editor.lineHeight, alignItems: 'center' }}>
              <span style={{ width: editor.gutter, color: colors.muted, opacity: 0.5 }}>{i + 1}</span>
              <span style={{ whiteSpace: 'pre' }}>{line}</span>
            </div>
          ))}
        </div>
      </Window>
      <Highlight x={editor.x + 14} y={lineTop(4)} width={editor.width - 28} height={editor.lineHeight} strength={pointStrength(editorTarget)} />

      {/* Terminal */}
      <Window x={terminal.x} y={terminal.y} width={terminal.width} height={terminal.height} title="Terminal">
        <div style={{ padding: `${terminal.padTop - 4}px ${terminal.padLeft}px`, fontFamily: fonts.mono, fontSize: terminal.fontSize, fontVariantLigatures: 'none' }}>
          <div style={{ height: terminal.lineHeight, display: 'flex', alignItems: 'center', whiteSpace: 'pre' }}>
            <span style={{ color: colors.success }}>$ </span>
            <span>{typed}</span>
            {frame < OUTPUT_AT && cursorOn ? <span style={{ color: colors.ai }}>▍</span> : null}
          </div>
          {OUTPUT.map((o, i) => {
            const at = OUTPUT_AT + i * 6;
            return (
              <div key={i} style={{ height: terminal.lineHeight, display: 'flex', alignItems: 'center', whiteSpace: 'pre', color: o.color, opacity: frame >= at ? 1 : 0 }}>
                {o.text}
              </div>
            );
          })}
        </div>
      </Window>
      <Highlight x={terminal.x + 14} y={termTop(4)} width={terminal.width - 28} height={terminal.lineHeight} strength={pointStrength(termTarget)} />

      <Avatar cues={CUES} />

      {TALKS.map(({ id, cue }) => (
        <Sequence key={id} from={cue.start} durationInFrames={cue.end - cue.start + 15} layout="none">
          <Audio src={staticFile(`avatar-proto/${id}.wav`)} />
        </Sequence>
      ))}

      {/* Placeholder narration as captions */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center', opacity: capOpacity }}>
        <div style={{ maxWidth: 1500, padding: '12px 26px', borderRadius: 14, background: 'rgba(8, 12, 26, 0.82)', fontSize: 36, fontWeight: 600, textAlign: 'center' }}>
          {talk?.text}
        </div>
      </div>

      {debug ? (
        <div style={{ position: 'absolute', right: 30, top: 24, fontFamily: fonts.mono, fontSize: 20, color: colors.muted, textAlign: 'right', lineHeight: 1.5 }}>
          <div>PROTOTYPE · frame {frame}</div>
          {CUES.filter((c) => frame >= c.start && frame <= c.end).map((c, i) => (
            <div key={i} style={{ color: colors.human }}>
              {c.kind === 'point' ? `point (${Math.round(c.target.x)}, ${Math.round(c.target.y)})` : c.kind === 'express' ? `express ${c.expression}` : c.kind}
            </div>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
