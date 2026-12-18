import { colors } from '../theme';

type IconProps = { size?: number; color?: string };

/** Original line icons drawn from basic shapes, so nothing borrows anyone's artwork. */
export const ReceiptIcon: React.FC<IconProps> = ({ size = 120, color = colors.human }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    <path d="M24 10 H76 V88 L67 82 L58 88 L50 82 L42 88 L33 82 L24 88 Z" />
    <path d="M35 30 H65 M35 44 H65 M35 58 H54" />
  </svg>
);

export const ChatIcon: React.FC<IconProps> = ({ size = 120, color = colors.ai }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    <path d="M14 22 H86 V66 H44 L26 82 V66 H14 Z" />
    <path d="M32 40 H68 M32 52 H56" />
  </svg>
);

export const CodeIcon: React.FC<IconProps> = ({ size = 120, color = colors.success }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <path d="M34 30 L14 50 L34 70 M66 30 L86 50 L66 70 M56 22 L44 78" />
  </svg>
);

const Line: React.FC<IconProps & { d: string; extra?: React.ReactNode }> = ({ size = 120, color = colors.human, d, extra }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <path d={d} />
    {extra}
  </svg>
);

export const SearchIcon: React.FC<IconProps> = (p) => <Line {...p} d="M62 62 L84 84" extra={<circle cx="42" cy="42" r="24" />} />;
export const FileIcon: React.FC<IconProps> = (p) => <Line {...p} d="M26 12 H60 L76 28 V88 H26 Z M60 12 V28 H76 M38 50 H64 M38 64 H64" />;
export const CalendarIcon: React.FC<IconProps> = (p) => <Line {...p} d="M16 24 H84 V86 H16 Z M16 40 H84 M34 14 V30 M66 14 V30" extra={<rect x="30" y="54" width="14" height="12" fill={p.color ?? colors.human} stroke="none" />} />;
export const ShieldIcon: React.FC<IconProps> = (p) => <Line {...p} d="M50 10 L82 22 V48 C82 70 66 84 50 90 C34 84 18 70 18 48 V22 Z M36 50 L46 60 L66 40" />;
export const CoinIcon: React.FC<IconProps> = (p) => <Line {...p} d="M50 30 V70 M60 38 C56 33 40 32 40 42 C40 52 60 48 60 58 C60 68 44 67 40 62" extra={<circle cx="50" cy="50" r="36" />} />;
export const StopwatchIcon: React.FC<IconProps> = (p) => <Line {...p} d="M50 56 L50 38 M42 12 H58 M50 12 V22 M76 26 L82 20" extra={<circle cx="50" cy="56" r="32" />} />;
export const FlagIcon: React.FC<IconProps> = (p) => <Line {...p} d="M24 90 V14 M24 16 H74 L64 32 L74 48 H24" />;
export const AlertIcon: React.FC<IconProps> = ({ size = 48, color = colors.warning }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="44" fill={`${color}26`} stroke={color} strokeWidth={7} />
    <path d="M50 26 V56" stroke={color} strokeWidth={10} strokeLinecap="round" />
    <circle cx="50" cy="73" r="6" fill={color} />
  </svg>
);
export const CheckMark: React.FC<IconProps> = ({ size = 40, color = colors.success }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 54 L42 74 L80 30" />
  </svg>
);
export const CrossMark: React.FC<IconProps> = ({ size = 40, color = colors.warning }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={12} strokeLinecap="round">
    <path d="M26 26 L74 74 M74 26 L26 74" />
  </svg>
);

/** A simple person: round head, rounded shoulders. */
export const Figure: React.FC<IconProps> = ({ size = 40, color = colors.muted }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 40 50" fill={color}>
    <circle cx="20" cy="12" r="9" />
    <path d="M4 48 C4 30 36 30 36 48 Z" />
  </svg>
);

export const Laptop: React.FC<IconProps & { children?: React.ReactNode }> = ({ size = 420, color = colors.text, children }) => (
  <div style={{ position: 'relative', width: size, height: size * 0.7 }}>
    <div
      style={{
        position: 'absolute',
        left: size * 0.08,
        right: size * 0.08,
        top: 0,
        height: size * 0.6,
        borderRadius: size * 0.03,
        border: `${Math.max(3, size * 0.012)}px solid ${color}`,
        background: '#0E1530',
        overflow: 'hidden',
        padding: size * 0.04,
      }}
    >
      {children}
    </div>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: size * 0.07,
        borderRadius: `0 0 ${size * 0.04}px ${size * 0.04}px`,
        background: color,
        opacity: 0.85,
      }}
    />
  </div>
);
