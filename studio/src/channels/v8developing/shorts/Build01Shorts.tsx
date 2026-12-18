import type { Caption } from '@remotion/captions';
import { interpolate, useCurrentFrame } from 'remotion';
import { Appear, clamp, ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { CheckMark } from '../components/Icons';
import type { TimedScene } from '../script/load';
import words01 from '../script/words/build-01-short-01.json';
import words02 from '../script/words/build-01-short-02.json';
import { colors, fonts } from '../theme';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

const Counter: React.FC<{ value: string; label: string; color: string; at: number }> = ({ value, label, color, at }) => (
  <Appear at={at}>
    <div style={{ width: 350, padding: '22px 0', borderRadius: 24, border: `4px solid ${color}`, background: `${color}1C`, textAlign: 'center' }}>
      <div style={{ fontSize: 110, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 34, fontWeight: 700, marginTop: 6 }}>{label}</div>
    </div>
  </Appear>
);

/** Short 1 · Claude's plan review: 2 gaps, 10 questions, three real ones, then 7 plan edits approved before any code. */
const V01: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const editsAt = beat(scene, 'Then it proposed seven');
  const out = interpolate(frame, [editsAt - 8, editsAt], [1, 0], clamp);
  const questions: [string, string][] = [
    ['Should deleting', 'Delete a habit = delete its history?'],
    ['Does the calendar', 'Weeks start Sunday or Monday?'],
    ['Can you check off', 'Check off a day before it existed?'],
  ];
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {out > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, opacity: out }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Counter value="2" label="workflow gaps" color={colors.warning} at={beat(scene, 'two gaps')} />
            <Counter value="10" label="open questions" color={colors.human} at={beat(scene, 'ten questions')} />
          </div>
          {questions.map(([phrase, text]) => (
            <Appear key={phrase} at={beat(scene, phrase)}>
              <div style={{ padding: '20px 26px', borderRadius: 20, borderLeft: `8px solid ${colors.ai}`, background: colors.bgRaised, fontSize: 38, fontWeight: 600 }}>{text}</div>
            </Appear>
          ))}
        </div>
      ) : null}
      {frame >= editsAt ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
          <Appear at={editsAt}>
            <div style={{ position: 'relative', width: 560, padding: 34, borderRadius: 20, background: '#F8FAFC', color: '#0F172A', boxShadow: '0 30px 60px rgba(0,0,0,0.5)' }}>
              <div style={{ fontFamily: fonts.mono, fontSize: 30, color: '#475569', fontWeight: 600, marginBottom: 18 }}>habit-tracker-plan.md</div>
              {[80, 60, 92, 70, 85, 55, 75].map((w, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{ width: 22, fontSize: 22, fontWeight: 800, color: '#16A34A' }}>+</div>
                  <div style={{ height: 14, width: `${w}%`, borderRadius: 7, background: i % 2 === 0 ? '#F59E0B' : '#CBD5E1' }} />
                </div>
              ))}
              <div style={{ position: 'absolute', right: -36, bottom: -40, width: 110, height: 110, borderRadius: '50%', background: colors.bg, border: `5px solid ${colors.success}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckMark size={70} />
              </div>
            </div>
          </Appear>
          <div style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.15, opacity: ramp(frame, editsAt + 6, 10) }}>
            7 plan edits, <span style={{ color: colors.human }}>approved</span>
          </div>
          <div style={{ fontSize: 40, color: colors.muted, fontWeight: 600, opacity: ramp(frame, beat(scene, 'only then'), 10) }}>before any code</div>
        </div>
      ) : null}
    </div>
  );
};

/** Short 2 · The four checks that caught mistakes: linter, testing the tests, a real browser, me. */
const V02: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const endAt = beat(scene, 'The AI writes fast');
  const out = interpolate(frame, [endAt - 8, endAt], [1, 0], clamp);
  const rows: { phrase: string; title: string; caught: string; color: string }[] = [
    { phrase: 'One: a linter', title: 'Linter', caught: 'Saving from inside a React effect', color: colors.ai },
    { phrase: 'Two: testing the tests', title: 'Testing the tests', caught: 'A type check that checked nothing', color: colors.ai },
    { phrase: 'Three: a real browser', title: 'A real browser', caught: 'Focus lost after deleting', color: colors.ai },
    { phrase: 'Four: me', title: 'Me', caught: 'Read the code, tested every slice', color: colors.human },
  ];
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {out > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, opacity: out }}>
          {rows.map((r, i) => (
            <Appear key={r.title} at={beat(scene, r.phrase)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '18px 24px', borderRadius: 22, border: `3px solid ${r.color}`, background: `${r.color}18` }}>
                <div style={{ flexShrink: 0, width: 84, height: 84, borderRadius: '50%', background: r.color, color: colors.bg, fontSize: 52, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
                <div>
                  <div style={{ fontSize: 44, fontWeight: 800 }}>{r.title}</div>
                  <div style={{ fontSize: 30, color: colors.muted, marginTop: 4 }}>{r.caught}</div>
                </div>
              </div>
            </Appear>
          ))}
        </div>
      ) : null}
      {frame >= endAt ? (
        <Appear at={endAt} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 84, fontWeight: 800, lineHeight: 1.1 }}>
          <div>
            AI writes fast.
            <br />
            <span style={{ color: colors.success }}>Checks</span> make it right.
          </div>
        </Appear>
      ) : null}
    </div>
  );
};

export const Build01Short01: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="build-01-short-01" words={words01 as Caption[]} channelName={channelName} Visual={V01} visualTop={640} hookSize={80} />;
export const Build01Short02: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="build-01-short-02" words={words02 as Caption[]} channelName={channelName} Visual={V02} visualTop={640} hookSize={80} />;
