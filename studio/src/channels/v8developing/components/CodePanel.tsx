import { useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, fonts, scaleFor, type } from '../theme';

type Props = {
  /** File name shown in the window's title bar. */
  title?: string;
  lines: string[];
  /** Typing speed. */
  charsPerSecond?: number;
  delay?: number;
  width?: number;
};

/** A fake editor window that types code or a prompt line by line. */
export const CodePanel: React.FC<Props> = ({ title = 'prompt.txt', lines, charsPerSecond = 38, delay = 0, width: panelWidth = 1100 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(width);
  const p = enter(frame, fps, delay);
  const typed = Math.max(0, ((frame - delay - 10) / fps) * charsPerSecond);

  let remaining = typed;
  const shown = lines.map((line) => {
    const take = Math.min(line.length, Math.floor(remaining));
    remaining -= line.length + 4; // a short pause at each line break
    return line.slice(0, Math.max(0, take));
  });
  const activeLine = shown.findIndex((l, i) => l.length < lines[i].length);
  const cursorOn = Math.floor(frame / (fps / 2)) % 2 === 0;

  return (
    <div
      style={{
        ...enterStyle(p),
        width: panelWidth * s,
        borderRadius: 18 * s,
        overflow: 'hidden',
        background: '#0E1530',
        border: `2px solid ${colors.line}`,
        boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 * s, padding: `${16 * s}px ${22 * s}px`, borderBottom: `2px solid ${colors.line}` }}>
        {[colors.warning, colors.human, colors.success].map((c) => (
          <div key={c} style={{ width: 16 * s, height: 16 * s, borderRadius: '50%', background: c, opacity: 0.8 }} />
        ))}
        <div style={{ marginLeft: 14 * s, fontFamily: fonts.mono, fontSize: 24 * s, color: colors.muted }}>{title}</div>
      </div>
      <div style={{ padding: `${28 * s}px ${32 * s}px`, fontFamily: fonts.mono, fontSize: type.code * s, lineHeight: 1.55 }}>
        {lines.map((full, i) => (
          <div key={i} style={{ display: 'flex', gap: 28 * s, minHeight: type.code * s * 1.55 }}>
            <span style={{ color: colors.muted, opacity: 0.5, width: 28 * s, textAlign: 'right' }}>{i + 1}</span>
            <span style={{ whiteSpace: 'pre-wrap' }}>
              {shown[i]}
              {(i === activeLine || (activeLine === -1 && i === lines.length - 1)) && cursorOn ? (
                <span style={{ color: colors.ai }}>▍</span>
              ) : null}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
