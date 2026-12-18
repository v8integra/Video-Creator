import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, scaleFor, type } from '../theme';

export type OutroCard = {
  title: string;
  /** Shows a "Coming soon" tag for a video that isn't published yet. */
  comingSoon?: boolean;
  /** The published video's thumbnail (path under public/). Fills the card; the title sits below it. */
  image?: string;
};

type Props = {
  cards: OutroCard[];
  heading?: string;
  subscribeLine?: string;
};

/** Next-video card(s) plus a subscribe reminder. Plan for 10–15 s on screen. */
export const Outro: React.FC<Props> = ({ cards, heading = 'Up next', subscribeLine = 'Subscribe for the build-alongs' }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(width);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56 * s, width: '100%' }}>
      <div style={{ ...enterStyle(enter(frame, fps, 0)), fontSize: type.title * s, fontWeight: 700 }}>{heading}</div>
      <div style={{ display: 'flex', gap: 48 * s }}>
        {cards.map((card, i) => {
          const p = enter(frame, fps, 8 + i * 8);
          if (card.image) {
            return (
              <div key={card.title} style={{ ...enterStyle(p), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 * s }}>
                <Img
                  src={staticFile(card.image)}
                  style={{ width: 640 * s, height: 360 * s, objectFit: 'cover', borderRadius: 24 * s, border: `3px solid ${colors.human}`, boxShadow: '0 30px 80px rgba(0,0,0,0.45)' }}
                />
                <div style={{ fontSize: type.label * s, fontWeight: 700, maxWidth: 640 * s, textAlign: 'center', lineHeight: 1.2 }}>{card.title}</div>
              </div>
            );
          }
          return (
            <div
              key={card.title}
              style={{
                ...enterStyle(p),
                position: 'relative',
                width: 640 * s,
                height: 360 * s,
                borderRadius: 24 * s,
                border: `3px solid ${card.comingSoon ? colors.muted : colors.human}`,
                borderStyle: card.comingSoon ? 'dashed' : 'solid',
                background: `linear-gradient(160deg, ${colors.bgRaised}, #0D1530)`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: 36 * s,
                gap: 12 * s,
              }}
            >
              {card.comingSoon ? (
                <div
                  style={{
                    position: 'absolute',
                    top: 28 * s,
                    left: 36 * s,
                    padding: `${8 * s}px ${16 * s}px`,
                    borderRadius: 10 * s,
                    background: `${colors.human}26`,
                    color: colors.human,
                    fontSize: 24 * s,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                  }}
                >
                  Coming soon
                </div>
              ) : null}
              <div style={{ fontSize: (type.subtitle + 4) * s, fontWeight: 700, lineHeight: 1.15 }}>{card.title}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          ...enterStyle(enter(frame, fps, 24)),
          display: 'flex',
          alignItems: 'center',
          gap: 18 * s,
          padding: `${18 * s}px ${34 * s}px`,
          borderRadius: 999,
          background: colors.human,
          color: colors.bg,
          fontSize: type.label * s,
          fontWeight: 700,
        }}
      >
        <span style={{ fontSize: 26 * s }}>▶</span>
        {subscribeLine}
      </div>
    </div>
  );
};
