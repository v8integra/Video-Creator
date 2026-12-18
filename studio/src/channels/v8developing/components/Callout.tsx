import { useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, scaleFor, type } from '../theme';

type Props = {
  text: string;
  /** Types the text out instead of showing it all at once. */
  typed?: boolean;
  charsPerSecond?: number;
  delay?: number;
};

/** A highlighted box for a key takeaway. */
export const Callout: React.FC<Props> = ({ text, typed = false, charsPerSecond = 30, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(width);
  const p = enter(frame, fps, delay);
  const count = typed ? Math.floor(Math.max(0, ((frame - delay - 8) / fps) * charsPerSecond)) : text.length;
  return (
    <div
      style={{
        ...enterStyle(p),
        maxWidth: 1400 * s,
        padding: `${44 * s}px ${56 * s}px`,
        borderRadius: 24 * s,
        background: `linear-gradient(135deg, ${colors.human}22, ${colors.ai}18)`,
        border: `3px solid ${colors.human}`,
        fontSize: (type.subtitle + 8) * s,
        fontWeight: 600,
        lineHeight: 1.3,
      }}
    >
      {/* The full text reserves the box's size so it doesn't grow while typing. */}
      <span>{text.slice(0, count)}</span>
      <span style={{ opacity: 0 }}>{text.slice(count)}</span>
    </div>
  );
};
