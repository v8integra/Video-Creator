import { useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, scaleFor, type } from '../theme';

type Props = {
  term: string;
  definition: string;
  tone?: 'ai' | 'human';
  delay?: number;
};

/** A word plus its one-line definition, for vocabulary moments. */
export const TermCard: React.FC<Props> = ({ term, definition, tone = 'ai', delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(width);
  const p = enter(frame, fps, delay);
  const accent = tone === 'ai' ? colors.ai : colors.human;
  return (
    <div
      style={{
        ...enterStyle(p),
        display: 'flex',
        flexDirection: 'column',
        gap: 16 * s,
        padding: `${36 * s}px ${44 * s}px`,
        maxWidth: 1100 * s,
        borderRadius: 20 * s,
        background: colors.bgRaised,
        border: `2px solid ${colors.line}`,
        borderLeft: `${8 * s}px solid ${accent}`,
      }}
    >
      <div style={{ fontSize: type.label * s, color: colors.muted, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600 }}>
        Term
      </div>
      <div style={{ fontSize: type.title * s, fontWeight: 700, color: accent, lineHeight: 1.05 }}>{term}</div>
      <div style={{ fontSize: type.body * s, lineHeight: 1.35 }}>{definition}</div>
    </div>
  );
};
