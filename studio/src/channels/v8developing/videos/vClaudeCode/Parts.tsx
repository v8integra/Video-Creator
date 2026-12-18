import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { CheckMark, FileIcon } from '../../components/Icons';
import { colors, fonts, type } from '../../theme';
import { Chip, Fade } from '../v07/Roadmap';
import { LockIcon } from '../v09/Parts';
import { Pop } from '../v11/Parts';
import type { Mark } from '../vMCP/Parts';

/** This video's accent: orange. Teal (the MCP special's colour) comes back only in chapter 7. */
export const CC = '#FF7A2F';
export const MOCK = 'Mock-up';
export const REAL = 'Real run · 2026-12-05';
export const REAL_FILE = 'Real file';

export const SRC = {
  setup: 'Claude Code docs · Setup',
  memory: 'Claude Code docs · Memory',
  perms: 'Claude Code docs · Permissions',
  modes: 'Claude Code docs · Permission modes',
  skills: 'Claude Code docs · Skills',
  hooks: 'Claude Code docs · Hooks',
  agents: 'Claude Code docs · Subagents',
  mcp: 'Claude Code docs · MCP',
  plugins: 'Claude Code docs · Plugins',
} as const;

/** The seven chapters, as the roadmap strip names them. */
export const CHAPTERS = ['Why + install', 'CLAUDE.md + permissions', 'Plan mode', 'Skills', 'Hooks', 'Subagents', 'MCP + plugins'] as const;

/** Content area under a header. */
export const MID = { top: 130 } as const;

/** A mark (highlighted lines in a Pane) in this video's accent unless told otherwise. */
export const mk = (lines: number[], at: number, color: string = CC): Mark => ({ lines, at, color });

/** The real status-bar labels Shift+Tab cycles through. */
export const MODES = {
  manual: '⏸ manual mode on',
  edits: '⏵⏵ accept edits on',
  plan: '⏸ plan mode on',
  auto: '⏵⏵ auto mode on',
} as const;
export type ModeKey = keyof typeof MODES;
export const modeColor = (m: ModeKey) => (m === 'manual' ? colors.muted : m === 'edits' ? colors.human : m === 'plan' ? '#5EEAD4' : colors.ai);

/** The seven-step roadmap strip: `current` outlined, steps light at `lit` frames, tick at `ticks` frames. */
export const Roadmap: React.FC<{ current?: number; lit?: number[]; ticks?: number[]; all?: boolean; width?: number; at?: number; size?: number }> = ({
  current = 0,
  lit = [],
  ticks = [],
  all,
  width = 1720,
  at = 0,
  size = 26,
}) => {
  const frame = useCurrentFrame();
  return (
    <Fade at={at} style={{ width, display: 'flex', gap: 10 }}>
      {CHAPTERS.map((c, i) => {
        const n = i + 1;
        const on = all || n === current || frame >= (lit[i] ?? 1e9);
        const ticked = frame >= (ticks[i] ?? 1e9);
        const p = all || n === current ? 1 : ramp(frame, lit[i] ?? 1e9, 8);
        const accent = n === 7 && current === 7 ? '#2DD4BF' : CC;
        return (
          <div
            key={c}
            style={{
              flex: `${c.length + 5} 1 0`,
              height: size * 2.4,
              borderRadius: 14,
              border: `3px solid ${on ? accent : colors.line}`,
              background: n === current ? `${accent}40` : `rgba(255, 122, 47, ${0.12 * p})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: size,
              fontWeight: 800,
              color: on ? colors.text : colors.muted,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: on ? accent : colors.muted }}>{n}</span> {c}
            {ticked ? <span style={{ color: colors.success, opacity: ramp(frame, ticks[i], 6) }}>✓</span> : null}
          </div>
        );
      })}
    </Fade>
  );
};

/** The chapter card that opens each chapter: "CHAPTER 3", its title, and the roadmap with this step lit. */
export const ChapterCard: React.FC<{ n: number; title: string; color?: string }> = ({ n, title, color = CC }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
    <Pop at={0}><div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '0.2em', color }}>{`CHAPTER ${n}`}</div></Pop>
    <Pop at={4}><div style={{ fontSize: 100, fontWeight: 800, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{title}</div></Pop>
    <Roadmap current={n} at={10} width={1720} size={24} />
  </div>
);

/** Frames the chapter card holds before the chapter's content takes over. */
export const CARD_FRAMES = 75;

/** "KICKER · Title" header in the accent. */
export const Header: React.FC<{ kicker: string; title: string; color?: string }> = ({ kicker, title, color = CC }) => (
  <Fade at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color, whiteSpace: 'nowrap' }}>{kicker}</div>
    <div style={{ fontSize: type.title, fontWeight: 700, whiteSpace: 'nowrap' }}>{title}</div>
  </Fade>
);

/** One line in the Claude Code terminal mock-up. */
export type CCLine = {
  t: string;
  at: number;
  /** you: the prompt · tool: a tool call · out: a tool result · say: Claude's text · dim: muted · ok / bad: green / red result */
  kind?: 'you' | 'tool' | 'out' | 'say' | 'dim' | 'ok' | 'bad' | 'plain';
  glow?: { at: number; color?: string };
  wrap?: boolean;
};

const lead: Record<NonNullable<CCLine['kind']>, { mark: string; markColor: string; color: string; weight?: number }> = {
  you: { mark: '> ', markColor: colors.muted, color: colors.text, weight: 600 },
  tool: { mark: '● ', markColor: CC, color: colors.text, weight: 600 },
  out: { mark: '  ⎿  ', markColor: colors.muted, color: colors.muted },
  say: { mark: '● ', markColor: colors.text, color: colors.text },
  dim: { mark: '', markColor: colors.muted, color: colors.muted },
  ok: { mark: '  ⎿  ', markColor: colors.muted, color: colors.success },
  bad: { mark: '  ⎿  ', markColor: colors.muted, color: colors.warning },
  plain: { mark: '', markColor: colors.muted, color: colors.text },
};

/**
 * The series' Claude Code terminal (original mock-up, no logo): title bar, lines that appear at
 * their frames, and the real status-bar mode label at the bottom. `mode` can change over time.
 */
export const CCTerm: React.FC<{
  lines: CCLine[];
  width?: number;
  size?: number;
  title?: string;
  tag?: string;
  mode?: ModeKey | { m: ModeKey; at: number }[];
  minHeight?: number;
  hideStatus?: boolean;
  style?: React.CSSProperties;
}> = ({ lines, width = 1400, size = 26, title = 'claude · matter-tracker', tag, mode = 'manual', minHeight, hideStatus, style }) => {
  const frame = useCurrentFrame();
  const modes = typeof mode === 'string' ? [{ m: mode, at: 0 }] : mode;
  const cur = [...modes].reverse().find((x) => frame >= x.at) ?? modes[0];
  const flash = 1 - ramp(frame, cur.at, 12);
  return (
    <div style={{ width, borderRadius: 18, background: '#07090F', border: `3px solid ${CC}88`, overflow: 'hidden', boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${CC}22`, ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 18px', background: '#1A1410', fontSize: 21, fontWeight: 700, color: colors.muted }}>
        {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}
        <span style={{ marginLeft: 8, fontFamily: fonts.mono }}>{title}</span>
        {tag ? <span style={{ marginLeft: 'auto', fontSize: 17, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{tag}</span> : null}
      </div>
      <div style={{ padding: '14px 22px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.45, fontVariantLigatures: 'none', minHeight }}>
        {lines.map((l, i) => {
          const k = lead[l.kind ?? 'plain'];
          const g = l.glow && frame >= l.glow.at ? l.glow.color ?? CC : null;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                opacity: ramp(frame, l.at, 4),
                background: g ? `${g}2E` : 'transparent',
                borderLeft: `5px solid ${g ?? 'transparent'}`,
                marginLeft: -14,
                paddingLeft: 9,
                whiteSpace: l.wrap ? 'pre-wrap' : 'pre',
              }}
            >
              <span style={{ color: k.markColor, flexShrink: 0, whiteSpace: 'pre' }}>{k.mark}</span>
              <span style={{ color: k.color, fontWeight: k.weight ?? 400 }}>{l.t || ' '}</span>
            </div>
          );
        })}
      </div>
      {hideStatus ? null : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '8px 22px', borderTop: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: size * 0.8 }}>
          <span style={{ color: modeColor(cur.m), fontWeight: 600, padding: '2px 10px', borderRadius: 8, background: `${modeColor(cur.m)}${flash > 0 ? '33' : '14'}`, scale: String(1 + 0.06 * flash) }}>{MODES[cur.m]}</span>
          <span style={{ color: colors.muted, opacity: 0.7 }}>(shift+tab to cycle)</span>
        </div>
      )}
    </div>
  );
};

/** A file card: icon + mono name, optional glow, padlock and tick. */
export const FileCard: React.FC<{ name: string; color?: string; size?: number; glow?: boolean; lock?: boolean; tick?: boolean; note?: string; dim?: boolean; style?: React.CSSProperties }> = ({
  name,
  color = colors.line,
  size = 30,
  glow,
  lock,
  tick,
  note,
  dim,
  style,
}) => (
  <div
    style={{
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '14px 22px',
      borderRadius: 16,
      border: `3px solid ${color}`,
      background: glow ? `${color}26` : colors.bgRaised,
      boxShadow: glow ? `0 0 40px ${color}66` : undefined,
      opacity: dim ? 0.4 : 1,
      ...style,
    }}
  >
    <FileIcon size={size * 1.4} color={color === colors.line ? colors.muted : color} />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontFamily: fonts.mono, fontSize: size, fontWeight: 600, whiteSpace: 'nowrap', fontVariantLigatures: 'none' }}>{name}</span>
      {note ? <span style={{ fontSize: size * 0.7, color: colors.muted, fontWeight: 700, whiteSpace: 'nowrap' }}>{note}</span> : null}
    </div>
    {lock ? <div style={{ marginLeft: 6 }}><LockIcon size={size * 1.3} color={colors.human} /></div> : null}
    {tick ? <CheckMark size={size * 1.2} /> : null}
  </div>
);

/** The visual motif: the project's `.claude/` setup, one item per chapter. */
export const TREE: { path: string; depth: number; ch: number; folder?: boolean }[] = [
  { path: 'CLAUDE.md', depth: 0, ch: 2 },
  { path: '.claude/', depth: 0, ch: 2, folder: true },
  { path: 'settings.json', depth: 1, ch: 2 },
  { path: 'hooks/  (5)', depth: 1, ch: 5, folder: true },
  { path: 'skills/run-evals/SKILL.md', depth: 1, ch: 4 },
  { path: 'agents/eval-reviewer.md', depth: 1, ch: 6 },
  { path: '.mcp.json', depth: 0, ch: 7 },
];

/**
 * The `.claude/` tree. `shown[i]` is the frame item i appears (1e9 = an empty slot);
 * `hot` items glow in the accent.
 */
export const SetupTree: React.FC<{ shown: number[]; hot?: number[]; size?: number; width?: number; title?: string }> = ({ shown, hot = [], size = 30, width = 640, title = 'matter-tracker/' }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, padding: '20px 26px', borderRadius: 22, background: '#0A0F22', border: `3px solid ${CC}`, fontFamily: fonts.mono, fontSize: size, fontVariantLigatures: 'none', display: 'flex', flexDirection: 'column', gap: size * 0.32 }}>
      <div style={{ color: colors.muted, fontWeight: 600 }}>{title}</div>
      {TREE.map((it, i) => {
        const p = ramp(frame, shown[i] ?? 1e9, 8);
        const h = hot.includes(i) && p > 0;
        const c = it.path === '.mcp.json' ? '#2DD4BF' : CC;
        return (
          <div key={it.path} style={{ display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 30 + it.depth * 44, position: 'relative', height: size * 1.35 }}>
            <div style={{ position: 'absolute', left: 30 + it.depth * 44, right: 0, top: 0, bottom: 0, borderRadius: 10, border: `2px dashed ${colors.line}`, opacity: 1 - p }} />
            <span style={{ opacity: p, color: it.folder ? c : colors.text, fontWeight: it.folder ? 700 : 500, background: h ? `${c}30` : 'transparent', borderRadius: 8, padding: '0 8px', whiteSpace: 'nowrap', scale: String(0.9 + 0.1 * p) }}>
              {it.folder ? '▸ ' : ''}{it.path}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/** A context window as a horizontal bar of labelled segments that fill in. */
export type Seg = { label?: string; color: string; size: number; at: number };
export const ContextBar: React.FC<{ segs: Seg[]; width?: number; height?: number; title?: string; total?: number }> = ({ segs, width = 1200, height = 70, title = 'Context', total = 100 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width }}>
      <div style={{ fontSize: 24, fontWeight: 800, color: colors.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{title}</div>
      <div style={{ position: 'relative', width, height, borderRadius: 14, border: `3px solid ${colors.line}`, background: '#0A0F22', display: 'flex', overflow: 'hidden' }}>
        {segs.map((s, i) => {
          const p = ramp(frame, s.at, 10);
          return (
            <div key={i} style={{ width: `${(s.size / total) * 100 * p}%`, height: '100%', background: `${s.color}55`, borderRight: p > 0 ? `2px solid ${colors.bg}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: height * 0.32, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden' }}>
              {p > 0.6 ? s.label : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A keycap. */
export const Key: React.FC<{ text: string; size?: number; down?: boolean }> = ({ text, size = 44, down }) => (
  <div style={{ padding: `${size * 0.3}px ${size * 0.6}px`, borderRadius: 14, border: `3px solid ${colors.text}`, borderBottomWidth: down ? 3 : 9, background: colors.bgRaised, fontSize: size, fontWeight: 800, translate: down ? '0px 6px' : undefined }}>{text}</div>
);

/** A small "Request" speech bubble vs "Rule" padlock pairing. */
export const Bubble: React.FC<{ text: string; color?: string; size?: number }> = ({ text, color = colors.ai, size = 34 }) => (
  <div style={{ position: 'relative', padding: '14px 26px', borderRadius: 22, border: `3px solid ${color}`, background: `${color}1E`, fontSize: size, fontWeight: 800 }}>
    {text}
    <div style={{ position: 'absolute', left: 30, bottom: -18, width: 30, height: 30, background: `${color}1E`, borderRight: `3px solid ${color}`, borderBottom: `3px solid ${color}`, rotate: '45deg', clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />
  </div>
);

/** A red stop sign (octagon). */
export const StopSign: React.FC<{ size?: number; text?: string }> = ({ size = 140, text = 'STOP' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill={colors.warning} stroke={colors.text} strokeWidth={4} />
    <text x="50" y="60" textAnchor="middle" fontSize="26" fontWeight="800" fill={colors.text} fontFamily="Inter, sans-serif">{text}</text>
  </svg>
);

/** A labelled hook slot: empty until `at`, then filled with a number and name. */
export const HookSlot: React.FC<{ n: number; name: string; at: number; active?: boolean; size?: number }> = ({ n, name, at, active, size = 26 }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 8);
  return (
    <div style={{ position: 'relative', flex: 1, height: size * 2.5, borderRadius: 14, border: `3px ${p > 0 ? 'solid' : 'dashed'} ${p > 0 ? CC : colors.line}`, background: active ? `${CC}40` : `rgba(255, 122, 47, ${0.1 * p})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
      <span style={{ color: p > 0 ? CC : colors.muted }}>{n}</span>
      <span style={{ opacity: p }}>{name}</span>
    </div>
  );
};

export const HOOKS = ['Protect files', 'Format after edits', 'Check before stopping', 'Notify me', 'Start with context'] as const;

/** The row of five day-one hook slots; slot i fills at `filled[i]`; `active` is outlined. */
export const HookSlots: React.FC<{ filled: number[]; active?: number; width?: number; size?: number }> = ({ filled, active, width = 1720, size = 24 }) => (
  <div style={{ display: 'flex', gap: 12, width }}>
    {HOOKS.map((h, i) => <HookSlot key={h} n={i + 1} name={h} at={filled[i] ?? 1e9} active={active === i + 1} size={size} />)}
  </div>
);

/** A chip that appears at a frame (re-export of the house chip with Pop). */
export const PopChip: React.FC<{ text: string; at: number; color?: string; size?: number; mono?: boolean }> = ({ text, at, color = CC, size = 28, mono }) => (
  <Pop at={at} style={{ fontVariantLigatures: 'none' }}><Chip text={text} color={color} size={size} mono={mono} /></Pop>
);
