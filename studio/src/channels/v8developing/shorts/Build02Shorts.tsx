import type { Caption } from '@remotion/captions';
import { interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CheckMark, CrossMark } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words01 from '../script/words/build-02-short-01.json';
import words02 from '../script/words/build-02-short-02.json';
import { colors, fonts } from '../theme';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/**
 * A tiny snake board. `snake` is a list of [x, y] cells, head first; `food` an optional cell;
 * `hit` marks the head cell red (a collision).
 */
export const MiniBoard: React.FC<{ snake: [number, number][]; food?: [number, number]; hit?: boolean; size?: number; n?: number }> = ({ snake, food, hit, size = 300, n = 5 }) => {
  const c = size / n;
  return (
    <div style={{ position: 'relative', width: size, height: size, borderRadius: 14, background: '#F3F1EA', overflow: 'hidden' }}>
      {Array.from({ length: n * n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: (i % n) * c, top: Math.floor(i / n) * c, width: c, height: c, background: (i + Math.floor(i / n)) % 2 ? '#ECE9E0' : 'transparent' }} />
      ))}
      {food ? <div style={{ position: 'absolute', left: food[0] * c + c * 0.25, top: food[1] * c + c * 0.25, width: c * 0.5, height: c * 0.5, borderRadius: '50%', background: '#E0453A' }} /> : null}
      {[...snake.entries()].reverse().map(([i, [x, y]]) => (
        <div key={`${x}-${y}-${i}`} style={{ position: 'absolute', left: x * c + 2, top: y * c + 2, width: c - 4, height: c - 4, borderRadius: 6, background: i === 0 ? (hit ? colors.warning : '#1F6F3A') : '#3A9A55' }} />
      ))}
    </div>
  );
};

// An L-shaped snake whose head is about to move left into the cell its tail is on.
export const MOVING: [number, number][] = [[2, 1], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [1, 2], [1, 1]];
// The same snake growing: the head entered (1,1), but the tail stayed there.
export const GROWING: [number, number][] = [[1, 1], ...MOVING];

/** Short 1 · Following your tail is safe; following it while growing is not. */
const V01: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const movingAt = beat(scene, 'In snake,');
  const growAt = beat(scene, 'But on the move');
  const testAt = beat(scene, 'In my build');
  const breakAt = beat(scene, 'Claude broke the rule');
  const out = interpolate(frame, [testAt - 8, testAt], [1, 0], clamp);
  const broken = frame >= breakAt + 8;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {out > 0 ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', opacity: out }}>
          {[
            { at: movingAt, title: 'Moving', note: 'Tail moves away', ok: true, snake: MOVING.slice(0, -1) as [number, number][] },
            { at: growAt, title: 'Eating + growing', note: 'Tail stays put', ok: false, snake: GROWING },
          ].map((p) => (
            <Appear key={p.title} at={p.at}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <div style={{ fontSize: 40, fontWeight: 800 }}>{p.title}</div>
                <MiniBoard snake={p.snake} hit={!p.ok} size={340} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 36, fontWeight: 800, color: p.ok ? colors.success : colors.warning }}>
                  {p.ok ? <CheckMark size={44} /> : <CrossMark size={44} />} {p.ok ? 'Safe' : 'Game over'}
                </div>
                <div style={{ fontSize: 30, color: colors.muted }}>{p.note}</div>
              </div>
            </Appear>
          ))}
        </div>
      ) : null}
      {frame >= testAt ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30 }}>
          <Appear at={testAt}>
            <div style={{ padding: '26px 30px', borderRadius: 22, background: '#0E1530', border: `4px solid ${broken ? colors.warning : colors.success}`, fontFamily: fonts.mono, fontSize: 36, lineHeight: 1.5 }}>
              it('follows its own tail')
              <br />
              it('hits its tail while growing')
              <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 14, fontFamily: fonts.sans, fontSize: 46, fontWeight: 800, color: broken ? colors.warning : colors.success }}>
                {broken ? <CrossMark size={54} /> : <CheckMark size={54} />} {broken ? 'FAIL' : 'PASS'}
              </div>
            </div>
          </Appear>
          <div style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', opacity: ramp(frame, breakAt, 10) }}>
            Broken on purpose, <span style={{ color: colors.human }}>caught.</span>
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** Short 2 · Frames vary by screen; ticks don't. Pausing stops the ticks, so the Boost waits. */
const V02: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const screensAt = beat(scene, 'Screens refresh');
  const wrongAt = beat(scene, 'If the snake moved');
  const clockAt = beat(scene, 'So a clock');
  const pauseAt = beat(scene, 'And when you pause');
  const out = interpolate(frame, [clockAt - 8, clockAt], [1, 0], clamp);
  const boost = frame < pauseAt ? Math.max(0.35, 1 - (frame - clockAt) / 200) : Math.max(0.35, 1 - (pauseAt - clockAt) / 200);
  const rows = [
    { hz: '60 Hz', marks: 6 },
    { hz: '144 Hz', marks: 14 },
  ];
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {out > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 34, opacity: out }}>
          {rows.map((r, i) => (
            <Appear key={r.hz} at={screensAt + i * 10}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                <div style={{ width: 170, fontSize: 44, fontWeight: 800 }}>{r.hz}</div>
                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                  {Array.from({ length: r.marks }, (_, k) => (
                    <div key={k} style={{ width: 10, height: 60, borderRadius: 5, background: colors.ai }} />
                  ))}
                </div>
              </div>
            </Appear>
          ))}
          <Appear at={wrongAt}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 44, fontWeight: 800, color: colors.warning }}>
              <CrossMark size={54} /> Faster screen = faster snake
            </div>
          </Appear>
        </div>
      ) : null}
      {frame >= clockAt ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40 }}>
          <Appear at={clockAt}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 46, fontWeight: 800 }}>
              <span>Time</span>
              <span style={{ color: colors.muted }}>→</span>
              <span style={{ color: colors.human }}>Ticks</span>
              <span style={{ color: colors.muted }}>→</span>
              <span style={{ color: colors.success }}>1 move each</span>
            </div>
          </Appear>
          <div style={{ opacity: ramp(frame, pauseAt - 10, 10) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 800, marginBottom: 14 }}>
              Boost
              {frame >= pauseAt ? <span style={{ padding: '6px 16px', borderRadius: 10, border: `3px solid ${colors.human}`, color: colors.human, fontSize: 32 }}>PAUSED</span> : null}
            </div>
            <div style={{ height: 34, borderRadius: 17, background: colors.line }}>
              <div style={{ width: `${boost * 100}%`, height: '100%', borderRadius: 17, background: colors.human }} />
            </div>
            <div style={{ fontSize: 34, color: colors.muted, marginTop: 14, opacity: ramp(frame, pauseAt + 10, 10) }}>The timer waits for you</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const Build02Short01: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="build-02-short-01" words={words01 as Caption[]} channelName={channelName} Visual={V01} visualTop={640} hookSize={80} />;
export const Build02Short02: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="build-02-short-02" words={words02 as Caption[]} channelName={channelName} Visual={V02} visualTop={640} hookSize={80} />;
