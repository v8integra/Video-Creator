import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Appear, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { ChatBubble } from '../../components/ChatBubble';
import { CoreSystem, SIX_PARTS } from '../../components/CoreSystem';
import { FileIcon, Figure } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { TitleCard } from '../../components/TitleCard';
import { colors, enter, fonts, type } from '../../theme';

/** One color per role, used everywhere in Video 3. */
export const ROLE = {
  ml: { name: 'ML engineer', short: 'ML', color: colors.ai },
  ai: { name: 'AI engineer', short: 'AI engineering', color: colors.human },
  sw: { name: 'Software engineer', short: 'Software', color: colors.text },
} as const;
export type RoleKey = keyof typeof ROLE;

export const RolePill: React.FC<{ role: RoleKey; label?: string; size?: number }> = ({ role, label, size = 28 }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: `${size * 0.35}px ${size * 0.8}px`,
      borderRadius: 999,
      border: `3px solid ${ROLE[role].color}`,
      background: `${ROLE[role].color}22`,
      fontSize: size,
      fontWeight: 700,
      whiteSpace: 'nowrap',
    }}
  >
    <span style={{ width: size * 0.45, height: size * 0.45, borderRadius: '50%', background: ROLE[role].color }} />
    {label ?? ROLE[role].name}
  </div>
);

/** Heading card for a role column: colored bar, role name, one-line summary. */
export const RoleHeader: React.FC<{ role: RoleKey; summary: string }> = ({ role, summary }) => (
  <div style={{ display: 'flex', alignItems: 'stretch', gap: 24 }}>
    <div style={{ width: 10, borderRadius: 5, background: ROLE[role].color }} />
    <div>
      <div style={{ fontSize: type.title, fontWeight: 700, color: ROLE[role].color }}>{ROLE[role].name}</div>
      <div style={{ fontSize: type.subtitle, color: colors.muted }}>{summary}</div>
    </div>
  </div>
);

// Simple original icons for the restaurant metaphor.
export const FarmIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={colors.ai} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 82 H92" />
    {[22, 42, 62, 82].map((x) => (
      <g key={x}>
        <path d={`M${x} 82 V58`} />
        <path d={`M${x} 66 C${x - 12} 62 ${x - 12} 52 ${x - 10} 50 C${x - 2} 52 ${x} 58 ${x} 66 Z`} fill={`${colors.ai}55`} />
        <path d={`M${x} 60 C${x + 12} 56 ${x + 12} 46 ${x + 10} 44 C${x + 2} 46 ${x} 52 ${x} 60 Z`} fill={`${colors.ai}55`} />
      </g>
    ))}
    <circle cx="80" cy="20" r="9" />
  </svg>
);
export const ChefIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={colors.human} strokeWidth={4} strokeLinejoin="round">
    <path d="M30 56 C14 54 14 30 32 32 C34 14 66 14 68 32 C86 30 86 54 70 56 Z" fill={`${colors.human}33`} />
    <path d="M32 56 H68 V70 H32 Z" fill={`${colors.human}55`} />
    <circle cx="50" cy="84" r="9" />
  </svg>
);
const BuildingIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={colors.text} strokeWidth={4} strokeLinejoin="round">
    <path d="M12 40 L50 14 L88 40" />
    <path d="M18 40 V88 H82 V40" />
    <path d="M42 88 V64 H58 V88" />
    <path d="M26 50 H38 V60 H26 Z M62 50 H74 V60 H62 Z" />
  </svg>
);

const TAGS: RoleKey[] = ['ml', 'ai', 'sw'];

/** Scene 1 · Three name tags drop in and shuffle; "Which one is which?" */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // In TAGS order (ml, ai, sw); the voice names the AI engineer first.
  const at = [beat(scene, 'machine learning engineer,'), 0, beat(scene, 'software engineer.')];
  const mixAt = beat(scene, 'mix them up');
  const titleAt = beat(scene, "In the next few minutes");
  // Shuffle once: positions cycle 0→1→2 and back, smoothly.
  const s = ramp(frame, mixAt, 30) - ramp(frame, mixAt + 40, 30);
  const slots = [-560, 0, 560];
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', translate: `0px ${-120 * ramp(frame, titleAt - 6, 15)}px` }}>
        {TAGS.map((r, i) => {
          const p = enter(frame, fps, at[i]);
          const from = slots[i];
          const to = slots[(i + 1) % 3];
          const x = from + (to - from) * s;
          const y = Math.sin(s * Math.PI) * (i % 2 ? -90 : 90);
          return (
            <div key={r} style={{ position: 'absolute', translate: `${x}px ${y + (1 - p) * -60}px`, opacity: p }}>
              <div style={{ padding: '30px 44px', borderRadius: 22, background: colors.bgRaised, border: `4px solid ${ROLE[r].color}`, boxShadow: '0 20px 50px rgba(0,0,0,0.45)', textAlign: 'center' }}>
                <div style={{ fontSize: 22, color: colors.muted, letterSpacing: '0.14em', fontWeight: 700 }}>HELLO, I'M AN</div>
                <div style={{ fontSize: 50, fontWeight: 700, color: ROLE[r].color }}>{ROLE[r].name}</div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
      <Sequence from={titleAt} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 120 }}>
          <TitleCard title="Which one is which?" align="center" size={104} />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};

/** Scene 2 · The restaurant: farm (ML), chef (AI engineer), building (software). */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const items: { role: RoleKey; Icon: React.FC<{ size: number }>; what: string; at: number }[] = [
    { role: 'ml', Icon: FarmIcon, what: 'Grows the ingredients · makes the model', at: beat(scene, 'The machine learning engineer,') },
    { role: 'ai', Icon: ChefIcon, what: 'The chef · builds with the model', at: beat(scene, 'The AI engineer is the chef') },
    { role: 'sw', Icon: BuildingIcon, what: 'Builds the restaurant · the whole system', at: beat(scene, 'And the software engineer') },
  ];
  const needAt = beat(scene, 'They need each other');
  const glow = ramp(frame, needAt, 12);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Think of a restaurant
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', top: 60 }}>
        {items.map(({ role, Icon, what, at }, i) => (
          <div key={role} style={{ display: 'flex', alignItems: 'center' }}>
            {i > 0 ? (
              <Appear at={at} style={{ fontSize: 70, color: colors.muted, margin: '0 10px' }}>
                →
              </Appear>
            ) : null}
            <Appear at={at}>
              <div
                style={{
                  width: 470,
                  padding: '40px 30px',
                  borderRadius: 24,
                  background: colors.bgRaised,
                  border: `3px solid ${ROLE[role].color}`,
                  boxShadow: `0 0 ${60 * glow}px ${ROLE[role].color}66`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 20,
                  textAlign: 'center',
                }}
              >
                <Icon size={190} />
                <div style={{ fontSize: 44, fontWeight: 700, color: ROLE[role].color }}>{ROLE[role].name}</div>
                <div style={{ fontSize: 28, color: colors.muted, lineHeight: 1.3 }}>{what}</div>
              </div>
            </Appear>
          </div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <Appear at={needAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          They need each other.
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

const Bullet: React.FC<{ at: number; children: React.ReactNode; color: string }> = ({ at, children, color }) => (
  <Appear at={at} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 38, fontWeight: 600 }}>
    <span style={{ width: 16, height: 16, borderRadius: 4, background: color }} />
    {children}
  </Appear>
);

/** Scene 3 · ML engineer: works on the model itself; examples; skills. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const examplesAt = beat(scene, 'Many more work');
  const skillsAt = beat(scene, 'This path leans on');
  return (
    <Backdrop>
      {/* Faint chart and formula symbols in the background. */}
      <svg width={1728} height={888} style={{ position: 'absolute', inset: 0, opacity: 0.12 }}>
        <path d="M900 700 L1050 600 L1180 640 L1320 470 L1460 520 L1640 330" fill="none" stroke={colors.ai} strokeWidth={6} />
        <text x={1450} y={180} fill={colors.ai} fontSize={110} fontFamily={fonts.mono}>Σ</text>
        <text x={1180} y={300} fill={colors.ai} fontSize={80} fontFamily={fonts.mono}>f(x)</text>
        <text x={960} y={200} fill={colors.ai} fontSize={90} fontFamily={fonts.mono}>∂</text>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
        <Appear at={0}>
          <RoleHeader role="ml" summary="Works on the model itself" />
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginLeft: 34 }}>
          <Bullet at={beat(scene, 'Collecting and cleaning')} color={colors.ai}>
            Collect and clean training data
          </Bullet>
          <Bullet at={beat(scene, 'Training, tuning')} color={colors.ai}>
            Train and tune models
          </Bullet>
          <Bullet at={beat(scene, 'measuring models')} color={colors.ai}>
            Measure how good they are
          </Bullet>
          <Bullet at={beat(scene, 'Running them on big')} color={colors.ai}>
            Run them on big computers
          </Bullet>
        </div>
        <div style={{ display: 'flex', gap: 22, marginTop: 10 }}>
          {['Fraud check', 'Recommendations', 'Forecasts'].map((e, i) => (
            <Appear key={e} at={examplesAt + 10 + i * 10}>
              <div style={{ padding: '18px 30px', borderRadius: 16, background: colors.bgRaised, border: `2px solid ${colors.ai}`, fontSize: 32, fontWeight: 600, translate: `${(1 - ramp(frame, examplesAt + 10 + i * 10, 14)) * 60}px 0px` }}>{e}</div>
            </Appear>
          ))}
        </div>
        <Appear at={skillsAt} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, color: colors.muted }}>
          Leans on:
          {['Math', 'Statistics', 'Python', 'Often a degree'].map((s) => (
            <span key={s} style={{ padding: '8px 20px', borderRadius: 999, border: `2px solid ${colors.line}`, color: colors.text, fontWeight: 600 }}>
              {s}
            </span>
          ))}
        </Appear>
      </div>
    </Backdrop>
  );
};

/** Scene 4 · AI engineer: the six parts around the core; a wrong refund answer gets fixed by context, instructions and evals. */
export const S04: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const botAt = beat(scene, 'our support bot');
  const fixAt = beat(scene, 'The fix is usually');
  const skillsAt = beat(scene, 'The skills here');
  const fixed = frame >= fixAt + 30;
  return (
    <Backdrop>
      <Appear at={0}>
        <RoleHeader role="ai" summary="Builds a product around a model that already exists" />
      </Appear>
      <AbsoluteFill style={{ top: 150, height: 'auto', bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ marginLeft: -60 }}>
          <CoreSystem size={520} slots={SIX_PARTS} delay={4} fillAt={SIX_PARTS.map((_, i) => 14 + i * 8)} highlight={frame >= fixAt ? [0, 1, 3] : undefined} />
        </div>
        <div style={{ width: 840, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <ChatBubble from="user" text="Can I get a refund on this?" delay={botAt} />
          <Appear at={botAt + 15}>
            <div
              style={{
                padding: '22px 30px',
                borderRadius: 26,
                borderBottomLeftRadius: 6,
                border: `3px solid ${fixed ? colors.success : colors.warning}`,
                background: `${fixed ? colors.success : colors.warning}1F`,
                fontSize: 36,
                lineHeight: 1.35,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700, color: fixed ? colors.success : colors.warning, letterSpacing: '0.08em', marginBottom: 8 }}>{fixed ? 'SUPPORT BOT · FIXED' : 'SUPPORT BOT · WRONG'}</div>
              {fixed ? 'Yes. Our refund policy covers this order. Here is how to request it.' : 'Sorry, we never give refunds.'}
            </div>
          </Appear>
          <Appear at={fixAt} style={{ display: 'flex', gap: 14 }}>
            {['Better context', 'Better instructions', 'Better tests'].map((t) => (
              <span key={t} style={{ padding: '10px 20px', borderRadius: 999, background: colors.human, color: colors.bg, fontSize: 26, fontWeight: 700 }}>
                {t}
              </span>
            ))}
          </Appear>
          <Appear at={skillsAt} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, color: colors.muted, marginTop: 10 }}>
            Skills:
            {['APIs', 'Backend', 'Frontend', 'Testing'].map((s) => (
              <span key={s} style={{ padding: '8px 18px', borderRadius: 999, border: `2px solid ${colors.line}`, color: colors.text, fontWeight: 600 }}>
                {s}
              </span>
            ))}
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const APPS = ['Bank', 'Phone', 'Shop', 'Maps', 'Mail', 'Photos', 'Notes', 'Music'];

/** Scene 5 · Software engineer: a grid of everyday apps; a few gain a small AI spark. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const careAt = beat(scene, 'They care about');
  const sparkAt = beat(scene, 'Many software engineers');
  const devAt = beat(scene, "If you're already");
  const sparky = [1, 2, 5, 6];
  return (
    <Backdrop>
      <Appear at={0}>
        <RoleHeader role="sw" summary="Builds and maintains software in general" />
      </Appear>
      <AbsoluteFill style={{ top: 160, height: 'auto', bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 180px)', gap: 26 }}>
          {APPS.map((a, i) => {
            const spark = sparky.includes(i) ? ramp(frame, sparkAt + 10 + sparky.indexOf(i) * 8, 10) : 0;
            return (
              <Appear key={a} at={6 + i * 3}>
                <div style={{ position: 'relative', height: 160, borderRadius: 24, background: colors.bgRaised, border: `2px solid ${colors.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 600 }}>
                  {a}
                  <div
                    style={{
                      position: 'absolute',
                      right: -12,
                      top: -12,
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      opacity: spark,
                      scale: `${0.6 + 0.4 * spark}`,
                      background: `radial-gradient(circle at 40% 38%, #CFE0FF 0%, ${colors.ai} 45%, #1D3F8F 100%)`,
                      boxShadow: `0 0 24px ${colors.ai}`,
                    }}
                  />
                </div>
              </Appear>
            );
          })}
        </div>
        <div style={{ width: 760, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Appear at={careAt} style={{ fontSize: 30, color: colors.muted, fontWeight: 600, letterSpacing: '0.08em' }}>
            HAS TO WORK EVERY TIME
          </Appear>
          {['Logins', 'Payments', 'Saving data', 'Staying online'].map((t, i) => (
            <Appear key={t} at={careAt + 10 + i * 8} style={{ fontSize: 40, fontWeight: 600 }}>
              ✓ {t}
            </Appear>
          ))}
          <Appear at={devAt} style={{ marginTop: 20, fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
            Already a developer? You're closer than you think.
          </Appear>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

type Box = { label: string; role: RoleKey };
const RECEIPT: Box[] = [
  { label: 'Login', role: 'sw' },
  { label: 'Model reads the photo', role: 'ml' },
  { label: 'Instructions', role: 'ai' },
  { label: 'Totals check', role: 'ai' },
  { label: 'Evals', role: 'ai' },
  { label: 'Receipts database', role: 'sw' },
  { label: 'Export to spreadsheet', role: 'sw' },
];

/** Scene 6 · The receipt app, every part tagged by role; then the roles merge into one person. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const at: Record<RoleKey, number> = {
    ml: beat(scene, 'Machine learning engineers at'),
    ai: beat(scene, 'An AI engineer wrote'),
    sw: beat(scene, 'A software engineer built'),
  };
  const mergeAt = beat(scene, 'On a small team');
  const merge = ramp(frame, mergeAt, 24);
  return (
    <Backdrop>
      <Appear at={0} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: type.title, fontWeight: 700 }}>
        <FileIcon size={64} color={colors.human} /> One app, three roles
      </Appear>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 400px)', gap: 30, marginTop: 50 }}>
        {RECEIPT.map((b) => {
          const lit = ramp(frame, at[b.role], 12);
          const c = ROLE[b.role].color;
          return (
            <Appear key={b.label} at={4}>
              <div style={{ height: 170, borderRadius: 18, padding: 22, border: `3px solid ${lit > 0.5 ? c : colors.line}`, background: lit > 0.5 ? `${c}1F` : colors.bgRaised, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 34, fontWeight: 700 }}>{b.label}</div>
                <div style={{ opacity: lit, translate: `0px ${(1 - lit) * 10}px` }}>
                  <RolePill role={b.role} label={ROLE[b.role].short} size={22} />
                </div>
              </div>
            </Appear>
          );
        })}
      </div>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <div style={{ position: 'relative', width: 900, height: 140 }}>
          {TAGS.map((r, i) => (
            <div key={r} style={{ position: 'absolute', left: interpolate(merge, [0, 1], [i * 300, 380]), top: 40, opacity: (frame >= mergeAt ? 1 : 0) * (1 - merge) }}>
              <RolePill role={r} size={26} />
            </div>
          ))}
          <div style={{ position: 'absolute', left: 290, top: 0, width: 420, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, opacity: ramp(frame, mergeAt + 20, 12) }}>
            <div style={{ padding: 8, borderRadius: '50%', boxShadow: `0 0 0 4px ${colors.ai}, 0 0 0 8px ${colors.human}, 0 0 0 12px ${colors.text}` }}>
              <Figure size={70} color={colors.human} />
            </div>
            <span style={{ fontSize: 36, fontWeight: 700 }}>One person</span>
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const POST: { t: string; role: RoleKey }[] = [
  { t: 'Train models', role: 'ml' },
  { t: 'Research', role: 'ml' },
  { t: 'Deep learning frameworks', role: 'ml' },
  { t: 'Build with model APIs', role: 'ai' },
  { t: 'Prompts', role: 'ai' },
  { t: 'Retrieval', role: 'ai' },
  { t: 'Evals', role: 'ai' },
  { t: 'Features', role: 'sw' },
  { t: 'APIs and databases', role: 'sw' },
  { t: 'AI a nice extra', role: 'sw' },
];

/** Scene 7 · Reading a job post: keywords light up and land in the right bucket. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const at: Record<RoleKey, number> = {
    ml: beat(scene, 'If it talks about training'),
    ai: beat(scene, 'If it talks about building'),
    sw: beat(scene, "If it's mostly features"),
  };
  const tasksAt = beat(scene, 'Look at the actual tasks');
  return (
    <Backdrop>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Appear at={0}>
          <div style={{ width: 760, padding: 36, borderRadius: 20, background: colors.bgRaised, border: `2px solid ${colors.line}` }}>
            <div style={{ fontSize: 24, color: colors.muted, letterSpacing: '0.1em', fontWeight: 700 }}>JOB POST</div>
            <div style={{ fontSize: 46, fontWeight: 700, marginTop: 6, position: 'relative', alignSelf: 'flex-start', display: 'inline-block' }}>
              "AI Engineer"
              <div style={{ position: 'absolute', left: 0, top: '54%', height: 4, width: `${ramp(frame, tasksAt, 12) * 100}%`, background: colors.muted }} />
            </div>
            <div style={{ fontSize: 26, color: colors.muted, margin: '18px 0 14px' }}>What you'll do:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {POST.map((k) => {
                const lit = ramp(frame, at[k.role], 10);
                const c = ROLE[k.role].color;
                return (
                  <span key={k.t} style={{ padding: '8px 16px', borderRadius: 10, fontSize: 28, fontWeight: 600, border: `2px solid ${lit > 0.5 ? c : colors.line}`, background: lit > 0.5 ? `${c}26` : 'transparent', color: lit > 0.5 ? colors.text : colors.muted }}>
                    {k.t}
                  </span>
                );
              })}
            </div>
          </div>
        </Appear>
        <div style={{ display: 'flex', gap: 22 }}>
          {TAGS.map((r) => (
            <Appear key={r} at={6}>
              <div style={{ width: 290, height: 560, borderRadius: '0 0 24px 24px', border: `4px solid ${ROLE[r].color}`, borderTop: 'none', padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 10 }}>
                {POST.filter((k) => k.role === r).map((k, i) => (
                  <Appear key={k.t} at={at[r] + 10 + i * 6}>
                    <div style={{ padding: '8px 12px', borderRadius: 10, background: `${ROLE[r].color}26`, fontSize: 24, fontWeight: 600, translate: `${(1 - ramp(frame, at[r] + 10 + i * 6, 12)) * -80}px 0px` }}>{k.t}</div>
                  </Appear>
                ))}
                <div style={{ marginTop: 14, textAlign: 'center', fontSize: 30, fontWeight: 700, color: ROLE[r].color }}>{ROLE[r].short}</div>
              </div>
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
