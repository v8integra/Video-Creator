import { colors } from '../theme';

/** Simple original line icons drawn from basic shapes (no logos, no borrowed art). */
type P = { size?: number; color?: string };
const S: React.FC<P & { children: React.ReactNode }> = ({ size = 120, color = colors.concept, children }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const ICONS = {
  phone: (p: P) => (
    <S {...p}>
      <rect x="30" y="10" width="40" height="80" rx="8" />
      <path d="M45 80 H55" />
    </S>
  ),
  browser: (p: P) => (
    <S {...p}>
      <rect x="10" y="18" width="80" height="64" rx="8" />
      <path d="M10 34 H90" />
      <circle cx="20" cy="26" r="2" />
      <circle cx="28" cy="26" r="2" />
    </S>
  ),
  controller: (p: P) => (
    <S {...p}>
      <path d="M22 36 H78 C90 36 94 70 84 74 C76 78 70 62 62 62 H38 C30 62 24 78 16 74 C6 70 10 36 22 36 Z" />
      <path d="M30 46 V56 M25 51 H35" />
      <circle cx="66" cy="48" r="2" />
      <circle cx="72" cy="54" r="2" />
    </S>
  ),
  computer: (p: P) => (
    <S {...p}>
      <rect x="12" y="16" width="76" height="52" rx="6" />
      <path d="M40 84 H60 M50 68 V84" />
    </S>
  ),
  internet: (p: P) => (
    <S {...p}>
      <path d="M18 44 C38 24 62 24 82 44 M28 56 C42 42 58 42 72 56 M40 68 C46 62 54 62 60 68" />
      <circle cx="50" cy="78" r="3" />
    </S>
  ),
  folder: (p: P) => (
    <S {...p}>
      <path d="M10 28 H40 L48 36 H90 V80 H10 Z" />
    </S>
  ),
  cloud: (p: P) => (
    <S {...p}>
      <path d="M28 76 C12 76 10 52 28 50 C30 30 58 26 64 44 C82 40 92 60 80 70 C76 74 72 76 68 76 Z" />
    </S>
  ),
  envelope: (p: P) => (
    <S {...p}>
      <rect x="12" y="24" width="76" height="52" rx="6" />
      <path d="M12 28 L50 54 L88 28" />
    </S>
  ),
  lock: (p: P) => (
    <S {...p}>
      <rect x="22" y="44" width="56" height="42" rx="6" />
      <path d="M34 44 V32 C34 14 66 14 66 32 V44" />
    </S>
  ),
  laptop: (p: P) => (
    <S {...p}>
      <rect x="20" y="20" width="60" height="42" rx="4" />
      <path d="M8 74 H92 L84 66 H16 Z" />
    </S>
  ),
  file: (p: P) => (
    <S {...p}>
      <path d="M26 10 H60 L76 26 V90 H26 Z M60 10 V26 H76" />
    </S>
  ),
  duck: (p: P) => (
    <S {...p}>
      <circle cx="60" cy="34" r="16" />
      <path d="M76 34 L90 38 L76 42" />
      <path d="M20 56 C30 50 46 52 50 50 C66 48 82 56 80 70 C78 84 30 86 22 74 C18 68 16 62 20 56 Z" />
      <circle cx="64" cy="30" r="1.5" />
    </S>
  ),
  calculator: (p: P) => (
    <S {...p}>
      <rect x="24" y="10" width="52" height="80" rx="6" />
      <rect x="32" y="18" width="36" height="16" rx="2" />
      <path d="M36 48 H40 M50 48 H54 M64 48 H64 M36 62 H40 M50 62 H54 M36 76 H40 M50 76 H54 M64 62 V78" />
    </S>
  ),
  quiz: (p: P) => (
    <S {...p}>
      <rect x="16" y="12" width="68" height="76" rx="6" />
      <path d="M40 36 C40 26 60 26 60 36 C60 44 50 44 50 52 M50 64 V65" />
    </S>
  ),
  page: (p: P) => (
    <S {...p}>
      <rect x="16" y="12" width="68" height="76" rx="6" />
      <path d="M28 30 H72 M28 44 H72 M28 58 H56" />
    </S>
  ),
  timer: (p: P) => (
    <S {...p}>
      <circle cx="50" cy="56" r="32" />
      <path d="M50 56 V36 M42 12 H58 M50 12 V24" />
    </S>
  ),
  calendar: (p: P) => (
    <S {...p}>
      <rect x="14" y="20" width="72" height="66" rx="6" />
      <path d="M14 38 H86 M32 12 V28 M68 12 V28" />
    </S>
  ),
  classroom: (p: P) => (
    <S {...p}>
      <rect x="14" y="14" width="72" height="40" rx="4" />
      <path d="M26 30 H60 M26 40 H48" />
      <circle cx="30" cy="70" r="6" />
      <circle cx="50" cy="70" r="6" />
      <circle cx="70" cy="70" r="6" />
    </S>
  ),
  person: (p: P) => (
    <S {...p}>
      <circle cx="50" cy="32" r="16" />
      <path d="M18 90 C18 58 82 58 82 90" />
    </S>
  ),
} as const;

export type IconName = keyof typeof ICONS;
export const Icon: React.FC<P & { name: IconName }> = ({ name, ...p }) => ICONS[name](p);
