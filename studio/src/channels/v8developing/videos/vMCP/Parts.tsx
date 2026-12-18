import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { colors, fonts, type } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Chip, Fade } from '../v07/Roadmap';
import { Pop } from '../v11/Parts';

/** This video's accent: teal, used for everything MCP (host/client/server boxes, the plug, chapter cards). */
export const TEAL = '#2DD4BF';
export const EXAMPLE = 'Example output';
export const REAL = 'Real capture · our server';
export const MOCK = 'Mock-up';

export const SRC = {
  site: 'modelcontextprotocol.io',
  spec: 'MCP spec · 2026-07-28',
  arch: 'MCP spec · Architecture',
  changelog: 'MCP spec changelog · 2026-07-28',
  auth: 'MCP spec · Authorization',
  release: 'MCP blog · 2026-07-28 release',
  aaif: 'MCP blog · Dec 9, 2025',
  anthropic: 'Anthropic · Nov 25, 2024',
  sdk: 'MCP Python SDK docs',
  stdout: 'MCP docs · Never write to stdout',
  cc: 'Claude Code docs · MCP',
  api: 'Anthropic docs · MCP connector',
} as const;

/** The seven chapters, as the roadmap strip names them. */
export const CHAPTERS = ['Why', 'How', 'Building blocks', 'Use', 'Build a server', 'Build an app', 'Design'] as const;

/** Content area under a header. */
export const MID = { top: 130 } as const;

/**
 * The seven-step roadmap strip. `current` (1–7) is outlined teal; steps light at their `lit`
 * frame (or all from 0 when `all`), and tick at their `ticks` frame.
 */
export const Roadmap: React.FC<{ current?: number; lit?: number[]; ticks?: number[]; all?: boolean; width?: number; at?: number; size?: number }> = ({
  current = 0,
  lit = [],
  ticks = [],
  all,
  width = 1700,
  at = 0,
  size = 28,
}) => {
  const frame = useCurrentFrame();
  return (
    <Fade at={at} style={{ width, display: 'flex', gap: 10 }}>
      {CHAPTERS.map((c, i) => {
        const n = i + 1;
        const on = all || n === current || frame >= (lit[i] ?? 1e9);
        const ticked = frame >= (ticks[i] ?? 1e9);
        const p = all || n === current ? 1 : ramp(frame, lit[i] ?? 1e9, 8);
        return (
          <div
            key={c}
            style={{
              flex: 1,
              height: size * 2.4,
              borderRadius: 14,
              border: `3px solid ${on ? TEAL : colors.line}`,
              background: n === current ? `${TEAL}40` : `rgba(45, 212, 191, ${0.12 * p})`,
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
            <span style={{ color: on ? TEAL : colors.muted }}>{n}</span> {c}
            {ticked ? <span style={{ color: colors.success, opacity: ramp(frame, ticks[i], 6) }}>✓</span> : null}
          </div>
        );
      })}
    </Fade>
  );
};

/** The chapter card that opens each chapter: "CHAPTER 3", its title, and the roadmap with this step lit. */
export const ChapterCard: React.FC<{ n: number; title: string }> = ({ n, title }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
    <Pop at={0}><div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '0.2em', color: TEAL }}>{`CHAPTER ${n}`}</div></Pop>
    <Pop at={4}><div style={{ fontSize: 110, fontWeight: 800, letterSpacing: '-0.02em' }}>{title}</div></Pop>
    <Roadmap current={n} at={10} width={1600} size={26} />
  </div>
);

/** Frames the chapter card holds before the chapter's content takes over. */
export const CARD_FRAMES = 75;

/** "KICKER · Title" header in teal. */
export const Header: React.FC<{ kicker: string; title: string; color?: string }> = ({ kicker, title, color = TEAL }) => (
  <Fade at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color, whiteSpace: 'nowrap' }}>{kicker}</div>
    <div style={{ fontSize: type.title, fontWeight: 700, whiteSpace: 'nowrap' }}>{title}</div>
  </Fade>
);

/** The plug: the motif for an MCP server (original line drawing). */
export const PlugIcon: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = TEAL }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M36 8 V28 M64 8 V28" />
    <path d="M22 28 H78 V48 C78 64 64 72 50 72 C36 72 22 64 22 48 Z" fill={`${color}33`} />
    <path d="M50 72 V94" />
  </svg>
);

/** The socket on a host: where a server plugs in. */
export const SocketIcon: React.FC<{ size?: number; color?: string; filled?: boolean }> = ({ size = 70, color = TEAL, filled }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round">
    <rect x="10" y="10" width="80" height="80" rx="20" fill={filled ? `${color}55` : `${color}18`} />
    <rect x="32" y="34" width="8" height="22" rx="3" fill={color} stroke="none" />
    <rect x="60" y="34" width="8" height="22" rx="3" fill={color} stroke="none" />
  </svg>
);

/** A USB-C-style plug drawn from scratch (no logo): one rounded slot shape. */
export const UsbPlug: React.FC<{ size?: number; color?: string }> = ({ size = 160, color = TEAL }) => (
  <svg width={size} height={size * 0.6} viewBox="0 0 160 96" fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round">
    <rect x="6" y="20" width="96" height="56" rx="18" fill={`${color}22`} />
    <rect x="28" y="40" width="52" height="16" rx="8" fill={color} stroke="none" />
    <path d="M102 36 H130 C142 36 150 42 154 48 C150 54 142 60 130 60 H102" />
  </svg>
);

/** A small gear (line art). */
export const Gear: React.FC<{ size?: number; color?: string }> = ({ size = 60, color = colors.human }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round">
    <circle cx="50" cy="50" r="16" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <line key={a} x1={50 + 28 * Math.cos((a * Math.PI) / 180)} y1={50 + 28 * Math.sin((a * Math.PI) / 180)} x2={50 + 40 * Math.cos((a * Math.PI) / 180)} y2={50 + 40 * Math.sin((a * Math.PI) / 180)} />
    ))}
    <circle cx="50" cy="50" r="28" />
  </svg>
);

/** A person icon (amber). */
export const Person: React.FC<{ size?: number; color?: string }> = ({ size = 70, color = colors.human }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill={color}>
    <circle cx="50" cy="30" r="20" />
    <path d="M12 96 C12 62 88 62 88 96 Z" />
  </svg>
);

/** A teal MCP server box with a plug. */
export const Server: React.FC<{ name: string; size?: number; dim?: boolean; style?: React.CSSProperties }> = ({ name, size = 34, dim, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 16, border: `3px solid ${dim ? colors.line : TEAL}`, background: dim ? colors.bgRaised : `${TEAL}1E`, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: dim ? 0.5 : 1, ...style }}>
    <PlugIcon size={size * 1.3} color={dim ? colors.muted : TEAL} />
    {name}
  </div>
);

/** The amber host box (the AI app). */
export const Host: React.FC<{ label?: string; children?: React.ReactNode; width?: number; height?: number; size?: number; style?: React.CSSProperties }> = ({ label = 'Host', children, width, height, size = 34, style }) => (
  <div style={{ position: 'relative', width, height, padding: '50px 26px 22px', borderRadius: 24, border: `4px solid ${colors.human}`, background: `${colors.human}12`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, ...style }}>
    <div style={{ position: 'absolute', top: 10, left: 22, fontSize: size * 0.8, fontWeight: 800, color: colors.human, whiteSpace: 'nowrap' }}>{label}</div>
    {children}
  </div>
);

export type Mark = { lines: number[]; at: number; color?: string };

/**
 * An editor-style code pane (mock-up) with real line numbers, ligatures off.
 * `lines` is the whole file; `from`/`to` pick the visible slice (0-based, `to` exclusive).
 * `marks` glow lines from a frame. `dim` dims lines until a frame. `swap` replaces a line's
 * text over a window (struck in red while it's the interim version, when `strike`).
 * `insert` adds an interim line after a line index.
 */
export const Pane: React.FC<{
  file: string;
  lines: string[];
  from?: number;
  to?: number;
  size?: number;
  width?: number;
  at?: number;
  marks?: Mark[];
  dim?: { lines: number[]; until: number };
  swap?: { line: number; text: string; until: number; strike?: boolean };
  insert?: { after: number; text: string; at: number; color?: string };
  tag?: string;
  color?: string;
}> = ({ file, lines, from = 0, to = lines.length, size = 28, width = 1200, at = 0, marks = [], dim, swap, insert, tag, color = colors.line }) => {
  const frame = useCurrentFrame();
  const rows: { n: number | null; text: string; style?: React.CSSProperties }[] = [];
  for (let i = from; i < to; i++) {
    const interim = swap && swap.line === i && frame < swap.until;
    rows.push({
      n: i + 1,
      text: interim ? swap.text : lines[i],
      style: interim && swap.strike ? { color: colors.warning, textDecoration: frame >= swap.until - 20 ? 'line-through' : undefined, textDecorationThickness: 3 } : swap && swap.line === i ? { color: colors.success } : undefined,
    });
    if (insert && insert.after === i && frame >= insert.at) rows.push({ n: null, text: insert.text, style: { color: insert.color ?? colors.warning, opacity: ramp(frame, insert.at, 8) } });
  }
  return (
    <div style={{ width, borderRadius: 18, background: '#0E1530', border: `3px solid ${color}`, overflow: 'hidden', opacity: ramp(frame, at, 8) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', background: '#17204A', fontSize: 22, fontWeight: 700, color: colors.muted }}>
        {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
        <span style={{ marginLeft: 10, fontFamily: fonts.mono }}>{file}</span>
        {tag ? <span style={{ marginLeft: 'auto', fontSize: 18, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{tag}</span> : null}
      </div>
      <div style={{ padding: '12px 20px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.42, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>
        {rows.map((r, k) => {
          const m = r.n === null ? undefined : marks.filter((x) => x.lines.includes(r.n! - 1) && frame >= x.at).pop();
          const dimmed = dim && r.n !== null && dim.lines.includes(r.n - 1) && frame < dim.until;
          const c = m?.color ?? TEAL;
          return (
            <div key={k} style={{ display: 'flex', background: m ? `${c}2E` : 'transparent', borderLeft: `5px solid ${m ? c : 'transparent'}`, marginLeft: -12, paddingLeft: 7, opacity: dimmed ? 0.35 : 1 }}>
              <span style={{ width: size * 1.9, color: colors.muted, opacity: 0.6, flexShrink: 0 }}>{r.n ?? '+'}</span>
              <span style={r.style}>{r.text || ' '}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A JSON / output card with optional glowing lines (index → frame). */
export const JsonCard: React.FC<{ title: string; lines: string[]; size?: number; width?: number; glow?: Mark[]; tag?: string; color?: string; at?: number }> = ({ title, lines, size = 24, width = 900, glow = [], tag, color = colors.line, at = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 16, background: '#0A0F22', border: `3px solid ${color}`, overflow: 'hidden', opacity: ramp(frame, at, 8) }}>
      <div style={{ display: 'flex', padding: '8px 18px', background: '#141A2E', fontSize: 20, fontWeight: 700, color: colors.muted }}>
        <span>{title}</span>
        {tag ? <span style={{ marginLeft: 'auto', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: 17 }}>{tag}</span> : null}
      </div>
      <div style={{ padding: '10px 18px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.4, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>
        {lines.map((l, i) => {
          const g = glow.filter((x) => x.lines.includes(i) && frame >= x.at).pop();
          const c = g?.color ?? TEAL;
          return (
            <div key={i} style={{ background: g ? `${c}30` : 'transparent', borderLeft: `5px solid ${g ? c : 'transparent'}`, marginLeft: -10, paddingLeft: 5 }}>{l || ' '}</div>
          );
        })}
      </div>
    </div>
  );
};

/** A terminal (mock-up), ligatures off. Each line appears at its own frame. */
export const Term: React.FC<{ lines: { t: string; at: number; color?: string }[]; width?: number; size?: number; title?: string; tag?: string }> = ({ lines, width = 1300, size = 26, title = 'PowerShell', tag }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 16, background: '#05070F', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
      <div style={{ display: 'flex', padding: '8px 18px', background: '#141A2E', fontSize: 22, fontWeight: 700, color: colors.muted }}>
        <span>{title}</span>
        {tag ? <span style={{ marginLeft: 'auto', fontSize: 18, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{tag}</span> : null}
      </div>
      <div style={{ padding: '12px 20px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.45, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontVariantLigatures: 'none', minHeight: size * 1.45 }}>
        {lines.map((l, i) => (
          <div key={i} style={{ opacity: ramp(frame, l.at, 4), color: l.color ?? colors.text }}>{l.t}</div>
        ))}
      </div>
    </div>
  );
};

/** A generic chat host window (original mock-up, no logo). */
export const ChatWindow: React.FC<{ title?: string; width?: number; children: React.ReactNode; tag?: string }> = ({ title = 'AI chat app', width = 1000, children, tag = MOCK }) => (
  <div style={{ width, borderRadius: 18, border: `3px solid ${colors.line}`, background: colors.bgRaised, overflow: 'hidden' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', background: '#1B2340', fontSize: 22, fontWeight: 700, color: colors.muted }}>
      {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
      <span style={{ marginLeft: 8 }}>{title}</span>
      <Tag text={tag} style={{ marginLeft: 'auto', fontSize: 16, padding: '2px 10px' }} />
    </div>
    <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
  </div>
);

/** A chat message: the user's (amber, right) or the model's (blue, left). */
export const Msg: React.FC<{ from: 'you' | 'ai'; text: React.ReactNode; size?: number; at?: number }> = ({ from, text, size = 28, at = 0 }) => (
  <Pop at={at} style={{ alignSelf: from === 'you' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
    <div style={{ padding: '12px 20px', borderRadius: 18, background: from === 'you' ? `${colors.human}2E` : `${colors.ai}2E`, border: `2px solid ${from === 'you' ? colors.human : colors.ai}`, fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>{text}</div>
  </Pop>
);

/** A tool-call card: "server · tool" with its JSON input. */
export const ToolCall: React.FC<{ name: string; input?: string; size?: number; color?: string; label?: string; width?: number }> = ({ name, input, size = 26, color = TEAL, label = 'Tool call', width }) => (
  <div style={{ width, padding: '12px 18px', borderRadius: 14, border: `3px solid ${color}`, background: `${color}14`, display: 'flex', flexDirection: 'column', gap: 6 }}>
    <span style={{ fontSize: size * 0.7, fontWeight: 800, letterSpacing: '0.12em', color, textTransform: 'uppercase' }}>{label}</span>
    <span style={{ fontFamily: fonts.mono, fontSize: size, fontWeight: 600, fontVariantLigatures: 'none' }}>{name}</span>
    {input ? <span style={{ fontFamily: fonts.mono, fontSize: size * 0.85, color: colors.muted, whiteSpace: 'pre-wrap', fontVariantLigatures: 'none' }}>{input}</span> : null}
  </div>
);

/** A permission dialog for a tool call. */
export const Permission: React.FC<{ tool: string; input?: string; size?: number; width?: number; glowAt?: number; allowAt?: number }> = ({ tool, input, size = 26, width = 700, glowAt = 1e9, allowAt = 1e9 }) => {
  const frame = useCurrentFrame();
  const glow = frame >= glowAt;
  const allowed = frame >= allowAt;
  return (
    <div style={{ width, padding: 22, borderRadius: 18, border: `3px solid ${colors.human}`, background: '#1A1A2E', display: 'flex', flexDirection: 'column', gap: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
      <span style={{ fontSize: size * 1.1, fontWeight: 800 }}>{`Allow ${tool}?`}</span>
      {input ? (
        <span style={{ fontFamily: fonts.mono, fontSize: size * 0.85, padding: '10px 14px', borderRadius: 10, background: '#0A0F22', whiteSpace: 'pre-wrap', fontVariantLigatures: 'none', border: `3px solid ${glow ? colors.human : 'transparent'}` }}>{input}</span>
      ) : null}
      <div style={{ display: 'flex', gap: 14 }}>
        <span style={{ padding: '8px 18px', borderRadius: 10, background: allowed ? colors.success : colors.human, color: colors.bg, fontSize: size, fontWeight: 800 }}>{allowed ? 'Allowed ✓' : 'Allow once'}</span>
        <span style={{ padding: '8px 18px', borderRadius: 10, border: `2px solid ${colors.line}`, fontSize: size, fontWeight: 700 }}>Deny</span>
      </div>
    </div>
  );
};

/** A small "Who decides?" style label chip that pops in. */
export const Label: React.FC<{ text: string; at: number; color?: string; size?: number; mono?: boolean }> = ({ text, at, color = TEAL, size = 28, mono }) => (
  <Pop at={at} style={{ fontVariantLigatures: 'none' }}><Chip text={text} color={color} size={size} mono={mono} /></Pop>
);

/** Thin connector line that draws in. */
export const Wire: React.FC<{ width: number; at: number; color?: string; dashed?: boolean; label?: string; vertical?: boolean }> = ({ width, at, color = TEAL, dashed, label, vertical }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 12);
  return (
    <div style={{ position: 'relative', width: vertical ? 6 : width, height: vertical ? width : 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: vertical ? 6 : `${p * 100}%`, height: vertical ? `${p * 100}%` : 6, background: dashed ? 'transparent' : color, borderTop: dashed && !vertical ? `6px dashed ${color}` : undefined, borderLeft: dashed && vertical ? `6px dashed ${color}` : undefined, borderRadius: 3 }} />
      {label ? <span style={{ position: 'absolute', top: vertical ? undefined : -40, left: vertical ? 18 : undefined, fontSize: 22, fontWeight: 700, color: colors.muted, whiteSpace: 'nowrap', fontFamily: fonts.mono, opacity: p }}>{label}</span> : null}
    </div>
  );
};

/** Numbered step badge. */
export const Num: React.FC<{ n: number; color?: string; size?: number }> = ({ n, color = TEAL, size = 44 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: color, color: colors.bg, fontSize: size * 0.55, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</div>
);

/** A red cross drawn over its children from a frame. */
export const Crossed: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'relative' }}>
      {children}
      <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 7, borderRadius: 4, background: colors.warning, rotate: '-6deg', opacity: ramp(frame, at, 6) }} />
    </div>
  );
};
