import { interpolate } from 'remotion';
import { clamp } from './Appear';
import { colors, fonts } from '../theme';

/**
 * The computer-as-a-kitchen illustration, drawn from simple shapes (original art).
 *   chef = CPU · spice rack = cache · counter = RAM · pantry = storage · line cooks = GPU
 * Everything is driven by plain numbers (0 → 1 progress values), so any lesson can
 * pose it: fill a label, split the chef into cores, move items onto the counter,
 * switch the lights off. Lessons on memory and operating systems reuse it.
 */
export type KitchenPart = 'storage' | 'ram' | 'cpu' | 'gpu' | 'cache';

export type KitchenProps = {
  /** Label fill per part: 0 = empty slot, 1 = filled. Omit a part to leave its slot empty. */
  labels?: Partial<Record<KitchenPart, number>>;
  /** Show the empty label slots at all (scene that introduces the kitchen). */
  slots?: boolean;
  /** Dim every part except these (0 → 1 strength). */
  focus?: { parts: KitchenPart[]; amount: number };
  /** 0 = one chef, 1 = four chefs labelled Core 1–4. */
  cores?: number;
  /** Items travelling from the pantry (0) to the counter (1). */
  counterItems?: { progress: number; color?: string; label?: string }[];
  /** Show the jar labels on the pantry shelves (photos, games, documents). */
  pantryLabels?: number;
  /** 1 = lights on, 0 = lights off. */
  lights?: number;
  /** 0 → 1: the spice rack appears. */
  cache?: number;
  /** Overall entrance (0 → 1). */
  enter?: number;
  width?: number;
};

const W = 1600;
const H = 700;

export const KITCHEN_TEXT: Record<KitchenPart, [string, string]> = {
  storage: ['Storage', 'the pantry'],
  ram: ['Memory (RAM)', 'the counter'],
  cpu: ['CPU', 'the chef'],
  gpu: ['GPU', 'the line cooks'],
  cache: ['Cache', 'the spice rack'],
};

const ZONES: Record<Exclude<KitchenPart, 'cache'>, { x: number; w: number }> = {
  storage: { x: 30, w: 300 },
  ram: { x: 390, w: 580 },
  cpu: { x: 1020, w: 280 },
  gpu: { x: 1340, w: 240 },
};

const wood = '#3B4A63';
const woodEdge = '#52627E';
const steel = '#64748B';

export const Chef: React.FC<{ x: number; y: number; s?: number; color?: string; tag?: string; tagOpacity?: number }> = ({ x, y, s = 1, color = colors.concept, tag, tagOpacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* hat */}
    <path d="M-34 -78 C-52 -80 -54 -112 -32 -114 C-28 -136 4 -140 12 -122 C30 -134 54 -116 40 -98 C52 -90 44 -76 34 -78 Z" fill="#F1F5F9" />
    <rect x={-32} y={-82} width={64} height={18} rx={4} fill="#E2E8F0" />
    {/* head */}
    <circle cx={0} cy={-40} r={26} fill="#E9C9A8" />
    {/* body */}
    <path d="M-48 70 V10 C-48 -6 -30 -14 0 -14 C30 -14 48 -6 48 10 V70 Z" fill="#F8FAFC" />
    <path d="M0 -14 V70" stroke="#CBD5E1" strokeWidth={3} />
    <circle cx={-12} cy={14} r={3.5} fill="#94A3B8" />
    <circle cx={-12} cy={34} r={3.5} fill="#94A3B8" />
    <path d="M-20 -14 L0 4 L20 -14" fill={color} />
    {tag ? (
      <g opacity={tagOpacity}>
        <circle cx={0} cy={-170} r={30} fill={colors.concept} />
        <text x={0} y={-158} textAnchor="middle" fontSize={36} fontWeight={700} fill={colors.bg} fontFamily={fonts.sans}>
          {tag}
        </text>
      </g>
    ) : null}
  </g>
);

const LineCook: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-46} width={28} height={10} rx={3} fill={colors.ai} />
    <circle cx={0} cy={-26} r={13} fill="#E9C9A8" />
    <path d="M-20 18 V-2 C-20 -10 -12 -13 0 -13 C12 -13 20 -10 20 -2 V18 Z" fill="#E2E8F0" />
  </g>
);

const Jar: React.FC<{ x: number; y: number; color: string; label?: string; labelOpacity?: number; w?: number; h?: number }> = ({ x, y, color, label, labelOpacity = 1, w = 56, h = 66 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 + 6} y={-h - 10} width={w - 12} height={12} rx={3} fill={steel} />
    <rect x={-w / 2} y={-h} width={w} height={h} rx={10} fill={`${color}55`} stroke={color} strokeWidth={3} />
    {label ? (
      <g opacity={labelOpacity}>
        <rect x={-w / 2 - 34} y={-h / 2 - 19} width={w + 68} height={38} rx={8} fill={colors.bg} stroke={colors.action} strokeWidth={2} />
        <text x={0} y={-h / 2 + 9} textAnchor="middle" fontSize={25} fontWeight={600} fill={colors.text} fontFamily={fonts.sans}>
          {label}
        </text>
      </g>
    ) : null}
  </g>
);

const JAR_COLORS = [colors.action, colors.concept, colors.warning, colors.ai, colors.success];
const SHELVES = [170, 280, 390, 500];
const PANTRY_LABELS: Record<number, string> = { 0: 'photos', 5: 'games', 10: 'documents' };

/** Where an item sits in the pantry (start) and on the counter (end). */
const itemPath = (i: number, p: number) => {
  const sx = 95 + (i % 3) * 85;
  const sy = SHELVES[1 + (i % 3)];
  const ex = ZONES.ram.x + 60 + i * 86;
  const ey = 392;
  const lift = Math.sin(Math.PI * p) * -70;
  return { x: interpolate(p, [0, 1], [sx, ex]), y: interpolate(p, [0, 1], [sy, ey]) + lift };
};

export const Kitchen: React.FC<KitchenProps> = ({ labels = {}, slots = true, focus, cores = 0, counterItems = [], pantryLabels = 0, lights = 1, cache = 0, enter = 1, width = W }) => {
  const dim = (part: KitchenPart) => (focus && !focus.parts.includes(part) ? 1 - 0.65 * focus.amount : 1);
  const scale = width / W;
  const chefSpread = cores;
  return (
    <svg width={width} height={H * scale} viewBox={`0 0 ${W} ${H}`} style={{ opacity: enter, overflow: 'visible' }}>
      {/* back wall + floor line */}
      <rect x={0} y={20} width={W} height={510} rx={24} fill={colors.bgRaised} opacity={0.55} />
      <path d={`M0 530 H${W}`} stroke={colors.line} strokeWidth={3} />

      {/* ── Pantry (storage) ── */}
      <g opacity={dim('storage')}>
        <rect x={ZONES.storage.x} y={60} width={ZONES.storage.w} height={460} rx={14} fill={wood} stroke={woodEdge} strokeWidth={4} />
        {SHELVES.map((y) => (
          <rect key={y} x={ZONES.storage.x + 10} y={y} width={ZONES.storage.w - 20} height={10} rx={3} fill={woodEdge} />
        ))}
        {SHELVES.slice(0, 4).map((y, r) =>
          [0, 1, 2].map((c) => {
            const i = r * 3 + c;
            return <Jar key={i} x={95 + c * 85} y={y} color={JAR_COLORS[i % JAR_COLORS.length]} w={52} h={i % 2 ? 58 : 70} label={PANTRY_LABELS[i] ?? undefined} labelOpacity={pantryLabels} />;
          }),
        )}
      </g>

      {/* ── Counter (RAM) ── */}
      <g opacity={dim('ram')}>
        <rect x={ZONES.ram.x} y={400} width={ZONES.ram.w} height={26} rx={6} fill="#CBD5E1" />
        <rect x={ZONES.ram.x + 16} y={426} width={ZONES.ram.w - 32} height={100} fill={wood} stroke={woodEdge} strokeWidth={4} />
        {[0, 1, 2, 3].map((d) => (
          <g key={d}>
            <rect x={ZONES.ram.x + 34 + d * 134} y={440} width={118} height={72} rx={6} fill="none" stroke={woodEdge} strokeWidth={3} />
            <circle cx={ZONES.ram.x + 140 + d * 134} cy={476} r={5} fill={woodEdge} />
          </g>
        ))}
      </g>

      {/* ── Stove, spice rack and chef (CPU + cache) ── */}
      <g opacity={dim('cache') * Math.min(1, cache * 1.5)}>
        <rect x={1030} y={58} width={250} height={14} rx={4} fill={woodEdge} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={1046 + i * 46} y={30} width={30} height={28} rx={6} fill={`${JAR_COLORS[i]}88`} stroke={JAR_COLORS[i]} strokeWidth={2} />
          </g>
        ))}
      </g>
      <g opacity={dim('cpu')}>
        {chefSpread < 0.02 ? (
          <Chef x={1160} y={330} />
        ) : (
          [-1.5, -0.5, 0.5, 1.5].map((o, i) => (
            <Chef key={o} x={1160 + o * 70 * chefSpread} y={330 + (1 - chefSpread) * 0} s={1 - 0.32 * chefSpread} tag={`${i + 1}`} tagOpacity={chefSpread} />
          ))
        )}
        <rect x={1020} y={340} width={280} height={186} rx={10} fill={steel} />
        <rect x={1020} y={326} width={280} height={22} rx={6} fill="#94A3B8" />
        {[1080, 1240].map((cx) => (
          <ellipse key={cx} cx={cx} cy={326} rx={44} ry={8} fill="#334155" />
        ))}
        <rect x={1046} y={390} width={228} height={110} rx={8} fill="#475569" />
        <path d="M1100 300 h60 v26 h-60 z" fill="#94A3B8" />
      </g>

      {/* ── Line cooks (GPU) ── */}
      <g opacity={dim('gpu')}>
        <rect x={ZONES.gpu.x} y={400} width={ZONES.gpu.w} height={22} rx={6} fill="#CBD5E1" />
        <rect x={ZONES.gpu.x + 14} y={422} width={ZONES.gpu.w - 28} height={104} fill={wood} stroke={woodEdge} strokeWidth={4} />
        {Array.from({ length: 15 }, (_, i) => (
          <LineCook key={i} x={ZONES.gpu.x + 36 + (i % 5) * 42} y={250 + Math.floor(i / 5) * 62} s={0.85} />
        ))}
      </g>

      {/* ── Items moving pantry → counter ── */}
      {counterItems.map((it, i) => {
        if (it.progress <= 0) return null;
        const { x, y } = itemPath(i, Math.min(1, it.progress));
        return <Jar key={i} x={x} y={y} color={it.color ?? JAR_COLORS[i % JAR_COLORS.length]} w={54} h={62} />;
      })}

      {/* lights off */}
      <rect x={0} y={0} width={W} height={H} fill="#020617" opacity={(1 - lights) * 0.72} />

      {/* ── Labels ── */}
      {(Object.keys(ZONES) as (keyof typeof ZONES)[]).map((part) => {
        const z = ZONES[part];
        const fill = labels[part] ?? 0;
        if (!slots && fill <= 0) return null;
        const [name, role] = KITCHEN_TEXT[part];
        const lit = interpolate(fill, [0, 1], [0, 1], clamp);
        return (
          <g key={part} opacity={dim(part)}>
            <rect x={z.x} y={566} width={z.w} height={112} rx={16} fill={lit > 0 ? `${colors.concept}1F` : 'transparent'} stroke={lit > 0 ? colors.concept : colors.muted} strokeWidth={3} strokeDasharray={lit > 0 ? undefined : '12 10'} />
            <g opacity={lit} transform={`translate(0 ${(1 - lit) * 10})`}>
              <text x={z.x + z.w / 2} y={612} textAnchor="middle" fontSize={34} fontWeight={700} fill={colors.concept} fontFamily={fonts.sans}>
                {name}
              </text>
              <text x={z.x + z.w / 2} y={652} textAnchor="middle" fontSize={26} fontWeight={600} fill={colors.muted} fontFamily={fonts.sans}>
                {role}
              </text>
            </g>
          </g>
        );
      })}
      {cache > 0 ? (
        <g opacity={(labels.cache ?? 0) * dim('cache')}>
          <rect x={1300} y={20} width={290} height={54} rx={12} fill={`${colors.concept}1F`} stroke={colors.concept} strokeWidth={3} />
          <text x={1445} y={56} textAnchor="middle" fontSize={28} fontWeight={700} fill={colors.concept} fontFamily={fonts.sans}>
            Cache · the spice rack
          </text>
          <path d="M1300 47 H1288" stroke={colors.concept} strokeWidth={3} />
        </g>
      ) : null}
    </svg>
  );
};
