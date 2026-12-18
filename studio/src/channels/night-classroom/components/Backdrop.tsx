import { AbsoluteFill, useVideoConfig } from 'remotion';
import { colors, fonts, SAFE } from '../theme';

/**
 * Deep slate with a faint notebook grid. Children sit inside the safe area; the
 * content box is inset explicitly because AbsoluteFill forces width/height 100%.
 */
export const Backdrop: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const x = vertical ? width * 0.15 : SAFE;
  const y = vertical ? height * 0.15 : SAFE;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        backgroundImage: `linear-gradient(${colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${colors.grid} 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
        color: colors.text,
        fontFamily: fonts.sans,
      }}
    >
      <AbsoluteFill style={{ top: y, bottom: y, left: x, right: x, width: 'auto', height: 'auto' }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
