import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { LockIcon } from '../v09/Parts';
import { Arrow, Phase, Pop } from '../v11/Parts';
import { Label, Pane } from '../vMCP/Parts';
import { CLAUDE_MD, INIT_DRAFT, SETTINGS } from './code';
import { Bubble, CARD_FRAMES, CC, CCTerm, ChapterCard, ContextBar, FileCard, Header, MID, mk, REAL, REAL_FILE, SetupTree, SRC } from './Parts';

/** A document that scrolls from top to bottom between two frames (for the /init draft). */
const ScrollDoc: React.FC<{ title: string; lines: string[]; from: number; to: number; height?: number; width?: number; size?: number; tag?: string; strike?: { lines: number[]; at: number } }> = ({
  title,
  lines,
  from,
  to,
  height = 640,
  width = 900,
  size = 18,
  tag,
  strike,
}) => {
  const frame = useCurrentFrame();
  const lh = size * 1.45;
  const travel = Math.max(0, lines.length * lh + 24 - height);
  const y = interpolate(frame, [from, to], [0, -travel], clamp);
  return (
    <div style={{ width, borderRadius: 16, background: '#0A0F22', border: `3px solid ${colors.line}`, overflow: 'hidden' }}>
      <div style={{ display: 'flex', padding: '8px 18px', background: '#141A2E', fontSize: 20, fontWeight: 700, color: colors.muted, fontFamily: fonts.mono }}>
        <span>{title}</span>
        {tag ? <span style={{ marginLeft: 'auto', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: 16, fontFamily: fonts.sans }}>{tag}</span> : null}
      </div>
      <div style={{ height, overflow: 'hidden', position: 'relative' }}>
        <div style={{ padding: '12px 18px', fontFamily: fonts.mono, fontSize: size, lineHeight: 1.45, translate: `0px ${y}px`, fontVariantLigatures: 'none' }}>
          {lines.map((l, i) => {
            const s = strike && strike.lines.includes(i) ? ramp(frame, strike.at + (i - strike.lines[0]) * 1.5, 6) : 0;
            return (
              <div key={i} style={{ display: 'flex', whiteSpace: 'nowrap', overflow: 'hidden', opacity: 1 - 0.55 * s, position: 'relative' }}>
                <span style={{ width: size * 2.2, color: colors.muted, opacity: 0.6, flexShrink: 0 }}>{i + 1}</span>
                <span style={{ color: l.startsWith('#') ? CC : colors.text }}>{l || ' '}</span>
                {s > 0 ? <div style={{ position: 'absolute', left: size * 2.2, width: `${s * 100}%`, top: '50%', height: 3, background: colors.warning }} /> : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** Scene 11 · Chapter 2. Every session starts fresh, so you'd repeat yourself. Or write it down once. */
export const S11: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const fresh = b('Every session starts');
  const remember = b("Claude doesn't remember");
  const every = b("You'd have to");
  const once = b('Or you write');
  const frame = useCurrentFrame();
  const slide = ramp(frame, once, 16);
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={2} title="CLAUDE.md + permissions" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 30, gap: 40 }}>
        <Pop at={CARD_FRAMES}><Header kicker="THE PROBLEM" title="Every session starts fresh" /></Pop>
        <div style={{ display: 'flex', gap: 40 }}>
          {['Monday', 'Tuesday', 'Wednesday'].map((d, i) => (
            <Pop key={d} at={Math.max(CARD_FRAMES, fresh) + i * 6}>
              <div style={{ width: 460, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: colors.muted }}>{`Session · ${d}`}</div>
                <div style={{ height: 230, borderRadius: 18, border: `3px dashed ${colors.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <span style={{ fontSize: 24, color: colors.muted, fontWeight: 700 }}>empty context</span>
                  <Pop at={Math.max(remember, CARD_FRAMES) + 10 + i * 8} style={{ position: 'absolute', top: 150, right: -16 }}>
                    <div style={{ padding: '14px 20px', background: colors.human, color: colors.bg, fontSize: 28, fontWeight: 800, rotate: `${4 - i * 3}deg`, boxShadow: '0 10px 30px rgba(0,0,0,0.4)', opacity: 1 - 0.6 * slide }}>Test command?</div>
                  </Pop>
                </div>
              </div>
            </Pop>
          ))}
        </div>
        <Pop at={every}><div style={{ fontSize: 34, fontWeight: 700, color: colors.muted, opacity: 1 - slide }}>…tell it every time?</div></Pop>
        <div style={{ position: 'absolute', bottom: 70, width: 1460, left: 230 + (1 - slide) * -900, opacity: slide, display: 'flex', justifyContent: 'center' }}>
          <FileCard name="CLAUDE.md" color={CC} glow size={40} note="Written once · read by every session" style={{ width: 1460, justifyContent: 'center' }} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 12 · CLAUDE.md lives in the root, is loaded every session; /init writes a first draft. */
export const S12: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const file = b('CLAUDE.md is a');
  const loads = b('Claude Code loads');
  const init = b('Type slash init,');
  return (
    <Backdrop>
      <Header kicker="CLAUDE.md" title="Loaded every session" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center', width: 640 }}>
          <Pop at={file}>
            <Card width={560} style={{ display: 'flex', flexDirection: 'column', gap: 12, fontFamily: fonts.mono, fontSize: 28 }}>
              <div style={{ color: colors.muted }}>matter-tracker/</div>
              <FileCard name="CLAUDE.md" color={CC} glow size={28} style={{ marginLeft: 30 }} />
              <div style={{ marginLeft: 30, color: colors.muted }}>app.py · matters_server.py · evals/</div>
            </Card>
          </Pop>
          <Pop at={loads} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ fontSize: 60, color: CC, fontWeight: 800, lineHeight: 0.8 }}>↓</div>
            <div style={{ width: 520, padding: '18px 22px', borderRadius: 18, border: `3px solid ${colors.ai}`, background: `${colors.ai}14`, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: colors.muted, letterSpacing: '0.1em' }}>CONTEXT</div>
              <div style={{ padding: '8px 14px', borderRadius: 10, background: `${CC}40`, fontFamily: fonts.mono, fontSize: 24 }}>CLAUDE.md</div>
              <div style={{ padding: '8px 14px', borderRadius: 10, background: `${colors.human}26`, fontSize: 24 }}>your request…</div>
            </div>
            <Chip text="Loaded at the start of every session" color={CC} size={26} />
          </Pop>
        </div>
        <Pop at={init} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <CCTerm width={980} size={24} tag={REAL} hideStatus lines={[{ t: '/init', at: init + 2, kind: 'you' }, { t: 'Write(CLAUDE.md)', at: init + 14, kind: 'tool' }, { t: 'Wrote 46 lines to CLAUDE.md', at: init + 22, kind: 'out' }]} />
          <Pop at={init + 24}><ScrollDoc title="CLAUDE.md · first draft from /init" tag={REAL} lines={INIT_DRAFT} from={init + 30} to={scene.durationInFrames - 20} height={470} width={980} size={19} /></Pop>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 13 · Cut the draft down: 46 → 15 lines. Commands and rules; each rule lights as it's read. */
export const S13: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const cut = b('Then cut it');
  const arch = b('most of it described');
  const head = b("What it can't guess");
  const ours = b('Ours is fifteen');
  const test = b('The test command,');
  const warn = b('and a warning');
  const never = b('Never edit matters');
  const keep = b('Keep tool descriptions');
  const every = b('And every tool');
  const archLines = Array.from({ length: 12 }, (_, i) => 26 + i);
  return (
    <Backdrop>
      <Header kicker="CUT IT DOWN" title="What only you know" />
      <Phase from={0} to={ours} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <Pop at={cut}>
          <ScrollDoc title="/init draft" tag={REAL} lines={INIT_DRAFT} from={1e9} to={1e9 + 1} height={720} width={1100} size={15.5} strike={{ lines: archLines, at: arch + 6 }} />
        </Pop>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start', width: 560 }}>
          <Label text="46 lines" at={cut} color={colors.muted} size={40} />
          <Label text="Architecture: Claude can read it from the code" at={arch} color={colors.warning} size={26} />
          <Label text="Keep: the exact commands" at={head + 6} color={CC} size={30} />
          <Label text="Keep: the rules" at={head + 18} color={CC} size={30} />
        </div>
      </Phase>
      <Phase from={ours} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <SetupTree shown={[ours + 6, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9]} hot={[0]} width={520} size={26} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
          <Pane
            file="CLAUDE.md"
            tag={REAL_FILE}
            lines={CLAUDE_MD}
            size={19}
            width={1250}
            color={CC}
            marks={[mk([6], test), mk([7], warn, colors.human), mk([11], never, colors.warning), mk([12], keep), mk([13], every)]}
          />
          <Label text="46 → 15 lines" at={ours} color={CC} size={34} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 14 · Keep it short: under 200 lines; wrong twice, add a line; move long sections out. */
export const S14: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const short = b('Keep it short.');
  const guide = b("Anthropic's guidance is");
  const every = b('because every line');
  const rule = b('A good rule:');
  const long = b('When a section');
  const rules = b('in a rules');
  const skill = b('or into a');
  return (
    <Backdrop>
      <Header kicker="KEEP IT SHORT" title="Every line, every request" />
      <Phase from={0} style={{ ...MID, gap: 46 }}>
        <Pop at={short}>
          <ContextBar
            width={1500}
            title="Every request's context"
            segs={[
              { label: 'CLAUDE.md', color: CC, size: 12, at: short },
              { label: '+ more', color: CC, size: 10, at: guide },
              { label: '+ more…', color: colors.warning, size: 22, at: every },
              { label: 'your actual task', color: colors.human, size: 25, at: every + 14 },
            ]}
          />
        </Pop>
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <Pop at={guide} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
            <Chip text="Under 200 lines" color={CC} size={44} />
            <SourceTag text={SRC.memory} />
          </Pop>
          <Pop at={rule}>
            <div style={{ padding: '22px 30px', background: colors.human, color: colors.bg, fontSize: 38, fontWeight: 800, rotate: '-3deg', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>Wrong twice? Add a line.</div>
          </Pop>
        </div>
        <Pop at={long} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <FileCard name="CLAUDE.md · a long section" size={28} />
          <Arrow size={50} />
          <Pop at={rules}><FileCard name=".claude/rules/" color={CC} size={28} /></Pop>
          <Pop at={skill} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <span style={{ fontSize: 30, color: colors.muted, fontWeight: 700 }}>or</span>
            <FileCard name="a skill" color={CC} size={28} note="Chapter 4" />
          </Pop>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 15 · More places for instructions: home CLAUDE.md, CLAUDE.local.md, auto memory. */
export const S15: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const home = b('A CLAUDE.md in');
  const local = b('A CLAUDE dot');
  const memory = b('And Claude Code keeps');
  const cards: [string, string, string, number][] = [
    ['~/.claude/CLAUDE.md', 'All your projects', CC, home],
    ['CLAUDE.local.md', "Just you · not committed", colors.human, local],
    ['MEMORY.md', "Claude's own notes · auto memory", colors.ai, memory],
  ];
  return (
    <Backdrop>
      <Header kicker="MORE PLACES" title="Where instructions live" />
      <Phase from={0} style={{ ...MID, gap: 50 }}>
        <div style={{ display: 'flex', gap: 34 }}>
          {cards.map(([f, n, c, at]) => (
            <Pop key={f} at={at}>
              <Card width={540} color={c} style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', minHeight: 260, justifyContent: 'center' }}>
                <FileCard name={f} color={c} size={28} glow />
                <div style={{ fontSize: 32, fontWeight: 800, textAlign: 'center' }}>{n}</div>
              </Card>
            </Pop>
          ))}
        </div>
        <Pop at={memory + 20} style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Chip text="Also reads AGENTS.md if there's no CLAUDE.md" color={colors.line} size={28} />
          <SourceTag text={SRC.memory} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 16 · CLAUDE.md is a request, not a rule. */
export const S16: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const limit = b('One important limit.');
  const request = b('CLAUDE.md is a');
  const usually = b('The model reads');
  const isnt = b("But usually isn't");
  const enforce = b('For anything that');
  const perms = b("That's permissions, and");
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      <Header kicker="ONE LIMIT" title="A request, not a rule" color={colors.warning} />
      <Phase from={0} style={{ ...MID, gap: 50 }}>
        <div style={{ display: 'flex', gap: 100, alignItems: 'center' }}>
          <Pop at={limit} style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
            <Pop at={request}><Bubble text="Request" color={colors.ai} size={44} /></Pop>
            <Card width={700} color={colors.ai} style={{ fontFamily: fonts.mono, fontSize: 30 }}>
              <div style={{ color: CC, fontSize: 24 }}>CLAUDE.md</div>
              <div>- `matters.json` … Never edit it.</div>
            </Card>
            <Pop at={usually} style={{ display: 'flex', gap: 14 }}>
              <Chip text="Usually followed" color={colors.success} size={28} />
              <Pop at={isnt}><Chip text="≠ always" color={colors.warning} size={28} /></Pop>
            </Pop>
          </Pop>
          <Pop at={enforce} style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
            <div style={{ scale: String(1 + 0.15 * (1 - ramp(frame, enforce, 12))) }}><LockIcon size={220} color={colors.human} /></div>
            <div style={{ fontSize: 56, fontWeight: 800, color: colors.human }}>Rule</div>
            <Pop at={perms} style={{ display: 'flex', gap: 14 }}>
              <Chip text="Permissions" color={colors.human} size={30} />
              <Chip text="Hooks" color={colors.human} size={30} />
            </Pop>
          </Pop>
        </div>
        <Pop at={perms + 10}><div style={{ fontSize: 44, fontWeight: 800 }}>CLAUDE.md <span style={{ color: colors.ai }}>asks</span>. Permissions and hooks <span style={{ color: colors.human }}>enforce</span>.</div></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 17 · Permissions in .claude/settings.json: allow, ask, deny. */
export const S17: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const live = b('Permissions live in');
  const allow = b('Allow runs without');
  const ask = b('Ask always asks:');
  const deny = b('And deny is');
  const wins = b('If a rule');
  return (
    <Backdrop>
      <Header kicker="PERMISSIONS" title=".claude/settings.json" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
          <SetupTree shown={[0, live, live + 8, 1e9, 1e9, 1e9, 1e9]} hot={[2]} width={480} size={24} />
          <Label text="Committed · shared with the team" at={live + 14} color={CC} size={26} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
          <Pane
            file=".claude/settings.json"
            tag={REAL_FILE}
            lines={SETTINGS}
            from={0}
            to={16}
            size={27}
            width={1060}
            at={live}
            color={CC}
            marks={[mk([2, 3, 4, 5], allow, colors.success), mk([6, 7, 8, 9], ask, colors.human), mk([10, 11, 12, 13], deny, colors.warning)]}
          />
          <div style={{ display: 'flex', gap: 16 }}>
            <Label text="allow: free tests, formatter" at={allow + 10} color={colors.success} size={26} />
            <Label text="ask: costs money" at={ask + 10} color={colors.human} size={26} />
            <Label text="deny: secrets, git push" at={deny + 10} color={colors.warning} size={26} />
          </div>
          <Label text="Order: deny → ask → allow · deny wins" at={wins} color={colors.warning} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 18 · Three settings files; /permissions shows them all. */
export const S18: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const personal = b('Your personal approvals,');
  const saved = b('are saved in');
  const home = b("There's also a");
  const cmd = b('Type slash permissions');
  const files: [string, string, string, number][] = [
    ['~/.claude/settings.json', 'You, everywhere', colors.muted, home],
    ['.claude/settings.json', 'Team, committed', CC, 0],
    ['.claude/settings.local.json', 'You, this project · not committed', colors.human, saved],
  ];
  return (
    <Backdrop>
      <Header kicker="SETTINGS FILES" title="Three levels" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 70 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {files.map(([f, n, c, at]) => (
            <Pop key={f} at={at} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <FileCard name={f} color={c} size={30} style={{ width: 660 }} glow={c === colors.human} />
              <span style={{ fontSize: 30, fontWeight: 800, color: c === colors.muted ? colors.text : c, whiteSpace: 'nowrap' }}>{n}</span>
            </Pop>
          ))}
          <Pop at={personal}><Chip text={'"Yes, and don\'t ask again" → settings.local.json'} color={colors.human} size={26} /></Pop>
        </div>
        <Pop at={cmd} style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <CCTerm width={560} size={30} hideStatus lines={[{ t: '/permissions', at: cmd + 2, kind: 'you' }, { t: 'Allow · Ask · Deny', at: cmd + 14, kind: 'out' }]} />
          <Tag text="All the rules in one place" style={{ fontSize: 18 }} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};
