import { useMemo } from 'react';
import { createTikTokStyleCaptions, type Caption } from '@remotion/captions';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, fonts } from '../theme';

type Props = {
  captions: Caption[];
  /** How often a new caption page starts. */
  combineWithinMs?: number;
};

/** Word-by-word highlighted captions for Shorts, inside the middle 70% of the frame. */
export const Captions: React.FC<Props> = ({ captions, combineWithinMs = 1200 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { pages } = useMemo(() => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: combineWithinMs }), [captions, combineWithinMs]);
  const ms = (frame / fps) * 1000;
  const page = pages.find((p) => ms >= p.startMs && ms < p.startMs + p.durationMs);
  if (!page) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: height * 0.2, pointerEvents: 'none' }}>
      <div
        style={{
          maxWidth: width * 0.7,
          textAlign: 'center',
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 64,
          lineHeight: 1.2,
          whiteSpace: 'pre-wrap',
          textShadow: '0 4px 24px rgba(0,0,0,0.7)',
        }}
      >
        {page.tokens.map((t) => {
          const active = ms >= t.fromMs && ms < t.toMs;
          return (
            <span key={t.fromMs} style={{ color: active ? colors.action : colors.text }}>
              {t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
