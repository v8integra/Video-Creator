import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { colors, fonts, type } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Fade } from '../v07/Roadmap';

export const SRC = {
  start: 'Anthropic docs · Get started',
  key: 'Anthropic docs · Get an API key',
  sdk: 'Anthropic docs · Python SDK',
  pricing: 'Anthropic docs · Pricing',
  flask: 'Flask docs · Quickstart',
} as const;

/** This video's accent: violet. */
export const VIOLET = '#A78BFA';
export const LIST = 'List price, checked Dec 2026';
export const EXAMPLE = 'Example output';
export const HOURS = ['Key', 'Request', 'Page', 'Make it useful'] as const;
const TIMES = ['1 PM', '2 PM', '3 PM', '4 PM', '5 PM'];

/**
 * The afternoon clock strip: 1 PM → 5 PM, four hour slots. Slot `active` (1–4) is outlined;
 * slots up to `filled` are violet. `fillAt` fills the active slot from that frame.
 */
export const ClockStrip: React.FC<{ active?: number; filled?: number; fillAt?: number; width?: number; at?: number }> = ({ active = 0, filled = 0, fillAt, width = 1500, at = 0 }) => {
  const frame = useCurrentFrame();
  const done = filled + (fillAt !== undefined && frame >= fillAt ? 1 : 0);
  return (
    <Fade at={at} style={{ width, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 10 }}>
        {HOURS.map((h, i) => {
          const n = i + 1;
          const lit = n <= done;
          const p = fillAt !== undefined && n === filled + 1 ? ramp(frame, fillAt, 12) : lit ? 1 : 0;
          return (
            <div key={h} style={{ flex: 1, position: 'relative', height: 64, borderRadius: 14, border: `3px solid ${n === active || lit ? VIOLET : colors.line}`, background: colors.bgRaised, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: `${VIOLET}55` }} />
              <span style={{ position: 'relative', fontSize: 28, fontWeight: 800, color: n === active || lit ? colors.text : colors.muted }}>{`${n} · ${h}`}</span>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 700, color: colors.muted }}>
        {TIMES.map((t) => <span key={t}>{t}</span>)}
      </div>
    </Fade>
  );
};

/** "HOUR 2 · Send one request" with an optional clock strip under it. */
export const Header: React.FC<{ kicker: string; title: string; color?: string }> = ({ kicker, title, color = VIOLET }) => (
  <Fade at={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color }}>{kicker}</div>
    <div style={{ fontSize: type.title, fontWeight: 700 }}>{title}</div>
  </Fade>
);

/** An editor-style code pane (mock-up). Lines show from `at`, one every `every` frames; `hl` lines glow from `hlAt`. */
export const CodePane: React.FC<{
  file: string;
  lines: string[];
  at?: number;
  every?: number;
  hl?: number[];
  hlAt?: number;
  size?: number;
  width?: number;
  color?: string;
  dim?: boolean;
}> = ({ file, lines, at = 0, every = 2, hl = [], hlAt = 0, size = 28, width = 1300, color = colors.line, dim }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 18, background: '#0E1530', border: `3px solid ${color}`, overflow: 'hidden', opacity: dim ? 0.5 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', background: '#17204A', fontSize: 22, fontWeight: 700, color: colors.muted }}>
        {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
        <span style={{ marginLeft: 10, fontFamily: fonts.mono }}>{file}</span>
      </div>
      <div style={{ padding: '14px 24px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.45, whiteSpace: 'pre' }}>
        {lines.map((l, i) => {
          const on = hl.includes(i) && frame >= hlAt;
          return (
            <div key={i} style={{ opacity: ramp(frame, at + i * every, 4), background: on ? `${VIOLET}33` : 'transparent', borderLeft: `5px solid ${on ? VIOLET : 'transparent'}`, paddingLeft: 10, marginLeft: -15 }}>
              {l || ' '}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A PowerShell terminal (mock-up). Each line appears at its own frame. */
export const Terminal: React.FC<{ lines: { t: string; at: number; color?: string }[]; width?: number; size?: number; title?: string }> = ({ lines, width = 1300, size = 28, title = 'PowerShell' }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 16, background: '#05070F', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
      <div style={{ padding: '8px 18px', background: '#141A2E', fontSize: 22, fontWeight: 700, color: colors.muted }}>{title}</div>
      <div style={{ padding: '14px 22px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.5, whiteSpace: 'pre-wrap', minHeight: size * 1.5 }}>
        {lines.map((l, i) => (
          <div key={i} style={{ opacity: ramp(frame, l.at, 4), color: l.color ?? colors.text }}>{l.t}</div>
        ))}
      </div>
    </div>
  );
};

/** The Ticket Sorter page in a browser frame (mock-up). Typed ticket and answer appear at their frames. */
export const SorterPage: React.FC<{ ticket?: string; typeAt?: number; clickAt?: number; answer?: string; answerAt?: number; width?: number; tag?: string }> = ({
  ticket = '',
  typeAt = 0,
  clickAt = 1e9,
  answer,
  answerAt = 1e9,
  width = 1100,
  tag,
}) => {
  const frame = useCurrentFrame();
  const chars = Math.max(0, Math.floor((frame - typeAt) * 1.6));
  const pressed = frame >= clickAt && frame < clickAt + 6;
  return (
    <div style={{ width, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}`, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 18px', background: '#1B2340' }}>
        {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
        <div style={{ flex: 1, padding: '6px 16px', borderRadius: 8, background: '#0E1530', fontSize: 22, fontFamily: fonts.mono, color: colors.muted }}>127.0.0.1:5000</div>
      </div>
      <div style={{ background: '#F8FAFC', color: '#0F172A', padding: '24px 34px', display: 'flex', flexDirection: 'column', gap: 16, fontFamily: 'Times New Roman, serif' }}>
        <div style={{ fontSize: 46, fontWeight: 700 }}>Ticket Sorter</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14 }}>
          <div style={{ width: 620, height: 130, border: '2px solid #94A3B8', borderRadius: 4, padding: 10, fontSize: 26, fontFamily: fonts.mono, background: 'white' }}>{ticket.slice(0, chars)}</div>
          <div style={{ padding: '6px 14px', border: '2px solid #64748B', borderRadius: 4, background: pressed ? '#CBD5E1' : '#E2E8F0', fontSize: 24, fontFamily: fonts.sans }}>Summarize</div>
        </div>
        {answer ? <div style={{ fontSize: 30, opacity: ramp(frame, answerAt, 8), minHeight: 40 }}>{answer}</div> : <div style={{ minHeight: 40 }} />}
        <div style={{ display: 'flex', gap: 12 }}>
          <Tag text="Mock-up" style={{ color: '#64748B', borderColor: '#94A3B8', fontSize: 16 }} />
          {tag ? <Tag text={tag} style={{ color: '#64748B', borderColor: '#94A3B8', fontSize: 16 }} /> : null}
        </div>
      </div>
    </div>
  );
};

/** An API key card with a padlock. */
export const KeyCard: React.FC<{ size?: number; text?: string }> = ({ size = 40, text = 'sk-ant-…' }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '18px 28px', borderRadius: 18, border: `4px solid ${colors.human}`, background: `${colors.human}1A` }}>
    <Padlock size={size * 1.3} />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: size * 0.6, fontWeight: 800, letterSpacing: '0.12em', color: colors.human }}>API KEY</span>
      <span style={{ fontSize: size, fontFamily: fonts.mono, fontWeight: 600 }}>{text}</span>
    </div>
  </div>
);

export const Padlock: React.FC<{ size?: number; color?: string }> = ({ size = 52, color = colors.human }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
    <rect x="18" y="44" width="64" height="46" rx="8" fill={`${color}33`} />
    <path d="M32 44 V30 C32 8 68 8 68 30 V44" />
    <circle cx="50" cy="66" r="5" fill={color} />
  </svg>
);

/** Big statement line. */
export const Big: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = colors.text, size = 56 }) => (
  <div style={{ fontSize: size, fontWeight: 800, color, textAlign: 'center' }}>{children}</div>
);
