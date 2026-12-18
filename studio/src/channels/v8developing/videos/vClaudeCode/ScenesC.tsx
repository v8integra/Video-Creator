import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark, CrossMark } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Chip } from '../v07/Roadmap';
import { LockIcon } from '../v09/Parts';
import { Phase, Pop } from '../v11/Parts';
import { Label, Num, Pane } from '../vMCP/Parts';
import { Coin, Shell } from '../vEvals/Parts';
import { BUILD_DENIED, BUILD_LINE, BUILD_STEPS, DIFF, OKAFOR_CHECK, PLAN, PLAN_FREE, PLAN_PAID, PLAN_PROMPT, PLAN_READS, SERVER, SKILL } from './code';
import { CARD_FRAMES, CC, CCTerm, ChapterCard, ContextBar, FileCard, Header, MID, mk, REAL, REAL_FILE, SetupTree, SRC } from './Parts';
import { SourceTag } from '../../components/Stats';

const DOC = SERVER.findIndex((l) => l.includes('Find open matters'));

/** The plan card: the three real steps, each tagged with its file. */
const PlanCard: React.FC<{ ats: number[]; free?: number; paid?: number; width?: number; size?: number; note?: { at: number; text: string } }> = ({ ats, free = 1e9, paid = 1e9, width = 1500, size = 27, note }) => (
  <div style={{ position: 'relative', width, padding: '24px 30px', borderRadius: 22, background: '#0E1222', border: `3px solid #5EEAD4`, display: 'flex', flexDirection: 'column', gap: 18 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '0.12em', color: '#5EEAD4' }}>THE PLAN</span>
      <Tag text={`${REAL} · trimmed`} style={{ marginLeft: 'auto', fontSize: 15, padding: '2px 10px' }} />
    </div>
    {PLAN.map((p, i) => (
      <Pop key={p.file} at={ats[i]} style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
        <Num n={i + 1} color={CC} size={size * 1.5} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontFamily: fonts.mono, fontSize: size * 0.9, color: CC, fontWeight: 600 }}>{p.file}</span>
          <span style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>{p.text}</span>
          <span style={{ fontSize: size * 0.8, color: colors.muted, lineHeight: 1.3 }}>{p.more}</span>
        </div>
      </Pop>
    ))}
    <div style={{ display: 'flex', gap: 18 }}>
      <Pop at={free} style={{ flex: 1 }}><div style={{ padding: '10px 16px', borderRadius: 12, border: `2px solid ${colors.success}`, fontSize: size * 0.78, lineHeight: 1.3 }}>{PLAN_FREE}</div></Pop>
      <Pop at={paid} style={{ flex: 1 }}><div style={{ padding: '10px 16px', borderRadius: 12, border: `2px solid ${colors.human}`, fontSize: size * 0.78, lineHeight: 1.3 }}>{PLAN_PAID}</div></Pop>
    </div>
    {note ? (
      <Pop at={note.at} style={{ position: 'absolute', right: -70, top: -60 }}>
        <div style={{ padding: '12px 18px', background: colors.human, color: colors.bg, fontSize: 26, fontWeight: 800, rotate: '4deg', boxShadow: '0 10px 30px rgba(0,0,0,0.4)', maxWidth: 360 }}>{note.text}</div>
      </Pop>
    ) : null}
  </div>
);

/** Scene 19 · Chapter 3. The real bug: the docstring says "open matters"; the code doesn't check. */
export const S19: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const evals = b('In the evals');
  const says = b('says it finds');
  const code = b('But the code');
  const data = b("The data doesn't");
  const trusts = b('The agent trusts');
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={3} title="Plan mode: a real bug" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 30, gap: 30 }}>
        <Pop at={CARD_FRAMES}><Header kicker="THE BUG" title="The description isn't true" color={colors.warning} /></Pop>
        <Pane
          file="matters_server.py"
          tag={REAL_FILE}
          lines={SERVER}
          from={DOC - 2}
          to={DOC + 7}
          size={30}
          width={1400}
          at={CARD_FRAMES}
          marks={[mk([DOC], says, colors.human), mk([DOC + 2, DOC + 3, DOC + 4, DOC + 5], code, colors.warning)]}
        />
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Label text="No status check" at={code + 10} color={colors.warning} size={30} />
          <Label text="The data has no status at all" at={data} color={colors.warning} size={30} />
          <Pop at={Math.max(evals, CARD_FRAMES) + 10}>
            <div style={{ padding: '10px 18px', borderRadius: 12, border: `2px solid #38BDF8`, fontSize: 24, maxWidth: 520 }}>
              <span style={{ color: '#38BDF8', fontWeight: 800 }}>Evals special · judge: </span>…no information on open status…
            </div>
          </Pop>
        </div>
        <Label text="The agent trusts the description" at={trusts} color={colors.human} size={32} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 20 · Plan first: Shift+Tab to plan mode, describe the goal; it can read, not edit. */
export const S20: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const touches = b('This change touches');
  const plan = b("That's when you");
  const press = b('Press Shift Tab');
  const goal = b('and describe the');
  const inPlan = b('In plan mode,');
  const cant = b("but it can't");
  const parts = ['the data', 'the server', 'the tests', 'the evals'];
  return (
    <Backdrop>
      <Header kicker="PLAN FIRST" title="A change that touches four things" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          {parts.map((p, i) => <Label key={p} text={p} at={touches + 6 + i * 6} color={CC} size={28} />)}
          <Label text="→ plan first" at={plan} color={'#5EEAD4'} size={30} />
        </div>
        <Pop at={press}>
          <CCTerm
            width={1600}
            size={23}
            tag={REAL}
            mode={[{ m: 'manual', at: 0 }, { m: 'edits', at: press + 8 }, { m: 'plan', at: press + 18 }]}
            lines={[
              { t: PLAN_PROMPT, at: goal, kind: 'you', wrap: true },
              ...PLAN_READS.slice(0, 6).map((f, i) => ({ t: `Read(${f})`, at: inPlan + i * 5, kind: 'tool' as const })),
              { t: `… 9 files read`, at: inPlan + 32, kind: 'out' },
            ]}
          />
        </Pop>
        <Pop at={cant} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 22px', borderRadius: 14, border: `3px dashed ${colors.muted}`, opacity: 0.6, fontFamily: fonts.mono, fontSize: 30 }}>
            <LockIcon size={44} color={colors.muted} /> Edit
          </div>
          <Chip text="Not in plan mode" color={colors.muted} size={28} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 21 · The real plan: three changes, free checks, and a paid eval it would ask about. */
export const S21: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const steps = [b('In the server,'), b('In the test'), b('And a new')];
  const live = b('so the live');
  const only = b('It only passes');
  const split = b('It even split');
  return (
    <Backdrop>
      <Header kicker="PLAN MODE" title="Here's the plan it came back with" />
      <Phase from={0} style={{ ...MID, gap: 22 }}>
        <PlanCard ats={steps} free={split} paid={split + 12} width={1640} size={28} />
        <div style={{ display: 'flex', gap: 16 }}>
          <Label text="Live data: no status → still open" at={live} color={colors.success} size={26} />
          <Label text="Closed matter hidden, or 2 Okafor matches" at={only} color={colors.human} size={26} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 22 · Review the plan like code: the cheapest moment to change your mind. */
export const S22: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const read = b('Read the plan');
  const cheap = b("It's the cheapest");
  const idea = b("It's the idea");
  const off = b("If something's off,");
  const bar = (label: string, w: number, c: string, at: number) => (
    <Pop at={at} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ width: 300, fontSize: 28, fontWeight: 700, textAlign: 'right' }}>{label}</div>
      <div style={{ width: w * ramp(frame, at, 16), height: 46, borderRadius: 10, background: c }} />
    </Pop>
  );
  return (
    <Backdrop>
      <Header kicker="REVIEW THE PLAN" title="Before any code exists" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <Pop at={read}><PlanCard ats={[0, 0, 0]} width={900} size={22} note={{ at: read + 20, text: '✎ Why at the end of the list?' }} /></Pop>
          <Pop at={read + 20} style={{ position: 'absolute', left: 20, bottom: -50 }}><Tag text="Example review note" style={{ fontSize: 16 }} /></Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {bar('Fix in the plan', 40, colors.success, cheap)}
          <Pop at={cheap} style={{ marginLeft: 318, fontSize: 26, color: colors.success, fontWeight: 800, marginTop: -16 }}>10 seconds</Pop>
          {bar('Fix after 20 files', 520, colors.warning, cheap + 16)}
          <Pop at={cheap + 16} style={{ marginLeft: 318, fontSize: 26, color: colors.warning, fontWeight: 800, marginTop: -16 }}>an hour</Pop>
          <Label text="See: Plan Before You Prompt" at={idea} color={CC} size={28} />
          <Label text="Say so → Claude revises the plan" at={off} color={'#5EEAD4'} size={28} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 23 · Approve: three edits, the formatter, the tests; the unlisted commands didn't run. */
export const S23: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const go = b('Approve it, and');
  const work = b('three edits, the');
  const four = b('Four passed.');
  const tried = b('Then it tried');
  const weren = b("Those commands weren't");
  const told = b('and it told');
  const job = b("That's permissions doing");
  const never = b('And it never');
  const hook = b('and if it');
  const stepAt = [work, work + 8, work + 16, four - 24, four - 8];
  return (
    <Backdrop>
      <Header kicker="APPROVED" title="Claude goes to work" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 40, alignItems: 'flex-start', paddingTop: 30 }}>
        <Pop at={go}>
          <CCTerm
            width={1150}
            size={22}
            tag={REAL}
            mode={[{ m: 'plan', at: 0 }, { m: 'edits', at: go + 10 }]}
            lines={[
              ...BUILD_STEPS.flatMap((s, i) => {
                const l = [{ t: s.t.startsWith('Edit') ? s.t.replace('Edit ', 'Edit(') + ')' : `Bash(${s.t})`, at: stepAt[i], kind: 'tool' as const }];
                if ('out' in s) l.push({ t: s.out, at: stepAt[i] + 8, kind: (i === 4 ? 'ok' : 'out') as 'tool' });
                return l;
              }),
              ...BUILD_DENIED.map((t, i) => ({ t: `Bash(${t})`, at: tried + i * 6, kind: 'tool' as const })),
              { t: 'Not on the allow list · not run', at: weren, kind: 'bad' },
              { t: BUILD_LINE, at: told, kind: 'say', wrap: true, glow: { at: told + 6, color: colors.human } },
            ]}
          />
        </Pop>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center', width: 520 }}>
          <Label text="4 passed" at={four} color={colors.success} size={36} />
          <Label text="Told us, instead of claiming a pass" at={told + 10} color={colors.human} size={24} />
          <Label text="Permissions doing their job" at={job} color={CC} size={28} />
          <Pop at={never} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <FileCard name="matters.json" size={30} lock />
            <Chip text="untouched" color={colors.success} size={28} />
          </Pop>
          <Label text="If it had tried: the protect hook" at={hook} color={colors.warning} size={24} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 24 · Review the diff like a pull request; we ran the check it couldn't. */
export const S24: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const review = b('Then review the');
  const two = b('Two lines changed');
  const one = b('one closed matter');
  const cse = b('and one new');
  const ran = b('We ran the');
  const okafor = b('searching for Okafor');
  const own = b('You still own');
  const glowAt = [two, two, two, two, one, one, cse, cse];
  return (
    <Backdrop>
      <Header kicker="REVIEW THE DIFF" title="Like a teammate's pull request" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <Pop at={review}>
          <div style={{ width: 1700, borderRadius: 16, background: '#0A0F22', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
            <div style={{ display: 'flex', padding: '8px 18px', background: '#141A2E', fontSize: 20, fontWeight: 700, color: colors.muted }}>
              <span>git diff</span>
              <span style={{ marginLeft: 'auto', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: 16 }}>{`${REAL} · trimmed`}</span>
            </div>
            <div style={{ padding: '12px 18px', fontFamily: fonts.mono, fontSize: 21, lineHeight: 1.55, fontVariantLigatures: 'none' }}>
              {DIFF.map((d, i) => (
                <Pop key={i} at={glowAt[i]}>
                  <div style={{ whiteSpace: 'pre', overflow: 'hidden', textOverflow: 'ellipsis', color: d.c === 'file' ? CC : d.c === 'add' ? colors.success : colors.warning, fontWeight: d.c === 'file' ? 700 : 400, marginTop: d.c === 'file' && i ? 8 : 0 }}>{d.t}</div>
                </Pop>
              ))}
            </div>
          </div>
        </Pop>
        <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <Pop at={ran}>
            <Shell width={1150} size={22} title="Our check (fixture)" tag={REAL} lines={[{ t: ">>> search_matters('okafor')", at: ran + 4 }, { t: OKAFOR_CHECK, at: okafor, color: colors.success, glow: { at: okafor + 6, color: colors.success } }]} />
          </Pop>
          <Pop at={okafor + 10} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Chip text="The will ✓" color={colors.success} size={26} />
            <Chip text="Closed purchase: hidden" color={colors.muted} size={26} />
          </Pop>
        </div>
        <Pop at={own}><div style={{ fontSize: 46, fontWeight: 800 }}>Claude did the typing. <span style={{ color: colors.human }}>You still own the change.</span></div></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 25 · Chapter 4. Sometimes-instructions: in CLAUDE.md they always cost context; a skill costs almost nothing until used. */
export const S25: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const some = b('Some instructions you');
  const md = b('Put that in');
  const skill = b('Put it in a');
  const used = b("until it's used.");
  const t0 = Math.max(CARD_FRAMES, some);
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={4} title="Skills" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 30, gap: 60 }}>
        <Pop at={CARD_FRAMES}><Header kicker="SKILLS" title="Instructions you need only sometimes" /></Pop>
        <Pop at={t0}><Chip text="How to run the evals and read the results" color={colors.human} size={32} /></Pop>
        <Pop at={Math.max(md, t0)}>
          <ContextBar width={1500} title="In CLAUDE.md · every request" segs={[{ label: 'eval instructions', color: colors.warning, size: 35, at: Math.max(md, t0) + 4 }, { label: 'your task', color: colors.human, size: 30, at: Math.max(md, t0) + 4 }]} />
        </Pop>
        <Pop at={skill}>
          <ContextBar width={1500} title="In a skill · until it's used" segs={[{ label: '', color: CC, size: 2, at: skill + 4 }, { label: 'eval instructions (loaded)', color: CC, size: 33, at: used + 6 }, { label: 'your task', color: colors.human, size: 30, at: skill + 4 }]} />
        </Pop>
        <Label text="One line until it's used" at={skill + 10} color={CC} size={30} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 26 · A skill = a folder with SKILL.md: description always visible, body loaded when used. */
export const S26: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const folder = b('A skill is');
  const top = b('The top has');
  const body = b('The body has');
  const sees = b('Claude sees every');
  const match = b('when a request');
  const you = b('You can also');
  return (
    <Backdrop>
      <Header kicker="SKILLS" title="A folder with SKILL.md" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 50 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
          <SetupTree shown={[0, 0, 0, 1e9, folder + 6, 1e9, 1e9]} hot={[4]} width={560} size={24} />
          <Pop at={you}><CCTerm width={560} size={30} hideStatus lines={[{ t: '/run-evals', at: you + 4, kind: 'you' }]} /></Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Pop at={top}>
            <Pane file="SKILL.md · frontmatter" tag={REAL_FILE} lines={SKILL} from={0} to={5} size={25} width={1060} color={CC} marks={[mk([1], top + 6)]} />
          </Pop>
          <Label text="Always visible: the description" at={sees} color={CC} size={28} />
          <Pop at={body}>
            <Pane file="SKILL.md · body" lines={SKILL} from={5} to={12} size={20} width={1060} dim={{ lines: [6, 7, 8, 9, 10, 11], until: match }} />
          </Pop>
          <Label text="Loaded when a request matches" at={match} color={colors.ai} size={28} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 27 · Our /run-evals skill, step by step; $ARGUMENTS = runs per case. */
export const S27: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const ours = b("Here's ours: run");
  const s1 = b('Step one: run');
  const def = b('or one by');
  const s2 = b('If everything passed,');
  const s3 = b('If not, hand');
  const s4 = b("And don't change");
  return (
    <Backdrop>
      <Header kicker="OUR SKILL" title="/run-evals" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <Pane
          file=".claude/skills/run-evals/SKILL.md"
          tag={REAL_FILE}
          lines={SKILL}
          size={25}
          width={1760}
          at={ours}
          color={CC}
          marks={[mk([8], s1), mk([9], s2, colors.success), mk([10], s3, colors.ai), mk([11], s4, colors.human)]}
        />
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="$ARGUMENTS: /run-evals 3 → 3 runs per case" at={s1 + 10} color={CC} size={28} mono />
          <Label text="No number → 1" at={def} color={colors.muted} size={28} />
          <Label text="Failures → the reviewer (chapter 6)" at={s3 + 6} color={colors.ai} size={28} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 28 · disable-model-invocation: true. It costs money, so only you can start it. */
export const S28: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const line = b('One line at');
  const costs = b('The eval costs');
  const only = b('Only you can');
  const more = b('Skills can do');
  const start = b('But a few');
  return (
    <Backdrop>
      <Header kicker="ONE LINE" title="Only you can start it" />
      <Phase from={0} style={{ ...MID, gap: 36 }}>
        <div style={{ flexShrink: 0 }}><Pane file="SKILL.md" tag={REAL_FILE} lines={SKILL} from={0} to={5} size={30} width={1640} at={line} color={CC} marks={[mk([2], line + 8, colors.human)]} /></div>
        <Pop at={costs} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Coin size={90} />
          <div style={{ fontSize: 44, fontWeight: 800 }}>Costs money → <span style={{ color: colors.human }}>only you</span> can start it</div>
        </Pop>
        <Pop at={only} style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, fontWeight: 700 }}><CrossMark size={40} /> Claude decides</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, fontWeight: 700, fontFamily: fonts.mono }}><CheckMark size={40} /> you type /run-evals</div>
        </Pop>
        <Pop at={more} style={{ display: 'flex', gap: 16, alignItems: 'center', opacity: 0.55 }}>
          <span style={{ fontSize: 26, color: colors.muted, fontWeight: 700 }}>Later:</span>
          <Chip text="Live data" color={colors.muted} size={26} />
          <Chip text="Own context" color={colors.muted} size={26} />
        </Pop>
        <Label text="Start with a few clear steps" at={start} color={CC} size={30} />
        <Pop at={start + 6}><SourceTag text={SRC.skills} /></Pop>
      </Phase>
    </Backdrop>
  );
};

