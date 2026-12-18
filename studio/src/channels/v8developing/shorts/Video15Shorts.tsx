import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import type { TimedScene } from '../script/load';
import words36 from '../script/words/short-36.json';
import words37 from '../script/words/short-37.json';
import { colors, fonts } from '../theme';
import { Tag } from '../videos/v05/ScenesA';
import { Chip } from '../videos/v07/Roadmap';
import { Arrow, Pop } from '../videos/v11/Parts';
import { CASES, CHECK_RUN } from '../videos/v15/code';
import { Avatar, EXAMPLE, ROSE, runColor, Switch, Terminal } from '../videos/v15/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 36 · Your app already has a test set: past emails + what staff typed → compare → read the fails. */
const V36: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const copy = beat(scene, 'Say your staff');
  const every = beat(scene, 'Every past email,');
  const run = beat(scene, 'Run twenty old');
  const fails = beat(scene, 'When one fails,');
  const unclear = beat(scene, 'And sometimes the');
  const showPairs = frame < fails;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center' }}>
      {showPairs ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 860 }}>
          {CASES.map((c, i) => (
            <div key={c.booking.name} style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: ramp(frame, (i === 0 ? copy : every) + i * 10, 8) }}>
              <div style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: `3px solid ${colors.line}`, background: colors.bgRaised, fontSize: 22, lineHeight: 1.3 }}>{c.email}</div>
              <Arrow size={34} />
              <div style={{ width: 300, padding: '12px 16px', borderRadius: 12, border: `3px solid ${colors.human}`, background: `${colors.human}14`, fontFamily: fonts.mono, fontSize: 22, lineHeight: 1.35 }}>
                {c.booking.name}
                <br />
                {`${c.booking.date.slice(5)} · ${c.booking.time} · ${c.booking.party_size}`}
              </div>
            </div>
          ))}
          <Pop at={every + 30} style={{ display: 'flex', justifyContent: 'center' }}><Chip text="Each one is a test case" color={ROSE} size={34} /></Pop>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
            <div style={{ width: 360, padding: '12px 16px', borderRadius: 12, border: `3px solid ${ROSE}`, background: colors.bgRaised, fontSize: 24 }}>{CASES[2].email}</div>
            <span style={{ fontSize: 40, fontWeight: 800, color: ROSE, fontFamily: fonts.mono }}>13? 20?</span>
          </div>
          <Pop at={fails + 10}><Chip text="Fix the prompt" color={colors.ai} size={32} /></Pop>
          <Pop at={unclear}><Chip text="Or a person asks the guest" color={colors.human} size={32} /></Pop>
          <Tag text="Illustrative example" />
        </div>
      )}
      <Pop at={run} style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', opacity: showPairs ? 1 : 0.9 }}>
        <Terminal width={700} size={26} title="python check.py" lines={CHECK_RUN.slice(1).map((t, i) => ({ t, at: run + i * 6, color: runColor(t) }))} />
        <Tag text={EXAMPLE} />
      </Pop>
    </div>
  );
};

/** Short 37 · Add AI without making your app worse: suggest + Save, timeout, fail → nothing, a switch, one person first. */
const V37: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const suggest = beat(scene, 'Let the AI');
  const timeout = beat(scene, 'Give the model');
  const fails = beat(scene, 'If it fails,');
  const setting = beat(scene, 'Put the feature');
  const one = beat(scene, 'And turn it');
  const full = beat(scene, 'Full video on');
  const chip = (text: string, at: number, c = ROSE, mono = false) => <Pop at={at}><Chip text={text} color={c} size={46} mono={mono} /></Pop>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 34, alignItems: 'center' }}>
      {chip('AI suggests · a person clicks Save', suggest)}
      {chip('timeout=10', timeout, ROSE, true)}
      {chip('Fails → form stays empty', fails)}
      <Pop at={setting}><Switch on={frame < setting + 40 || frame >= setting + 70} size={52} /></Pop>
      <Pop at={one} style={{ display: 'flex', gap: 16 }}>
        {[0, 1, 2, 3, 4].map((i) => <Avatar key={i} lit={i === 0} size={120} />)}
      </Pop>
      <div style={{ fontSize: 54, fontWeight: 800, color: colors.success, textAlign: 'center', opacity: ramp(frame, full - 20, 8) }}>Never worse than yesterday</div>
    </div>
  );
};

export const Short36: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-36" words={words36 as Caption[]} channelName={channelName} Visual={V36} visualTop={640} hookSize={84} />;
export const Short37: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-37" words={words37 as Caption[]} channelName={channelName} Visual={V37} visualTop={640} hookSize={84} />;
