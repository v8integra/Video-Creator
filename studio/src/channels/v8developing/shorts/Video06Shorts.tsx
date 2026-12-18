import type { Caption } from '@remotion/captions';
import { interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CheckMark, CrossMark } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words13 from '../script/words/short-13.json';
import words14 from '../script/words/short-14.json';
import { colors, fonts } from '../theme';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 13 · An exact-match test fails on a fine answer, then turns into an eval checklist. */
const V13: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const testAt = beat(scene, 'Say you write');
  const failAt = beat(scene, 'It fails.');
  const evalAt = beat(scene, 'Instead, check');
  const out = interpolate(frame, [evalAt - 8, evalAt], [1, 0], clamp);
  const checks = [
    { t: 'Order number', at: beat(scene, 'Is the order') },
    { t: 'One sentence', at: beat(scene, 'Is it one') },
    { t: 'Polite', at: beat(scene, 'Is it polite') },
  ];
  const nameAt = beat(scene, "That's called an eval");
  const fail = frame >= failAt;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {out > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, opacity: out }}>
          <Appear at={testAt}>
            <div style={{ padding: '26px 28px', borderRadius: 22, background: '#0E1530', border: `4px solid ${fail ? colors.warning : colors.line}`, fontFamily: fonts.mono, fontSize: 32, lineHeight: 1.45 }}>
              expect(summary).toBe(
              <br />
              <span style={{ color: colors.success }}>&nbsp;&nbsp;"Customer wants a refund for order #48213."</span>
              <br />)
            </div>
          </Appear>
          <Appear at={failAt}>
            <div style={{ padding: '20px 26px', borderRadius: 22, borderBottomLeftRadius: 6, background: `${colors.ai}22`, border: `3px solid ${colors.ai}`, fontSize: 36 }}>Refund requested for order #48213.</div>
          </Appear>
          <Appear at={failAt + 6}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 800, color: colors.warning }}>
              <CrossMark size={60} /> Fails, but it's fine
            </div>
          </Appear>
        </div>
      ) : null}
      {frame >= evalAt ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: 34, justifyContent: 'center' }}>
          <Appear at={evalAt} style={{ fontSize: 50, fontWeight: 800, color: colors.human }}>
            Check what matters
          </Appear>
          {checks.map((c) => (
            <Appear key={c.t} at={c.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 800 }}>
                <CheckMark size={74} /> {c.t}
              </div>
            </Appear>
          ))}
          <div style={{ marginTop: 10, alignSelf: 'flex-start', padding: '12px 28px', borderRadius: 16, border: `3px solid ${colors.ai}`, background: `${colors.ai}22`, fontSize: 48, fontWeight: 800, opacity: ramp(frame, nameAt, 10) }}>That's an eval</div>
        </div>
      ) : null}
    </div>
  );
};

/** Short 14 · Three ways to grade an AI's answer. */
const V14: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const rows = [
    { t: 'Code checks', sub: 'Fast · reliable · blind to tone', color: colors.human, at: beat(scene, 'One: code checks') },
    { t: 'Another model', sub: 'A clear rubric · flexible · scales', color: colors.ai, at: beat(scene, 'Two: another model') },
    { t: 'A person', sub: 'Best judgment · slow · costly', color: colors.text, at: beat(scene, 'Three: a person') },
  ];
  const endAt = beat(scene, 'Start with code checks');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      {rows.map((r, i) => (
        <Appear key={r.t} at={r.at}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '24px 26px', borderRadius: 24, border: `4px solid ${r.color}`, background: `${r.color}18` }}>
            <div style={{ flexShrink: 0, width: 96, height: 96, borderRadius: 48, background: r.color, color: colors.bg, fontSize: 60, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div>
              <div style={{ fontSize: 54, fontWeight: 800 }}>{r.t}</div>
              <div style={{ fontSize: 30, color: colors.muted, marginTop: 6 }}>{r.sub}</div>
            </div>
          </div>
        </Appear>
      ))}
      <div style={{ textAlign: 'center', fontSize: 58, fontWeight: 800, marginTop: 14, opacity: ramp(frame, endAt, 10) }}>
        <span style={{ color: colors.human }}>Code checks</span> first.
      </div>
    </div>
  );
};

export const Short13: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-13" words={words13 as Caption[]} channelName={channelName} Visual={V13} visualTop={640} hookSize={80} />;
export const Short14: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-14" words={words14 as Caption[]} channelName={channelName} Visual={V14} visualTop={640} hookSize={80} />;
