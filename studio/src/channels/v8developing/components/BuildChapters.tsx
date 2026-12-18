import { Video } from '@remotion/media';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { Appear, ramp } from './Appear';
import { Backdrop } from './Backdrop';
import { beat } from './beats';
import type { ClipMeta } from './BuildEpisode';
import { CheckMark } from './Icons';
import type { SceneComponent } from './SceneTimeline';
import { colors, fonts } from '../theme';

// Scene types for the chaptered build-along: each slice opens with its part of the plan,
// shows the code being written, names any problem and its fix, and closes with its log entry.

const DocPanel: React.FC<{ file: string; width: number; children: React.ReactNode; accent?: string }> = ({ file, width, children, accent = colors.line }) => (
  <div style={{ width, borderRadius: 20, overflow: 'hidden', border: `3px solid ${accent}`, background: '#0E1428', boxShadow: '0 20px 60px #0008' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', background: colors.bgRaised, borderBottom: `2px solid ${colors.line}` }}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, opacity: 0.8 }} />
      ))}
      <span style={{ marginLeft: 14, fontFamily: fonts.mono, fontSize: 24, color: colors.muted }}>{file}</span>
    </div>
    {children}
  </div>
);

// ---------- Syntax colors: a small tokenizer, good enough for TS, TSX and CSS ----------
const KEYWORDS = new Set('import export from type const let return function default if else true false null new throw typeof readonly number string boolean void'.split(' '));
const TOKEN = /(\/\/.*$|\/\*.*?\*\/|`[^`]*`|'[^']*'|"[^"]*"|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$-]*|<\/?[A-Za-z][\w.]*|[^\sA-Za-z_$\d'"`/<]+|\S)/g;
const colorOf = (tok: string, next: string): string => {
  if (tok.startsWith('//') || tok.startsWith('/*')) return '#6A7590';
  if (/^['"`]/.test(tok)) return '#9FE29A';
  if (/^\d/.test(tok)) return '#F7A86B';
  if (tok.startsWith('<')) return '#FF8FA8';
  if (KEYWORDS.has(tok)) return '#C792EA';
  if (/^[A-Z]/.test(tok)) return '#FFCB6B';
  if (next.startsWith('(')) return '#82AAFF';
  if (/^[\w$-]+$/.test(tok)) return colors.text;
  return '#89DDFF';
};
const Highlighted: React.FC<{ line: string }> = ({ line }) => {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(line.slice(last, i));
    parts.push(
      <span key={i} style={{ color: colorOf(m[0], line.slice(i + m[0].length)) }}>
        {m[0]}
      </span>,
    );
    last = i + m[0].length;
  }
  if (last < line.length) parts.push(line.slice(last));
  return <>{parts}</>;
};

export type CodeExcerpt = { file: string; at: number; startLine: number; code: string };

/** The code typed out, line by line: a replay of what Claude wrote, from the session log. */
export const codeScene = (slice: number | string, ex: CodeExcerpt, note: { text: string; phrase: string }): SceneComponent => {
  const Scene: SceneComponent = ({ scene }) => {
    const frame = useCurrentFrame();
    const total = ex.code.length;
    const start = 12;
    const end = Math.max(start + 30, scene.durationInFrames - 50);
    const typed = Math.round(Math.min(1, Math.max(0, (frame - start) / (end - start))) * total);
    const shown = ex.code.slice(0, typed);
    const lines = shown.split('\n');
    const LH = 40;
    const VISIBLE = 18;
    const scroll = Math.max(0, lines.length - VISIBLE + 1) * LH;
    const blink = Math.floor(frame / 15) % 2 === 0 || typed < total;
    const mm = `${Math.floor(ex.at / 60)}:${String(Math.round(ex.at % 60)).padStart(2, '0')}`;
    return (
      <Backdrop>
        <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 56 }}>
          <DocPanel file={ex.file} width={1300} accent={colors.ai}>
            <div style={{ height: VISIBLE * LH + 40, overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'absolute', top: 20 - scroll, left: 0, right: 0, fontFamily: fonts.mono, fontSize: 23, lineHeight: `${LH}px`, whiteSpace: 'pre' }}>
                {lines.map((l, i) => (
                  <div key={i} style={{ display: 'flex' }}>
                    <span style={{ width: 70, textAlign: 'right', paddingRight: 24, color: '#4A5470' }}>{ex.startLine + i}</span>
                    <span>
                      <Highlighted line={l} />
                      {i === lines.length - 1 && blink ? <span style={{ display: 'inline-block', width: 3, height: 30, marginLeft: 2, verticalAlign: 'middle', background: colors.ai }} /> : null}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </DocPanel>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div style={{ fontSize: 30, color: colors.muted, fontWeight: 700 }}>Slice {slice}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ padding: '8px 18px', borderRadius: 10, background: `${colors.ai}26`, border: `2px solid ${colors.ai}`, fontSize: 28, fontWeight: 700, color: colors.ai }}>Claude</div>
              <div style={{ fontSize: 44, fontWeight: 700 }}>Writing the code</div>
            </div>
            <div style={{ alignSelf: 'flex-start', padding: '8px 20px', borderRadius: 12, background: colors.bgRaised, border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 26, color: colors.muted }}>
              ⟲ replay · written at {mm} · under 1 s real
            </div>
            <div style={{ padding: '18px 24px', borderRadius: 16, borderLeft: `6px solid ${colors.ai}`, background: colors.bgRaised, fontSize: 32, lineHeight: 1.35, opacity: ramp(frame, beat(scene, note.phrase), 10) }}>{note.text}</div>
          </div>
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};

/** Chapter opener: the slice's line from the plan, and the files it will touch. */
export const kickoffScene = (
  slice: number | string,
  title: string,
  planLine: string,
  files: string[],
  filesPhrase: string,
  opts: { planFile?: string; section?: string; total?: number } = {},
): SceneComponent => {
  const { planFile = 'tip-calculator-plan.md', section = '## Build slices', total } = opts;
  const Scene: SceneComponent = ({ scene }) => {
    const frame = useCurrentFrame();
    const filesAt = beat(scene, filesPhrase);
    return (
      <Backdrop>
        <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 70 }}>
          <div style={{ width: 520, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontSize: 40, fontWeight: 700, color: colors.human }}>
              Slice {slice}
              {total ? <span style={{ color: colors.muted, fontWeight: 400 }}> of {total}</span> : null}
            </div>
            <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>{title}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            <DocPanel file={planFile} width={1140} accent={colors.human}>
              <div style={{ padding: '26px 32px', fontFamily: fonts.mono, fontSize: 28, lineHeight: 1.5 }}>
                <div style={{ color: colors.muted }}>{section}</div>
                <div style={{ marginTop: 12, padding: '10px 16px', borderRadius: 10, background: `${colors.human}26`, borderLeft: `6px solid ${colors.human}`, whiteSpace: 'normal', opacity: 0.4 + 0.6 * ramp(frame, 8, 12) }}>
                  {typeof slice === 'number' ? <>{slice}. <b>{title}.</b> {planLine}</> : <>- {slice} · <b>{title}:</b> {planLine}</>}
                </div>
              </div>
            </DocPanel>
            <div style={{ opacity: ramp(frame, filesAt, 10) }}>
              <div style={{ fontSize: 28, color: colors.muted, marginBottom: 12 }}>Files this slice touches</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, width: 1140 }}>
                {files.map((f) => (
                  <span key={f} style={{ padding: '8px 16px', borderRadius: 10, background: colors.bgRaised, border: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 24 }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};

/** Something went wrong (or nearly did), and what fixed it. */
export const problemScene = (slice: number | string, problem: string, fix: string, fixPhrase: string, who: 'me' | 'claude'): SceneComponent => {
  const Scene: SceneComponent = ({ scene }) => {
    const frame = useCurrentFrame();
    const fixAt = beat(scene, fixPhrase);
    const fixColor = who === 'me' ? colors.human : colors.ai;
    return (
      <Backdrop>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 34 }}>
          <div style={{ fontSize: 32, color: colors.muted, fontWeight: 700 }}>{typeof slice === 'string' && !/^\d/.test(slice) ? slice : `Slice ${slice}`} · what went wrong</div>
          <div style={{ width: 1300, padding: '30px 40px', borderRadius: 22, border: `3px solid ${colors.warning}`, background: `${colors.warning}14`, display: 'flex', gap: 28, alignItems: 'center' }}>
            <span style={{ fontSize: 60 }}>⚠</span>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, color: colors.warning, marginBottom: 6 }}>Problem</div>
              <div style={{ fontSize: 40, lineHeight: 1.3 }}>{problem}</div>
            </div>
          </div>
          <div style={{ fontSize: 50, color: colors.muted, opacity: ramp(frame, fixAt - 8, 8) }}>↓</div>
          <div style={{ width: 1300, padding: '30px 40px', borderRadius: 22, border: `3px solid ${colors.success}`, background: `${colors.success}14`, display: 'flex', gap: 28, alignItems: 'center', opacity: ramp(frame, fixAt, 12) }}>
            <CheckMark size={60} />
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, color: colors.success, marginBottom: 6 }}>
                Fix · <span style={{ color: fixColor }}>{who === 'me' ? 'my call' : 'Claude'}</span>
              </div>
              <div style={{ fontSize: 40, lineHeight: 1.3 }}>{fix}</div>
            </div>
          </div>
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};

export type LogEntry = { slice: number | string; title: string; line: number; lines: { label: string; text: string; isNew?: boolean }[] };

/** Chapter closer: the checkpoint's entry in build-log.md, with the lesson lit up. */
export const logScene = (e: LogEntry, glowPhrase: string, hash: string, opts: { lesson?: string; lessonPhrase?: string; numbered?: boolean } = {}): SceneComponent => {
  const numbered = opts.numbered ?? true;
  const Scene: SceneComponent = ({ scene }) => {
    const frame = useCurrentFrame();
    const glowAt = beat(scene, glowPhrase);
    let ln = e.line;
    return (
      <Backdrop>
        <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 56 }}>
          <DocPanel file="build-log.md" width={1240} accent={colors.success}>
            <div style={{ padding: '20px 0', fontFamily: fonts.mono, fontSize: 25, lineHeight: 1.55 }}>
              <div style={{ display: 'flex' }}>
                <span style={{ width: numbered ? 80 : 30, textAlign: 'right', paddingRight: 22, color: '#4A5470' }}>{numbered ? ln++ : ''}</span>
                <span style={{ color: colors.success, fontWeight: 700 }}>
                  ## Slice {e.slice} · {e.title}
                </span>
              </div>
              {e.lines.map((l) => {
                const lit = l.isNew ? ramp(frame, glowAt, 12) : 0;
                return (
                  <div key={l.label} style={{ display: 'flex', background: `rgba(255,181,71,${0.16 * lit})`, borderLeft: `6px solid rgba(255,181,71,${lit})` }}>
                    <span style={{ width: numbered ? 74 : 24, flexShrink: 0, textAlign: 'right', paddingRight: 22, color: '#4A5470' }}>{numbered ? ln++ : ''}</span>
                    <span style={{ paddingRight: 24 }}>
                      <span style={{ color: '#89DDFF' }}>- {l.label}:</span> {l.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </DocPanel>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ fontSize: 30, color: colors.muted, fontWeight: 700 }}>Checkpoint {e.slice}</div>
            <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.15 }}>Logged and committed</div>
            <div style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: 12, background: colors.bgRaised, border: `2px solid ${colors.success}`, fontFamily: fonts.mono, fontSize: 28 }}>{hash}</div>
            {opts.lesson ? (
              <>
                <div style={{ fontSize: 26, color: colors.muted }}>Logged in build-log.md, line {e.line}</div>
                <Appear at={beat(scene, opts.lessonPhrase ?? glowPhrase)}>
                  <div style={{ padding: '20px 24px', borderRadius: 16, borderLeft: `6px solid ${colors.human}`, background: colors.bgRaised }}>
                    <div style={{ fontSize: 26, fontWeight: 700, color: colors.human, marginBottom: 6 }}>Lesson</div>
                    <div style={{ fontSize: 32, lineHeight: 1.35 }}>{opts.lesson}</div>
                  </div>
                </Appear>
              </>
            ) : (
              <Appear at={glowAt}>
                <div style={{ fontSize: 28, color: colors.human, lineHeight: 1.4 }}>Problems and lessons live in build-log.md, line {e.line + e.lines.findIndex((l) => l.isNew) + 1}</div>
              </Appear>
            )}
          </div>
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};

export type TimeRow = { slice: number; title: string; realMin: number; handLow: number; handHigh: number };

/** Real build time per slice against a hand-coding estimate (hours), with totals. */
export const timeSavedScene = (rows: TimeRow[], totalPhrase: string, stack = 'React and TypeScript'): SceneComponent => {
  const Scene: SceneComponent = ({ scene }) => {
    const frame = useCurrentFrame();
    const totalAt = beat(scene, totalPhrase);
    const maxH = Math.max(...rows.map((r) => r.handHigh));
    const BAR = 760;
    const real = rows.reduce((s, r) => s + r.realMin, 0);
    const low = rows.reduce((s, r) => s + r.handLow, 0);
    const high = rows.reduce((s, r) => s + r.handHigh, 0);
    const fmtH = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : `${+h.toFixed(1)} h`);
    const dense = rows.length > 6;
    const barH = dense ? 13 : 22;
    const rowFont = dense ? 26 : 30;
    const numFont = dense ? 20 : 24;
    return (
      <Backdrop>
        <AbsoluteFill style={{ justifyContent: 'center', gap: dense ? 10 : 22, paddingLeft: 40 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 30, marginBottom: 10 }}>
            <div style={{ fontSize: dense ? 52 : 60, fontWeight: 800 }}>Time saved</div>
            <div style={{ fontSize: 28, color: colors.muted }}>
              <span style={{ color: colors.ai }}>■</span> with Claude (real) &nbsp; <span style={{ color: colors.human }}>■</span> by hand (estimate)
            </div>
          </div>
          {rows.map((r, i) => {
            const grow = ramp(frame, 10 + i * 8, 16);
            return (
              <div key={r.slice} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <div style={{ width: 380, fontSize: rowFont, fontWeight: 700 }}>
                  <span style={{ color: colors.muted, fontFamily: fonts.mono, marginRight: 12 }}>{r.slice}</span>
                  {r.title}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: dense ? 3 : 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ height: barH, width: Math.max(6, ((r.realMin / 60) / maxH) * BAR * grow), background: colors.ai, borderRadius: 6 }} />
                    <span style={{ fontFamily: fonts.mono, fontSize: numFont, color: colors.ai }}>{r.realMin.toFixed(1)} min</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ position: 'relative', height: barH, width: (r.handHigh / maxH) * BAR * grow }}>
                      <div style={{ position: 'absolute', inset: 0, background: `${colors.human}55`, borderRadius: 6 }} />
                      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: `${(r.handLow / r.handHigh) * 100}%`, background: colors.human, borderRadius: 6 }} />
                    </div>
                    <span style={{ fontFamily: fonts.mono, fontSize: numFont, color: colors.human }}>
                      {fmtH(r.handLow)}–{fmtH(r.handHigh)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          <div style={{ display: 'flex', gap: 30, marginTop: 18, opacity: ramp(frame, totalAt, 12) }}>
            <div style={{ padding: '18px 30px', borderRadius: 18, border: `3px solid ${colors.ai}`, background: `${colors.ai}1A`, fontSize: 38, fontWeight: 700 }}>
              With Claude: <span style={{ color: colors.ai }}>{Math.round(real)} min</span>
            </div>
            <div style={{ padding: '18px 30px', borderRadius: 18, border: `3px solid ${colors.human}`, background: `${colors.human}1A`, fontSize: 38, fontWeight: 700 }}>
              By hand: <span style={{ color: colors.human }}>~{Math.round(low)}–{Math.round(high)} h</span>
            </div>
            <div style={{ alignSelf: 'center', fontSize: 24, color: colors.muted, maxWidth: 480 }}>Hand-coding times are estimates for a developer who knows {stack}.</div>
          </div>
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};

/** The finished app, big and centered, right after the intro. */
export const demoScene = (clipKey: string, clips: ClipMeta, dir: string, caption: string): SceneComponent => {
  const Scene: SceneComponent = () => {
    const frame = useCurrentFrame();
    const clip = clips[clipKey];
    return (
      <Backdrop>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 26 }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: colors.success, opacity: ramp(frame, 0, 10) }}>{caption}</div>
          <div style={{ width: clip.w, height: clip.h, borderRadius: 22, overflow: 'hidden', border: `4px solid ${colors.success}`, boxShadow: `0 0 50px ${colors.success}33` }}>
            <Video src={staticFile(`${dir}/${clip.file}`)} muted style={{ width: '100%', height: '100%' }} />
          </div>
        </AbsoluteFill>
      </Backdrop>
    );
  };
  return Scene;
};
