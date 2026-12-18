import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Callout } from '../../components/Callout';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, type } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Chip, Fade, Roadmap } from '../v07/Roadmap';
import { AI_C, SRC, SW_C } from './Parts';

/** Scene 8 · BLS ten-year view: software developers +10%, computer programmers −7%. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const devAt = beat(scene, 'software developers growing');
  const progAt = beat(scene, 'while computer programmers');
  const shrinkAt = beat(scene, 'shrink seven percent');
  const patAt = beat(scene, 'The pattern is');
  const unit = 26;
  const zero = 330;
  const bar = (at: number, pct: number, c: string, label: string, text: string, x: number) => {
    const g = interpolate(frame, [at, at + 24], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 2 });
    const h = Math.abs(pct) * unit * g;
    const up = pct > 0;
    return (
      <div style={{ position: 'absolute', left: x, width: 300, opacity: ramp(frame, at, 8) }}>
        <div style={{ position: 'absolute', left: 30, width: 240, top: up ? zero - h : zero, height: h, borderRadius: 12, background: `${c}55`, border: `3px solid ${c}` }} />
        <div style={{ position: 'absolute', left: 0, width: 300, textAlign: 'center', top: up ? zero - h - 80 : zero + h + 10, fontSize: 64, fontWeight: 800, color: c }}>{text}</div>
        <div style={{ position: 'absolute', left: -20, width: 340, textAlign: 'center', top: up ? zero + 18 : zero - 64, fontSize: 32, fontWeight: 700 }}>{label}</div>
      </div>
    );
  };
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        The ten-year view
      </Appear>
      <AbsoluteFill style={{ top: 160, flexDirection: 'row', gap: 80 }}>
        <div style={{ position: 'relative', width: 760, height: 660 }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: zero, height: 3, background: colors.line }} />
          {bar(devAt, 10, colors.success, 'Software developers', '+10%', 40)}
          {bar(progAt, -7, colors.warning, 'Computer programmers', '−7%', 420)}
          <SourceTag text={SRC.bls} style={{ position: 'absolute', left: 0, bottom: 0 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30, width: 760 }}>
          <Fade at={shrinkAt}>
            <div style={{ fontSize: 36, color: colors.muted, lineHeight: 1.3 }}>Programmers mostly turn other people's designs into code</div>
          </Fade>
          <Fade at={patAt}>
            <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.2 }}>
              Growing: <span style={{ color: colors.human }}>deciding what to build</span> and <span style={{ color: colors.success }}>checking that it works</span>
            </div>
          </Fade>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 9 · The answer: three rows. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const rows = [
    { t: 'AI postings', v: '↑ fast', c: AI_C, at: beat(scene, 'AI postings are') },
    { t: 'Software postings', v: '↑ from a low base', c: SW_C, at: beat(scene, 'and software postings') },
    { t: 'Code-only roles', v: '↓', c: colors.warning, at: beat(scene, "What's shrinking") },
  ];
  const notAt = beat(scene, 'Not quite.');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        AI jobs up, software jobs down?{' '}
        <span style={{ color: colors.human, opacity: ramp(frame, notAt, 8) }}>Not quite.</span>
      </Appear>
      <AbsoluteFill style={{ top: 220, flexDirection: 'column', alignItems: 'center', gap: 34 }}>
        {rows.map((r) => (
          <Fade key={r.t} at={r.at}>
            <div style={{ width: 1200, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '28px 44px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.line}`, borderLeft: `10px solid ${r.c}` }}>
              <div style={{ fontSize: 58, fontWeight: 800 }}>{r.t}</div>
              <div style={{ fontSize: 58, fontWeight: 800, color: r.c }}>{r.v}</div>
            </div>
          </Fade>
        ))}
      </AbsoluteFill>
    </Backdrop>
  );
};

const POSTS = [
  { title: 'AI Engineer', tasks: ['Build features in a web app', 'Call model APIs', 'Write tests and evals', 'Ship and monitor in production'] },
  { title: 'Software Engineer', tasks: ['Build features in a web app', 'Integrate an LLM', 'Write tests and evals', 'Ship and monitor in production'] },
];
const SAME = [0, 2, 3];

/** Scene 10 · The roadmap from Video 7 (software, then the AI layer), then two job posts with the same tasks. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const swAt = beat(scene, 'Learn software well,');
  const aiAt = beat(scene, 'then add the');
  const projAt = beat(scene, 'Build real projects');
  const postsAt = beat(scene, 'And read job');
  const sameAt = beat(scene, 'can describe nearly');
  const gap = 820 / 9;
  const out = 1 - ramp(frame, postsAt - 8, 10);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        If you're getting in now
      </Appear>
      <AbsoluteFill style={{ top: 120, flexDirection: 'row', justifyContent: 'center', opacity: out }}>
        <div style={{ position: 'relative' }}>
          <Roadmap current={0} height={820} />
          <div style={{ position: 'absolute', left: 470, top: gap * 0 + 10, height: gap * 2 - 20, display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(frame, swAt, 10) }}>
            <div style={{ width: 6, alignSelf: 'stretch', background: colors.human, borderRadius: 3 }} />
            <Chip text="Software" color={colors.human} size={40} />
          </div>
          <div style={{ position: 'absolute', left: 470, top: gap * 3 + 10, height: gap * 4 - 20, display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(frame, aiAt, 10) }}>
            <div style={{ width: 6, alignSelf: 'stretch', background: colors.ai, borderRadius: 3 }} />
            <Chip text="AI layer · APIs, retrieval, evals" color={colors.ai} size={40} />
          </div>
          <div style={{ position: 'absolute', left: 470, top: gap * 7 + gap / 2 - 30, display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(frame, projAt, 10) }}>
            <Chip text="Projects that show both" color={colors.success} size={36} />
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 170, flexDirection: 'row', justifyContent: 'center', gap: 60, opacity: ramp(frame, postsAt, 10) }}>
        {POSTS.map((p) => (
          <div key={p.title} style={{ width: 760, padding: '30px 36px', borderRadius: 22, background: colors.bgRaised, border: `3px solid ${colors.line}`, alignSelf: 'flex-start' }}>
            <div style={{ fontSize: 22, letterSpacing: '0.16em', color: colors.muted, fontWeight: 700 }}>JOB POST</div>
            <div style={{ fontSize: 56, fontWeight: 800, marginBottom: 20 }}>{p.title}</div>
            {p.tasks.map((t, i) => {
              const hl = SAME.includes(i) ? ramp(frame, sameAt + i * 4, 8) : 0;
              return (
                <div key={t} style={{ fontSize: 36, fontWeight: 600, padding: '10px 16px', marginBottom: 8, borderRadius: 10, background: `rgba(255,181,71,${0.22 * hl})`, border: `2px solid rgba(255,181,71,${hl})` }}>
                  • {t}
                </div>
              );
            })}
          </div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 'auto', bottom: 0, height: 'auto', alignItems: 'center', opacity: ramp(frame, postsAt + 10, 10) }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <Tag text="Example posts" />
          <div style={{ fontSize: 40, fontWeight: 800 }}>
            Read the <span style={{ color: colors.human }}>tasks</span>, not the title
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 11 · One honest caveat. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = beat(scene, 'Job postings');
  const srcAt = beat(scene, 'check the sources');
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        One honest caveat
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <Callout text="Postings ≠ hires · numbers move monthly · direction, not destiny" delay={at} typed charsPerSecond={14} />
        <div style={{ opacity: ramp(frame, srcAt, 10) }}>
          <Tag text="Sources in the description" style={{ fontSize: 28 }} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · Recap: five lines, one by one. */
export const S12: SceneComponent = ({ scene }) => {
  const lines = [
    { t: 'Software postings: recovering, still below 2020', at: beat(scene, 'Software postings are') },
    { t: "AI's share of postings: more than double its old record", at: beat(scene, "AI's share") },
    { t: 'A big piece of the software rebound is AI work', at: beat(scene, 'A big piece') },
    { t: 'Senior roles are getting most of it', at: beat(scene, 'Senior roles') },
    { t: "What's shrinking: the job that only writes code", at: beat(scene, 'And the job') },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Recap
      </Appear>
      <AbsoluteFill style={{ top: 160, alignItems: 'center' }}>
        <div style={{ width: 1500, padding: '40px 56px', borderRadius: 24, background: `linear-gradient(135deg, ${colors.human}22, ${colors.ai}18)`, border: `3px solid ${colors.human}`, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {lines.map((l, i) => (
            <Fade key={l.t} at={l.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 46, fontWeight: 700 }}>
                <div style={{ flexShrink: 0, width: 66, height: 66, borderRadius: 33, background: colors.human, color: colors.bg, fontSize: 38, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
                {l.t}
              </div>
            </Fade>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Outro: Video 9 (coming soon) and Video 7 (already out). */
export const S13: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro
        heading="Watch next"
        cards={[
          { title: 'Bugs vs Hallucinations', comingSoon: true },
          { title: "How I'd Become an AI Engineer From Zero", image: 'thumbs/thumb-07.png' },
        ]}
        subscribeLine="Subscribe so you don't miss it"
      />
    </AbsoluteFill>
  </Backdrop>
);
