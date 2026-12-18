import type { Caption } from '@remotion/captions';
import { interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CheckMark, ReceiptIcon } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words10 from '../script/words/short-10.json';
import words11 from '../script/words/short-11.json';
import words12 from '../script/words/short-12.json';
import { colors, fonts } from '../theme';
import { Bubble } from '../videos/v05/ScenesA';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 10 (teaser) · The calculator repeats "4"; the AI's two answers split apart; a die tumbles. */
const V10: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const calcAt = beat(scene, 'Ask a calculator');
  const aiAt = beat(scene, 'Ask an AI');
  const dieAt = beat(scene, 'a little bit of chance');
  const stamps = Math.max(0, Math.min(3, Math.floor((frame - calcAt - 15) / 10)));
  const split = ramp(frame, aiAt + 30, 16);
  const die = interpolate(frame, [dieAt, dieAt + 24], [0, 1], clamp);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 34, height: '100%' }}>
      <Appear at={calcAt}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ padding: '14px 22px', borderRadius: 16, background: '#0E1530', border: `3px solid ${colors.text}`, fontFamily: fonts.mono, fontSize: 46 }}>2 + 2 =</div>
          {Array.from({ length: stamps }, (_, i) => (
            <div key={i} style={{ width: 80, height: 80, borderRadius: 14, border: `3px solid ${colors.success}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 700, color: colors.success }}>4</div>
          ))}
        </div>
      </Appear>
      <Appear at={aiAt}>
        <Bubble from="me" text="Same question, asked twice" width={520} size={34} style={{ marginLeft: 'auto' }} />
      </Appear>
      <div style={{ position: 'relative', height: 240 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: ramp(frame, aiAt + 14, 8), translate: `${-split * 10}px ${-split * 6}px`, rotate: `${-split * 3}deg` }}>
          <Bubble from="ai" text="It's late. Sorry about that!" width={520} size={34} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 120, opacity: ramp(frame, aiAt + 24, 8), translate: `${split * 120}px ${split * 6}px`, rotate: `${split * 3}deg` }}>
          <Bubble from="ai" text="Your order is delayed a day." width={520} size={34} />
        </div>
      </div>
      <div style={{ alignSelf: 'center', opacity: ramp(frame, dieAt, 6), rotate: `${die * 540}deg`, translate: `0px ${-Math.sin(die * Math.PI) * 60}px` }}>
        <svg width={110} height={110} viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="16" fill={colors.bgRaised} stroke={colors.human} strokeWidth="6" />
          {[[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill={colors.human} />
          ))}
        </svg>
      </div>
    </div>
  );
};

/** Short 11 · Exact chips go to code; receipt → AI reads → "$42.17" → code checks. */
const V11: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const chipsAt = beat(scene, 'Prices, totals');
  const readAt = beat(scene, 'Use the AI');
  const checkAt = beat(scene, 'let plain code');
  const tagAt = beat(scene, 'The AI proposes');
  const chips = ['Prices', 'Totals', 'Dates', 'Math'];
  const box = (label: string, color: string, children?: React.ReactNode): React.ReactNode => (
    <div style={{ padding: '18px 22px', borderRadius: 20, border: `4px solid ${color}`, background: `${color}14`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ fontSize: 38, fontWeight: 700, color }}>{label}</div>
      {children}
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 36, height: '100%' }}>
      <Appear at={chipsAt}>
        {box(
          'Code',
          colors.human,
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {chips.map((c, i) => (
              <div key={c} style={{ opacity: ramp(frame, chipsAt + i * 7, 8), translate: `0px ${(1 - ramp(frame, chipsAt + i * 7, 8)) * -30}px`, padding: '6px 18px', borderRadius: 12, border: `2px solid ${colors.human}`, fontSize: 32, fontWeight: 700 }}>{c}</div>
            ))}
          </div>,
        )}
      </Appear>
      <Appear at={readAt}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <ReceiptIcon size={110} />
          <div style={{ fontSize: 46, color: colors.muted }}>→</div>
          {box('AI reads', colors.ai, <div style={{ fontFamily: fonts.mono, fontSize: 36 }}>$42.17</div>)}
          <div style={{ fontSize: 46, color: colors.muted, opacity: ramp(frame, checkAt, 8) }}>→</div>
          <div style={{ opacity: ramp(frame, checkAt, 8) }}>{box('Code checks', colors.human, <CheckMark size={50} />)}</div>
        </div>
      </Appear>
      <Appear at={tagAt} style={{ alignSelf: 'center', fontSize: 44, fontWeight: 700 }}>
        <span style={{ color: colors.ai }}>AI proposes.</span> <span style={{ color: colors.human }}>Code checks.</span>
      </Appear>
    </div>
  );
};

/** Short 12 · Code replays hit the same bug; AI replays don't; so log everything. */
const V12: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const codeAt = beat(scene, 'With normal code');
  const aiAt = beat(scene, 'With AI,');
  const logAt = beat(scene, 'So save everything');
  const run = (bug: boolean, at: number, i: number) => (
    <div key={i} style={{ opacity: ramp(frame, at + i * 8, 6), width: 100, height: 76, borderRadius: 14, border: `3px solid ${bug ? colors.warning : colors.line}`, background: bug ? `${colors.warning}22` : colors.bgRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 700, color: bug ? colors.warning : colors.muted }}>
      {bug ? 'bug' : 'ok'}
    </div>
  );
  const items = ['prompt', 'answer', 'model version', 'settings'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, height: '100%' }}>
      <Appear at={codeAt}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 150, fontSize: 34, fontWeight: 700 }}>Code</div>
          {[0, 1, 2].map((i) => run(true, codeAt + 10, i))}
          <div style={{ fontSize: 28, color: colors.muted }}>same bug</div>
        </div>
      </Appear>
      <Appear at={aiAt}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 150, fontSize: 34, fontWeight: 700, color: colors.ai }}>AI</div>
          {[true, false, false].map((b, i) => run(b, aiAt + 10, i))}
          <div style={{ fontSize: 28, color: colors.muted }}>gone?</div>
        </div>
      </Appear>
      <Appear at={logAt}>
        <div style={{ padding: '20px 26px', borderRadius: 18, background: '#0E1530', border: `3px solid ${colors.human}`, fontFamily: fonts.mono, fontSize: 32, lineHeight: 1.6 }}>
          <div style={{ fontFamily: fonts.sans, fontWeight: 700, color: colors.human, fontSize: 30 }}>Save every call</div>
          {items.map((x, i) => (
            <div key={x} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: ramp(frame, logAt + 8 + i * 8, 8) }}>
              <CheckMark size={30} color={colors.human} /> {x}
            </div>
          ))}
        </div>
      </Appear>
    </div>
  );
};

export const Short10: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-10" words={words10 as Caption[]} channelName={channelName} Visual={V10} />;
export const Short11: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-11" words={words11 as Caption[]} channelName={channelName} Visual={V11} />;
export const Short12: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-12" words={words12 as Caption[]} channelName={channelName} Visual={V12} visualTop={640} hookSize={84} />;
