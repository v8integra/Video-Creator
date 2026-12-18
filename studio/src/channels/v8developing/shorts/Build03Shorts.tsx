import type { Caption } from '@remotion/captions';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CheckMark } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words01 from '../script/words/build-03-short-01.json';
import words02 from '../script/words/build-03-short-02.json';
import { colors, fonts } from '../theme';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 1 · All tests pass, the total reads $150025.00, and the cause is "$1500" saved as the currency symbol. */
const V01: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const bugAt = beat(scene, 'Then I added');
  const causeAt = beat(scene, 'The math was never wrong');
  const fixAt = beat(scene, 'One line fixed it');
  const out = interpolate(frame, [causeAt - 8, causeAt], [1, 0], clamp);
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {out > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, opacity: out }}>
          <Appear at={0}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, color: colors.success }}>
              <CheckMark size={58} /> All tests pass
            </div>
          </Appear>
          <Appear at={bugAt}>
            <div style={{ borderRadius: 20, overflow: 'hidden', border: `5px solid ${colors.warning}` }}>
              <Img src={staticFile('thumbs/b03-bug.png')} style={{ width: '100%', display: 'block' }} />
            </div>
          </Appear>
        </div>
      ) : null}
      {frame >= causeAt ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 34 }}>
          <Appear at={causeAt}>
            <div style={{ fontSize: 34, color: colors.muted, fontWeight: 700, marginBottom: 10 }}>Currency symbol</div>
            <div style={{ padding: '18px 26px', borderRadius: 16, border: `4px solid ${colors.warning}`, background: '#F8FAFC', color: '#0F172A', fontFamily: fonts.mono, fontSize: 60, fontWeight: 700, width: 360 }}>$1500</div>
          </Appear>
          <Appear at={causeAt + 20}>
            <div style={{ fontFamily: fonts.mono, fontSize: 64, fontWeight: 700 }}>
              <span style={{ color: colors.warning }}>$1500</span>
              <span>25.00</span>
            </div>
            <div style={{ fontSize: 32, color: colors.muted, marginTop: 6 }}>symbol + amount, printed side by side</div>
          </Appear>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 24px', borderRadius: 18, border: `4px solid ${colors.success}`, background: `${colors.success}1C`, fontSize: 40, fontWeight: 800, opacity: ramp(frame, fixAt, 10) }}>
            <CheckMark size={50} /> No digits in a currency symbol
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** Short 2 · $10 three ways: 333⅓ cents each, so whole cents 334 / 333 / 333, always adding to 1,000. */
const V02: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const thirdAt = beat(scene, 'Split ten dollars');
  const wholeAt = beat(scene, 'So one person pays');
  const firstAt = beat(scene, 'the extra cent goes');
  const sumAt = beat(scene, 'add up to exactly');
  const centsAt = beat(scene, 'everything is whole cents');
  const shares = [334, 333, 333];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <Appear at={thirdAt}>
        <div style={{ fontFamily: fonts.mono, fontSize: 58, fontWeight: 700, textAlign: 'center' }}>
          $10.00 ÷ 3 = <span style={{ color: colors.warning }}>$3.333…</span>
        </div>
      </Appear>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {shares.map((c, i) => {
          const extra = i === 0 && frame >= firstAt;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '16px 24px', borderRadius: 18, background: colors.bgRaised, border: `3px solid ${extra ? colors.human : colors.line}`, opacity: ramp(frame, wholeAt + i * 6, 8) }}>
              <div style={{ fontSize: 40, fontWeight: 800, width: 190 }}>Person {i + 1}</div>
              <div style={{ fontFamily: fonts.mono, fontSize: 54, fontWeight: 700 }}>${(c / 100).toFixed(2)}</div>
              {extra ? <div style={{ marginLeft: 'auto', fontSize: 34, fontWeight: 800, color: colors.human }}>+1¢</div> : null}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: fonts.mono, fontSize: 50, fontWeight: 700, color: colors.success, opacity: ramp(frame, sumAt, 10) }}>
        <CheckMark size={58} /> 334 + 333 + 333 = 1000¢
      </div>
      <div style={{ textAlign: 'center', fontSize: 38, color: colors.muted, fontWeight: 700, opacity: ramp(frame, centsAt, 10) }}>Whole cents only. Never decimal dollars.</div>
    </div>
  );
};

export const Build03Short01: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="build-03-short-01" words={words01 as Caption[]} channelName={channelName} Visual={V01} visualTop={640} hookSize={80} />;
export const Build03Short02: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="build-03-short-02" words={words02 as Caption[]} channelName={channelName} Visual={V02} visualTop={640} hookSize={80} />;
