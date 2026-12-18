import { AbsoluteFill } from 'remotion';
import { colors, fonts } from '../theme';

/**
 * Shared layout for vertical Short covers (1080 × 1920). Everything important sits in the
 * middle band, because the Shorts shelf and search results crop the top and bottom.
 */
export const ShortCover: React.FC<{ lesson: number; children: React.ReactNode }> = ({ lesson, children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `linear-gradient(${colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${colors.grid} 1px, transparent 1px), radial-gradient(circle at 50% 55%, #134E4A 0%, ${colors.bg} 55%)`,
      backgroundSize: '48px 48px, 48px 48px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 60,
      padding: '0 90px',
      textAlign: 'center',
    }}
  >
    {children}
    <div style={{ position: 'absolute', bottom: 330, fontSize: 38, fontWeight: 700, letterSpacing: '0.2em', color: colors.concept }}>LEARN TO CODE · LESSON {lesson}</div>
  </AbsoluteFill>
);
