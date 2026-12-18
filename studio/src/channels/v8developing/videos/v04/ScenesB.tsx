import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { BarChart, LineChart, SourceTag, StatCard } from '../../components/Stats';
import { colors, type } from '../../theme';

/** Scene 8 · Tech layoffs by year (layoffs.fyi), then one company cutting and hiring at once. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const growAt = beat(scene, 'So far in 2026');
  const moreAt = beat(scene, "That's already more");
  const belowAt = beat(scene, 'but well below 2023');
  const splitAt = beat(scene, 'And layoffs and hiring');
  const highlight = frame >= belowAt ? [1, 4] : frame >= moreAt ? [3, 4] : undefined;
  const split = ramp(frame, splitAt, 14);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Tech layoffs by year
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 70, top: 60 }}>
        <div style={{ opacity: 1 - split * 0.55 }}>
          <BarChart
            width={1000}
            height={600}
            max={270}
            growAt={growAt}
            highlight={highlight}
            bars={[
              { label: '2022', value: 165.3, text: '165k' },
              { label: '2023', value: 265.7, text: '266k', color: colors.warning },
              { label: '2024', value: 152.9, text: '153k' },
              { label: '2025', value: 122.6, text: '123k' },
              { label: '2026 so far', value: 144.2, text: '144k', color: colors.human, striped: true },
            ]}
          />
          <SourceTag text="layoffs.fyi · Nov 16, 2026" style={{ marginTop: 18 }} />
        </div>
        <div style={{ opacity: split, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: 520 }}>
          <div style={{ width: 260, height: 170, borderRadius: 18, border: `4px solid ${colors.text}`, background: colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 700 }}>
            One company
          </div>
          <div style={{ display: 'flex', gap: 40 }}>
            {[
              { t: 'Cut', c: colors.warning, r: -18 },
              { t: 'Hire · AI', c: colors.human, r: 18 },
            ].map((a) => (
              <div key={a.t} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, translate: `0px ${(1 - split) * -30}px` }}>
                <div style={{ fontSize: 80, color: a.c, lineHeight: 1, rotate: `${a.r}deg` }}>↓</div>
                <div style={{ padding: '12px 26px', borderRadius: 14, border: `3px solid ${a.c}`, background: `${a.c}22`, fontSize: 36, fontWeight: 700 }}>{a.t}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 30, color: colors.muted, textAlign: 'center' }}>Layoffs and hiring, at the same time</div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 9 · The ten-year view: BLS projects +10% for software developers, 2025 → 2035. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const drawAt = beat(scene, 'projects software developer');
  const jobsAt = beat(scene, "That's around");
  const payAt = beat(scene, 'The median pay');
  const endAt = beat(scene, 'So the long-term');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        The ten-year view
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 70, top: 60 }}>
        <div style={{ position: 'relative' }}>
          <LineChart
            width={900}
            height={540}
            min={1.5}
            max={2.0}
            drawAt={drawAt}
            drawFrames={40}
            stroke={8}
            points={[
              { x: 0, value: 1.72, label: '1.72M', labelBelow: true, color: colors.human },
              { x: 1, value: 1.89, label: '1.89M (projected)', dashed: true, color: colors.human },
            ]}
            xLabels={[
              { x: 0, text: '2025' },
              { x: 1, text: '2035' },
            ]}
          />
          <div style={{ position: 'absolute', left: 360, top: 70, fontSize: 64, fontWeight: 700, color: colors.human, opacity: ramp(frame, drawAt + 40, 10) }}>+10%</div>
          <div style={{ position: 'absolute', left: 300, top: 230, fontSize: 32, color: colors.text, opacity: ramp(frame, jobsAt, 10) }}>about 174,700 more jobs</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <StatCard value="$135,980" label="Median pay, software developers, May 2025" color={colors.human} delay={payAt} size={80} width={600} />
          <Appear at={drawAt + 10}>
            <SourceTag text="BLS Occupational Outlook · Aug 2026" />
          </Appear>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <Appear at={endAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          Long term: still growing, not shrinking
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 10 · Programmers −7% vs developers +10%; typing goes one way, thinking the other. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const progAt = beat(scene, 'Computer programmers,');
  const devAt = beat(scene, 'Software developers, who');
  const typeAt = beat(scene, 'The typing part');
  const thinkAt = beat(scene, 'The thinking part');
  const t1 = interpolate(frame, [typeAt, typeAt + 20], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const t2 = interpolate(frame, [thinkAt, thinkAt + 20], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const card = (color: string): React.CSSProperties => ({ width: 640, height: 300, borderRadius: 26, border: `4px solid ${color}`, background: colors.bgRaised, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 });
  const chips = [
    { t: 'Typing code', x: interpolate(t1, [0, 1], [0, -544]), y: interpolate(t1, [0, 1], [0, 0]), o: ramp(frame, typeAt - 20, 10), c: colors.warning },
    { t: 'Planning', x: interpolate(t2, [0, 1], [0, 544]), y: interpolate(t2, [0, 1], [0, 0]), o: ramp(frame, thinkAt - 20, 10), c: colors.human },
    { t: 'Reviewing', x: interpolate(t2, [0, 1], [0, 544]), y: interpolate(t2, [0, 1], [0, 90]), o: ramp(frame, thinkAt - 16, 10), c: colors.human },
    { t: 'Testing', x: interpolate(t2, [0, 1], [0, 544]), y: interpolate(t2, [0, 1], [0, 180]), o: ramp(frame, thinkAt - 12, 10), c: colors.human },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        The clearest signal
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', top: 150 }}>
        <Appear at={progAt}>
          <div style={card(colors.warning)}>
            <div style={{ fontSize: 44, fontWeight: 700 }}>Computer programmers</div>
            <div style={{ fontSize: 30, color: colors.muted }}>Turn a design into code</div>
            <div style={{ fontSize: 96, fontWeight: 700, color: colors.warning }}>↓ −7%</div>
          </div>
        </Appear>
        <Appear at={devAt}>
          <div style={card(colors.human)}>
            <div style={{ fontSize: 44, fontWeight: 700 }}>Software developers</div>
            <div style={{ fontSize: 30, color: colors.muted }}>Decide what to build and how</div>
            <div style={{ fontSize: 96, fontWeight: 700, color: colors.human }}>↑ +10%</div>
          </div>
        </Appear>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', top: 520 }}>
        {chips.map((c) => (
          <div key={c.t} style={{ position: 'absolute', translate: `${c.x - 130}px ${c.y}px`, opacity: c.o, width: 260, padding: '14px 0', textAlign: 'center', borderRadius: 14, border: `3px solid ${c.c}`, background: `${c.c}22`, fontSize: 34, fontWeight: 700 }}>
            {c.t}
          </div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'flex-end', justifyContent: 'flex-end' }}>
        <Appear at={progAt + 10}>
          <SourceTag text="BLS · projections 2025–2035" />
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 11 · If you're trying to get in: a four-line checklist. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const items = [
    { t: 'Show real projects', sub: 'Things you built, not just certificates', at: beat(scene, 'so stand out') },
    { t: 'Build with AI tools', sub: 'About a third of the new demand names AI', at: beat(scene, 'Learn to build with AI') },
    { t: 'Plan, review, test', sub: 'The parts AI is weakest at', at: beat(scene, 'Get good at the parts') },
    { t: 'Try adjacent roles', sub: 'Support engineering, QA, IT, then build your way over', at: beat(scene, 'And if a junior') },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        If you're trying to get in
      </Appear>
      <AbsoluteFill style={{ justifyContent: 'flex-start', gap: 34, top: 170, paddingLeft: 60 }}>
        {items.map((it) => {
          const tick = ramp(frame, it.at + 12, 8);
          return (
            <Appear key={it.t} at={it.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
                <div style={{ width: 84, height: 84, borderRadius: 18, border: `4px solid ${colors.human}`, background: tick > 0.5 ? `${colors.human}33` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ opacity: tick, scale: `${0.6 + tick * 0.4}` }}>
                    <CheckMark size={56} color={colors.human} />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 54, fontWeight: 700 }}>{it.t}</div>
                  <div style={{ fontSize: 32, color: colors.muted }}>{it.sub}</div>
                </div>
              </div>
            </Appear>
          );
        })}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · Three checks before you believe a jobs headline. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const chartAt = beat(scene, 'a viral chart');
  const checks = [
    { t: 'Source?', at: beat(scene, 'where the data') },
    { t: 'Date?', at: beat(scene, 'what date') },
    { t: 'Compared to what?', at: beat(scene, "what it's being") },
  ];
  const descAt = beat(scene, 'Every number in this video');
  const laterAt = beat(scene, 'In three months');
  const fly = interpolate(frame, [descAt, descAt + 24], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Before you believe a headline
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', gap: 80, top: 60 }}>
        <Appear at={chartAt}>
          <div style={{ width: 640, height: 460, borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.warning}`, padding: 30, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 34, fontWeight: 700, color: colors.warning }}>VIRAL CHART 🔥</div>
            <svg width={580} height={280} viewBox="0 0 580 300">
              <path d="M10 40 L120 60 L220 90 L330 180 L440 230 L570 280" stroke={colors.warning} strokeWidth={8} fill="none" strokeLinecap="round" />
            </svg>
            <div style={{ fontSize: 26, color: colors.muted }}>no source · no date · no baseline</div>
          </div>
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          {checks.map((c) => (
            <Appear key={c.t} at={c.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <svg width={70} height={70} viewBox="0 0 100 100" fill="none" stroke={colors.human} strokeWidth={8} strokeLinecap="round">
                  <circle cx="42" cy="42" r="26" />
                  <path d="M62 62 L86 86" />
                </svg>
                <span style={{ fontSize: 56, fontWeight: 700 }}>{c.t}</span>
              </div>
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <div style={{ opacity: ramp(frame, descAt, 10), translate: `0px ${(1 - fly) * 30}px`, padding: '18px 36px', borderRadius: 16, border: `3px solid ${colors.human}`, background: `${colors.human}1A`, fontSize: 40, fontWeight: 700 }}>
          Every source is linked in the description
          <span style={{ color: colors.muted, fontWeight: 600, opacity: ramp(frame, laterAt, 10) }}> · check again in 3 months</span>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Recap: where things stand. */
export const S13: SceneComponent = ({ scene }) => {
  const rows = [
    { t: 'Still below 2020', up: false, c: colors.warning, at: beat(scene, 'Software jobs took') },
    { t: 'Climbing again', up: true, c: colors.success, at: beat(scene, "but they're climbing") },
    { t: 'Senior and AI skills first', up: true, c: colors.human, at: beat(scene, 'The recovery favors') },
    { t: 'First job is the hardest in years', up: false, c: colors.warning, at: beat(scene, 'The first job is') },
    { t: 'Long-term growth', up: true, c: colors.human, at: beat(scene, 'And over ten years') },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Where things stand
      </Appear>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', top: 40 }}>
        <div style={{ width: 1200, padding: '40px 56px', borderRadius: 26, border: `3px solid ${colors.human}`, background: `linear-gradient(135deg, ${colors.human}1A, ${colors.ai}14)`, display: 'flex', flexDirection: 'column', gap: 22, height: 520, justifyContent: 'flex-start' }}>
          {rows.map((r) => (
            <Appear key={r.t} at={r.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 50, fontWeight: 700 }}>
                <span style={{ color: r.c, width: 50, textAlign: 'center' }}>{r.up ? '↑' : '↓'}</span>
                {r.t}
              </div>
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 14 · Outro: next video (coming soon) plus Video 3, which is already out. */
export const S14: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro
        heading="Watch next"
        cards={[
          { title: 'Same Input, Same Output?', comingSoon: true },
          { title: 'AI Engineer vs ML Engineer vs Software Engineer', image: 'thumbs/thumb-03.png' },
        ]}
        subscribeLine="Subscribe so you don't miss it"
      />
    </AbsoluteFill>
  </Backdrop>
);
