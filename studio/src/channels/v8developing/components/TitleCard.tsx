import { interpolate, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { colors, enter, enterStyle, fonts, scaleFor, type } from '../theme';

type Highlight = { word: string; tone: 'ai' | 'human' };

type Props = {
  title: string;
  subtitle?: string;
  /** Words in the title to color blue (AI) or amber (human). */
  highlights?: Highlight[];
  delay?: number;
  size?: number;
  align?: 'left' | 'center';
};

const colorize = (title: string, highlights: Highlight[]) => {
  if (!highlights.length) return title;
  const pattern = new RegExp(`(${highlights.map((h) => h.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  return title.split(pattern).map((part, i) => {
    const h = highlights.find((x) => x.word === part);
    return h ? (
      <span key={i} style={{ color: h.tone === 'ai' ? colors.ai : colors.human }}>
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    );
  });
};

/** Big headline, small subtitle, and an accent underline that draws in. */
export const TitleCard: React.FC<Props> = ({ title, subtitle, highlights = [], delay = 0, size, align = 'left' }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(width);
  const head = enter(frame, fps, delay);
  const sub = enter(frame, fps, delay + 8);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 * s, maxWidth: 1500 * s, alignItems: align === 'center' ? 'center' : 'flex-start', textAlign: align }}>
      <div
        style={{
          ...enterStyle(head),
          fontSize: (size ?? type.headline) * s,
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: '-0.02em',
        }}
      >
        {colorize(title, highlights)}
      </div>
      <div
        style={{
          height: 8 * s,
          borderRadius: 4,
          background: `linear-gradient(90deg, ${colors.ai}, ${colors.human})`,
          width: `${interpolate(frame, [delay + 6, delay + 26], [0, 100], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          })}%`,
          maxWidth: 360 * s,
        }}
      />
      {subtitle ? (
        <div
          style={{
            ...enterStyle(sub),
            fontSize: type.subtitle * s,
            color: colors.muted,
            fontWeight: 400,
            fontFamily: fonts.sans,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
