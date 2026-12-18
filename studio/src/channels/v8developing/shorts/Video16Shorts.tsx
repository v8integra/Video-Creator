import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import { StopwatchIcon } from '../components/Icons';
import { SourceTag } from '../components/Stats';
import type { TimedScene } from '../script/load';
import words38 from '../script/words/short-38.json';
import words39 from '../script/words/short-39.json';
import words40 from '../script/words/short-40.json';
import { colors, fonts } from '../theme';
import { Tag } from '../videos/v05/ScenesA';
import { Card, Chip } from '../videos/v07/Roadmap';
import { Pop } from '../videos/v11/Parts';
import { DAY_END, DAY_START, GradCap, LIME, Person, SO, SRC, VBar, WorkdayBar } from '../videos/v16/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short 38 · Felt faster, took longer: METR 2025, the 2026 update, time your own task. */
const V38: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const measured = beat(scene, 'Measured, their tasks');
  const study = beat(scene, "That's from a");
  const follow = beat(scene, 'A follow-up in');
  const time = beat(scene, 'Time one task');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
      {frame < follow ? (
        <>
          <div style={{ display: 'flex', gap: 90, alignItems: 'flex-end' }}>
            <VBar value={20} max={24} text="20% faster" label="Felt" color={colors.human} at={4} height={300} width={230} size={52} />
            <VBar value={19} max={24} text="19% longer" label="Measured" color={LIME} at={measured} height={300} width={230} size={52} />
          </div>
          <Pop at={study} style={{ display: 'flex', flexWrap: 'wrap', width: 760, gap: 10, justifyContent: 'center' }}>
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} style={{ opacity: ramp(frame, study + i * 2, 6) }}><Person size={50} color={colors.muted} /></div>
            ))}
          </Pop>
          <SourceTag text={SRC.metr} style={{ fontSize: 26 }} />
        </>
      ) : (
        <>
          <Card color={colors.line} width={860} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span style={{ fontSize: 28, color: colors.muted, fontWeight: 700, letterSpacing: '0.1em' }}>{SRC.metr26.toUpperCase()}</span>
            <span style={{ fontSize: 46, fontWeight: 800 }}>Points to a speedup</span>
            <span style={{ fontSize: 46, fontWeight: 800, color: colors.warning }}>“An unreliable signal”</span>
          </Card>
          <Pop at={time} style={{ display: 'flex', gap: 60 }}>
            {['With AI', 'Without'].map((t) => (
              <div key={t} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <StopwatchIcon size={170} color={t === 'With AI' ? LIME : colors.muted} />
                <span style={{ fontSize: 44, fontWeight: 800 }}>{t}</span>
              </div>
            ))}
          </Pop>
          <Pop at={time + 30}><Chip text="Find your own number" color={LIME} size={48} /></Pop>
        </>
      )}
    </div>
  );
};

/** Short 39 · Where developers actually use AI: write 69.3%, review 40.5%, production 19.9%. */
const V39: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const write = beat(scene, 'about seven in');
  const review = beat(scene, 'Four in ten');
  const prod = beat(scene, 'And only one');
  const shift = beat(scene, 'So the job');
  const closer = beat(scene, 'And the closer');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
      {frame < shift ? (
        <>
          <div style={{ display: 'flex', gap: 50, alignItems: 'flex-end' }}>
            <VBar value={SO.writeFamiliar} max={75} text={`${SO.writeFamiliar}%`} label="Write code" color={LIME} at={write} height={500} width={200} size={46} />
            <VBar value={SO.review} max={75} text={`${SO.review}%`} label="Review code" color={colors.ai} at={review} height={500} width={200} size={46} />
            <VBar value={SO.production} max={75} text={`${SO.production}%`} label="Run production" color={colors.human} at={prod} height={500} width={200} size={46} />
          </div>
          <SourceTag text="Stack Overflow Developer Survey 2026" style={{ fontSize: 26 }} />
        </>
      ) : (
        <>
          <WorkdayBar from={DAY_START} to={DAY_END} at={shift + 6} lime={['Review', 'Test']} amber={['Understand', 'Design', 'Ship']} width={880} height={110} size={22} />
          <Pop at={closer} style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 30 }}>
            <Person size={200} />
            <div style={{ padding: '30px 34px', borderRadius: 18, border: `4px solid ${colors.human}`, background: `${colors.human}18`, fontSize: 48, fontWeight: 800, fontFamily: fonts.mono }}>Production</div>
          </Pop>
          <Pop at={closer + 20}><Chip text="Still on you" color={colors.human} size={52} /></Pop>
        </>
      )}
    </div>
  );
};

/** Short 40 · Teaser for Video 17: degrees. Video 14's four live posts, then what a good program teaches. */
const V40: React.FC<VisualProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const posts = beat(scene, 'Of the four');
  const only = beat(scene, 'only one listed');
  const pick = beat(scene, 'So if you');
  const build = beat(scene, 'building with models,');
  const research = beat(scene, 'not just AI');
  const next = beat(scene, 'Which colleges and');
  const status = ['Degree required', 'Not stated', 'Not stated', 'Not required'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      {frame < pick ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
            {status.map((s, i) => (
              <Pop key={i} at={posts + i * 6}>
                <div style={{ width: 400, height: 220, borderRadius: 18, border: `3px solid ${i === 0 && frame >= only ? colors.human : colors.line}`, background: colors.bgRaised, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <span style={{ fontSize: 30, fontWeight: 800 }}>AI Engineer · Post {String.fromCharCode(65 + i)}</span>
                  {[0, 1].map((r) => <div key={r} style={{ height: 18, borderRadius: 6, background: colors.line, width: `${85 - r * 25}%` }} />)}
                  <div style={{ marginTop: 'auto', opacity: ramp(frame, only, 8), fontSize: 30, fontWeight: 800, color: i === 0 ? colors.human : colors.muted }}>{s}</div>
                </div>
              </Pop>
            ))}
          </div>
          <Tag text="Video 14 · live posts, anonymised" style={{ fontSize: 20 }} />
        </>
      ) : (
        <>
          <GradCap size={150} />
          {['Build with models', 'Test them', 'Ship them'].map((t, i) => (
            <Pop key={t} at={build + i * 10}><Chip text={t} color={LIME} size={44} /></Pop>
          ))}
          <Pop at={research}><div style={{ opacity: 0.6 }}><Chip text="Not just AI research" color={colors.muted} size={36} /></div></Pop>
          <Pop at={next}><Chip text="Next video: real programs" color={colors.ai} size={42} /></Pop>
        </>
      )}
    </div>
  );
};

export const Short38: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-38" words={words38 as Caption[]} channelName={channelName} Visual={V38} visualTop={640} hookSize={84} />;
export const Short39: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-39" words={words39 as Caption[]} channelName={channelName} Visual={V39} visualTop={640} hookSize={84} />;
export const Short40: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-40" words={words40 as Caption[]} channelName={channelName} Visual={V40} visualTop={640} hookSize={84} />;
