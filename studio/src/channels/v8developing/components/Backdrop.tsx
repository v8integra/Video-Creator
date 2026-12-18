import { AbsoluteFill, useVideoConfig } from 'remotion';
import { colors, fonts, safe } from '../theme';

/**
 * Navy background with the faint dot grid. Children sit inside the safe area:
 * the content box itself is inset, so nested AbsoluteFills respect it too.
 */
export const Backdrop: React.FC<{ children?: React.ReactNode; padded?: boolean }> = ({
  children,
  padded = true,
}) => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const x = padded ? (vertical ? width * safe.shortX : safe.long) : 0;
  const y = padded ? (vertical ? height * safe.shortY : safe.long) : 0;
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
      <AbsoluteFill style={{ top: y, bottom: y, left: x, right: x, width: 'auto', height: 'auto' }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
