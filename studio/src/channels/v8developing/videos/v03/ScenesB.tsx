import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Figure } from '../../components/Icons';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, type } from '../../theme';
import { ROLE, type RoleKey } from './ScenesA';

const COLS: RoleKey[] = ['ml', 'ai', 'sw'];
// From the brief's comparison table.
const TABLE: { row: string; cells: [string, string, string] }[] = [
  { row: 'Main job', cells: ['Make and improve models', 'Build products on top of models', 'Build and run software'] },
  { row: 'Starts from', cells: ['Data and compute', 'An existing model', 'A product need'] },
  { row: 'Core skills', cells: ['Math, stats, Python, ML tools', 'APIs, prompts, data, evals, app code', 'Programming, systems, testing'] },
  { row: 'Typical output', cells: ['A better model', 'An AI-powered app or feature', 'An app, service or system'] },
];

/** Scene 8 · The comparison table, row by row; then "the lines are blurry". */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const rowAt = [beat(scene, 'ML engineers make'), beat(scene, 'AI engineers build'), beat(scene, 'Software engineers build'), beat(scene, 'and more and more')];
  const blurAt = beat(scene, 'The lines are blurry');
  const blur = ramp(frame, blurAt, 20);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700, marginBottom: 30 }}>
        Side by side
      </Appear>
      <div style={{ display: 'grid', gridTemplateColumns: '270px repeat(3, 1fr)', columnGap: 18 * (1 - blur), rowGap: 14 }}>
        <div />
        {COLS.map((r) => (
          <Appear key={r} at={2}>
            <div style={{ padding: '14px 20px', borderRadius: 14, background: `${ROLE[r].color}26`, borderBottom: `4px solid ${ROLE[r].color}`, fontSize: 34, fontWeight: 700, color: ROLE[r].color, textAlign: 'center' }}>{ROLE[r].name}</div>
          </Appear>
        ))}
        {TABLE.map((t, i) => (
          <div key={t.row} style={{ display: 'contents' }}>
            <Appear at={rowAt[i]} style={{ display: 'flex', alignItems: 'center', fontSize: 30, fontWeight: 700, color: colors.muted }}>
              {t.row}
            </Appear>
            {t.cells.map((cell, j) => (
              <Appear key={cell} at={rowAt[i] + j * 4}>
                <div
                  style={{
                    height: 130,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 22px',
                    borderRadius: 14 * (1 - blur),
                    background: colors.bgRaised,
                    borderLeft: `3px ${blur > 0.5 ? 'dashed' : 'solid'} ${ROLE[COLS[j]].color}`,
                    fontSize: 32,
                    lineHeight: 1.25,
                  }}
                >
                  {cell}
                </div>
              </Appear>
            ))}
          </div>
        ))}
      </div>
      <AbsoluteFill style={{ alignItems: 'flex-end', justifyContent: 'flex-start' }}>
        <Appear at={blurAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human, marginTop: 10 }}>
          The lines are blurry.
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 9 · What all three share: overlapping circles, chips fill the middle. */
export const S09: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const chips = [
    { t: 'Code', at: beat(scene, 'All three write code') },
    { t: 'Testing', at: beat(scene, 'All three test') },
    { t: 'Explaining your work', at: beat(scene, 'All three have to explain') },
  ];
  const carryAt = beat(scene, 'Learning to program well');
  const circles: { role: RoleKey; x: number; y: number }[] = [
    { role: 'ml', x: 700, y: 330 },
    { role: 'ai', x: 1028, y: 330 },
    { role: 'sw', x: 864, y: 600 },
  ];
  const R = 260;
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        What all three share
      </Appear>
      <AbsoluteFill>
        <svg width={1728} height={888} style={{ position: 'absolute', inset: 0 }}>
          {circles.map((c, i) => (
            <circle key={c.role} cx={c.x} cy={c.y} r={R} fill={`${ROLE[c.role].color}18`} stroke={ROLE[c.role].color} strokeWidth={5} opacity={ramp(frame, 4 + i * 8, 14)} />
          ))}
        </svg>
        {circles.map((c, i) => {
          const off = [
            [-150, -110],
            [150, -110],
            [0, 170],
          ][i];
          return (
            <div key={c.role} style={{ position: 'absolute', left: c.x + off[0], top: c.y + off[1], translate: '-50% -50%', fontSize: 32, fontWeight: 700, color: ROLE[c.role].color, opacity: ramp(frame, 8 + i * 8, 12) }}>
              {ROLE[c.role].short}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 864, top: 430, translate: '-50% -50%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          {chips.map((c) => (
            <Appear key={c.t} at={c.at}>
              <div style={{ padding: '10px 24px', borderRadius: 999, background: colors.text, color: colors.bg, fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap' }}>{c.t}</div>
            </Appear>
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'flex-end', justifyContent: 'flex-end' }}>
        <Appear at={carryAt} style={{ width: 420, textAlign: 'right', fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          Learning to program well is never wasted.
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 10 · The fork in the road; the building path lights; a bridge back later. */
export const S10: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const mlAt = beat(scene, 'If you love math');
  const buildAt = beat(scene, 'If you want to build');
  const noTrainAt = beat(scene, 'You can build a useful');
  const bridgeAt = beat(scene, 'And nothing stops you');
  const lit = ramp(frame, buildAt, 15);
  const bridge = ramp(frame, bridgeAt, 30);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Where should you start?
      </Appear>
      <AbsoluteFill>
        <svg width={1728} height={888} style={{ position: 'absolute', inset: 0 }}>
          {/* Shared road, then the fork. */}
          <path d="M864 888 L864 640" stroke={colors.muted} strokeWidth={70} strokeLinecap="round" opacity={0.5} />
          <path d="M864 650 C864 520 520 470 400 300" fill="none" stroke={colors.ai} strokeWidth={60} strokeLinecap="round" opacity={0.35 + 0.3 * ramp(frame, mlAt, 12)} />
          <path d="M864 650 C864 520 1208 470 1328 300" fill="none" stroke={colors.human} strokeWidth={60} strokeLinecap="round" opacity={0.25 + 0.75 * lit} style={{ filter: lit > 0.5 ? `drop-shadow(0 0 22px ${colors.human})` : 'none' }} />
          <path d="M1210 400 C1000 330 760 330 520 400" fill="none" stroke={colors.text} strokeWidth={6} strokeDasharray="14 14" opacity={bridge} />
        </svg>
        <div style={{ position: 'absolute', left: 120, top: 170, width: 520 }}>
          <Appear at={mlAt}>
            <div style={{ fontSize: 40, fontWeight: 700, color: colors.ai }}>ML engineering</div>
            <div style={{ fontSize: 30, color: colors.muted }}>Math and research · a longer road</div>
          </Appear>
        </div>
        <div style={{ position: 'absolute', right: 80, top: 170, width: 560, textAlign: 'right' }}>
          <Appear at={buildAt}>
            <div style={{ fontSize: 40, fontWeight: 700, color: colors.human }}>Software → AI engineering</div>
            <div style={{ fontSize: 30, color: colors.muted }}>Build things people use, soon</div>
          </Appear>
        </div>
        <div style={{ position: 'absolute', right: 80, top: 520, width: 520, textAlign: 'right' }}>
          <Appear at={noTrainAt} style={{ fontSize: 32, fontWeight: 600 }}>
            No model training required.
          </Appear>
        </div>
        <div style={{ position: 'absolute', left: 864, top: 290, translate: '-50% 0', opacity: bridge, fontSize: 28, color: colors.text, fontWeight: 600 }}>You can switch later</div>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 11 · Three mistakes, each flipping to its fix. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const cards = [
    { bad: 'Math first', fix: 'Build first', at: beat(scene, 'One: thinking'), fixAt: beat(scene, "You don't, unless") },
    { bad: 'Only tutorials', fix: 'Make one real thing', at: beat(scene, 'Two: only watching'), fixAt: beat(scene, 'Building one real thing') },
    { bad: 'Chasing titles', fix: 'Pick the work', at: beat(scene, 'Three: chasing'), fixAt: beat(scene, 'Pick the work') },
  ];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Mistakes when picking a path
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', top: 60 }}>
        {cards.map((c, i) => {
          // A single flip: squash to zero width, swap faces, open again.
          const f = interpolate(frame, [c.fixAt, c.fixAt + 8, c.fixAt + 16], [1, 0, 1], clamp);
          const fixed = frame >= c.fixAt + 8;
          const col = fixed ? colors.human : colors.warning;
          return (
            <Appear key={c.bad} at={c.at}>
              <div style={{ width: 520, height: 380, borderRadius: 24, border: `4px solid ${col}`, background: `${col}1A`, scale: `${f} 1`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
                <div style={{ fontSize: 30, fontWeight: 700, color: col, letterSpacing: '0.1em' }}>{fixed ? 'INSTEAD' : `MISTAKE ${i + 1}`}</div>
                <div style={{ fontSize: 56, fontWeight: 700, textAlign: 'center' }}>{fixed ? c.fix : c.bad}</div>
              </div>
            </Appear>
          );
        })}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 12 · Three stepping stones toward the building path. */
export const S12: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const stones = [
    { t: 'Read code', at: beat(scene, 'Learn enough programming') },
    { t: 'Call a model API', at: beat(scene, 'Then make one small app') },
    { t: 'Add one part (eval, tool…)', at: beat(scene, 'Then add one of the six') },
  ];
  const endAt = beat(scene, 'Each small project');
  const xs = [260, 860, 1460];
  const step = stones.filter((s) => frame >= s.at).length;
  const figX = step === 0 ? 0 : interpolate(frame, [stones[step - 1].at, stones[step - 1].at + 18], [step === 1 ? 0 : xs[step - 2], xs[step - 1]], clamp);
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        A simple first step
      </Appear>
      <AbsoluteFill>
        {stones.map((s, i) => {
          const lit = ramp(frame, s.at, 12);
          return (
            <div key={s.t} style={{ position: 'absolute', left: xs[i], top: 560, translate: '-50% -50%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
              <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.4 + 0.6 * lit, color: lit > 0.5 ? colors.text : colors.muted, textAlign: 'center', width: 460 }}>
                <span style={{ color: colors.human }}>{i + 1}</span> {s.t}
              </div>
              <div style={{ width: 380, height: 110, borderRadius: '50%', background: lit > 0.5 ? `${colors.human}55` : colors.bgRaised, border: `4px solid ${lit > 0.5 ? colors.human : colors.line}`, boxShadow: `0 0 ${50 * lit}px ${colors.human}66` }} />
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: figX, top: 400, translate: '-50% -50%', opacity: step > 0 ? 1 : 0 }}>
          <Figure size={70} color={colors.human} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <Appear at={endAt} style={{ fontSize: type.subtitle, fontWeight: 700, color: colors.human }}>
          Each small project teaches more than another tutorial.
        </Appear>
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 13 · Build-along placeholder cards slide past, each "Coming soon". */
export const S13: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  // A gentle drift that stays inside the safe area.
  const slide = interpolate(frame, [0, scene.durationInFrames], [120, -120], clamp);
  const cards = ['Game', 'Tracker', 'Tool'];
  return (
    <Backdrop>
      <Appear at={0} style={{ fontSize: type.title, fontWeight: 700 }}>
        Build-alongs <span style={{ color: colors.human }}>· coming next</span>
      </Appear>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 50, translate: `${slide}px 60px` }}>
        {cards.map((c, i) => (
          <Appear key={c} at={8 + i * 8}>
            <div style={{ position: 'relative', width: 440, height: 300, borderRadius: 24, border: `3px dashed ${colors.muted}`, background: colors.bgRaised, display: 'flex', alignItems: 'flex-end', padding: 30 }}>
              <div style={{ position: 'absolute', top: 24, left: 30, padding: '6px 14px', borderRadius: 10, background: `${colors.human}26`, color: colors.human, fontSize: 22, fontWeight: 700, letterSpacing: '0.1em' }}>COMING SOON</div>
              <div style={{ fontSize: 48, fontWeight: 700 }}>{c}</div>
            </div>
          </Appear>
        ))}
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Scene 14 · Outro: Video 1 plus Build-along #1 (coming soon). */
export const S14: SceneComponent = () => (
  <Backdrop>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Outro heading="Watch next" cards={[{ title: 'What Is AI Engineering?' }, { title: 'Build-along #1', comingSoon: true }]} subscribeLine="Subscribe for the first build-along" />
    </AbsoluteFill>
  </Backdrop>
);
