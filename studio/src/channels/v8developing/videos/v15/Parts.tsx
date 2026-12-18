import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Fade } from '../v07/Roadmap';

/** This video's accent: rose. */
export const ROSE = '#FB7185';
export const LIST = 'List price, checked Dec 2026';
export const EXAMPLE = 'Example output';
export const SRC = {
  pricing: 'Anthropic docs · Pricing',
  structured: 'Anthropic docs · Structured outputs',
} as const;

export const STEPS = ['Pick', 'Suggest', 'Server', 'Failure', 'Wire', 'Check', 'Ship small'] as const;

/** The step rail: 7 steps. `active` (1–7) is outlined; steps up to `done` are filled rose; `tickAt[i]` fills step i+1 from that frame. */
export const StepRail: React.FC<{ active?: number; done?: number; tickAt?: number[]; width?: number; size?: number }> = ({ active = 0, done = 0, tickAt = [], width = 1700, size = 24 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, display: 'flex', gap: 8 }}>
      {STEPS.map((s, i) => {
        const n = i + 1;
        const lit = n <= done || (tickAt[i] !== undefined && frame >= tickAt[i]) || (n === active && frame >= 6);
        const on = n === active || lit;
        return (
          <div key={s} style={{ flex: 1, height: size * 2.2, borderRadius: 12, border: `3px solid ${on ? ROSE : colors.line}`, background: lit ? `${ROSE}44` : colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, color: on ? colors.text : colors.muted }}>
            {`${n} ${s}`}
          </div>
        );
      })}
    </div>
  );
};

/** Content area between the header and the step rail. */
export const MID = { top: 100, bottom: 70 } as const;

/** The step rail pinned to the bottom of a long-video scene. */
export const RailBottom: React.FC<{ active: number }> = ({ active }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center' }}>
    <StepRail active={active} done={active - 1} width={1640} size={22} />
  </div>
);

/** "STEP 3 · Call the model from your server". */
export const Header: React.FC<{ kicker: string; title: string }> = ({ kicker, title }) => (
  <Fade at={0} style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.14em', color: ROSE }}>{kicker}</div>
    <div style={{ fontSize: 64, fontWeight: 700 }}>{title}</div>
  </Fade>
);

const GREY = ['Booking list', 'Booking form', 'Database'] as const;
export const NEW_PARTS = ['Fill from email', '/bookings/prefill', 'ai.py', 'AI_PREFILL'] as const;

/**
 * The app map: the existing parts in grey, the new parts in rose.
 * `newAt[i]` shows new part i from that frame; `pulseAt` pulses the grey boxes; `counterAt` shows "Changed: 0 existing parts".
 */
export const AppMap: React.FC<{ newAt?: number[]; pulseAt?: number; counterAt?: number; scale?: number; greyAt?: number[] }> = ({ newAt = [], pulseAt, counterAt, scale = 1, greyAt = [] }) => {
  const frame = useCurrentFrame();
  const pulse = pulseAt !== undefined ? Math.sin(Math.min(1, Math.max(0, (frame - pulseAt) / 20)) * Math.PI) : 0;
  const box = (t: string, c: string, o: number, mono = false) => (
    <div key={t} style={{ opacity: o, padding: `${14 * scale}px ${22 * scale}px`, borderRadius: 14 * scale, border: `${3 * scale}px solid ${c}`, background: c === ROSE ? `${ROSE}22` : colors.bgRaised, fontSize: 30 * scale, fontWeight: 700, fontFamily: mono ? fonts.mono : undefined, whiteSpace: 'nowrap', boxShadow: c !== ROSE && pulse > 0 ? `0 0 ${30 * pulse}px ${colors.muted}` : undefined }}>
      {t}
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * scale }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 * scale }}>
        {GREY.map((g, i) => (
          <div key={g} style={{ display: 'flex', alignItems: 'center', gap: 20 * scale }}>
            {i > 0 ? <div style={{ width: 40 * scale, height: 3 * scale, background: colors.muted, opacity: ramp(frame, greyAt[i] ?? 0, 8) }} /> : null}
            {box(g, colors.muted, greyAt[i] !== undefined ? ramp(frame, greyAt[i], 8) : 1)}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 16 * scale, minHeight: 70 * scale }}>
        {NEW_PARTS.map((p, i) => (newAt[i] !== undefined ? box(p, ROSE, ramp(frame, newAt[i], 8), i > 0) : null))}
      </div>
      {counterAt !== undefined ? (
        <div style={{ opacity: ramp(frame, counterAt, 8), fontSize: 30 * scale, fontWeight: 800, color: colors.success }}>Changed: 0 existing parts</div>
      ) : null}
    </div>
  );
};

/** A browser frame (mock-up) around page content. */
export const Browser: React.FC<{ children: React.ReactNode; width?: number; url?: string; tags?: string[] }> = ({ children, width = 1100, url = '127.0.0.1:5000/bookings/new', tags = ['Mock-up'] }) => (
  <div style={{ width, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}`, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 18px', background: '#1B2340' }}>
      {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
      <div style={{ flex: 1, padding: '6px 16px', borderRadius: 8, background: '#0E1530', fontSize: 22, fontFamily: fonts.mono, color: colors.muted }}>{url}</div>
    </div>
    <div style={{ background: '#F8FAFC', color: '#0F172A', padding: '22px 32px', display: 'flex', flexDirection: 'column', gap: 14, fontFamily: fonts.sans }}>
      {children}
      <div style={{ display: 'flex', gap: 12 }}>
        {tags.map((t) => <Tag key={t} text={t} style={{ color: '#64748B', borderColor: '#94A3B8', fontSize: 16 }} />)}
      </div>
    </div>
  </div>
);

export type Booking = { name: string; date: string; time: string; party: string };
export const SAM: Booking = { name: 'Sam Lee', date: '2026-11-07', time: '19:30', party: '4' };
const FIELDS: { k: keyof Booking; label: string }[] = [
  { k: 'name', label: 'Name' },
  { k: 'date', label: 'Date' },
  { k: 'time', label: 'Time' },
  { k: 'party', label: 'Party size' },
];

/**
 * The "New booking" page of Example Bistro (mock-up). `fillAt[i]` shows field i from that frame.
 * `suggested` draws the values in rose italics with a "suggested" tag; `button` shows the new "Fill from email" button.
 */
export const BookingForm: React.FC<{
  values?: Partial<Booking>;
  fillAt?: number[];
  suggested?: boolean;
  button?: number;
  saveAt?: number;
  note?: string;
  width?: number;
  tags?: string[];
}> = ({ values = {}, fillAt = [], suggested, button, saveAt, note, width = 1000, tags }) => {
  const frame = useCurrentFrame();
  const pressed = saveAt !== undefined && frame >= saveAt && frame < saveAt + 8;
  return (
    <Browser width={width} tags={tags}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 40, fontWeight: 800 }}>Example Bistro · New booking</div>
        <div style={{ flex: 1 }} />
        {button !== undefined ? (
          <div style={{ opacity: ramp(frame, button, 8), padding: '8px 18px', borderRadius: 8, border: `3px solid ${ROSE}`, background: `${ROSE}22`, color: '#9F1239', fontSize: 24, fontWeight: 800 }}>Fill from email</div>
        ) : null}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {FIELDS.map((f, i) => {
          const v = values[f.k] ?? '';
          const on = fillAt[i] === undefined || frame >= fillAt[i];
          return (
            <div key={f.k} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 20, fontWeight: 700, color: '#475569' }}>{f.label}</span>
              <div style={{ height: 54, border: `2px solid ${suggested && on && v ? ROSE : '#94A3B8'}`, borderRadius: 6, background: 'white', padding: '8px 12px', fontSize: 28, fontFamily: fonts.mono, color: suggested ? '#BE123C' : '#0F172A', fontStyle: suggested ? 'italic' : 'normal', display: 'flex', alignItems: 'center', gap: 10 }}>
                {on ? v : ''}
                {suggested && on && v ? <span style={{ marginLeft: 'auto', fontSize: 16, fontStyle: 'normal', fontFamily: fonts.sans, fontWeight: 700, color: ROSE }}>suggested</span> : null}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ padding: '8px 26px', borderRadius: 6, border: `3px solid ${colors.human}`, background: pressed ? '#FCD34D' : '#FEF3C7', fontSize: 26, fontWeight: 800 }}>Save</div>
        {note ? <span style={{ fontSize: 24, color: '#475569', fontWeight: 600 }}>{note}</span> : null}
      </div>
    </Browser>
  );
};

/** An email card from the inbox. */
export const EmailCard: React.FC<{ from: string; when?: string; body: string; width?: number; size?: number; color?: string }> = ({ from, when, body, width = 640, size = 28, color = colors.line }) => (
  <div style={{ width, borderRadius: 16, border: `3px solid ${color}`, background: colors.bgRaised, overflow: 'hidden' }}>
    <div style={{ display: 'flex', gap: 12, padding: '10px 18px', background: '#1B2340', fontSize: 20, fontWeight: 700, color: colors.muted }}>
      <span>✉ {from}</span>
      <span style={{ marginLeft: 'auto' }}>{when}</span>
    </div>
    <div style={{ padding: '14px 18px', fontSize: size, lineHeight: 1.35 }}>{body}</div>
  </div>
);

/** An editor-style code pane (mock-up) with rose highlights. `plus` draws a diff gutter. */
export const CodePane: React.FC<{
  file: string;
  lines: string[];
  at?: number;
  every?: number;
  hl?: number[];
  hlAt?: number[] | number;
  size?: number;
  width?: number;
  plus?: boolean;
  dim?: boolean;
  tag?: string;
}> = ({ file, lines, at = 0, every = 2, hl = [], hlAt = 0, size = 26, width = 1300, plus, dim, tag }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 18, background: '#0E1530', border: `3px solid ${colors.line}`, overflow: 'hidden', opacity: dim ? 0.45 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', background: '#17204A', fontSize: 22, fontWeight: 700, color: colors.muted }}>
        {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
        <span style={{ marginLeft: 10, fontFamily: fonts.mono }}>{file}</span>
        {tag ? <span style={{ marginLeft: 'auto', fontSize: 18, letterSpacing: '0.1em' }}>{tag}</span> : null}
      </div>
      <div style={{ padding: '12px 24px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.42, whiteSpace: 'pre' }}>
        {lines.map((l, i) => {
          const k = hl.indexOf(i);
          const when = Array.isArray(hlAt) ? hlAt[k] ?? hlAt[hlAt.length - 1] : hlAt;
          const on = k >= 0 && frame >= when;
          const isPlus = plus && !l.startsWith('…');
          return (
            <div key={i} style={{ opacity: ramp(frame, at + i * every, 4), background: on ? `${ROSE}33` : isPlus ? '#3DDC9714' : 'transparent', borderLeft: `5px solid ${on ? ROSE : 'transparent'}`, paddingLeft: 10, marginLeft: -15, color: l.startsWith('…') ? colors.muted : undefined }}>
              {plus ? <span style={{ color: isPlus ? colors.success : colors.muted, marginRight: 14 }}>{isPlus ? '+' : ' '}</span> : null}
              {l || ' '}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A terminal or log (mock-up). Each line appears at its own frame. */
export const Terminal: React.FC<{ lines: { t: string; at: number; color?: string }[]; width?: number; size?: number; title?: string }> = ({ lines, width = 1000, size = 28, title = 'PowerShell' }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 16, background: '#05070F', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
      <div style={{ padding: '8px 18px', background: '#141A2E', fontSize: 22, fontWeight: 700, color: colors.muted }}>{title}</div>
      <div style={{ padding: '12px 22px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
        {lines.map((l, i) => (
          <div key={i} style={{ opacity: ramp(frame, l.at, 4), color: l.color ?? colors.text }}>{l.t}</div>
        ))}
      </div>
    </div>
  );
};

/** Colour for a check.py output line. */
export const runColor = (t: string) => (t.startsWith('PASS') ? colors.success : t.startsWith('FAIL') ? colors.warning : t.startsWith('>') ? colors.muted : t.includes('/') ? ROSE : colors.muted);

/** A small on/off switch. */
export const Switch: React.FC<{ label?: string; on: boolean; size?: number }> = ({ label = 'AI_PREFILL', on, size = 34 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
    <span style={{ fontFamily: fonts.mono, fontSize: size, fontWeight: 600 }}>{label}</span>
    <div style={{ width: size * 2.4, height: size * 1.3, borderRadius: size, background: on ? ROSE : colors.bgRaised, border: `3px solid ${on ? ROSE : colors.muted}`, position: 'relative' }}>
      <div style={{ position: 'absolute', top: size * 0.12, left: on ? size * 1.2 : size * 0.12, width: size * 0.95, height: size * 0.95, borderRadius: size, background: colors.text }} />
    </div>
    <span style={{ fontFamily: fonts.mono, fontSize: size, fontWeight: 700, color: on ? ROSE : colors.muted }}>{on ? 'on' : 'off'}</span>
  </div>
);

/** A staff avatar. */
export const Avatar: React.FC<{ lit?: boolean; size?: number }> = ({ lit, size = 90 }) => (
  <div style={{ width: size, height: size, borderRadius: size, border: `4px solid ${lit ? ROSE : colors.line}`, background: lit ? `${ROSE}33` : colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 100 100" fill={lit ? ROSE : colors.muted}>
      <circle cx="50" cy="32" r="20" />
      <path d="M14 94 C14 64 86 64 86 94 Z" />
    </svg>
  </div>
);
