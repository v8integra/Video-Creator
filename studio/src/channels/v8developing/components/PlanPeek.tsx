import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ramp } from './Appear';
import { colors, enter, enterStyle, fonts } from '../theme';

export type PlanSection = { title: string; lines: string[] };

type Props = {
  file: string;
  sections: PlanSection[];
  /** Which section to scroll to and outline, and from which frame. Later entries win. */
  focus?: { section: string; at: number }[];
  /** Lines (exact text) that glow amber from a frame on. */
  glow?: { line: string; at: number }[];
  /** A small badge (e.g. a shield) beside a section from a frame on. */
  badge?: { section: string; text: string; at: number }[];
  /** Section the panel starts scrolled to (where the previous scene left off). */
  from?: string;
  width?: number;
  height?: number;
  delay?: number;
};

// Fixed metrics, so section positions are exact and scrolling can target them.
const TITLE_H = 54;
const LINE_H = 40;
const GAP = 26;
const PAD = 30;
const sectionHeight = (s: PlanSection) => TITLE_H + s.lines.length * LINE_H + GAP;

/**
 * PlanPeek: a document panel that shows a build's plan file, scrolls to one section
 * at a time and outlines it. Every build-along opens with it.
 */
export const PlanPeek: React.FC<Props> = ({ file, sections, focus = [], glow = [], badge = [], from, width = 1100, height = 760, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tops: number[] = [];
  let y = PAD;
  for (const s of sections) {
    tops.push(y);
    y += sectionHeight(s);
  }
  const total = y + PAD;
  const viewport = height - 70;
  const indexOf = (title: string) => {
    const i = sections.findIndex((s) => s.title === title);
    if (i < 0) throw new Error(`PlanPeek: no section "${title}"`);
    return i;
  };
  // Scroll target for each focus, keeping the section a little below the top edge.
  const targetFor = (i: number) => Math.max(0, Math.min(total - viewport, tops[i] - 60));
  const sorted = [...focus].sort((a, b) => a.at - b.at);
  let prev = from ? targetFor(indexOf(from)) : 0;
  let scroll = prev;
  let active = -1;
  for (const f of sorted) {
    const i = indexOf(f.section);
    const t = targetFor(i);
    if (frame >= f.at) {
      scroll = interpolate(frame, [f.at, f.at + 20], [prev, t], { ...clamp, easing: Easing.bezier(0.33, 1, 0.68, 1) });
      active = i;
    }
    prev = t;
  }
  const outline = active >= 0 ? ramp(frame, sorted.filter((f) => indexOf(f.section) === active).pop()!.at + 8, 10) : 0;
  const p = enter(frame, fps, delay, 16);

  return (
    <div style={{ ...enterStyle(p), width, height, borderRadius: 20, overflow: 'hidden', background: '#0E1530', border: `2px solid ${colors.line}`, boxShadow: '0 30px 80px rgba(0,0,0,0.5)' }}>
      <div style={{ height: 70, display: 'flex', alignItems: 'center', gap: 12, padding: '0 26px', borderBottom: `2px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 26, color: colors.muted }}>
        <svg width={30} height={30} viewBox="0 0 100 100" fill="none" stroke={colors.human} strokeWidth={7} strokeLinejoin="round">
          <path d="M26 10 H60 L76 26 V90 H26 Z M60 10 V26 H76" />
        </svg>
        {file}
      </div>
      <div style={{ position: 'relative', height: viewport, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: -scroll }}>
          {sections.map((s, i) => {
            const isActive = i === active;
            const b = badge.find((x) => x.section === s.title && frame >= x.at);
            return (
              <div key={s.title} style={{ position: 'absolute', top: tops[i], left: PAD, right: PAD, height: sectionHeight(s) - GAP / 2, padding: '0 18px', borderRadius: 14, border: `3px solid rgba(255,181,71,${isActive ? outline : 0})`, background: `rgba(255,181,71,${isActive ? 0.08 * outline : 0})`, opacity: active < 0 || isActive ? 1 : 0.45 }}>
                <div style={{ height: TITLE_H, display: 'flex', alignItems: 'center', gap: 14, fontFamily: fonts.sans, fontSize: 34, fontWeight: 700, color: isActive ? colors.human : colors.text }}>
                  <span style={{ color: colors.muted, fontFamily: fonts.mono }}>##</span> {s.title}
                  {b ? <span style={{ marginLeft: 10, padding: '4px 14px', borderRadius: 999, background: colors.human, color: colors.bg, fontSize: 22, opacity: ramp(frame, b.at, 8) }}>{b.text}</span> : null}
                </div>
                {s.lines.map((l) => {
                  const g = glow.find((x) => x.line === l);
                  const lit = g ? ramp(frame, g.at, 10) : 0;
                  return (
                    <div key={l} style={{ height: LINE_H, display: 'flex', alignItems: 'center', fontFamily: fonts.mono, fontSize: 25, color: lit > 0.5 ? colors.human : colors.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 6, background: `rgba(255,181,71,${0.22 * lit})` }}>{l}</span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
