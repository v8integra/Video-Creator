import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { Chef } from '../components/Kitchen';
import { AITieInCard } from '../components/Series';
import type { CustomScene } from '../templates/Lesson';
import { colors, enter, enterStyle, fonts, type } from '../theme';
import { AI_ANSWER, AI_PROMPT, CONSOLE, ERROR_A, ERROR_B, FILE_A, FILE_B, FILE_C, FILE_D, OUT_A, OUT_B, PATH_ERROR, PROMPT_HOME, PROMPT_PS, VERSION_OUT } from './lesson-03-real';

/**
 * Lesson 3 · custom scenes. Every editor, Console and terminal is a plain original mock-up
 * (no real product UI, no logos). All code and output text comes from lesson-03-real.ts.
 */

// ───────────────────────────── Shared pieces ─────────────────────────────

/** Which of several cue frames is the latest one already reached (-1 before the first). */
const phase = (frame: number, cues: number[]) => cues.reduce((acc, c, i) => (frame >= c ? i : acc), -1);

/** The first characters of `text`, typed from frame `at`. */
const typed = (text: string, frame: number, at: number, cps = 22, fps = 30) => text.slice(0, Math.max(0, Math.floor(((frame - at) / fps) * cps)));

export const Tag: React.FC<{ text: string; color?: string; size?: number; mono?: boolean }> = ({ text, color = colors.concept, size = type.body, mono = false }) => (
  <span style={{ display: 'inline-block', padding: '12px 24px', borderRadius: 14, border: `3px solid ${color}`, background: `${color}1A`, fontSize: size, fontWeight: 700, fontFamily: mono ? fonts.mono : fonts.sans, whiteSpace: 'nowrap' }}>{text}</span>
);

const Cursor: React.FC = () => {
  const frame = useCurrentFrame();
  return Math.floor(frame / 15) % 2 === 0 ? <span style={{ color: colors.concept }}>▍</span> : null;
};

/** Simple syntax colors for one line of the lesson's JavaScript (strings amber, numbers teal). */
const Code: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/("[^"]*"?)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('"') ? (
          <span key={i} style={{ color: '#FCD34D' }}>
            {p}
          </span>
        ) : (
          <span key={i}>
            {p.split(/(\d+)/g).map((q, j) =>
              /^\d+$/.test(q) ? (
                <span key={j} style={{ color: colors.concept }}>
                  {q}
                </span>
              ) : (
                <span key={j} style={{ color: q.match(/^\s*console/) || q.match(/^\s*consol\b/) ? '#93C5FD' : colors.text }}>
                  {q}
                </span>
              ),
            )}
          </span>
        ),
      )}
    </>
  );
};

export type TermLine = { text: string; at: number; color?: string; weight?: number };

type EditorProps = {
  /** Lines of hello.js; `typeAt` types a line in from that frame. */
  lines?: { text: string; typeAt?: number; hi?: string; dim?: boolean; tag?: { text: string; color: string } }[];
  file?: string;
  explorer?: { name: string; at?: number; folder?: boolean }[];
  terminal?: TermLine[];
  /** Highlight terminal lines from a frame on: index → color. */
  termHi?: { i: number; at: number; color: string; until?: number }[];
  termDimFrom?: { from: number; to: number; at: number };
  termHeight?: number;
  menu?: { label: string; at: number };
  width?: number;
  height?: number;
  codeSize?: number;
  termSize?: number;
  dirtyAt?: number;
  savedAt?: number;
};

/** A plain mock code editor: file list, code with line numbers, and a terminal panel. */
export const Editor: React.FC<EditorProps> = ({ lines = [], file = 'hello.js', explorer = [{ name: 'LEARN-TO-CODE', folder: true }, { name: 'hello.js' }], terminal, termHi = [], termDimFrom, termHeight = 330, menu, width = 1720, height = 880, codeSize = 34, termSize = 22, dirtyAt, savedAt }) => {
  const frame = useCurrentFrame();
  const dirty = dirtyAt !== undefined && frame >= dirtyAt && (savedAt === undefined || frame < savedAt);
  return (
    <div style={{ width, height, flexShrink: 0, borderRadius: 18, overflow: 'hidden', background: colors.bgDeep, border: `2px solid ${colors.line}`, boxShadow: '0 30px 70px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '10px 22px', background: '#111A2E', borderBottom: `2px solid ${colors.line}`, fontSize: 20, color: colors.muted }}>
        {['File', 'Edit', 'View', 'Terminal', 'Help'].map((m) => (
          <span key={m} style={{ padding: '2px 10px', borderRadius: 6, background: menu && m === menu.label && frame >= menu.at ? `${colors.concept}33` : 'transparent', color: menu && m === menu.label && frame >= menu.at ? colors.text : colors.muted, fontWeight: 600 }}>
            {m}
          </span>
        ))}
        <span style={{ marginLeft: 'auto' }}>learn-to-code · code editor (mock-up)</span>
      </div>
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <div style={{ width: 300, background: '#0E1628', borderRight: `2px solid ${colors.line}`, padding: '18px 16px', fontSize: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 16, letterSpacing: '0.14em', color: colors.muted, fontWeight: 700 }}>EXPLORER</div>
          {explorer.map((e) => (
            <div key={e.name} style={{ opacity: e.at === undefined ? 1 : ramp(frame, e.at, 8), paddingLeft: e.folder ? 0 : 22, fontWeight: e.folder ? 700 : 500, fontFamily: e.folder ? fonts.sans : fonts.mono, color: e.name === file ? colors.text : colors.muted, display: 'flex', gap: 8, alignItems: 'center' }}>
              {e.folder ? '▾' : <span style={{ fontSize: 13, fontWeight: 700, color: '#FCD34D', border: '1.5px solid #FCD34D', borderRadius: 4, padding: '0 4px' }}>JS</span>}
              {e.name}
            </div>
          ))}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', borderBottom: `2px solid ${colors.line}`, background: '#0E1628' }}>
            <div style={{ padding: '10px 22px', fontFamily: fonts.mono, fontSize: 20, background: colors.bgDeep, borderRight: `2px solid ${colors.line}`, display: 'flex', gap: 12, alignItems: 'center' }}>
              {file}
              {dirty ? <span style={{ width: 12, height: 12, borderRadius: '50%', background: colors.text }} /> : <span style={{ color: colors.muted }}>×</span>}
            </div>
          </div>
          <div style={{ flex: 1, padding: '20px 24px', fontFamily: fonts.mono, fontSize: codeSize, lineHeight: 1.55, overflow: 'hidden' }}>
            {lines.map((l, i) => {
              const shown = l.typeAt === undefined ? l.text : typed(l.text, frame, l.typeAt);
              const typing = l.typeAt !== undefined && shown.length < l.text.length && frame >= l.typeAt;
              const hiOn = l.hi !== undefined;
              return (
                <div key={i} style={{ display: 'flex', gap: 22, alignItems: 'center', minHeight: codeSize * 1.55, opacity: l.dim ? 0.35 : 1, background: hiOn ? `${l.hi}22` : 'transparent', borderLeft: hiOn ? `4px solid ${l.hi}` : '4px solid transparent', paddingLeft: 8 }}>
                  <span style={{ width: 28, textAlign: 'right', color: colors.muted, opacity: 0.5 }}>{i + 1}</span>
                  <span style={{ whiteSpace: 'pre' }}>
                    <Code text={shown} />
                    {typing ? <Cursor /> : null}
                  </span>
                  {l.tag ? <span style={{ marginLeft: 'auto', fontFamily: fonts.sans, fontSize: 22, fontWeight: 700, color: l.tag.color, padding: '4px 14px', borderRadius: 10, border: `2px solid ${l.tag.color}` }}>{l.tag.text}</span> : null}
                </div>
              );
            })}
          </div>
          {terminal ? (
            <div style={{ height: termHeight, borderTop: `2px solid ${colors.line}`, background: '#060B16', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '8px 20px', fontSize: 16, letterSpacing: '0.14em', color: colors.muted, fontWeight: 700, borderBottom: `1px solid ${colors.line}` }}>TERMINAL · POWERSHELL</div>
              <div style={{ flex: 1, padding: '10px 20px', fontFamily: fonts.mono, fontSize: termSize, lineHeight: 1.38, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                {terminal.map((t, i) => {
                  if (frame < t.at) return null;
                  const hi = termHi.filter((h) => h.i === i && frame >= h.at && (h.until === undefined || frame < h.until)).pop();
                  const dim = termDimFrom && frame >= termDimFrom.at && i >= termDimFrom.from && i <= termDimFrom.to;
                  return (
                    <div key={i} style={{ whiteSpace: 'pre', minHeight: termSize * 1.38, color: t.color ?? '#CBD5E1', fontWeight: t.weight ?? 400, opacity: ramp(frame, t.at, 5) * (dim ? 0.3 : 1), background: hi ? `${hi.color}2E` : 'transparent', outline: hi ? `2px solid ${hi.color}` : 'none', borderRadius: 4 }}>
                      {t.text}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/** A command typed after the prompt, then its output lines, all at one cue each. */
const runLines = (frame: number, cmd: string, cmdAt: number, out: string[], outAt: number, prompt = PROMPT_PS, color?: string): TermLine[] => [
  { text: `${prompt} ${typed(cmd, frame, cmdAt, 18)}`, at: cmdAt, color: colors.text },
  ...out.map((o) => ({ text: o, at: outAt, color })),
];

/** A plain mock browser window with a DevTools-style Console panel docked at the bottom. */
const ConsoleWindow: React.FC<{ consoleAt: number; entries: { input: string; inputAt: number; cps?: number; out?: string; outAt?: number; undefinedAt?: number }[]; width?: number; height?: number; closedAt?: number; size?: number; children?: React.ReactNode }> = ({ consoleAt, entries, width = 1500, height = 820, closedAt, size = 34, children }) => {
  const frame = useCurrentFrame();
  const open = ramp(frame, consoleAt, 14);
  const closed = closedAt !== undefined && frame >= closedAt;
  return (
    <div style={{ width, height, borderRadius: 18, overflow: 'hidden', background: '#F8FAFC', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', opacity: closed ? interpolate(frame, [closedAt!, closedAt! + 10], [1, 0.25], clamp) : 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', background: '#E2E8F0' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {['#F87171', '#FBBF24', '#4ADE80'].map((c) => (
            <span key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
          ))}
        </div>
        <div style={{ flex: 1, padding: '8px 18px', borderRadius: 999, background: '#FFFFFF', fontFamily: fonts.mono, fontSize: 22, color: '#475569' }}>example.com</div>
      </div>
      <div style={{ flex: 1, position: 'relative', fontFamily: fonts.sans }}>
        <div style={{ padding: 40, color: '#94A3B8', fontSize: 28 }}>{children ?? 'Example Domain'}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${open * 72}%`, background: '#0B1222', borderTop: '3px solid #334155', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: 30, padding: '10px 24px', borderBottom: '1px solid #334155', fontSize: 20, color: colors.muted, fontWeight: 600 }}>
            <span>Elements</span>
            <span style={{ color: colors.text, borderBottom: `3px solid ${colors.concept}`, paddingBottom: 6 }}>Console</span>
            <span>Sources</span>
            <span style={{ marginLeft: 'auto', fontSize: 16 }}>developer tools (mock-up)</span>
          </div>
          <div style={{ flex: 1, padding: '14px 24px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.5, color: colors.text, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {closed
              ? null
              : entries.map((e, i) =>
                  frame >= e.inputAt ? (
                    <div key={i}>
                      <div>
                        <span style={{ color: colors.concept }}>&gt; </span>
                        <Code text={typed(e.input, frame, e.inputAt, e.cps ?? 16)} />
                        {e.outAt === undefined || frame < e.outAt ? <Cursor /> : null}
                      </div>
                      {e.out !== undefined && e.outAt !== undefined && frame >= e.outAt ? <div style={{ paddingLeft: 30, opacity: ramp(frame, e.outAt, 5) }}>{e.out}</div> : null}
                      {e.undefinedAt !== undefined && frame >= e.undefinedAt ? <div style={{ paddingLeft: 30, color: '#64748B', opacity: ramp(frame, e.undefinedAt, 5) }}>&lt;· undefined</div> : null}
                    </div>
                  ) : null,
                )}
            {!closed && entries.every((e) => frame >= (e.undefinedAt ?? e.outAt ?? e.inputAt)) ? (
              <div>
                <span style={{ color: colors.concept }}>&gt; </span>
                <Cursor />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

/** A plain installer or dialog window (mock-up). */
const Dialog: React.FC<{ title: string; width?: number; children: React.ReactNode; button?: { text: string; at?: number } }> = ({ title, width = 900, children, button }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, borderRadius: 16, overflow: 'hidden', background: '#F1F5F9', color: '#0F172A', boxShadow: '0 30px 80px rgba(0,0,0,0.5)' }}>
      <div style={{ padding: '14px 24px', background: '#CBD5E1', fontSize: 22, fontWeight: 700 }}>{title}</div>
      <div style={{ padding: '28px 34px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 26 }}>
        {children}
        {button ? (
          <div style={{ alignSelf: 'flex-end', padding: '10px 30px', borderRadius: 8, background: button.at !== undefined && frame >= button.at ? '#0D9488' : '#94A3B8', color: '#fff', fontWeight: 700, fontSize: 24 }}>{button.text}</div>
        ) : null}
      </div>
    </div>
  );
};

const Check: React.FC<{ label: string; on: boolean; ring?: boolean; faded?: boolean }> = ({ label, on, ring, faded }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: faded ? 0.4 : 1, padding: '6px 10px', borderRadius: 10, outline: ring ? `4px solid ${colors.concept}` : 'none' }}>
    <span style={{ width: 30, height: 30, borderRadius: 6, border: '3px solid #0F172A', background: on ? '#0D9488' : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 22 }}>{on ? '✓' : ''}</span>
    {label}
  </div>
);

/** A plain web page mock-up. */
const Page: React.FC<{ url: string; width?: number; height?: number; children: React.ReactNode }> = ({ url, width = 1100, height = 560, children }) => (
  <div style={{ width, height, borderRadius: 18, overflow: 'hidden', background: '#F8FAFC', color: '#0F172A', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', background: '#E2E8F0' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {['#F87171', '#FBBF24', '#4ADE80'].map((c) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
        ))}
      </div>
      <div style={{ flex: 1, padding: '8px 18px', borderRadius: 999, background: '#FFFFFF', fontFamily: fonts.mono, fontSize: 22, color: '#475569' }}>{url}</div>
    </div>
    <div style={{ flex: 1, padding: 40, fontFamily: fonts.sans, display: 'flex', flexDirection: 'column', gap: 22 }}>{children}</div>
  </div>
);

const PageButton: React.FC<{ text: string; lit: boolean; sub?: string }> = ({ text, lit, sub }) => (
  <div style={{ display: 'inline-flex', flexDirection: 'column', padding: '16px 30px', borderRadius: 12, background: lit ? '#0D9488' : '#E2E8F0', color: lit ? '#fff' : '#334155', fontWeight: 700, fontSize: 28, outline: lit ? `5px solid ${colors.action}` : 'none', outlineOffset: 4 }}>
    {text}
    {sub ? <span style={{ fontSize: 20, fontWeight: 500, opacity: 0.85 }}>{sub}</span> : null}
  </div>
);

/** Made-up bytes for the "illustration" wall (not real machine code). */
const FAKE_BITS = Array.from({ length: 48 }, (_, i) => Math.floor(Math.abs(Math.sin(i * 7.31) * 9973) % 256).toString(2).padStart(8, '0'));

// ───────────────────────────── Part 1 ─────────────────────────────

/** Scene 1 · A wall of bits fades; one line of text types in and runs; an error flashes. */
const Intro: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const nobodyAt = beat(scene, 'Nobody wants');
  const lineAt = beat(scene, 'one line of ordinary text');
  const enterAt = beat(scene, 'press Enter');
  const errAt = beat(scene, 'error messages');
  const wall = 1 - ramp(frame, nobodyAt + 20, 20);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {wall > 0 ? (
        <div style={{ position: 'absolute', width: 1500, opacity: wall, display: 'flex', flexWrap: 'wrap', gap: '8px 20px', fontFamily: fonts.mono, fontSize: 30, color: colors.concept }}>
          {FAKE_BITS.map((b, i) => (
            <span key={i} style={{ opacity: 0.5 + (i % 3) * 0.2 }}>
              {b}
            </span>
          ))}
          <div style={{ width: '100%', textAlign: 'right', fontSize: 20, color: colors.muted, fontFamily: fonts.sans }}>machine code · illustration</div>
        </div>
      ) : null}
      <Appear at={lineAt - 6}>
        <Editor
          width={1300}
          height={560}
          lines={[{ text: FILE_A[0], typeAt: lineAt }]}
          terminal={[...runLines(frame, 'node hello.js', enterAt - 12, OUT_A, enterAt + 4, PROMPT_PS, colors.action), { text: ERROR_A[5], at: errAt, color: colors.warning, weight: 700 }]}
          termHeight={200}
          codeSize={40}
          termSize={26}
        />
      </Appear>
    </div>
  );
};

// ───────────────────────────── Part 2 ─────────────────────────────

/** Scene 4 · Source code vs machine code, then the chef who only reads machine code. */
const SourceMachine: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const machineAt = beat(scene, 'Machine code is what');
  const kitchenAt = beat(scene, 'In the kitchen');
  const recipeAt = beat(scene, 'your source code is a recipe');
  const gateAt = beat(scene, 'Something has to translate');
  const top = 1 - ramp(frame, kitchenAt, 12);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {top > 0 ? (
        <div style={{ display: 'flex', gap: 50, opacity: top }}>
          {[
            { title: 'Source code', sub: 'text people write', color: colors.concept, body: <Code text={FILE_A[0]} />, at: 0 },
            { title: 'Machine code', sub: 'bits the CPU runs', color: colors.action, body: <span style={{ color: colors.action, fontSize: 26 }}>{FAKE_BITS.slice(0, 6).join(' ')}</span>, at: machineAt },
          ].map((c) => (
            <Appear key={c.title} at={c.at}>
              <div style={{ width: 760, padding: '34px 40px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${c.color}`, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ fontSize: 56, fontWeight: 700, color: c.color }}>{c.title}</div>
                <div style={{ fontSize: type.body, color: colors.muted }}>{c.sub}</div>
                <div style={{ fontFamily: fonts.mono, fontSize: 30, padding: '18px 22px', borderRadius: 12, background: colors.bgDeep, minHeight: 120, lineHeight: 1.5 }}>{c.body}</div>
                {c.title === 'Machine code' ? <div style={{ fontSize: 20, color: colors.muted, textAlign: 'right' }}>illustration</div> : null}
              </div>
            </Appear>
          ))}
        </div>
      ) : null}
      {frame >= kitchenAt ? (
        <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', gap: 60, opacity: ramp(frame, kitchenAt, 14) }}>
          <div style={{ opacity: ramp(frame, recipeAt, 12), translate: `${interpolate(frame, [gateAt, gateAt + 30], [0, 120], clamp)}px 0px`, width: 440, padding: '28px 32px', borderRadius: 18, background: '#FEF3C7', color: '#3B2F12', boxShadow: '0 20px 50px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.12em' }}>RECIPE · FOR PEOPLE</div>
            <div style={{ fontFamily: fonts.mono, fontSize: 24, lineHeight: 1.5 }}>
              console.log(
              <br />
              &nbsp;&nbsp;&quot;Hello, world&quot;
              <br />
              );
            </div>
          </div>
          <div style={{ width: 200, height: 320, borderRadius: 18, border: `4px dashed ${frame >= gateAt ? colors.action : colors.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 30, fontWeight: 700, color: colors.action, opacity: ramp(frame, gateAt, 10) }}>
            translate
            <br />?
          </div>
          <svg width={520} height={440} viewBox="-260 -230 520 440">
            <circle cx={0} cy={-10} r={180} fill={`${colors.concept}18`} />
            <Chef x={0} y={40} s={1.6} />
            <text x={0} y={200} textAnchor="middle" fontSize={30} fontWeight={700} fill={colors.concept} fontFamily={fonts.sans}>
              CPU · reads machine code
            </text>
          </svg>
        </div>
      ) : null}
    </div>
  );
};

/** Scene 5 · One quote mark missing: the translation stops. */
const MissingQuote: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const stopAt = beat(scene, 'and the translation stops');
  const pulse = frame >= stopAt ? 0.5 + 0.5 * Math.sin((frame - stopAt) / 4) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 44, padding: '22px 34px', borderRadius: 16, background: colors.bgDeep, border: `2px solid ${colors.line}` }}>
        <Code text={'console.log("Hello, world'} />
        <span style={{ display: 'inline-block', width: 30, height: 50, verticalAlign: 'middle', borderRadius: 6, border: `3px dashed ${colors.warning}`, background: `${colors.warning}${Math.round(pulse * 80).toString(16).padStart(2, '0')}` }} />
        <span>);</span>
      </div>
      <Appear at={stopAt}>
        <Tag text="✕ translation stops" color={colors.warning} size={34} />
      </Appear>
    </div>
  );
};

/** Scene 8 · Lines run one by one; the line that repeats glows and turns into bits (JIT). */
const Jit: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const startAt = beat(scene, 'The engine starts running');
  const hotAt = beat(scene, 'compiles the busy parts');
  const nameAt = beat(scene, "That's called just-in-time");
  const flowAt = beat(scene, 'You write it');
  const lines = ['let total = 0;', 'for (const n of numbers) {', '  total = total + n;', '}', 'console.log(total);'];
  const step = frame >= startAt ? Math.floor((frame - startAt) / 8) : -1;
  const runIdx = step < 0 ? -1 : step < 2 ? step : step < 24 ? 1 + ((step - 2) % 3) : 4;
  const hot = ramp(frame, hotAt, 16);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
        <div style={{ width: 760, padding: '24px 30px', borderRadius: 18, background: colors.bgDeep, border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.6 }}>
          <div style={{ fontFamily: fonts.sans, fontSize: 18, color: colors.muted, letterSpacing: '0.12em', fontWeight: 700, marginBottom: 6 }}>EXAMPLE PROGRAM · LATER LESSONS</div>
          {lines.map((l, i) => {
            const isHot = i === 2;
            return (
              <div key={i} style={{ whiteSpace: 'pre', padding: '0 10px', borderRadius: 6, background: runIdx === i ? `${colors.concept}33` : isHot && hot > 0 ? `${colors.action}${Math.round(hot * 40).toString(16).padStart(2, '0')}` : 'transparent', outline: isHot && hot > 0 ? `2px solid ${colors.action}` : 'none' }}>
                <Code text={l} />
              </div>
            );
          })}
        </div>
        <div style={{ opacity: hot, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ fontSize: 60, color: colors.action }}>→</div>
          <div style={{ width: 420, padding: '18px 22px', borderRadius: 14, border: `3px solid ${colors.action}`, background: `${colors.action}14`, fontFamily: fonts.mono, fontSize: 22, color: colors.action, lineHeight: 1.5 }}>{FAKE_BITS.slice(10, 16).join(' ')}</div>
          <div style={{ fontSize: 18, color: colors.muted }}>machine code · illustration</div>
        </div>
      </div>
      <div style={{ height: 80 }}>
        <Appear at={nameAt}>
          <Tag text="Just-in-time compiling · while the program runs" color={colors.action} size={34} />
        </Appear>
      </div>
      <div style={{ height: 80, display: 'flex', gap: 20, alignItems: 'center' }}>
        {['Write', 'Run', 'See the result'].map((t, i) => (
          <Appear key={t} at={flowAt + i * 10}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {i > 0 ? <span style={{ fontSize: 40, color: colors.muted }}>→</span> : null}
              <Tag text={t} color={colors.concept} size={32} />
            </span>
          </Appear>
        ))}
        <Appear at={flowAt + 30}>
          <Tag text="no separate build step" color={colors.success} size={28} />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 9 · The V8 engine lifts out of the browser into Node. */
const V8Lift: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const insideAt = beat(scene, 'V8 lives inside');
  const liftAt = beat(scene, 'Node takes that same');
  const nameAt = beat(scene, "Officially it's called");
  const lift = interpolate(frame, [liftAt, liftAt + 30], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const box = (label: string, color: string) => (
    <div style={{ width: 150, height: 110, borderRadius: 16, background: `${colors.concept}2A`, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 700, color }}>{label}</div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40, opacity: ramp(frame, insideAt - 10, 12) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 120, height: 440 }}>
        <div style={{ width: 600, height: 400, borderRadius: 18, background: '#F8FAFC', color: '#0F172A', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 18px', background: '#E2E8F0', borderRadius: '18px 18px 0 0', fontSize: 22, fontWeight: 700 }}>Browser (Chrome)</div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ translate: `${lift * 600}px 0px`, zIndex: 2 }}>{box('V8', colors.concept)}</div>
          </div>
        </div>
        <div style={{ width: 600, height: 400, borderRadius: 18, border: `4px solid ${colors.success}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: 24, opacity: ramp(frame, liftAt, 12) }}>
          <div style={{ fontSize: 56, fontWeight: 700, color: colors.success }}>Node</div>
          <div style={{ fontSize: 28, color: colors.muted }}>on your own computer</div>
        </div>
      </div>
      <div style={{ height: 80 }}>
        <Appear at={nameAt}>
          <Tag text={'Node.js · usually just "Node"'} color={colors.success} size={34} />
        </Appear>
      </div>
    </div>
  );
};

// ───────────────────────────── Part 3 · the browser Console ─────────────────────────────

/** Scene 10 · Shortcuts, then the Console panel slides up. */
const ConsoleOpen: CustomScene = ({ scene }) => {
  const winAt = beat(scene, 'Ctrl+Shift+J');
  const macAt = beat(scene, 'Command+Option+J');
  const openAt = beat(scene, 'That opens a panel');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ display: 'flex', gap: 24, height: 76 }}>
        <Appear at={winAt}>
          <Tag text="Windows · Ctrl+Shift+J" color={colors.action} size={32} mono />
        </Appear>
        <Appear at={macAt}>
          <Tag text="Mac · Command+Option+J" color={colors.action} size={32} mono />
        </Appear>
        <Appear at={winAt}>
          <Tag text="Chrome or Edge" color={colors.muted} size={28} />
        </Appear>
      </div>
      <ConsoleWindow consoleAt={openAt} entries={[]} width={1400} height={700} />
    </div>
  );
};

/** Scene 11 · console.log("Hello, world") typed piece by piece, Enter, the output and undefined. */
const ConsoleHello: CustomScene = ({ scene }) => {
  const typeAt = beat(scene, 'console.log, then');
  const enterAt = beat(scene, 'Then press Enter');
  const ranAt = beat(scene, 'You just ran a program');
  const c = CONSOLE[0];
  const cps = (c.input.length / Math.max(1, enterAt - typeAt - 10)) * 30;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <ConsoleWindow consoleAt={-30} width={1500} height={720} size={46} entries={[{ input: c.input, inputAt: typeAt, cps, out: c.out, outAt: enterAt, undefinedAt: enterAt + 8 }]} />
      <div style={{ height: 80 }}>
        <Appear at={ranAt}>
          <Tag text="✓ Your first program" color={colors.action} size={40} />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 12 · The line, labelled part by part; then the grey undefined. */
const ConsoleParts: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const cues = [beat(scene, 'console is a built-in'), beat(scene, 'and log is the part'), beat(scene, 'The parentheses hold'), beat(scene, 'And the quotes mark'), beat(scene, 'is called a string')];
  const undefAt = beat(scene, 'You may also see');
  const parts = [
    { text: 'console', label: 'a built-in tool for messages', color: '#93C5FD' },
    { text: '.log', label: 'write one line', color: colors.concept },
    { text: '(', label: 'what to log', color: colors.text },
    { text: '"Hello, world"', label: 'text in quotes', color: '#FCD34D' },
    { text: ')', label: '', color: colors.text },
  ];
  const lit = (i: number) => (i === 4 ? frame >= cues[2] : i === 3 ? frame >= cues[3] : frame >= cues[i]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', fontFamily: fonts.mono, fontSize: 84, fontWeight: 500 }}>
        {parts.map((p, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <span style={{ color: p.color, borderBottom: `6px solid ${lit(i) ? p.color : 'transparent'}`, padding: '0 4px' }}>{p.text}</span>
            <span style={{ fontFamily: fonts.sans, fontSize: 26, fontWeight: 600, color: colors.muted, width: 260, textAlign: 'center', opacity: p.label && lit(i) ? ramp(frame, i === 3 ? cues[3] : cues[Math.min(i, 2)], 8) : 0 }}>{p.label}</span>
          </div>
        ))}
      </div>
      <div style={{ height: 80 }}>
        <Appear at={cues[4]}>
          <Tag text={'String · text in quotes'} color={'#FCD34D'} size={36} />
        </Appear>
      </div>
      <div style={{ height: 150, display: 'flex', alignItems: 'center', gap: 40, opacity: ramp(frame, undefAt, 10) }}>
        <div style={{ fontFamily: fonts.mono, fontSize: 36, padding: '16px 26px', borderRadius: 12, background: colors.bgDeep }}>
          <div>Hello, world</div>
          <div style={{ color: '#64748B' }}>&lt;· undefined</div>
        </div>
        <div style={{ maxWidth: 760, fontSize: 32, fontWeight: 600, lineHeight: 1.3 }}>
          <span style={{ color: colors.concept }}>Not an error: </span>what the line gave back. console.log gives back nothing, <span style={{ fontFamily: fonts.mono }}>undefined</span>.
        </div>
      </div>
    </div>
  );
};

/** Scene 13 · 2 + 3 → 5; "2 + 3" → 2 + 3; then the tab closes and the Console empties. */
const ConsoleMath: CustomScene = ({ scene }) => {
  const firstAt = beat(scene, 'Now try one more');
  const fiveAt = beat(scene, 'You get 5');
  const quoteAt = beat(scene, 'Then put quotes');
  const textAt = beat(scene, 'and you get the text');
  const chipsAt = beat(scene, 'Without quotes');
  const closeAt = beat(scene, 'The Console forgets');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <ConsoleWindow
        consoleAt={-30}
        width={1400}
        height={620}
        closedAt={closeAt}
        size={40}
        entries={[
          { input: CONSOLE[1].input, inputAt: firstAt, out: CONSOLE[1].out, outAt: fiveAt, undefinedAt: fiveAt + 8 },
          { input: CONSOLE[2].input, inputAt: quoteAt, out: CONSOLE[2].out, outAt: textAt, undefinedAt: textAt + 8 },
        ]}
      />
      <div style={{ display: 'flex', gap: 24, height: 80 }}>
        <Appear at={chipsAt}>
          <Tag text="No quotes · worked out" color={colors.concept} size={32} />
        </Appear>
        <Appear at={beat(scene, "With quotes, it's just text")}>
          <Tag text="Quotes · just text" color={colors.action} size={32} />
        </Appear>
        <Appear at={beat(scene, 'Real programs live in files')}>
          <Tag text="Real programs live in files" color={colors.success} size={32} />
        </Appear>
      </div>
    </div>
  );
};

// ───────────────────────────── Part 4 · install ─────────────────────────────

/** Scene 14 · Plain text vs formatted text, then the editor's three helpers. */
const EditorIntro: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const plainAt = beat(scene, 'Code has to be saved');
  const vsAt = beat(scene, "We'll use Visual Studio Code");
  const colorAt = beat(scene, 'It colors your code');
  const squiggleAt = beat(scene, 'points out some mistakes');
  const termAt = beat(scene, 'has a terminal built in');
  const surveyAt = beat(scene, "In Stack Overflow's 2025 survey");
  const top = 1 - ramp(frame, vsAt, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {top > 0 ? (
        <div style={{ display: 'flex', gap: 60, opacity: top * ramp(frame, plainAt, 10) }}>
          <div style={{ width: 640, padding: 30, borderRadius: 18, background: '#F8FAFC', color: '#0F172A', fontFamily: 'Georgia, serif', fontSize: 34, display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
            <b style={{ fontSize: 44 }}>My Program</b>
            <i>console.log(“Hello, world”)</i>
            <span style={{ position: 'absolute', right: 24, top: 10, fontSize: 80, color: colors.warning, fontFamily: fonts.sans }}>✕</span>
            <span style={{ fontFamily: fonts.sans, fontSize: 22, color: '#64748B' }}>word processor · fonts, formatting, curly quotes</span>
          </div>
          <div style={{ width: 640, padding: 30, borderRadius: 18, background: colors.bgDeep, border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 34, display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
            <Code text={FILE_A[0]} />
            <span style={{ position: 'absolute', right: 24, top: 10, fontSize: 80, color: colors.success, fontFamily: fonts.sans }}>✓</span>
            <span style={{ fontFamily: fonts.sans, fontSize: 22, color: colors.muted, marginTop: 40 }}>plain text · what code needs</span>
          </div>
        </div>
      ) : null}
      {frame >= vsAt ? (
        <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: ramp(frame, vsAt, 12) }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <Tag text="VS Code" color={colors.concept} size={40} />
            <Appear at={beat(scene, "It's free")}>
              <Tag text="Free" color={colors.success} size={34} />
            </Appear>
            <Appear at={beat(scene, 'it runs on Windows')}>
              <Tag text="Windows · Mac · Linux" color={colors.muted} size={34} />
            </Appear>
          </div>
          <div style={{ position: 'relative' }}>
            <Editor
              width={1400}
              height={520}
              lines={[
                { text: frame >= colorAt ? FILE_B[0] : '' },
                { text: frame >= squiggleAt ? 'console.log("My name is Sam"' : '' },
              ]}
              terminal={frame >= termAt ? [{ text: `${PROMPT_PS} `, at: termAt, color: colors.text }] : undefined}
              termHeight={130}
            />
            {frame >= squiggleAt && frame < termAt + 60 ? (
              <svg style={{ position: 'absolute', left: 386, top: 196 }} width={620} height={14}>
                <path d={Array.from({ length: 31 }, (_, i) => `${i === 0 ? 'M' : 'L'}${i * 20} ${i % 2 ? 2 : 12}`).join(' ')} stroke={colors.warning} strokeWidth={3} fill="none" />
              </svg>
            ) : null}
          </div>
          <div style={{ height: 70 }}>
            <Appear at={surveyAt}>
              <Tag text="75.9% of developers · Stack Overflow Developer Survey 2025" color={colors.concept} size={28} />
            </Appear>
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** Scene 15 · The download page (mock), then the Windows installer steps. */
const VSCodeInstall: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const userAt = beat(scene, 'choose the User Installer');
  const runAt = beat(scene, 'Run it and accept');
  const tasksAt = beat(scene, 'On the Select Additional Tasks');
  const pathAt = beat(scene, 'make sure Add to PATH');
  const finishAt = beat(scene, 'Then finish the install');
  const step = phase(frame, [0, runAt, tasksAt, finishAt]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ display: 'flex', gap: 20, height: 70 }}>
        <Tag text="Screens: Windows" color={colors.muted} size={28} />
        <Appear at={userAt}>
          <Tag text="User Installer · recommended for most people" color={colors.concept} size={28} />
        </Appear>
      </div>
      <div style={{ height: 640, display: 'flex', alignItems: 'center' }}>
        {step <= 0 ? (
          <Page url="code.visualstudio.com/download" width={1200} height={560}>
            <div style={{ fontSize: 44, fontWeight: 700 }}>Download the code editor</div>
            <div style={{ fontSize: 24, color: '#475569' }}>Free · Windows, macOS and Linux (plain mock-up)</div>
            <div style={{ display: 'flex', gap: 30, marginTop: 20 }}>
              <PageButton text="Windows" sub="User Installer · x64" lit={frame >= userAt} />
              <PageButton text="macOS" sub=".dmg" lit={false} />
              <PageButton text="Linux" sub=".deb · .rpm" lit={false} />
            </div>
          </Page>
        ) : step === 1 ? (
          <Dialog title="Setup · License Agreement" button={{ text: 'Next', at: runAt + 20 }}>
            <div style={{ height: 160, padding: 18, background: '#fff', borderRadius: 8, fontSize: 20, color: '#64748B' }}>License terms (placeholder text)…</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ width: 26, height: 26, borderRadius: '50%', border: '3px solid #0F172A', background: frame >= runAt + 10 ? '#0D9488' : '#fff' }} />I accept the agreement
            </div>
          </Dialog>
        ) : step === 2 ? (
          <Dialog title="Setup · Select Additional Tasks" button={{ text: 'Next', at: pathAt + 30 }}>
            <div style={{ fontSize: 22, color: '#475569' }}>Select the additional tasks you would like Setup to perform:</div>
            <Check label="(other options)" on={false} faded />
            <Check label="Add to PATH" on={frame >= pathAt + 6} ring={frame >= pathAt} />
          </Dialog>
        ) : (
          <Dialog title="Setup · Completed" button={{ text: 'Finish', at: finishAt + 15 }}>
            <div>Setup has finished installing the code editor.</div>
          </Dialog>
        )}
      </div>
      <div style={{ height: 70 }}>
        <Appear at={beat(scene, 'That lets you open VS Code')}>
          <Tag text="code   ← opens VS Code from a terminal" color={colors.concept} size={28} mono />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 16 · On a Mac: drag to Applications, the Command Palette, then shortcuts. */
const MacSetup: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const dragAt = beat(scene, 'drag Visual Studio Code');
  const paletteAt = beat(scene, 'press Command+Shift+P');
  const typeAt = beat(scene, 'type shell command');
  const pickAt = beat(scene, 'choose the option');
  const keysAt = beat(scene, 'And Mac shortcuts');
  const drag = interpolate(frame, [dragAt, dragAt + 30], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const step = phase(frame, [0, paletteAt, keysAt]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <Tag text="On a Mac" color={colors.ai} size={34} />
      <div style={{ height: 600, display: 'flex', alignItems: 'center' }}>
        {step <= 0 ? (
          <div style={{ width: 1100, height: 480, borderRadius: 18, background: '#E5E7EB', color: '#0F172A', overflow: 'hidden', position: 'relative' }}>
            <div style={{ display: 'flex', gap: 8, padding: '14px 18px', background: '#D1D5DB' }}>
              {['#F87171', '#FBBF24', '#4ADE80'].map((c) => (
                <span key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
              ))}
              <span style={{ marginLeft: 20, fontSize: 20, fontWeight: 700 }}>Disk image</span>
            </div>
            <div style={{ position: 'absolute', left: 140 + drag * 565, top: 196, zIndex: 2, width: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 120, height: 120, borderRadius: 28, background: `linear-gradient(135deg, ${colors.concept}, ${colors.ai})` }} />
              <span style={{ fontSize: 20, fontWeight: 600, textAlign: 'center' }}>Visual Studio Code</span>
            </div>
            <div style={{ position: 'absolute', left: 680, top: 150, width: 220, height: 200, borderRadius: 18, border: '4px dashed #64748B', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 10, fontSize: 24, fontWeight: 700 }}>Applications</div>
          </div>
        ) : step === 1 ? (
          <div style={{ width: 1200, borderRadius: 16, background: colors.bgRaised, border: `2px solid ${colors.line}`, boxShadow: '0 30px 80px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
            <div style={{ padding: '10px 18px', fontSize: 18, color: colors.muted, letterSpacing: '0.12em', fontWeight: 700 }}>COMMAND PALETTE (MOCK-UP)</div>
            <div style={{ margin: '0 18px 12px', padding: '14px 20px', borderRadius: 10, background: colors.bgDeep, fontFamily: fonts.mono, fontSize: 32 }}>
              &gt; {typed('shell command', frame, typeAt, 14)}
              <Cursor />
            </div>
            {frame >= typeAt + 20 ? (
              <div style={{ padding: '14px 26px', fontSize: 28, background: frame >= pickAt ? `${colors.concept}33` : 'transparent', borderLeft: `6px solid ${frame >= pickAt ? colors.concept : 'transparent'}` }}>Shell Command: Install &apos;code&apos; … in PATH</div>
            ) : null}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
            {[
              ['Ctrl+S', 'Command+S'],
              ['Ctrl+Shift+P', 'Command+Shift+P'],
            ].map(([w, m], i) => (
              <Appear key={w} at={keysAt + i * 12}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 30, fontFamily: fonts.mono, fontSize: 48, fontWeight: 700 }}>
                  <span style={{ width: 460, textAlign: 'right' }}>{w}</span>
                  <span style={{ color: colors.muted }}>→</span>
                  <span style={{ width: 560, color: colors.ai }}>{m}</span>
                </div>
              </Appear>
            ))}
            <div style={{ fontSize: 28, color: colors.muted }}>Windows · Mac</div>
          </div>
        )}
      </div>
    </div>
  );
};

/** Scene 17 · The Node download page (LTS), then the two installers. */
const NodeInstall: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const ltsAt = beat(scene, 'download the LTS version');
  const meanAt = beat(scene, 'LTS stands for');
  const v26At = beat(scene, "that's version 26");
  const freeAt = beat(scene, 'Node is free');
  const instAt = beat(scene, 'On Windows, run');
  const npmAt = beat(scene, 'The installer also adds npm');
  const vmAt = beat(scene, 'Many developers later switch');
  const second = frame >= instAt;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ height: 600, display: 'flex', alignItems: 'center' }}>
        {!second ? (
          <Page url="nodejs.org" width={1200} height={560}>
            <div style={{ fontSize: 44, fontWeight: 700 }}>Run JavaScript everywhere</div>
            <div style={{ fontSize: 24, color: '#475569' }}>Free and open source (plain mock-up)</div>
            <div style={{ display: 'flex', gap: 30, marginTop: 10, alignItems: 'center' }}>
              <PageButton text="Download LTS" sub={frame >= v26At ? 'v26.x.x' : 'v… LTS'} lit={frame >= ltsAt} />
            </div>
            <div style={{ display: 'flex', gap: 20, marginTop: 10 }}>
              <Appear at={meanAt}>
                <span style={{ fontSize: 28, fontWeight: 700, color: '#0F766E' }}>LTS = long-term support · important fixes for about 30 months</span>
              </Appear>
            </div>
          </Page>
        ) : (
          <div style={{ display: 'flex', gap: 50 }}>
            {[
              { t: 'Windows · .msi', at: instAt },
              { t: 'Mac · .pkg', at: beat(scene, 'On a Mac, run') },
            ].map((c) => (
              <Appear key={c.t} at={c.at}>
                <Dialog title={`Node installer · ${c.t}`} width={640} button={{ text: 'Install', at: beat(scene, 'In both, the default') }}>
                  <div>Next → Next → Install</div>
                  <div style={{ fontSize: 22, color: '#475569' }}>Keep the default choices</div>
                </Dialog>
              </Appear>
            ))}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 20, height: 76 }}>
        <Appear at={freeAt}>
          <Tag text="Free · open source" color={colors.success} size={30} />
        </Appear>
        <Appear at={npmAt}>
          <Tag text="npm · comes with Node" color={colors.concept} size={30} />
        </Appear>
        <Appear at={vmAt}>
          <Tag text="Later: a version manager" color={colors.muted} size={30} />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 18 · Terminal › New Terminal, node -v, then the PATH error and the fix. */
const NodeCheck: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const menuAt = beat(scene, 'open the Terminal menu');
  const termAt = beat(scene, 'choose New Terminal');
  const psAt = beat(scene, "On Windows, it's PowerShell");
  const macAt = beat(scene, "On a Mac, it's zsh");
  const cmdAt = beat(scene, 'Type node -v');
  const outAt = beat(scene, 'You should see a v');
  const errAt = beat(scene, 'If Windows says');
  const reopenAt = beat(scene, 'close VS Code completely');
  const err = frame >= errAt && frame < reopenAt + 40;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div style={{ display: 'flex', gap: 20, height: 70 }}>
        <Appear at={psAt}>
          <Tag text="Windows · PowerShell" color={colors.concept} size={30} />
        </Appear>
        <Appear at={macAt}>
          <Tag text="Mac · zsh" color={colors.ai} size={30} />
        </Appear>
      </div>
      <Editor
        width={1600}
        height={720}
        explorer={[{ name: 'NO FOLDER OPENED', folder: true }]}
        file="Welcome"
        menu={{ label: 'Terminal', at: menuAt }}
        terminal={
          frame < termAt
            ? undefined
            : err
              ? [{ text: `${PROMPT_HOME} node -v`, at: errAt, color: colors.text }, { text: PATH_ERROR, at: errAt + 6, color: colors.warning }]
              : frame >= reopenAt + 40
                ? [{ text: `${PROMPT_HOME} node -v`, at: reopenAt + 40, color: colors.text }, { text: VERSION_OUT[0], at: reopenAt + 52, color: colors.success, weight: 700 }]
                : runLines(frame, 'node -v', cmdAt, VERSION_OUT, outAt, PROMPT_HOME, colors.success)
        }
        termHeight={340}
        termSize={err ? 20 : 30}
      />
      {frame >= reopenAt && frame < reopenAt + 40 ? <div style={{ position: 'absolute', bottom: 340, fontSize: 40, fontWeight: 700, color: colors.action }}>↻ close and reopen</div> : null}
    </div>
  );
};

// ───────────────────────────── Part 5 · the first file ─────────────────────────────

/** Scene 19 · A new folder, File › Open Folder, then the trust prompt. */
const OpenFolder: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const folderAt = beat(scene, 'Make a folder called');
  const openAt = beat(scene, 'choose File, then Open Folder');
  const askAt = beat(scene, 'VS Code may ask');
  const trustAt = beat(scene, 'so trust it');
  const restrictedAt = beat(scene, 'In Restricted Mode, VS Code');
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {frame < openAt ? (
        <Appear at={folderAt}>
          <div style={{ width: 900, padding: 30, borderRadius: 18, background: colors.bgRaised, border: `2px solid ${colors.line}`, display: 'flex', flexDirection: 'column', gap: 14, fontSize: 32 }}>
            <div style={{ color: colors.muted, fontFamily: fonts.mono, fontSize: 26 }}>C:\Users\sam</div>
            <div>📁 Documents</div>
            <div style={{ color: colors.concept, fontWeight: 700 }}>📁 learn-to-code</div>
          </div>
        </Appear>
      ) : (
        <Editor width={1600} height={800} explorer={[{ name: 'LEARN-TO-CODE', folder: true }]} file="Welcome" menu={{ label: 'File', at: openAt }} />
      )}
      {frame >= askAt && frame < restrictedAt + 10 ? (
        <div style={{ position: 'absolute', opacity: ramp(frame, askAt, 10) }}>
          <Dialog title="Workspace trust (mock-up)" width={1000}>
            <div style={{ fontSize: 30, fontWeight: 700 }}>Do you trust the authors of the files in this folder?</div>
            <div style={{ fontSize: 22, color: '#475569' }}>Restricted Mode turns off some features, including the terminal.</div>
            <div style={{ display: 'flex', gap: 20, justifyContent: 'flex-end' }}>
              <span style={{ padding: '10px 24px', borderRadius: 8, background: frame >= trustAt ? '#0D9488' : '#94A3B8', color: '#fff', fontWeight: 700, outline: frame >= trustAt ? `4px solid ${colors.action}` : 'none', outlineOffset: 3 }}>Yes, I trust the authors</span>
              <span style={{ padding: '10px 24px', borderRadius: 8, background: '#E2E8F0', fontWeight: 700 }}>No, I don&apos;t trust the authors</span>
            </div>
          </Dialog>
        </div>
      ) : null}
      {frame >= restrictedAt ? (
        <div style={{ position: 'absolute', bottom: 40 }}>
          <Appear at={restrictedAt}>
            <Tag text="Restricted Mode → no terminal" color={colors.warning} size={34} />
          </Appear>
        </div>
      ) : null}
    </div>
  );
};

/** Scene 20 · hello.js: the file appears, the line types in, the semicolon glows, Ctrl+S. */
const HelloFile: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const fileAt = beat(scene, 'name it hello.js');
  const jsAt = beat(scene, 'The .js tells');
  const typeAt = beat(scene, 'Type the same line');
  const semiAt = beat(scene, 'A semicolon marks');
  const stmtAt = beat(scene, 'one complete instruction');
  const saveAt = beat(scene, 'Then save with Ctrl+S');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div style={{ position: 'relative' }}>
        <Editor width={1600} height={560} explorer={[{ name: 'LEARN-TO-CODE', folder: true }, { name: 'hello.js', at: fileAt }]} lines={frame >= fileAt ? [{ text: FILE_A[0], typeAt: typeAt }] : []} file={frame >= fileAt ? 'hello.js' : 'Welcome'} dirtyAt={typeAt} savedAt={saveAt + 6} codeSize={46} />
      </div>
      <div style={{ display: 'flex', gap: 20, height: 80, alignItems: 'center' }}>
        <Appear at={jsAt}>
          <Tag text=".js = JavaScript" color={'#FCD34D'} size={28} />
        </Appear>
        <Appear at={semiAt}>
          <Tag text="; ends a statement" color={colors.action} size={28} />
        </Appear>
        <Appear at={stmtAt}>
          <Tag text="Statement · one complete instruction" color={colors.concept} size={28} />
        </Appear>
        <Appear at={saveAt}>
          <Tag text="Ctrl+S · Mac: Command+S" color={colors.action} size={28} />
        </Appear>
      </div>
    </div>
  );
};

/** Scene 21 · node hello.js → Hello, world; then the path from Lesson 2 lights up. */
const RunHello: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const cmdAt = beat(scene, 'type node hello.js');
  const outAt = beat(scene, 'and press Enter');
  const steps = [
    { label: 'hello.js · your text file', at: beat(scene, 'Node read your text file'), color: colors.concept },
    { label: 'V8 → machine code', at: beat(scene, 'V8 turned it'), color: colors.action },
    { label: 'The CPU runs it', at: beat(scene, 'and your CPU ran it'), color: colors.success },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <Editor width={1600} height={520} lines={[{ text: FILE_A[0] }]} terminal={runLines(frame, 'node hello.js', cmdAt, OUT_A, outAt + 12, PROMPT_PS, colors.action)} termHeight={200} termSize={30} />
      <div style={{ display: 'flex', alignItems: 'center', height: 140 }}>
        {steps.map((s, i) => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', opacity: ramp(frame, s.at, 10) }}>
            {i > 0 ? <span style={{ width: 70, textAlign: 'center', fontSize: 44, color: colors.muted }}>→</span> : null}
            <div style={{ padding: '22px 30px', borderRadius: 16, border: `3px solid ${s.color}`, background: `${s.color}18`, fontSize: 32, fontWeight: 700 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Scene 22 · Three lines run top to bottom; swapping two swaps the output. */
const TopToBottom: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const addAt = beat(scene, 'Add two more lines');
  const runAt = beat(scene, 'Save, and run it again');
  const orderAt = beat(scene, 'The three lines print');
  const swapAt = beat(scene, 'Swap two of the lines');
  const rerunAt = beat(scene, 'and the output swaps');
  const laterAt = beat(scene, 'Later, decisions');
  const swapped = frame >= swapAt;
  const order = swapped ? [0, 2, 1] : [0, 1, 2];
  const lines = order.map((i, k) => ({ text: FILE_B[i], typeAt: i > 0 && !swapped ? addAt + (i - 1) * 40 : undefined, hi: !swapped && frame >= orderAt && Math.floor((frame - orderAt) / 12) === k ? colors.concept : undefined }));
  const out = swapped ? order.map((i) => OUT_B[i]) : OUT_B;
  const outAt = swapped ? rerunAt : runAt + 20;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <Editor width={1600} height={660} lines={lines} terminal={[{ text: `${PROMPT_PS} node hello.js`, at: swapped ? rerunAt - 8 : runAt, color: colors.text }, ...out.map((o, k) => ({ text: o, at: outAt + k * 12, color: colors.action }))]} termHeight={230} termSize={30} codeSize={38} />
      <div style={{ display: 'flex', gap: 20, height: 76 }}>
        {[
          ['Lesson 7 · decisions', 0],
          ['Lesson 8 · loops', 8],
          ['Lesson 9 · functions', 16],
        ].map(([t, d]) => (
          <Appear key={t as string} at={laterAt + (d as number)}>
            <Tag text={t as string} color={colors.muted} size={28} />
          </Appear>
        ))}
      </div>
    </div>
  );
};

// ───────────────────────────── Part 6 · errors ─────────────────────────────

/** Scene 23 · The e in console on line 2 is deleted. */
const BreakIt: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const changeAt = beat(scene, 'Change console on line 2');
  const saveAt = beat(scene, 'Save, and run it');
  const broken = frame >= changeAt + 20;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 90, height: 90, borderRadius: 22, background: colors.concept, color: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 700 }}>!</div>
        <div style={{ fontSize: 56, fontWeight: 700 }}>Break it on purpose</div>
      </div>
      <Editor width={1500} height={480} lines={(broken ? FILE_C : FILE_B).map((t, i) => ({ text: t, hi: i === 1 && frame >= changeAt ? colors.warning : undefined }))} dirtyAt={changeAt + 20} savedAt={saveAt} codeSize={40} />
      <div style={{ height: 70 }}>
        <Appear at={changeAt}>
          <Tag text={'console → consol'} color={colors.warning} size={34} mono />
        </Appear>
      </div>
    </div>
  );
};

/** The real error A output, with highlights on cue. */
const ErrorView: React.FC<{ lines: string[]; at: number; hi: { i: number; at: number; color: string; until?: number }[]; dim?: { from: number; to: number; at: number }; code: string[]; codeLines?: { i: number; dim?: boolean; tag?: { text: string; color: string } }[]; size?: number }> = ({ lines, at, hi, dim, code, codeLines = [], size = 22 }) => {
  const frame = useCurrentFrame();
  return (
    <Editor
      width={1720}
      height={880}
      lines={code.map((t, i) => ({ text: t, ...codeLines.find((c) => c.i === i) }))}
      codeSize={28}
      terminal={runLines(frame, 'node hello.js', at - 20, lines, at)}
      termHi={hi}
      termDimFrom={dim}
      termHeight={560}
      termSize={size}
    />
  );
};

/** Scene 24 · Reading error A, piece by piece. Line 3 never ran. */
const ReadError: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const never = beat(scene, 'Line 3 never ran');
  return (
    <ErrorView
      lines={ERROR_A}
      at={-10}
      code={FILE_C}
      codeLines={frame >= never ? [{ i: 2, dim: true, tag: { text: 'never ran', color: colors.warning } }] : []}
      hi={[
        { i: 1, at: beat(scene, 'First, Hello, world'), color: colors.success, until: beat(scene, 'Then the file name') },
        { i: 2, at: beat(scene, 'Then the file name'), color: colors.concept, until: beat(scene, 'Under that') },
        { i: 3, at: beat(scene, 'Under that'), color: colors.concept, until: beat(scene, 'Then the most important') },
        { i: 4, at: beat(scene, 'with a caret'), color: colors.action, until: beat(scene, 'Then the most important') },
        { i: 6, at: beat(scene, 'Then the most important'), color: colors.warning },
      ]}
    />
  );
};

/** Scene 25 · The stack trace: the first "at" line, Node's own lines fading, the version line. */
const StackTrace: CustomScene = ({ scene }) => {
  const traceAt = beat(scene, 'The lines that start');
  const firstAt = beat(scene, 'The first one points');
  const restAt = beat(scene, 'The rest come from');
  const verAt = beat(scene, 'The last line');
  // Terminal index = ERROR_A index + 1 (the command line comes first).
  const firstAtIdx = ERROR_A.findIndex((l) => l.trim().startsWith('at ')) + 1;
  const lastAtIdx = ERROR_A.map((l) => l.trim().startsWith('at ')).lastIndexOf(true) + 1;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <ErrorView
        lines={ERROR_A}
        at={-10}
        code={FILE_C}
        hi={[
          ...Array.from({ length: lastAtIdx - firstAtIdx + 1 }, (_, k) => ({ i: firstAtIdx + k, at: traceAt, color: colors.ai, until: firstAt })),
          { i: firstAtIdx, at: firstAt, color: colors.concept },
          { i: ERROR_A.length, at: verAt, color: colors.muted },
        ]}
        dim={{ from: firstAtIdx + 1, to: lastAtIdx, at: restAt }}
      />
    </div>
  );
};

/** Scene 26 · Error B: the missing quote; nothing printed; then the comparison. */
const SyntaxErr: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const fixAt = beat(scene, 'Fix the typo');
  const breakAt = beat(scene, 'delete the closing quote');
  const runAt = beat(scene, 'Run it again');
  const msgAt = beat(scene, "This time it's a SyntaxError");
  const nothingAt = beat(scene, 'And look: nothing printed');
  const whyAt = beat(scene, 'Node reads the whole file');
  const code = frame < fixAt + 10 ? FILE_C : frame < breakAt + 10 ? FILE_B : FILE_D;
  const msgIdx = ERROR_B.findIndex((l) => l.startsWith('SyntaxError')) + 1;
  if (frame >= whyAt + 10) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
        <div style={{ display: 'flex', gap: 50 }}>
          {[
            { t: 'ReferenceError', l: ['Stops partway', 'Line 1 ran first'], c: colors.warning },
            { t: 'SyntaxError', l: ["Can't understand the file", 'Stops before line 1'], c: colors.action },
          ].map((s, i) => (
            <Appear key={s.t} at={whyAt + 10 + i * 12}>
              <div style={{ width: 720, padding: '34px 40px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${s.c}`, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ fontFamily: fonts.mono, fontSize: 52, fontWeight: 700, color: s.c }}>{s.t}</div>
                {s.l.map((x) => (
                  <div key={x} style={{ fontSize: type.body }}>
                    {x}
                  </div>
                ))}
              </div>
            </Appear>
          ))}
        </div>
        <Tag text="Node reads the whole file before it runs any of it" color={colors.concept} size={34} />
      </div>
    );
  }
  return (
    <div style={{ position: 'relative' }}>
      <Editor
        width={1720}
        height={880}
        lines={code.map((t, i) => ({ text: t, hi: i === 1 && frame >= breakAt ? colors.action : undefined }))}
        codeSize={28}
        terminal={frame >= runAt ? runLines(frame, 'node hello.js', runAt, ERROR_B, runAt + 20) : [{ text: `${PROMPT_PS} `, at: 0, color: colors.text }]}
        termHi={[{ i: msgIdx, at: msgAt, color: colors.warning }, { i: 1, at: nothingAt, color: colors.action }]}
        termHeight={560}
      />
      {frame >= nothingAt ? (
        <div style={{ position: 'absolute', right: 40, top: 350 }}>
          <Appear at={nothingAt}>
            <Tag text="Nothing printed · not even line 1" color={colors.action} size={34} />
          </Appear>
        </div>
      ) : null}
    </div>
  );
};

// ───────────────────────────── AI tie-in ─────────────────────────────

const Bubble: React.FC<{ who: 'you' | 'ai'; label: string; at: number; width?: number; children: React.ReactNode }> = ({ who, label, at, width = 900, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at - 1) return null;
  return (
    <div style={{ ...enterStyle(enter(frame, fps, at)), alignSelf: who === 'you' ? 'flex-end' : 'flex-start', maxWidth: width, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '0.1em', color: colors.muted, textAlign: who === 'you' ? 'right' : 'left' }}>{label}</div>
      <div style={{ padding: '14px 20px', borderRadius: 16, background: who === 'you' ? '#2A364C' : `${colors.ai}24`, border: who === 'ai' ? `2px solid ${colors.ai}66` : 'none', fontSize: 24, lineHeight: 1.32, display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
    </div>
  );
};

/** Scene 28 · You first (a guess in the journal), then the real prompt with the error pasted under it. */
const AIAsk: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const ruleAt = beat(scene, 'you first, then AI');
  const guessAt = beat(scene, 'write down your guess');
  const askAt = beat(scene, 'and ask');
  const pasteAt = beat(scene, 'Then paste the whole error');
  return (
    <AITieInCard title="AI tie-in · ask it to explain, not to fix" width={1720}>
      <div style={{ display: 'flex', gap: 40 }}>
        <div style={{ width: 520, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Appear at={ruleAt}>
            <Tag text="You first, then AI" color={colors.concept} size={36} />
          </Appear>
          <Appear at={guessAt}>
            <div style={{ padding: '22px 26px', borderRadius: 14, background: '#FEF3C7', color: '#3B2F12', fontSize: 28, lineHeight: 1.4 }}>
              <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '0.12em' }}>MY JOURNAL</div>
              My guess: {typed('it doesn\u2019t know "consol"… a typo on line 2?', frame, guessAt + 6, 20)}
            </div>
          </Appear>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
            <Appear at={askAt} style={{ fontSize: 30, fontWeight: 600 }}>
              <span style={{ color: colors.success }}>✓ </span>Ask it to explain
            </Appear>
            <Appear at={askAt + 12} style={{ fontSize: 30, fontWeight: 600 }}>
              <span style={{ color: colors.warning }}>✗ </span>Ask it to fix it for you
            </Appear>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Bubble who="you" label="YOU" at={askAt} width={1080}>
            <span>{AI_PROMPT}</span>
            {frame >= pasteAt ? (
              <div style={{ fontFamily: fonts.mono, fontSize: 15, lineHeight: 1.3, padding: '10px 14px', borderRadius: 10, background: '#0B1222', color: '#CBD5E1', whiteSpace: 'pre', opacity: ramp(frame, pasteAt, 10) }}>{ERROR_A.join('\n')}</div>
            ) : null}
          </Bubble>
        </div>
      </div>
    </AITieInCard>
  );
};

/** Scene 29 · The real answer, trimmed (lesson-03-real.ts). */
const AIAnswer: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const startAt = beat(scene, "Here's what came back");
  const refAt = beat(scene, 'and explained that a ReferenceError');
  const hintAt = beat(scene, 'it gave a hint');
  const tutorAt = beat(scene, "That's what a good tutor does");
  const copyAt = beat(scene, "don't copy it");
  const hiIdx = phase(frame, [startAt, refAt, refAt, hintAt]);
  const lit = (i: number) => (i === 2 || i === 3 ? hiIdx >= 1 && hiIdx < 3 : i === 5 ? hiIdx >= 3 : false);
  return (
    <AITieInCard title="AI tie-in · the real answer (trimmed)" width={1720}>
      <div style={{ display: 'flex', gap: 40 }}>
        <div style={{ flex: 1 }}>
          <Bubble who="ai" label="AI" at={startAt} width={1150}>
            {AI_ANSWER.map((a, i) => (
              <div key={i} style={{ padding: '6px 10px', borderRadius: 8, background: lit(i) ? `${colors.action}26` : 'transparent', outline: lit(i) ? `2px solid ${colors.action}` : 'none' }}>
                {a.head ? <div style={{ fontWeight: 700, fontFamily: a.head.includes(':') && !a.head.startsWith('To') ? fonts.mono : fonts.sans, fontSize: 22 }}>{a.head}</div> : null}
                <div>{a.text}</div>
              </div>
            ))}
            <div style={{ fontSize: 18, color: colors.muted }}>… (lines trimmed; no corrected code anywhere in the answer)</div>
          </Bubble>
        </div>
        <div style={{ width: 400, display: 'flex', flexDirection: 'column', gap: 20, justifyContent: 'center' }}>
          <Appear at={tutorAt}>
            <Tag text="Year 1 · AI as tutor" color={colors.ai} size={30} />
          </Appear>
          <Appear at={tutorAt + 20}>
            <Tag text="✓ Check it against your notes" color={colors.success} size={26} />
          </Appear>
          <Appear at={copyAt}>
            <Tag text="✗ Don't copy fixed code" color={colors.warning} size={26} />
          </Appear>
        </div>
      </div>
    </AITieInCard>
  );
};

// ───────────────────────────── Part 7 ─────────────────────────────

/** Scene 30 · Write → Run → Read the error → Fix; then inside the editor: Electron = Chromium + Node. */
const RealWorld: CustomScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const loopAt = beat(scene, 'write, run, read');
  const elecAt = beat(scene, 'VS Code runs on Electron');
  const sameAt = beat(scene, 'So the editor you just installed');
  const loop = ['Write', 'Run', 'Read the error', 'Fix'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.16em', color: colors.action }}>REAL WORLD · WHERE YOU&apos;LL SEE THIS</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 90 }}>
        {loop.map((t, i) => (
          <Appear key={t} at={loopAt + i * 8}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {i > 0 ? <span style={{ fontSize: 40, color: colors.muted }}>→</span> : null}
              <Tag text={t} color={colors.action} size={32} />
            </span>
          </Appear>
        ))}
        <Appear at={loopAt + 40}>
          <span style={{ fontSize: 48, color: colors.action }}>↻</span>
        </Appear>
      </div>
      <div style={{ opacity: ramp(frame, elecAt, 12), width: 1300, padding: 30, borderRadius: 22, border: `3px solid ${colors.concept}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontSize: 34, fontWeight: 700 }}>VS Code (the editor you installed)</div>
        <div style={{ padding: 24, borderRadius: 16, border: `3px dashed ${colors.muted}`, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>Electron</div>
          <div style={{ display: 'flex', gap: 30 }}>
            {['Chromium · the core of Chrome', 'Node'].map((t) => (
              <div key={t} style={{ flex: 1, padding: '20px 24px', borderRadius: 14, border: `3px solid ${colors.ai}`, background: `${colors.ai}18`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 30, fontWeight: 700 }}>
                {t}
                <span style={{ padding: '4px 14px', borderRadius: 10, background: frame >= sameAt ? colors.concept : colors.bgDeep, color: frame >= sameAt ? colors.bg : colors.concept, fontSize: 26 }}>V8</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const lesson03Custom: Record<string, CustomScene> = {
  intro: Intro,
  sourceMachine: SourceMachine,
  missingQuote: MissingQuote,
  jit: Jit,
  v8Lift: V8Lift,
  consoleOpen: ConsoleOpen,
  consoleHello: ConsoleHello,
  consoleParts: ConsoleParts,
  consoleMath: ConsoleMath,
  editorIntro: EditorIntro,
  vscodeInstall: VSCodeInstall,
  macSetup: MacSetup,
  nodeInstall: NodeInstall,
  nodeCheck: NodeCheck,
  openFolder: OpenFolder,
  helloFile: HelloFile,
  runHello: RunHello,
  topToBottom: TopToBottom,
  breakIt: BreakIt,
  readError: ReadError,
  stackTrace: StackTrace,
  syntaxErr: SyntaxErr,
  aiAsk: AIAsk,
  aiAnswer: AIAnswer,
  realWorld: RealWorld,
};

/** Exported for the Short. */
export { ConsoleWindow };
