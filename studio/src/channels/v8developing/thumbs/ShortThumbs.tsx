import { AbsoluteFill, Img, staticFile } from 'remotion';
import { AlertIcon, CheckMark, CrossMark, FileIcon, ReceiptIcon } from '../components/Icons';
import { colors, fonts } from '../theme';
import { GROWING, MiniBoard, MOVING } from '../shorts/Build02Shorts';
import { TEAL as MCP_TEAL } from '../videos/vMCP/Parts';
import { PlanDoc } from '../videos/b00/ScenesA';

// Custom thumbnails for Shorts: vertical 1080 × 1920 (9:16), so the Shorts feed doesn't crop them.
// Same style as the long-video thumbnails: a big headline on top, one bold visual below.

const Frame: React.FC<{ glow?: string; children: React.ReactNode }> = ({ glow = '#12203F', children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.bg,
      backgroundImage: `radial-gradient(${colors.dot} 2.2px, transparent 2.2px), radial-gradient(circle at 50% 66%, ${glow} 0%, ${colors.bg} 60%)`,
      backgroundSize: '44px 44px, 100% 100%',
      fontFamily: fonts.sans,
      color: colors.text,
      padding: '170px 90px 200px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      gap: 80,
    }}
  >
    {children}
  </AbsoluteFill>
);

const Headline: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 140 }) => (
  <div style={{ fontSize: size, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 0.98 }}>{children}</div>
);

const Sub: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 64, color = colors.muted }) => (
  <div style={{ fontSize: size, fontWeight: 800, color, marginTop: -40 }}>{children}</div>
);

/** The visual block: laid out at a comfortable width, then scaled up to fill the vertical frame. */
const Visual: React.FC<{ children: React.ReactNode; width?: number; zoom?: number }> = ({ children, width = 520, zoom = 1.7 }) => (
  <div style={{ display: 'flex', justifyContent: 'center' }}>
    <div style={{ width, zoom, display: 'flex', flexDirection: 'column', gap: 22 }}>{children}</div>
  </div>
);

const A: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = colors.human }) => <span style={{ color: c }}>{children}</span>;

const Box: React.FC<{ children: React.ReactNode; color: string; style?: React.CSSProperties }> = ({ children, color, style }) => (
  <div style={{ padding: '20px 26px', borderRadius: 22, border: `4px solid ${color}`, background: `${color}1E`, fontSize: 40, fontWeight: 800, ...style }}>{children}</div>
);

/** Short 9 · Programmers shrinking, developers growing (BLS 2025–35 projections). */
export const ThumbS09: React.FC = () => (
  <Frame>
    <Headline>
      ONE CODING JOB IS <A c={colors.warning}>SHRINKING</A>
    </Headline>
    <Visual width={500}>
      <Box color={colors.warning} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Programmers</span>
        <span style={{ fontSize: 72, color: colors.warning }}>−7%</span>
      </Box>
      <Box color={colors.success} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Developers</span>
        <span style={{ fontSize: 72, color: colors.success }}>+10%</span>
      </Box>
      <div style={{ fontSize: 26, color: colors.muted, fontWeight: 700, textAlign: 'center' }}>US job projections, 2025–2035</div>
    </Visual>
  </Frame>
);

/** Short 10 · Same question, different answer (teaser for Video 5). */
export const ThumbS10: React.FC = () => (
  <Frame>
    <Headline>
      SAME QUESTION.
      <br />
      <A>DIFFERENT ANSWER.</A>
    </Headline>
    <Visual width={480}>
      <div style={{ alignSelf: 'flex-end', padding: '16px 26px', borderRadius: 22, borderBottomRightRadius: 6, background: `${colors.human}2A`, border: `3px solid ${colors.human}`, fontSize: 40, fontWeight: 700 }}>What's 2 + 2?</div>
      {["It's four.", '2 + 2 equals 4.', 'The answer is 4!'].map((t, i) => (
        <div key={t} style={{ alignSelf: 'flex-start', padding: '14px 24px', borderRadius: 22, borderBottomLeftRadius: 6, background: `${colors.ai}2A`, border: `3px solid ${colors.ai}`, fontSize: 40, fontWeight: 700, rotate: `${(i - 1) * 3}deg`, translate: `${(i - 1) * -20}px 0px` }}>
          {t}
        </div>
      ))}
    </Visual>
  </Frame>
);

/** Short 11 · Don't let AI do your math. */
export const ThumbS11: React.FC = () => (
  <Frame glow="#2A2412">
    <Headline>
      DON'T LET <A c={colors.ai}>AI</A> DO YOUR <A>MATH</A>
    </Headline>
    <Visual width={500}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <ReceiptIcon size={130} />
        <div style={{ fontSize: 60, color: colors.muted }}>→</div>
        <div style={{ fontFamily: fonts.mono, fontSize: 64, fontWeight: 700 }}>$42.17</div>
      </div>
      <Box color={colors.human} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <CheckMark size={56} /> Code checks the total
      </Box>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {['Prices', 'Totals', 'Dates', 'Math'].map((t) => (
          <div key={t} style={{ padding: '8px 18px', borderRadius: 12, border: `3px solid ${colors.human}`, fontSize: 32, fontWeight: 800 }}>{t}</div>
        ))}
      </div>
    </Visual>
  </Frame>
);

/** Short 12 · The AI bug that might never happen again. */
export const ThumbS12: React.FC = () => (
  <Frame>
    <Headline>
      THE <A c={colors.warning}>BUG</A> THAT <A>VANISHED</A>
    </Headline>
    <Visual width={480}>
      {['Run 1', 'Run 2', 'Run 3'].map((r, i) => (
        <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '14px 24px', borderRadius: 18, background: colors.bgRaised, border: `3px solid ${i === 1 ? colors.warning : colors.line}` }}>
          <span style={{ fontSize: 36, fontWeight: 800, color: colors.muted, width: 110 }}>{r}</span>
          {i === 1 ? <CrossMark size={54} /> : <CheckMark size={54} />}
          <span style={{ fontSize: 34, fontWeight: 700, color: i === 1 ? colors.warning : colors.text }}>{i === 1 ? 'weird answer' : 'fine'}</span>
        </div>
      ))}
      <div style={{ fontSize: 40, fontWeight: 800, textAlign: 'center' }}>
        Can't repeat it? <A>Log it.</A>
      </div>
    </Visual>
  </Frame>
);

/** Short 13 · Your AI test fails when the answer is right. */
export const ThumbS13: React.FC = () => (
  <Frame>
    <Headline>
      IT FAILED.
      <br />
      <A c={colors.success}>IT WAS RIGHT.</A>
    </Headline>
    <Visual width={500}>
      <div style={{ padding: '22px 26px', borderRadius: 20, background: '#0E1530', border: `4px solid ${colors.warning}`, fontFamily: fonts.mono, fontSize: 32, lineHeight: 1.4 }}>
        expect(summary)
        <br />
        .toBe(<span style={{ color: colors.success }}>"exact words"</span>)
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 12, fontFamily: fonts.sans, fontSize: 40, fontWeight: 800, color: colors.warning }}>
          <CrossMark size={48} /> FAIL
        </div>
      </div>
      <div style={{ alignSelf: 'flex-start', padding: '14px 24px', borderRadius: 22, borderBottomLeftRadius: 6, background: `${colors.ai}2A`, border: `3px solid ${colors.ai}`, fontSize: 34, fontWeight: 700 }}>Same meaning, different words</div>
    </Visual>
  </Frame>
);

/** Short 14 · Three ways to grade an AI's answer. */
export const ThumbS14: React.FC = () => (
  <Frame>
    <Headline size={150}>
      <A>3 WAYS</A> TO GRADE AI
    </Headline>
    <Visual width={500}>
      {[
        { t: 'Code checks', c: colors.human },
        { t: 'Another model', c: colors.ai },
        { t: 'A person', c: colors.text },
      ].map((r, i) => (
        <div key={r.t} style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '18px 24px', borderRadius: 22, border: `4px solid ${r.c}`, background: `${r.c}1A` }}>
          <div style={{ flexShrink: 0, width: 76, height: 76, borderRadius: 38, background: r.c, color: colors.bg, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap' }}>{r.t}</div>
        </div>
      ))}
    </Visual>
  </Frame>
);

const STOPS = ['Code', 'Apps', 'AI tutor', 'Call a model', 'Context', 'Tools', 'Evals', 'Projects', 'Apply'];

/** Short 15 · Teaser: AI engineering from zero, nine steps. */
export const ThumbS15: React.FC = () => (
  <Frame>
    <Headline>
      AI ENGINEER <A>FROM ZERO</A>
    </Headline>
    <Sub color={colors.ai}>9 steps, in order</Sub>
    <Visual width={340} zoom={1.55}>
      <div style={{ position: 'relative', height: 9 * 64 }}>
        <div style={{ position: 'absolute', left: 29, top: 30, bottom: 30, width: 6, background: colors.line, borderRadius: 3 }} />
        {STOPS.map((_, i) => {
          const n = STOPS.length - i;
          const c = n >= 4 && n <= 7 ? colors.ai : colors.human;
          return (
            <div key={n} style={{ position: 'absolute', left: 0, top: i * 64, display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ width: 62, height: 62, borderRadius: 31, background: `${c}33`, border: `4px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800 }}>{n}</div>
              <div style={{ fontSize: 34, fontWeight: 800 }}>{STOPS[n - 1]}</div>
            </div>
          );
        })}
      </div>
    </Visual>
  </Frame>
);

/** Short 16 · Three things I'd skip at first. */
export const ThumbS16: React.FC = () => (
  <Frame glow="#2A2412">
    <Headline size={170}>
      SKIP <A>THESE 3</A>
    </Headline>
    <Sub>learning AI engineering (for now)</Sub>
    <Visual width={520}>
      {['Training from scratch', 'Heavy math first', 'Every new framework'].map((t) => (
        <div key={t} style={{ position: 'relative', marginTop: 16, padding: '26px 26px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.line}`, fontSize: 40, fontWeight: 800 }}>
          {t}
          <div style={{ position: 'absolute', right: 16, top: -36, padding: '4px 16px', borderRadius: 10, background: colors.bg, border: `4px solid ${colors.human}`, color: colors.human, fontSize: 30, fontWeight: 800, rotate: '-6deg' }}>LATER</div>
        </div>
      ))}
    </Visual>
  </Frame>
);

/** Short 17 · Your first AI project should be this small. */
export const ThumbS17: React.FC = () => (
  <Frame>
    <Headline>
      YOUR FIRST <A c={colors.ai}>AI PROJECT</A>
    </Headline>
    <Visual width={520}>
      {['One prompt → JSON', 'Check the answer', 'Log everything', '20 test examples'].map((t) => (
        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap' }}>
          <CheckMark size={56} /> {t}
        </div>
      ))}
    </Visual>
    <div style={{ fontSize: 110, fontWeight: 800, textAlign: 'center' }}>
      Small. <A>Real.</A>
    </div>
  </Frame>
);

/** Short 18 · AI's share of job postings more than doubled its 2022 record. */
export const ThumbS18: React.FC = () => (
  <Frame>
    <Headline>
      AI JOB POSTINGS <A>DOUBLED</A> THEIR RECORD
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 50, height: 330 }}>
        {[
          { l: '2022 peak', v: 3.3, c: colors.muted },
          { l: 'Nov 2026', v: 7.8, c: colors.human },
        ].map((b) => (
          <div key={b.l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ fontSize: 56, fontWeight: 800, color: b.c }}>{b.v}%</div>
            <div style={{ width: 170, height: b.v * 32, borderRadius: 14, background: `${b.c}55`, border: `4px solid ${b.c}` }} />
            <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted }}>{b.l}</div>
          </div>
        ))}
      </div>
    </Visual>
  </Frame>
);

/** Short 19 · AI jobs vs software jobs is the wrong question: they're merging. */
export const ThumbS19: React.FC = () => (
  <Frame>
    <Headline>
      AI vs SOFTWARE? <A c={colors.warning}>WRONG QUESTION</A>
    </Headline>
    <Visual width={520}>
      <div style={{ position: 'relative', height: 330 }}>
        {[
          { c: colors.human, l: 'AI', x: 20, align: 'flex-start' },
          { c: colors.ai, l: 'Software', x: 170, align: 'flex-end' },
        ].map((k) => (
          <div key={k.l} style={{ position: 'absolute', left: k.x, top: 0, width: 330, height: 330, borderRadius: '50%', border: `6px solid ${k.c}`, background: `${k.c}2A`, mixBlendMode: 'screen', display: 'flex', alignItems: 'center', justifyContent: k.align, padding: '0 34px', fontSize: 38, fontWeight: 800, color: k.c }}>
            {k.l}
          </div>
        ))}
      </div>
    </Visual>
    <div style={{ fontSize: 100, fontWeight: 800, textAlign: 'center' }}>
      They're <A>merging</A>
    </div>
  </Frame>
);

/** Habit Tracker Short 1 · My AI pushed back before writing any code. */
export const ThumbB01S01: React.FC = () => (
  <Frame>
    <Headline size={150}>
      MY AI <A>PUSHED BACK</A>
    </Headline>
    <Sub>before writing any code</Sub>
    <Visual width={520}>
      <div style={{ display: 'flex', gap: 20 }}>
        <Box color={colors.warning} style={{ flex: 1, textAlign: 'center', padding: '18px 10px' }}>
          <div style={{ fontSize: 88, color: colors.warning, lineHeight: 1 }}>2</div>
          <div style={{ fontSize: 28 }}>workflow gaps</div>
        </Box>
        <Box color={colors.human} style={{ flex: 1, textAlign: 'center', padding: '18px 10px' }}>
          <div style={{ fontSize: 88, color: colors.human, lineHeight: 1 }}>10</div>
          <div style={{ fontSize: 28 }}>open questions</div>
        </Box>
      </div>
      <div style={{ position: 'relative', padding: 26, borderRadius: 20, background: '#F8FAFC', color: '#0F172A' }}>
        <div style={{ fontFamily: fonts.mono, fontSize: 26, color: '#475569', fontWeight: 600, marginBottom: 14 }}>habit-tracker-plan.md</div>
        {[80, 60, 92, 70].map((w, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 20, fontSize: 22, fontWeight: 800, color: '#16A34A' }}>+</div>
            <div style={{ height: 13, width: `${w}%`, borderRadius: 7, background: i % 2 === 0 ? '#F59E0B' : '#CBD5E1' }} />
          </div>
        ))}
        <div style={{ fontSize: 34, fontWeight: 800, marginTop: 6 }}>7 plan edits</div>
        <div style={{ position: 'absolute', right: -24, bottom: -28, width: 96, height: 96, borderRadius: '50%', background: colors.bg, border: `5px solid ${colors.success}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CheckMark size={62} />
        </div>
      </div>
    </Visual>
  </Frame>
);

/** Habit Tracker Short 2 · Four things that caught the mistakes in my AI build. */
export const ThumbB01S02: React.FC = () => (
  <Frame>
    <Headline size={140}>
      WHAT CAUGHT <A>THE MISTAKES</A>
    </Headline>
    <Visual width={520}>
      {[
        { t: 'Linter', c: colors.ai },
        { t: 'Testing the tests', c: colors.ai },
        { t: 'A real browser', c: colors.ai },
        { t: 'Me', c: colors.human },
      ].map((r, i) => (
        <div key={r.t} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 22px', borderRadius: 22, border: `4px solid ${r.c}`, background: `${r.c}1A` }}>
          <div style={{ flexShrink: 0, width: 70, height: 70, borderRadius: 35, background: r.c, color: colors.bg, fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap' }}>{r.t}</div>
        </div>
      ))}
    </Visual>
  </Frame>
);

/** Snake Short 1 · The snake bug that's easy to miss. */
export const ThumbB02S01: React.FC = () => (
  <Frame glow="#0F2A1C">
    <Headline size={140}>
      THE SNAKE <A c={colors.warning}>BUG</A> THAT'S EASY TO MISS
    </Headline>
    <Visual width={560} zoom={1.6}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <MiniBoard snake={MOVING.slice(0, -1)} size={250} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 30, fontWeight: 800, color: colors.success }}>
            <CheckMark size={36} /> Moving
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <MiniBoard snake={GROWING} hit size={250} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 30, fontWeight: 800, color: colors.warning }}>
            <CrossMark size={36} /> Growing
          </div>
        </div>
      </div>
    </Visual>
  </Frame>
);

/** Snake Short 2 · Why my game counts ticks, not seconds. */
export const ThumbB02S02: React.FC = () => (
  <Frame>
    <Headline size={160}>
      <A>TICKS,</A>
      <br />
      NOT SECONDS
    </Headline>
    <Visual width={520}>
      {[
        { hz: '60 Hz', marks: 6 },
        { hz: '144 Hz', marks: 14 },
      ].map((r) => (
        <div key={r.hz} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 150, fontSize: 36, fontWeight: 800, whiteSpace: 'nowrap' }}>{r.hz}</div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
            {Array.from({ length: r.marks }, (_, k) => (
              <div key={k} style={{ width: 8, height: 44, borderRadius: 4, background: colors.ai }} />
            ))}
          </div>
        </div>
      ))}
      <Box color={colors.success} style={{ textAlign: 'center' }}>
        Same snake speed
      </Box>
    </Visual>
  </Frame>
);

/** Expense Short 1 · The bug my AI's tests missed. */
export const ThumbB03S01: React.FC = () => (
  <Frame glow="#2A1218">
    <Headline size={150}>
      THE <A c={colors.warning}>BUG</A> MY AI MISSED
    </Headline>
    <Visual width={560} zoom={1.6}>
      <div style={{ borderRadius: 18, overflow: 'hidden', border: `4px solid ${colors.warning}` }}>
        <Img src={staticFile('thumbs/b03-bug.png')} style={{ width: '100%', display: 'block' }} />
      </div>
      <div style={{ textAlign: 'center', fontFamily: fonts.mono, fontSize: 40, fontWeight: 800, color: colors.warning }}>$25 → $150025</div>
    </Visual>
  </Frame>
);

/** Expense Short 2 · Who pays the extra cent? */
export const ThumbB03S02: React.FC = () => (
  <Frame>
    <Headline size={140}>
      WHO PAYS THE <A>EXTRA CENT?</A>
    </Headline>
    <Visual width={520}>
      <div style={{ fontFamily: fonts.mono, fontSize: 46, fontWeight: 800, textAlign: 'center' }}>$10.00 ÷ 3</div>
      {['$3.34', '$3.33', '$3.33'].map((v, i) => (
        <Box key={i} color={i === 0 ? colors.human : colors.line} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: fonts.mono, fontSize: 48 }}>
          <span>{v}</span>
          {i === 0 ? <span style={{ color: colors.human, fontFamily: fonts.sans, fontSize: 38 }}>+1¢</span> : null}
        </Box>
      ))}
    </Visual>
  </Frame>
);

/** Short 20 · Teaser: code and AI are wrong in different ways. */
export const ThumbS20: React.FC = () => (
  <Frame>
    <Headline size={150}>
      TWO KINDS OF <A c={colors.warning}>WRONG</A>
    </Headline>
    <Visual width={520}>
      <Box color={colors.human} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontSize: 56 }}>🐞</span>
        <div>
          <div style={{ color: colors.human }}>Bug</div>
          <div style={{ fontSize: 28, color: colors.text }}>same mistake, every time</div>
        </div>
      </Box>
      <Box color={colors.ai} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontSize: 56 }}>💬</span>
        <div>
          <div style={{ color: colors.ai }}>Hallucination</div>
          <div style={{ fontSize: 28, color: colors.text }}>confident, false, sometimes</div>
        </div>
      </Box>
    </Visual>
  </Frame>
);

/** Short 21 · Let your AI say "I don't know". */
export const ThumbS21: React.FC = () => (
  <Frame>
    <Headline size={140}>
      LET YOUR AI SAY <A>“I DON'T KNOW”</A>
    </Headline>
    <Visual width={520}>
      <Box color={colors.warning} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <CrossMark size={50} /> “30 days, full refund!”
      </Box>
      <Box color={colors.success} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <CheckMark size={50} /> “I don't know.”
      </Box>
    </Visual>
  </Frame>
);

/** Short 22 · You can't patch a hallucination. */
export const ThumbS22: React.FC = () => (
  <Frame>
    <Headline size={112}>
      YOU CAN'T <A c={colors.warning}>PATCH</A> A HALLUCINATION
    </Headline>
    <Visual width={520}>
      <div style={{ position: 'relative', height: 330, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', width: 320, height: 320, borderRadius: '50%', border: `8px solid ${colors.human}` }} />
        <div style={{ width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle, ${colors.ai}77, ${colors.ai}22 70%)`, border: `5px solid ${colors.ai}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90 }}>🔒</div>
      </div>
    </Visual>
    <div style={{ fontSize: 96, fontWeight: 800, textAlign: 'center' }}>
      <A>Manage</A> it
    </div>
  </Frame>
);

/** Short 23 · What is a token? */
export const ThumbS23: React.FC = () => (
  <Frame>
    <Headline size={150}>
      AI DOESN'T READ <A c={colors.ai}>WORDS</A>
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontFamily: fonts.mono, fontSize: 44, fontWeight: 700 }}>
        {['Can', '·I', '·return', '·sne', 'akers', '?'].map((t, i) => (
          <span key={t} style={{ padding: '6px 12px', borderRadius: 12, border: `4px solid ${['#4F8CFF', '#FFB547', '#3DDC97', '#C084FC', '#FF8A5C'][i % 5]}`, background: `${['#4F8CFF', '#FFB547', '#3DDC97', '#C084FC', '#FF8A5C'][i % 5]}26` }}>{t}</span>
        ))}
      </div>
    </Visual>
    <div style={{ fontSize: 110, fontWeight: 800, textAlign: 'center' }}>
      It reads <A c={colors.ai}>tokens</A>
    </div>
  </Frame>
);

/** Short 24 · Five AI words in 30 seconds. */
export const ThumbS24: React.FC = () => (
  <Frame>
    <Headline size={150}>
      <A c={colors.ai}>5 AI WORDS</A> IN 30 SECONDS
    </Headline>
    <Visual width={520}>
      {['Tokens', 'Context window', 'Prompt', 'RAG', 'Agent'].map((w, i) => (
        <Box key={w} color={colors.ai} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 22px', fontSize: 38 }}>
          <span style={{ color: colors.human }}>{i + 1}</span> {w}
        </Box>
      ))}
    </Visual>
  </Frame>
);

/** Short 25 · Teaser: you already know most of AI engineering. */
export const ThumbS25: React.FC = () => (
  <Frame>
    <Headline size={130}>
      YOU ALREADY KNOW <A c={colors.ai}>MOST OF AI ENGINEERING</A>
    </Headline>
    <Visual width={520}>
      {['APIs', 'Testing', 'Debugging', 'Shipping'].map((w) => (
        <Box key={w} color={colors.text} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 22px', fontSize: 38 }}>
          {w} <span style={{ color: colors.success }}>✓</span>
        </Box>
      ))}
    </Visual>
  </Frame>
);

/** Short 26 · Most of an AI feature is normal code. */
export const ThumbS26: React.FC = () => (
  <Frame>
    <Headline size={140}>
      AI FEATURES ARE <A>MOSTLY NORMAL CODE</A>
    </Headline>
    <Visual width={520}>
      <Box color={colors.human} style={{ fontSize: 36 }}>Build the prompt ✓</Box>
      <Box color={colors.ai} style={{ fontSize: 36 }}>Model · evals</Box>
      <Box color={colors.human} style={{ fontSize: 36 }}>Save the result ✓</Box>
    </Visual>
  </Frame>
);

/** Short 27 · Don't start a new AI project. */
export const ThumbS27: React.FC = () => (
  <Frame>
    <Headline size={140}>
      DON'T START A <A c={colors.warning}>NEW</A> AI PROJECT
    </Headline>
    <Visual width={520}>
      <Box color={colors.text} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 36 }}>
        Your app <span style={{ padding: '6px 14px', borderRadius: 10, background: colors.ai, color: colors.bg, fontSize: 26 }}>+ one AI feature</span>
      </Box>
    </Visual>
    <div style={{ fontSize: 96, fontWeight: 800, textAlign: 'center' }}>
      Add <A c={colors.ai}>one</A> feature
    </div>
  </Frame>
);

/** Short 28 · Output costs five times more. */
export const ThumbS28: React.FC = () => (
  <Frame glow="#0F2A22">
    <Headline size={150}>
      OUTPUT COSTS <A c={colors.success}>5×</A>
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', gap: 40, alignItems: 'flex-end', justifyContent: 'center', height: 340 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>$2</div>
          <div style={{ width: 150, height: 60, borderRadius: 12, background: `${colors.human}55`, border: `4px solid ${colors.human}` }} />
          <div style={{ fontSize: 34, fontWeight: 800 }}>In</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>$10</div>
          <div style={{ width: 150, height: 240, borderRadius: 12, background: `${colors.ai}55`, border: `4px solid ${colors.ai}` }} />
          <div style={{ fontSize: 34, fontWeight: 800 }}>Out</div>
        </div>
      </div>
    </Visual>
  </Frame>
);

/** Short 29 · Same feature, 20× cheaper. */
export const ThumbS29: React.FC = () => (
  <Frame glow="#0F2A22">
    <Headline size={150}>
      <A c={colors.success}>20×</A> CHEAPER
    </Headline>
    <Visual width={520}>
      <Box color={colors.ai} style={{ display: 'flex', justifyContent: 'space-between' }}>Sonnet <span>$210</span></Box>
      <Box color={colors.success} style={{ display: 'flex', justifyContent: 'space-between' }}>Haiku <span>$10</span></Box>
      <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted, textAlign: 'center' }}>same feature · per month</div>
    </Visual>
  </Frame>
);

/** Short 30 · Teaser for Video 13: your first AI app in an afternoon. */
export const ThumbS30: React.FC = () => (
  <Frame>
    <Headline size={150}>
      FIRST <A c={colors.ai}>AI APP</A>
    </Headline>
    <Sub>in one afternoon</Sub>
    <Visual width={520}>
      {['API key', 'One request', 'Show the answer'].map((t, i) => (
        <Box key={t} color={colors.human} style={{ fontSize: 38 }}>{`${i + 1} · ${t}`}</Box>
      ))}
    </Visual>
  </Frame>
);

/** Short 31 · Your API key is a password. */
export const ThumbS31: React.FC = () => (
  <Frame glow="#221A44">
    <Headline size={150}>
      YOUR KEY = <A c="#A78BFA">PASSWORD</A>
    </Headline>
    <Visual width={520}>
      <Box color={colors.human} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width={70} height={70} viewBox="0 0 100 100" fill="none" stroke={colors.human} strokeWidth={8} strokeLinecap="round">
          <rect x="18" y="44" width="64" height="46" rx="8" fill={`${colors.human}33`} />
          <path d="M32 44 V30 C32 8 68 8 68 30 V44" />
        </svg>
        <span style={{ fontFamily: fonts.mono }}>sk-ant-…</span>
      </Box>
      <Box color={colors.warning} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34 }}>
        <CrossMark size={44} /> in your code
      </Box>
    </Visual>
  </Frame>
);

/** Short 32 · Three tests before you trust it. */
export const ThumbS32: React.FC = () => (
  <Frame glow="#221A44">
    <Headline size={150}>
      <A c="#A78BFA">3 TESTS</A> FIRST
    </Headline>
    <Visual width={520}>
      {['billing', 'bug', 'account'].map((c) => (
        <Box key={c} color={colors.success} style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: fonts.mono, fontSize: 36 }}>
          <CheckMark size={44} /> PASS {c}
        </Box>
      ))}
    </Visual>
  </Frame>
);

const TEAL = '#2DD4BF';

/** Short 33 · The #1 skill in AI job posts isn't AI. */
export const ThumbS33: React.FC = () => (
  <Frame glow="#0F3A3A">
    <Headline size={150}>
      <A c={TEAL}>#1</A> SKILL ISN'T AI
    </Headline>
    <Visual width={520}>
      <Box color={TEAL} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: fonts.mono }}>Python <span>#1</span></Box>
      {['Computer science', 'Scalability', 'SQL'].map((t) => (
        <Box key={t} color={colors.muted} style={{ fontSize: 34, opacity: 0.75 }}>{t}</Box>
      ))}
    </Visual>
  </Frame>
);

/** Short 34 · Agentic AI job posts: 151 → 16,541. */
export const ThumbS34: React.FC = () => (
  <Frame glow="#0F3A3A">
    <Headline size={150}>
      AI AGENT JOBS <A c={TEAL}>EXPLODED</A>
    </Headline>
    <Visual width={520}>
      <Box color={colors.muted} style={{ display: 'flex', justifyContent: 'space-between' }}>2024 <span>151</span></Box>
      <Box color={TEAL} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 52 }}>2025 <span>16,541</span></Box>
      <div style={{ fontSize: 30, fontWeight: 700, color: colors.muted, textAlign: 'center' }}>postings mentioning agentic AI</div>
    </Visual>
  </Frame>
);

/** Short 35 · Teaser for Video 15: add AI to the app you already have. */
export const ThumbS35: React.FC = () => (
  <Frame glow="#0F3A3A">
    <Headline size={150}>
      ADD AI TO <A c={TEAL}>YOUR APP</A>
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        {['Orders', 'Customers', 'Inbox + AI', 'Reports'].map((t, i) => (
          <Box key={t} color={i === 2 ? TEAL : colors.muted} style={{ fontSize: 32, textAlign: 'center', opacity: i === 2 ? 1 : 0.6 }}>{t}</Box>
        ))}
      </div>
    </Visual>
  </Frame>
);

const ROSE = '#FB7185';

/** Short 36 · Your app already has the test data: past emails paired with what staff typed. */
export const ThumbS36: React.FC = () => (
  <Frame glow="#3B1426">
    <Headline size={140}>
      YOUR APP HAS THE <A c={ROSE}>TEST DATA</A>
    </Headline>
    <Visual width={520}>
      {['Sam Lee · 4 · 19:30', 'Alex Kim · 2 · 20:00', 'Jordan Park · 6 · 12:00'].map((t, i) => (
        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Box color={i === 0 ? ROSE : colors.muted} style={{ flex: 1, fontSize: 28, fontFamily: fonts.mono, opacity: i === 0 ? 1 : 0.75 }}>{t}</Box>
          <CheckMark size={48} />
        </div>
      ))}
    </Visual>
  </Frame>
);

/** Short 37 · AI that can't break your app: an on/off switch and "never worse". */
export const ThumbS37: React.FC = () => (
  <Frame glow="#3B1426">
    <Headline size={140}>
      AI THAT <A c={ROSE}>CAN'T BREAK</A> YOUR APP
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
        <div style={{ width: 220, height: 120, borderRadius: 60, background: ROSE, position: 'relative' }}>
          <div style={{ position: 'absolute', top: 12, left: 112, width: 96, height: 96, borderRadius: 48, background: colors.text }} />
        </div>
        <span style={{ fontSize: 56, fontWeight: 800, fontFamily: fonts.mono, color: ROSE }}>AI on</span>
      </div>
      <Box color={colors.success} style={{ textAlign: 'center', fontSize: 38 }}>Never worse than yesterday</Box>
    </Visual>
  </Frame>
);

const LIME = '#A3E635';

/** Two tall bars with a value on top (Shorts 38 and 39). */
const TallBar: React.FC<{ h: number; text: string; label: string; c: string }> = ({ h, text, label, c }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, width: 220 }}>
    <span style={{ fontSize: 52, fontWeight: 800, color: c }}>{text}</span>
    <div style={{ width: 170, height: h, borderRadius: 16, border: `5px solid ${c}`, background: `${c}44` }} />
    <span style={{ fontSize: 34, fontWeight: 800, textAlign: 'center' }}>{label}</span>
  </div>
);

/** Short 38 · Felt faster, took longer: felt +20% vs measured 19% longer (METR 2025). */
export const ThumbS38: React.FC = () => (
  <Frame glow="#26340F">
    <Headline size={150}>
      FELT FASTER. <A c={LIME}>TOOK LONGER.</A>
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 30 }}>
        <TallBar h={300} text="+20%" label="Felt" c={colors.human} />
        <TallBar h={285} text="19% longer" label="Measured" c={LIME} />
      </div>
      <div style={{ alignSelf: 'center', fontSize: 26, fontWeight: 700, color: colors.muted }}>METR 2025</div>
    </Visual>
  </Frame>
);

/** Short 39 · Where devs use AI: write code 69% vs run production 20%. */
export const ThumbS39: React.FC = () => (
  <Frame glow="#26340F">
    <Headline size={150}>
      WHERE DEVS <A c={LIME}>USE AI</A>
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 30 }}>
        <TallBar h={340} text="69%" label="Write code" c={LIME} />
        <TallBar h={100} text="20%" label="Run production" c={colors.human} />
      </div>
    </Visual>
  </Frame>
);

/** Short 40 · Teaser for Video 17: where to study AI engineering. */
export const ThumbS40: React.FC = () => (
  <Frame glow="#26340F">
    <Headline size={140}>
      WHERE TO STUDY <A c={LIME}>AI ENGINEERING?</A>
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
        <svg width={300} height={300} viewBox="0 0 100 100" fill="none" stroke={LIME} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
          <path d="M6 38 L50 18 L94 38 L50 58 Z" fill={`${LIME}33`} />
          <path d="M24 47 V68 C24 76 76 76 76 68 V47" />
          <path d="M86 42 V66" />
          <circle cx="86" cy="70" r="4" fill={LIME} />
        </svg>
        <span style={{ fontSize: 150, fontWeight: 800, fontFamily: fonts.mono, color: colors.text, marginTop: -30 }}>{'{ }'}</span>
      </div>
    </Visual>
  </Frame>
);

/** Short 41 · Teaser for Plan Before You Prompt: the same change costs 10 sec in the plan, 1 hour after building. */
export const ThumbS41: React.FC = () => (
  <Frame glow="#3A1020">
    <Headline size={150}>
      SAME FIX:<br />
      <span style={{ whiteSpace: 'nowrap' }}><A c={colors.success}>10 SEC</A> OR</span>{' '}
      <span style={{ whiteSpace: 'nowrap' }}><A c={colors.warning}>1 HOUR</A></span>
    </Headline>
    <Visual width={540} zoom={1.65}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '18px 22px', borderRadius: 22, border: `4px solid ${colors.success}`, background: `${colors.success}1E` }}>
        <div style={{ zoom: 0.55 }}>
          <PlanDoc width={200} lines={6} />
        </div>
        <div style={{ flex: 1, fontSize: 38, fontWeight: 800 }}>In the plan</div>
        <CheckMark size={70} />
      </div>
      <div style={{ padding: '18px 22px', borderRadius: 22, border: `4px solid ${colors.warning}`, background: `${colors.warning}1E`, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 38, fontWeight: 800 }}>
          <span>In 20 files</span>
          <AlertIcon size={64} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 2 }}>
          {Array.from({ length: 20 }, (_, i) => (
            <FileIcon key={i} size={46} color={colors.warning} />
          ))}
        </div>
      </div>
    </Visual>
  </Frame>
);

/** Short MCP-1 · The model never talks to your MCP server; the host sits in the middle. Teal accent. */
export const ThumbSMCP1: React.FC = () => (
  <Frame glow="#0E3B3A">
    <Headline size={150}>
      AI NEVER TALKS TO <A c={MCP_TEAL}>YOUR SERVER</A>
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, border: `6px solid ${colors.ai}`, background: `${colors.ai}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800 }}>AI</div>
        <div style={{ position: 'relative', flex: 1, height: 8, margin: '0 16px', borderTop: `8px dashed ${colors.warning}` }}>
          <div style={{ position: 'absolute', left: '50%', top: -44, translate: '-50% 0' }}><CrossMark size={80} /></div>
        </div>
        <Box color={MCP_TEAL} style={{ fontSize: 40 }}>Server</Box>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 40, fontWeight: 800 }}>
        <span style={{ color: colors.ai }}>AI</span>→<Box color={colors.human} style={{ fontSize: 40 }}>Host</Box>→<span style={{ color: MCP_TEAL }}>Server</span>
      </div>
    </Visual>
  </Frame>
);

/** Short MCP-2 · Don't print() in a stdio MCP server: stdout is the protocol. */
export const ThumbSMCP2: React.FC = () => (
  <Frame glow="#3A1020">
    <Headline size={150}>
      DON'T <A c={colors.warning}>print()</A> IN AN MCP SERVER
    </Headline>
    <Visual width={520}>
      <div style={{ position: 'relative', padding: '24px 26px', borderRadius: 20, background: '#0E1530', border: `4px solid ${colors.warning}`, fontFamily: fonts.mono, fontSize: 34, fontVariantLigatures: 'none' }}>
        <span style={{ color: colors.warning }}>print("searching…")</span>
        <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 9, borderRadius: 5, background: colors.warning, rotate: '-6deg' }} />
      </div>
      <Box color={MCP_TEAL} style={{ textAlign: 'center' }}>stdout = the protocol</Box>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <CheckMark size={60} />
        <span style={{ fontSize: 44, fontWeight: 800, color: colors.success, fontFamily: fonts.mono }}>logging → stderr</span>
      </div>
    </Visual>
  </Frame>
);

const EVALS_BLUE = '#38BDF8';

/** Short Evals-1 · An agent that does nothing scored 40% (real null baseline, code graders only). */
export const ThumbSEvals1: React.FC = () => (
  <Frame glow="#3A2A0E">
    <Headline size={150}>
      THIS AI DID <A c={colors.human}>NOTHING</A>
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, border: `6px solid ${colors.line}`, background: colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, color: colors.muted }}>AI</div>
        <div style={{ flex: 1, height: 110, borderRadius: 22, border: `5px dashed ${colors.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 800, color: colors.muted }}>…</div>
      </div>
      <div style={{ textAlign: 'center', fontSize: 200, fontWeight: 800, color: colors.human, lineHeight: 1 }}>40%</div>
      <Box color={colors.warning} style={{ textAlign: 'center' }}>SCORED BY THE TEST</Box>
    </Visual>
  </Frame>
);

/** Short Evals-2 · Passed 3 times isn't "works": pass@3 vs pass^3. */
export const ThumbSEvals2: React.FC = () => (
  <Frame glow="#0E2A3A">
    <Headline size={150}>
      PASSED <A c={EVALS_BLUE}>3 TIMES</A> ≠ WORKS
    </Headline>
    <Visual width={520}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 34 }}>
        {[colors.success, colors.success, colors.warning].map((c, i) => (
          <div key={i} style={{ width: 120, height: 120, borderRadius: 60, background: c, boxShadow: `0 0 40px ${c}88` }} />
        ))}
      </div>
      <div style={{ textAlign: 'center', fontFamily: fonts.mono, fontSize: 64, fontWeight: 700, color: EVALS_BLUE, fontVariantLigatures: 'none' }}>0.75³ ≈ 0.42</div>
      <Box color={EVALS_BLUE} style={{ textAlign: 'center', fontFamily: fonts.mono }}>pass^k, not pass@k</Box>
    </Visual>
  </Frame>
);

const CC_ORANGE = '#FF7A2F';

/** Short CC-1 · CLAUDE.md is a request, a hook is a rule (the real protect-hook message). */
export const ThumbSCC1: React.FC = () => (
  <Frame glow="#3A1E0E">
    <Headline size={140}>
      CLAUDE.md <A c={colors.ai}>ASKS</A>. HOOKS <A c={CC_ORANGE}>BLOCK</A>.
    </Headline>
    <Visual width={520}>
      <Box color={colors.line} style={{ fontFamily: fonts.mono, fontSize: 34, display: 'flex', alignItems: 'center', gap: 16 }}>
        <FileIcon size={56} color={colors.muted} /> Edit(matters.json)
      </Box>
      <Box color={colors.warning} style={{ fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.3, fontWeight: 600 }}>
        Blocked: matters.json is the firm&apos;s live data.
      </Box>
      <div style={{ textAlign: 'center', fontFamily: fonts.mono, fontSize: 72, fontWeight: 700, color: CC_ORANGE }}>exit 2</div>
    </Visual>
  </Frame>
);

/** Short CC-2 · Claude can't say "done" until the tests pass (the Stop hook). */
export const ThumbSCC2: React.FC = () => (
  <Frame glow="#3A1E0E">
    <Headline size={150}>
      NOT <A c={colors.warning}>DONE</A> TILL TESTS <A c={colors.success}>PASS</A>
    </Headline>
    <Visual width={520}>
      <Box color={colors.line} style={{ fontSize: 46, display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ textDecoration: 'line-through', textDecorationColor: colors.warning, textDecorationThickness: 6 }}>&quot;Done!&quot;</span>
        <CrossMark size={60} />
      </Box>
      <Box color={colors.warning} style={{ fontFamily: fonts.mono, fontSize: 34, fontWeight: 600 }}>1 failed, 4 passed</Box>
      <Box color={CC_ORANGE} style={{ textAlign: 'center' }}>Claude keeps working</Box>
    </Visual>
  </Frame>
);

const AG_VIO = '#A78BFA';

/** Short Agents-1 · an AI agent is just a loop (the four steps of the real loop). */
export const ThumbSAgents1: React.FC = () => (
  <Frame glow="#2A1A52">
    <Headline size={150}>
      AN AI AGENT IS JUST A <A c={AG_VIO}>LOOP</A>
    </Headline>
    <Visual width={520}>
      <div style={{ textAlign: 'center', fontSize: 200, fontWeight: 800, color: AG_VIO, lineHeight: 1, textShadow: `0 0 50px ${AG_VIO}AA` }}>↻</div>
      <Box color={AG_VIO} style={{ fontFamily: fonts.mono, fontSize: 34, textAlign: 'center' }}>model → tool → result</Box>
      <Box color={colors.line} style={{ textAlign: 'center' }}>About 20 lines</Box>
    </Visual>
  </Frame>
);

/** Short Agents-2 · it gets dumber the longer it runs (the real run: 798 → 8,216 tokens). */
export const ThumbSAgents2: React.FC = () => (
  <Frame glow="#3A0E22">
    <Headline size={150}>
      YOUR AGENT GETS <A c={colors.warning}>DUMBER</A>
    </Headline>
    <Visual width={520}>
      <Box color={AG_VIO} style={{ fontFamily: fonts.mono, fontSize: 40, display: 'flex', justifyContent: 'space-between' }}>
        <span>Call 1</span><span>798</span>
      </Box>
      <Box color={colors.warning} style={{ fontFamily: fonts.mono, fontSize: 40, display: 'flex', justifyContent: 'space-between' }}>
        <span>Call 6</span><span>8,216</span>
      </Box>
      <div style={{ textAlign: 'center', fontSize: 40, fontWeight: 800, color: colors.muted }}>tokens sent per call</div>
    </Visual>
  </Frame>
);
