import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { SourceTag } from '../components/Stats';
import type { TimedScene } from '../script/load';
import words33 from '../script/words/short-33.json';
import words34 from '../script/words/short-34.json';
import words35 from '../script/words/short-35.json';
import { colors } from '../theme';
import { Card, Chip } from '../videos/v07/Roadmap';
import { ModelCore } from '../videos/v09/Parts';
import { Arrow, Box, Pop } from '../videos/v11/Parts';
import { Counter, HBars, SRC, TEAL } from '../videos/v14/Parts';
import { TOP10 } from '../videos/v14/ScenesA';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 33 · The #1 skill in AI job posts isn't AI: Python, then a software engineering top ten. */
const V33: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const py = beat(scene, "It's Python.");
  const rest = beat(scene, 'And the rest');
  const se = beat(scene, "That's a software");
  const so = beat(scene, 'So if you');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center' }}>
      <div style={{ position: 'relative' }}>
        <HBars
          width={860}
          labelWidth={300}
          size={22}
          barH={30}
          max={260000}
          rows={TOP10.map((r, i) => ({ label: r.label, value: r.value, text: i === 0 ? '258,674' : '', color: i === 0 ? TEAL : colors.muted, at: i === 0 ? py : rest + (i - 1) * 8 }))}
        />
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 200,
            padding: '10px 20px',
            border: `5px solid ${colors.human}`,
            borderRadius: 12,
            color: colors.human,
            fontSize: 44,
            fontWeight: 900,
            rotate: '-8deg',
            background: `${colors.bg}DD`,
            opacity: ramp(frame, se, 6) * (1 - ramp(frame, so, 6)),
          }}
        >
          SOFTWARE ENGINEERING
        </div>
      </div>
      <Pop at={py}><SourceTag text={SRC.index} style={{ fontSize: 18 }} /></Pop>
      <Pop at={so}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 756 }}>
          <div style={{ padding: '16px 24px', borderRadius: 16, border: `4px solid ${colors.ai}`, background: `${colors.ai}22`, fontSize: 36, fontWeight: 800, opacity: ramp(frame, so + 20, 8) }}>+ the AI layer</div>
          <div style={{ padding: '16px 24px', borderRadius: 16, border: `4px solid ${colors.human}`, background: `${colors.human}22`, fontSize: 36, fontWeight: 800 }}>Software first</div>
        </div>
      </Pop>
    </div>
  );
};

/** Short 34 · Agentic AI postings 151 → 16,541; ChatGPT share −35%; build a system that finishes a task. */
const V34: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const from = beat(scene, 'In one year,');
  const chat = beat(scene, 'At the same');
  const care = beat(scene, 'So companies care');
  const prove = beat(scene, 'and prove that');
  const shrink = ramp(frame, chat + 10, 24);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
      <Card color={TEAL} width={756} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 34, fontWeight: 800 }}>Postings that mention “agentic AI”</span>
        <span style={{ fontSize: 28, color: colors.muted, fontWeight: 700 }}>2024: 151</span>
        <Counter from={151} to={16541} at={from + 10} size={120} />
        <span style={{ fontSize: 26, color: colors.muted, fontWeight: 700 }}>2025</span>
      </Card>
      <Pop at={chat} style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 756 }}>
        <span style={{ fontSize: 28, fontWeight: 700 }}>ChatGPT · share of AI postings</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 520, height: 40, borderRadius: 8, background: `${colors.muted}44`, border: `3px solid ${colors.muted}`, transformOrigin: 'left', scale: `${1 - 0.35 * shrink} 1` }} />
          <span style={{ fontSize: 34, fontWeight: 800, color: colors.warning }}>−35%</span>
        </div>
      </Pop>
      <Pop at={care} style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 756 }}>
        <div style={{ padding: '14px 22px', borderRadius: 14, border: `3px solid ${colors.line}`, fontSize: 32, fontWeight: 700, opacity: 0.5 }}>Uses a chat tool</div>
        <div style={{ padding: '14px 22px', borderRadius: 14, border: `4px solid ${TEAL}`, background: `${TEAL}22`, fontSize: 32, fontWeight: 800 }}>Builds a system that finishes a task</div>
      </Pop>
      <Pop at={prove}><Chip text="✓ and proves it works" color={colors.success} size={34} /></Pop>
      <Pop at={from}><SourceTag text={SRC.index} style={{ fontSize: 18 }} /></Pop>
    </div>
  );
};

/** Short 35 · Teaser for Video 15: add one AI feature to an app you already have. */
const V35: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const pick = beat(scene, 'Pick one small');
  const send = beat(scene, 'Send that one');
  const keep = beat(scene, 'Keep the rest');
  const check = beat(scene, 'Then check the');
  const next = beat(scene, "We'll walk through");
  const lit = frame >= send + 20;
  const panels = ['Orders', 'Customers', 'Support inbox', 'Reports'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
      <div style={{ width: 756, borderRadius: 16, overflow: 'hidden', border: `3px solid ${colors.line}`, background: colors.bgRaised }}>
        <div style={{ padding: '10px 18px', background: '#1B2340', fontSize: 22, fontWeight: 700, color: colors.muted }}>Your app · already live</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, padding: 18 }}>
          {panels.map((p, i) => {
            const hot = i === 2 && frame >= pick;
            const c = hot ? (lit ? TEAL : colors.human) : colors.line;
            return (
              <div key={p} style={{ height: 120, borderRadius: 12, border: `${hot ? 4 : 2}px solid ${c}`, background: hot ? `${c}22` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 700, opacity: !hot && frame >= keep ? 0.6 : 1 }}>
                {hot && lit ? 'Support inbox + AI' : p}
              </div>
            );
          })}
        </div>
      </div>
      <Pop at={pick}><Chip text="One job users do by hand" color={colors.human} size={32} /></Pop>
      <Pop at={send} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Box text="Your server" color={colors.success} size={32} />
        <Arrow size={36} />
        <ModelCore size={90} />
      </Pop>
      <Pop at={keep}><Chip text="The rest stays as it is" color={colors.line} size={30} /></Pop>
      <Pop at={check}><Chip text="✓ Check the answers" color={colors.success} size={32} /></Pop>
      <div style={{ fontSize: 48, fontWeight: 800, color: TEAL, textAlign: 'center', opacity: ramp(frame, next, 8) }}>Adding an AI Feature · tomorrow</div>
    </div>
  );
};

export const Short33: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-33" words={words33 as Caption[]} channelName={channelName} Visual={V33} visualTop={640} hookSize={84} />;
export const Short34: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-34" words={words34 as Caption[]} channelName={channelName} Visual={V34} visualTop={640} hookSize={84} />;
export const Short35: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-35" words={words35 as Caption[]} channelName={channelName} Visual={V35} visualTop={640} hookSize={84} />;
