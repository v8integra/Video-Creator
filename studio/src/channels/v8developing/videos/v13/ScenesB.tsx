import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { Outro } from '../../components/Outro';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Code, Phase, Pop, Tick } from '../v11/Parts';
import { PriceCard, Receipt } from '../v12/Parts';
import { ANSWER, CHECK_OUT, CHECK_PY, ERROR_MSG, PROMPT_FULL, ROUTE, TICKET, VPS } from './code';
import { Big, ClockStrip, CodePane, EXAMPLE, Header, Padlock, SorterPage, SRC, Terminal, VIOLET } from './Parts';
import { Strip } from './ScenesA';

const MID = { top: 120, bottom: 110 } as const;

/** Scene 8 · It works: the page sorts a real-looking ticket. Working once isn't working. */
export const S08: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const back = beat(scene, 'comes back as');
  const real = beat(scene, "That's a real");
  const once = beat(scene, 'But working once');
  return (
    <Backdrop>
      <Header kicker="HOUR 3" title="It works" />
      <Phase from={0} style={{ ...MID, gap: 30 }}>
        <SorterPage ticket={TICKET} typeAt={4} clickAt={back - 12} answer={ANSWER} answerAt={back} width={1200} tag={EXAMPLE} />
        <div style={{ position: 'relative', height: 70, width: 700, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', opacity: ramp(frame, real, 8) * (1 - ramp(frame, once, 8)) }}><Chip text="Works once ✓" color={colors.success} size={40} /></div>
          <div style={{ position: 'absolute', opacity: ramp(frame, once, 8) }}><Chip text="Works every time?" color={colors.human} size={40} /></div>
        </div>
      </Phase>
      <Strip active={3} filled={2} fillAt={real} />
    </Backdrop>
  );
};

const VAGUE = ['Billing.', 'This looks like it could be a billing issue, since the customer mentions…', 'CATEGORY: Billing / Payments\nSUMMARY: double charge'];

/** Scene 9 · A clear prompt (exact categories + one example), then a short answer (max_tokens). */
export const S09: SceneComponent = ({ scene }) => {
  const name = beat(scene, 'Name the exact');
  const vague = beat(scene, 'Vague instructions give');
  const second = beat(scene, 'Second, a short');
  const set = beat(scene, 'Set max tokens');
  const cheaper = beat(scene, 'A short answer');
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      <Header kicker="HOUR 4" title={frame < second ? 'A clear prompt' : 'A short answer'} />
      <Phase from={0} to={second} style={{ ...MID, flexDirection: 'row', gap: 50, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 620 }}>
          <Pop at={vague}><div style={{ fontSize: 30, fontWeight: 800, color: colors.warning }}>Vague prompt</div></Pop>
          {VAGUE.map((v, i) => (
            <Pop key={i} at={vague + 8 + i * 10}><Code lines={v.split('\n')} color={colors.warning} size={i === 1 ? 22 : 26} width={620} /></Pop>
          ))}
          <Pop at={vague + 40}><Tag text="Mock-up · three shapes" /></Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 1000 }}>
          <CodePane file="app.py" lines={PROMPT_FULL} at={4} every={3} hl={[1, 2, 3]} hlAt={name} size={23} width={1000} color={colors.success} />
          {[ANSWER, 'bug - The app crashes when the user uploads a photo.'].map((a, i) => (
            <Pop key={a} at={vague + 30 + i * 10}><Code lines={[a]} color={colors.success} size={24} width={1000} /></Pop>
          ))}
          <Pop at={vague + 50}><Tag text={`${EXAMPLE} · one shape`} /></Pop>
        </div>
      </Phase>
      <Phase from={second} style={{ ...MID, gap: 40 }}>
        <Pop at={set} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
          <Code lines={['max_tokens=100,']} color={VIOLET} size={52} />
        </Pop>
        <div style={{ position: 'relative', width: 1200, height: 90 }}>
          <div style={{ position: 'absolute', left: 0, top: 20, height: 50, width: `${55 * ramp(frame, set + 10, 20)}%`, borderRadius: 12, background: `${colors.ai}66`, border: `3px solid ${colors.ai}` }} />
          <div style={{ position: 'absolute', left: '70%', top: 0, bottom: 0, width: 8, background: colors.warning, borderRadius: 4, opacity: ramp(frame, set, 8) }} />
          <div style={{ position: 'absolute', left: '72%', top: 24, fontSize: 32, fontWeight: 800, color: colors.warning, opacity: ramp(frame, set, 8) }}>hard limit</div>
        </div>
        <div style={{ display: 'flex', gap: 24 }}>
          {['Cheaper', 'Faster', 'Easier to read'].map((t, i) => <Pop key={t} at={cheaper + 8 + i * 10}><Chip text={t} color={VIOLET} size={40} /></Pop>)}
        </div>
        <Tag text="Video 12" />
      </Phase>
      <Strip active={4} filled={3} />
    </Backdrop>
  );
};

/** Scene 10 · Three test examples in check.py: your first eval. */
export const S10: SceneComponent = ({ scene }) => {
  const write = beat(scene, 'Write three tickets');
  const script = beat(scene, 'A small script');
  const eval_ = beat(scene, "That's your first");
  const every = beat(scene, 'Run it every');
  const vary = beat(scene, 'And because answers');
  return (
    <Backdrop>
      <Header kicker="HOUR 4" title="Three test examples" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <div style={{ display: 'flex', gap: 30, alignItems: 'flex-start' }}>
          <CodePane file="check.py" lines={CHECK_PY} at={4} every={2} hl={[3, 4, 5]} hlAt={write} size={20} width={910} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
            <Terminal
              width={790}
              size={16}
              lines={[
                { t: `${VPS} python check.py`, at: script },
                ...CHECK_OUT.map((t, i) => ({ t, at: script + 18 + i * 12, color: colors.success })),
              ]}
            />
            <Pop at={script + 18}><Tag text={EXAMPLE} /></Pop>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <Pop at={eval_} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Chip text="Your first eval" color={VIOLET} size={36} />
            <Tag text="Video 6" />
          </Pop>
          <Pop at={every}><Chip text="Prompt or model change → run check.py" color={colors.human} size={32} /></Pop>
          <Pop at={vary}><Chip text="× 3 runs" color={colors.ai} size={36} /></Pop>
        </div>
      </Phase>
      <Strip active={4} filled={3} fillAt={vary + 20} />
    </Backdrop>
  );
};

/** Scene 11 · The cost: ≈150 in, ≈40 out on Haiku 5.5 list price ≈ $0.035 per 1,000 tickets. */
export const S11: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const prompt = beat(scene, 'Our prompt plus');
  const out = beat(scene, 'and the answer');
  const price = beat(scene, "At Haiku's list");
  const thousand = beat(scene, 'a thousand tickets');
  const five = beat(scene, 'Your first five');
  return (
    <Backdrop>
      <Header kicker="COST" title="What does this cost?" />
      <Phase from={0} style={{ ...MID, gap: 34 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Pop at={prompt}><Box text="Prompt + ticket · ≈ 150 tokens in" color={colors.human} size={32} /></Pop>
          <Pop at={prompt + 10}><Arrow size={44} /></Pop>
          <Pop at={prompt + 10}><ModelCore size={110} /></Pop>
          <Pop at={out}><Arrow size={44} /></Pop>
          <Pop at={out}><Box text="≈ 40 tokens out" color={colors.ai} size={32} fill /></Pop>
        </div>
        <div style={{ display: 'flex', gap: 50, alignItems: 'flex-start' }}>
          <Pop at={price} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
            <PriceCard model="Claude Haiku 5.5" input="$0.10" output="$0.50" note="Prompts up to 100k tokens" width={720} size={36} />
            <SourceTag text={SRC.pricing} />
            <Tag text="Video 12" />
          </Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <Receipt
              title="1,000 TICKETS"
              width={600}
              size={30}
              lines={[
                { l: '150k in × $0.10/1M', v: '$0.015', at: thousand - 10 },
                { l: '40k out × $0.50/1M', v: '$0.020', at: thousand },
              ]}
              total={{ l: 'Total', v: '≈ $0.035', at: thousand + 10, color: '#6D28D9' }}
            />
            <Pop at={five} style={{ width: 600, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 700 }}><span style={{ color: colors.muted }}>$5 of credits</span><span style={{ color: VIOLET }}>barely used</span></div>
              <div style={{ height: 30, borderRadius: 15, background: `${VIOLET}88`, border: `3px solid ${colors.line}`, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${1.5 * ramp(frame, five + 10, 20)}%`, background: colors.bg }} />
              </div>
            </Pop>
          </div>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 12 · Three checks before sharing: key on the server, catch errors, no dev server in production. */
export const S12: SceneComponent = ({ scene }) => {
  const key = beat(scene, 'The key stays');
  const catch_ = beat(scene, 'Catch errors,');
  const flask = beat(scene, "And Flask's built-in");
  const card = (n: number, title: string, color: string, body: React.ReactNode, at: number) => (
    <Pop at={at}>
      <Card color={color} width={520} style={{ display: 'flex', flexDirection: 'column', gap: 18, minHeight: 470 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 34, fontWeight: 800 }}>{`${n} · ${title}`}</span>
          <Tick at={at + 20} size={40} />
        </div>
        {body}
      </Card>
    </Pop>
  );
  return (
    <Backdrop>
      <Header kicker="BEFORE YOU SHARE" title="Three quick checks" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 34, alignItems: 'center' }}>
        {card(
          1,
          'Key on the server',
          colors.human,
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Box text={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>Server <Padlock size={36} /> key</span>} color={colors.success} size={30} />
            <Box text="Browser · anyone can read" color={colors.warning} size={28} />
            <div style={{ fontSize: 24, color: colors.muted }}>Never put the key in the page's code.</div>
          </div>,
          key,
        )}
        {card(
          2,
          'Catch errors',
          colors.ai,
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Code lines={[ROUTE[6].trim(), '    answer = "Sorry, …"']} size={22} color={VIOLET} />
            <div style={{ padding: '12px 16px', borderRadius: 8, background: '#F8FAFC', color: '#0F172A', fontFamily: 'Times New Roman, serif', fontSize: 24 }}>{ERROR_MSG}</div>
            <Tag text="Mock-up" style={{ alignSelf: 'flex-start' }} />
          </div>,
          catch_,
        )}
        {card(
          3,
          'Not the dev server',
          colors.warning,
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 40, fontWeight: 800, fontFamily: fonts.mono }}>flask run</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: colors.warning }}>≠ production</div>
            <SourceTag text={SRC.flask} />
          </div>,
          flask,
        )}
      </Phase>
    </Backdrop>
  );
};

/** Scene 13 · Recap of the afternoon; outro. */
export const S13: SceneComponent = ({ scene }) => {
  const items = ['Get a key,', 'Send one request', 'Put it on', 'Then make it'].map((p) => beat(scene, p));
  const next = beat(scene, 'Next,');
  return (
    <Backdrop>
      <Phase from={0} to={next} style={{ top: 0, gap: 50 }}>
        <Big size={72}>One afternoon</Big>
        <ClockStrip width={1500} filled={4} />
        <div style={{ display: 'flex', gap: 10, width: 1500 }}>
          {['Key · keep it secret', 'One request', 'A page', 'Prompt · short answer · tests'].map((t, i) => (
            <Pop key={t} at={items[i]} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 30, fontWeight: 700 }}>
              {t}
              <Tick at={items[i] + 6} size={34} />
            </Pop>
          ))}
        </div>
      </Phase>
      <Sequence from={next} layout="none">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Outro
            heading="Watch next"
            cards={[
              { title: 'What Companies Actually Want From AI Engineers', comingSoon: true },
              { title: 'Servers vs Tokens: How AI Costs Work Differently', image: 'thumbs/thumb-12.png' },
            ]}
            subscribeLine="Subscribe so you don't miss it"
          />
        </AbsoluteFill>
      </Sequence>
    </Backdrop>
  );
};
