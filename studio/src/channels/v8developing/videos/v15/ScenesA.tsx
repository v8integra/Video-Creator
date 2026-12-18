import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { ShieldIcon } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Phase, Pop, Tick } from '../v11/Parts';
import { Big, KeyCard } from '../v13/Parts';
import { AI_PY, PREFILL, PREFILL_HL, SAM_JSON } from './code';
import { AppMap, BookingForm, CodePane, EmailCard, EXAMPLE, Header, MID, RailBottom, ROSE, SAM, Terminal } from './Parts';

export const SAM_EMAIL = 'Hi! Could we get a table for 4 this Saturday at 7:30pm? Name is Sam Lee. Thanks!';

/** Scene 1 · AI features get added to apps that already exist. Don't break it. Then the title. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const added = beat(scene, 'They get added');
  const diff = beat(scene, "That's a different");
  const today = beat(scene, "So today we'll");
  const apps = ['Inbox', 'Orders', 'Notes', 'Bookings'];
  return (
    <Backdrop>
      <Phase from={0} to={today} style={{ top: 0, gap: 50 }}>
        <div style={{ display: 'flex', gap: 30 }}>
          {apps.map((a, i) => {
            const hot = i === 3 && frame >= added;
            return (
              <Pop key={a} at={4 + i * 6}>
                <div style={{ position: 'relative', width: 340, height: 260, borderRadius: 18, border: `3px solid ${hot ? ROSE : colors.line}`, background: colors.bgRaised, overflow: 'hidden' }}>
                  <div style={{ padding: '8px 16px', background: '#1B2340', fontSize: 22, fontWeight: 700, color: colors.muted }}>{a}</div>
                  {[0, 1, 2].map((r) => <div key={r} style={{ margin: '18px 18px 0', height: 26, borderRadius: 6, background: colors.line, width: `${80 - r * 18}%` }} />)}
                  {hot ? <div style={{ position: 'absolute', right: 14, bottom: 14, opacity: ramp(frame, added, 8) }}><Chip text="+ AI" color={ROSE} size={30} /></div> : null}
                </div>
              </Pop>
            );
          })}
        </div>
        <Pop at={added + 20}>
          <Card color={colors.ai} width={1100} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 30 }}>
            <span style={{ fontStyle: 'italic' }}>“…including one shipped LLM feature”</span>
            <div style={{ flex: 1 }} />
            <Tag text="Live AI engineer post · Dec 2026 · paraphrase" style={{ fontSize: 16 }} />
            <Chip text="Video 14" color={colors.ai} size={22} />
          </Card>
        </Pop>
        <Pop at={diff} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <ShieldIcon size={90} color={colors.human} />
          <span style={{ fontSize: 56, fontWeight: 800, color: colors.human }}>Don't break what already works</span>
        </Pop>
      </Phase>
      <Phase from={today} style={{ top: 0, gap: 50 }}>
        <TitleCard title="Adding an AI Feature to an App You Already Have" subtitle="One feature, step by step" align="center" size={84} highlights={[{ word: 'AI Feature', tone: 'ai' }]} />
        <Pop at={today + 30}><Chip text="Without changing the rest" color={ROSE} size={38} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · Our app: Example Bistro's booking app. Staff type each email into the form by hand. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const list = beat(scene, "There's a booking");
  const arrive = beat(scene, 'Booking requests arrive');
  const types = beat(scene, 'and types the');
  const slow = beat(scene, "It's just slow,");
  const typoFix = slow + 40;
  const name = frame >= types && frame < typoFix ? 'Sma Lee' : 'Sam Lee';
  return (
    <Backdrop>
      <Header kicker="THE APP" title="Example Bistro · Bookings" />
      <Phase from={0} to={arrive} style={{ ...MID }}>
        <Pop at={4}><Chip text="Python · Flask · running for a year" color={colors.line} size={32} /></Pop>
        <AppMap greyAt={[list, list + 8, list + 16]} scale={1.3} />
      </Phase>
      <Phase from={arrive} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
          <Pop at={arrive + 4}><EmailCard from="sam.lee@example.com" when="Mon 2 Nov" body={SAM_EMAIL} width={600} size={30} /></Pop>
          <Pop at={types}><Chip text="Typed by hand" color={colors.human} size={32} /></Pop>
          <Pop at={slow}><Chip text="Slow · typos slip in" color={colors.warning} size={30} /></Pop>
        </div>
        <Pop at={arrive + 10}>
          <BookingForm width={900} values={{ ...SAM, name }} fillAt={[types, types + 12, types + 24, types + 36]} note={frame >= typoFix ? 'Fixed, then saved by staff' : undefined} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 3 · Step 1: pick one small job. Four checks; email → form ticks all four. Leave risky actions for later. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const checks = [beat(scene, 'something people already'), beat(scene, "It's easy to"), beat(scene, 'a person still'), beat(scene, 'and a wrong')];
  const ticks = beat(scene, 'Copying details from');
  const later = beat(scene, 'Leave anything that');
  const labels = ['Done by hand, often', 'Easy to check', 'A person still looks', 'Cheap to be wrong'];
  return (
    <Backdrop>
      <Header kicker="STEP 1" title="Pick one small job" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 70 }}>
        <Card color={ROSE} width={760} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: ROSE, letterSpacing: '0.1em' }}>A GOOD FIRST AI FEATURE</div>
          {labels.map((l, i) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: ramp(frame, checks[i], 8), fontSize: 38, fontWeight: 700 }}>
              <div style={{ width: 44, display: 'flex', justifyContent: 'center' }}><Tick at={ticks + i * 8} size={40} /></div>
              {l}
            </div>
          ))}
        </Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
          <Pop at={ticks}><Box text="Email → form" color={ROSE} fill size={48} /></Pop>
          <Pop at={later} style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            {['Sends on its own', 'Pays on its own', 'Deletes on its own'].map((t, i) => (
              <div key={t} style={{ position: 'relative', opacity: ramp(frame, later + i * 6, 6) }}>
                <Chip text={t} color={colors.line} size={32} />
                <span style={{ position: 'absolute', right: -70, top: 4, fontSize: 24, fontWeight: 900, color: colors.human, rotate: '-10deg', border: `3px solid ${colors.human}`, padding: '0 8px', borderRadius: 6 }}>LATER</span>
              </div>
            ))}
          </Pop>
        </div>
      </Phase>
      <RailBottom active={1} />
    </Backdrop>
  );
};

/** Scene 4 · Step 2: the AI suggests, people decide. The new button, suggested fields, a person clicks Save. */
export const S04: SceneComponent = ({ scene }) => {
  const btn = beat(scene, "We'll add one");
  const fills = beat(scene, 'the model fills');
  const saved = beat(scene, 'nothing is saved');
  const clicks = beat(scene, 'clicks Save,');
  return (
    <Backdrop>
      <Header kicker="STEP 2" title="The AI suggests, people decide" />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <BookingForm width={1100} values={SAM} suggested button={btn} fillAt={[fills, fills + 6, fills + 12, fills + 18]} saveAt={clicks} note={undefined} />
        <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <Pop at={4}><Chip text="AI suggests" color={ROSE} size={36} /></Pop>
          <Pop at={saved}><Chip text="Person checks · clicks Save" color={colors.human} size={36} /></Pop>
          <Pop at={btn + 10}><AppMap newAt={[btn + 10]} scale={0.6} /></Pop>
        </div>
      </Phase>
      <RailBottom active={2} />
    </Backdrop>
  );
};

/** Scene 5 · Step 3: call the model from your server. The key stays on the server; the browser never calls the model. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const key = beat(scene, 'Your API key');
  const sends = beat(scene, 'The page sends');
  const calls = beat(scene, 'your server calls');
  const back = beat(scene, 'and only the');
  const file = beat(scene, 'All of the');
  const step = (at: number) => ramp(frame, at, 10);
  return (
    <Backdrop>
      <Header kicker="STEP 3" title="Call the model from your server" />
      <Phase from={0} style={{ ...MID, gap: 46 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Box text="Browser" size={40} />
          <div style={{ opacity: step(sends) }}><Arrow size={56} color={ROSE} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', padding: 24, borderRadius: 22, border: `4px solid ${colors.success}`, background: `${colors.success}14` }}>
            <span style={{ fontSize: 36, fontWeight: 800 }}>Your server</span>
            <span style={{ fontSize: 26, fontFamily: fonts.mono, color: ROSE, opacity: step(sends) }}>/bookings/prefill</span>
            <div style={{ opacity: step(key) }}><KeyCard size={30} text="ANTHROPIC_API_KEY = sk-ant-…" /></div>
          </div>
          <div style={{ opacity: step(calls) }}><Arrow size={56} color={ROSE} /></div>
          <div style={{ opacity: step(calls) }}><ModelCore size={170} /></div>
        </div>
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <Pop at={back}><Chip text="← only the answer comes back" color={colors.ai} size={32} /></Pop>
          <Pop at={4}><Chip text="✕  Browser → model" color={colors.warning} size={32} /></Pop>
        </div>
        <Pop at={file}><AppMap newAt={[0, file, file + 8]} scale={0.8} /></Pop>
      </Phase>
      <RailBottom active={3} />
    </Backdrop>
  );
};

/** Scene 6 · The call: Haiku 5.5, today's date, structured output → JSON that fits the form. Example output for the Sam Lee email. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const haiku = beat(scene, 'We use Claude');
  const date = beat(scene, 'The instructions include');
  const loose = beat(scene, 'And this time,');
  const structured = beat(scene, 'We ask for');
  const shape = beat(scene, "That's exactly the");
  const paste = beat(scene, 'Paste in an');
  const back = beat(scene, 'under Sam Lee,');
  return (
    <Backdrop>
      <Header kicker="THE CALL" title="Ask for structured output" />
      <Phase from={0} to={loose} style={{ ...MID }}>
        <CodePane file="ai.py" lines={PREFILL} width={1500} size={26} every={1} hl={[PREFILL_HL.model, PREFILL_HL.system]} hlAt={[haiku, date]} />
        <div style={{ display: 'flex', gap: 24 }}>
          <Pop at={haiku}><Chip text="Claude Haiku 5.5 · small, cheap" color={colors.ai} size={30} /></Pop>
          <Pop at={haiku + 10}><Chip text="Video 12" color={colors.ai} size={26} /></Pop>
          <Pop at={date}><Chip text="Today is {today} → “this Saturday”" color={ROSE} size={30} mono /></Pop>
        </div>
      </Phase>
      <Phase from={loose} to={paste} style={{ ...MID, gap: 30 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, opacity: 0.5 }}>
            <Chip text="Video 13 · loose text" color={colors.line} size={26} />
            <div style={{ padding: '18px 24px', borderRadius: 14, border: `3px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 26 }}>billing - The customer was charged twice.</div>
          </div>
          <Arrow size={56} />
          <Pop at={structured}>
            <CodePane file="SCHEMA" lines={AI_PY.slice(10, 21)} width={620} size={22} every={1} at={structured} />
          </Pop>
        </div>
        <Pop at={shape}>
          <BookingForm width={1000} values={{ name: 'name', date: 'date', time: 'time', party: 'party_size' }} suggested tags={['Mock-up', 'Four keys → four fields']} />
        </Pop>
      </Phase>
      <Phase from={paste} style={{ ...MID, flexDirection: 'row', gap: 40 }}>
        <EmailCard from="sam.lee@example.com" when="Mon 2 Nov" body={SAM_EMAIL} width={520} size={30} />
        <Arrow size={56} color={ROSE} />
        <ModelCore size={150} />
        <Arrow size={56} color={ROSE} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, opacity: ramp(frame, back, 8) }}>
          <Terminal title="Model answer" lines={SAM_JSON.map((t, i) => ({ t, at: back + i * 4, color: i === 0 || i === SAM_JSON.length - 1 ? colors.muted : colors.text }))} width={560} size={28} />
          <Tag text={EXAMPLE} style={{ alignSelf: 'flex-start' }} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 7 · Step 4: plan for failure. Timeout, retry, finished check, return None → empty form. */
export const S07: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const fails = [beat(scene, 'Models can be'), beat(scene, 'the network can'), beat(scene, 'and an answer')];
  const timeout = beat(scene, 'So we set');
  const finished = beat(scene, 'We check that');
  const wrong = beat(scene, 'And if anything');
  const never = beat(scene, 'The app is');
  const icons = ['Slow', 'Network drops', 'Cut off'];
  const clientLine = [AI_PY[3]];
  return (
    <Backdrop>
      <Header kicker="STEP 4" title="Plan for failure" />
      <Phase from={0} to={wrong + 30} style={{ ...MID, gap: 30 }}>
        <div style={{ display: 'flex', gap: 30 }}>
          {icons.map((t, i) => <Pop key={t} at={fails[i]}><Chip text={t} color={colors.warning} size={36} /></Pop>)}
        </div>
        <Pop at={timeout}><CodePane file="ai.py" lines={clientLine} width={1500} size={26} hl={[0]} hlAt={timeout + 6} at={timeout} /></Pop>
        <Pop at={finished}><CodePane file="ai.py · prefill()" lines={PREFILL.slice(PREFILL_HL.stop, PREFILL.length)} width={1500} size={26} every={1} hl={[0, PREFILL_HL.except - PREFILL_HL.stop, PREFILL_HL.none - PREFILL_HL.stop]} hlAt={[finished, wrong, wrong + 6]} at={finished} /></Pop>
      </Phase>
      <Phase from={wrong + 30} style={{ ...MID, gap: 34 }}>
        <BookingForm width={1000} button={0} note="No suggestion · type as usual" />
        <div style={{ opacity: ramp(frame, never, 10) }}>
          <Big size={60} color={colors.success}>Never worse than yesterday</Big>
        </div>
      </Phase>
      <RailBottom active={4} />
    </Backdrop>
  );
};
