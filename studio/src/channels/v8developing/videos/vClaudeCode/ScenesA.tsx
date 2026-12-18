import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import { CheckMark } from '../../components/Icons';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors, fonts } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Phase, Pop } from '../v11/Parts';
import { Crossed, Label, Msg, Person, TEAL } from '../vMCP/Parts';
import { Shell, Shield } from '../vEvals/Parts';
import { INSTALL_MAC, INSTALL_WIN, Q1, Q1_BULLETS, Q1_NOTE, VERSION } from './code';
import { CARD_FRAMES, CC, CCTerm, ChapterCard, FileCard, Header, Key, MID, MODES, MOCK, modeColor, REAL, Roadmap, SRC, type ModeKey } from './Parts';

/** Scene 1 · A request, files fanning out; then the title and four promises. */
export const S01: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const start = b('Claude Code can');
  const tests = b('run your tests,');
  const twenty = b('change twenty files');
  const impressive = b('Out of the');
  const different = b('Set up properly,');
  const promises = [b('It knows your'), b("It can't touch"), b('It checks its'), b('And it hands')];
  const video = b('In this video,');
  const files = ['matters_server.py', 'app.py', 'evals/cases.jsonl', 'evals/graders.py', 'evals/fixture.json', 'evals/run_evals.py'];
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      <Phase from={0} to={promises[0]} style={{ top: 40, flexDirection: 'row', gap: 60 }}>
        <Pop at={start}>
          <CCTerm
            width={900}
            size={24}
            tag={MOCK}
            minHeight={420}
            lines={[
              { t: Q1, at: start + 4, kind: 'you' },
              ...files.slice(0, 3).map((f, i) => ({ t: `Read(${f})`, at: start + 16 + i * 8, kind: 'tool' as const })),
              { t: 'Bash(python -m pytest -q evals/test_graders.py)', at: tests, kind: 'tool' },
              { t: '4 passed', at: tests + 10, kind: 'ok' },
              { t: 'Edit(…)  × 20', at: twenty, kind: 'tool' },
            ]}
          />
        </Pop>
        <div style={{ position: 'relative', width: 640, height: 560 }}>
          {files.map((f, i) => {
            const at = start + 16 + i * 6;
            const p = ramp(frame, at, 12);
            return (
              <div key={f} style={{ position: 'absolute', left: 40 + (i % 2) * 230 * p, top: 30 + i * 80 * p, opacity: p, rotate: `${(i - 2.5) * 2 * p}deg` }}>
                <FileCard name={f} size={24} color={i === 0 ? CC : colors.line} />
              </div>
            );
          })}
        </div>
      </Phase>
      <Phase from={impressive} to={promises[0]} style={{ top: 'auto', bottom: 50, height: 100, flexDirection: 'row', gap: 24 }}>
        <Label text="Out of the box: impressive" at={impressive} color={colors.muted} size={32} />
        <Label text="Set up properly: a different tool" at={different} color={CC} size={32} />
      </Phase>
      <Phase from={promises[0]} style={{ top: 0, gap: 54 }}>
        <TitleCard title="Claude Code From Zero" subtitle="The full setup, on a real project" align="center" size={112} highlights={[{ word: 'Zero', tone: 'human' }]} />
        <div style={{ display: 'flex', gap: 26 }}>
          <Pop at={promises[0]}>
            <Card width={420} color={CC} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, minHeight: 250 }}>
              <FileCard name="CLAUDE.md" color={CC} size={26} glow />
              <div style={{ fontSize: 32, fontWeight: 800 }}>Knows your rules</div>
            </Card>
          </Pop>
          <Pop at={promises[1]}>
            <Card width={420} color={colors.human} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, minHeight: 250 }}>
              <FileCard name="matters.json" size={26} lock />
              <div style={{ fontSize: 32, fontWeight: 800, whiteSpace: 'nowrap' }}>{"Can't touch what matters"}</div>
            </Card>
          </Pop>
          <Pop at={promises[2]}>
            <Card width={420} color={colors.success} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, minHeight: 250 }}>
              <div style={{ height: 88, display: 'flex', alignItems: 'center', gap: 14, fontFamily: fonts.mono, fontSize: 28 }}><CheckMark size={70} /> tests</div>
              <div style={{ fontSize: 32, fontWeight: 800 }}>Checks its own work</div>
            </Card>
          </Pop>
          <Pop at={promises[3]}>
            <Card width={420} color={colors.ai} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, minHeight: 250 }}>
              <div style={{ height: 88, display: 'flex', alignItems: 'center', gap: 14 }}>
                <ModelCore size={86} label="" />
                <Arrow size={34} />
                <div style={{ scale: String(0.4 + 0.6 * ramp(frame, promises[3] + 6, 10)) }}><ModelCore size={56} label="" /></div>
              </div>
              <div style={{ fontSize: 32, fontWeight: 800 }}>Hands off side jobs</div>
            </Card>
          </Pop>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="From zero" at={video + 6} color={CC} size={30} />
          <Label text="A real project" at={video + 14} color={CC} size={30} />
          <Label text="A real bug, fixed" at={video + 22} color={colors.human} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · The plan: seven chapters, each lit as it's named. */
export const S02: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const lit = [b('What makes an'), b('CLAUDE.md, the file'), b('Plan mode, where'), b('skills, hooks,'), b('hooks, subagents'), b('subagents and MCP'), b('and MCP servers,')];
  const install = b('Installing it, and');
  const perms = b('Permissions.');
  const plugins = b('plus plugins to');
  const desc = b('The chapters are');
  const notes = ['What makes it different · install', 'The file that teaches it · permissions', 'Where we fix the bug', 'Sometimes-instructions', 'Rules that always run', 'Helpers', 'Shared servers · plugins'];
  const noteAt = [install, perms, lit[2], lit[3], lit[4], lit[5], plugins];
  return (
    <Backdrop>
      <Header kicker="THE PLAN" title="Seven chapters" />
      <Phase from={0} style={{ ...MID, gap: 56 }}>
        <Roadmap lit={lit} at={4} size={26} />
        <div style={{ display: 'flex', gap: 10, width: 1720 }}>
          {notes.map((t, i) => (
            <Pop key={t} at={noteAt[i] + 4} style={{ flex: `${t.length} 1 0`, textAlign: 'center', fontSize: 22, fontWeight: 700, color: i === 2 ? colors.human : colors.muted }}>{t}</Pop>
          ))}
        </div>
        <Label text="Chapters in the description" at={desc} color={colors.line} size={32} />
      </Phase>
    </Backdrop>
  );
};

/** Scene 3 · Chapter 1. Chat assistant vs Claude Code: it works inside your project. */
export const S03: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const chat = b('A chat assistant');
  const paste = b('You paste code');
  const copy = b('and you copy');
  const other = b('Claude Code works');
  const inside = b('It runs inside');
  const tools = [b('read files,'), b('search the code,'), b('run commands and'), b('make edits itself.')];
  const names = ['Read', 'Search', 'Run', 'Edit'];
  return (
    <Backdrop>
      <Phase from={0} to={CARD_FRAMES} style={{ top: 0 }}>
        <ChapterCard n={1} title="Why it's different" />
      </Phase>
      <Phase from={CARD_FRAMES} style={{ top: 20, flexDirection: 'row', gap: 70 }}>
        <Pop at={Math.max(CARD_FRAMES, chat)}>
          <Card width={760} style={{ display: 'flex', flexDirection: 'column', gap: 22, minHeight: 640 }}>
            <div style={{ fontSize: 44, fontWeight: 800 }}>Chat</div>
            <Msg from="you" text="Here's my code… why does search return closed matters?" size={26} at={paste} />
            <Msg from="ai" text={<span style={{ fontFamily: fonts.mono, fontSize: 22 }}>{'return [m for m in load()\n  if …]'}</span>} size={24} at={paste + 12} />
            <Pop at={copy} style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 10 }}>
              <Chip text="copy · paste" color={colors.human} size={26} />
              <Arrow size={40} color={colors.human} />
              <FileCard name="matters_server.py" size={24} />
            </Pop>
            <Pop at={copy + 10}><div style={{ fontSize: 26, color: colors.muted, fontWeight: 700 }}>You do the moving</div></Pop>
          </Card>
        </Pop>
        <Pop at={other}>
          <Card width={820} color={CC} style={{ display: 'flex', flexDirection: 'column', gap: 22, minHeight: 640 }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: CC }}>Claude Code</div>
            <Pop at={inside}>
              <div style={{ padding: '16px 20px', borderRadius: 18, border: `3px dashed ${colors.human}`, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontFamily: fonts.mono, fontSize: 24, color: colors.human, fontWeight: 700 }}>matter-tracker/</div>
                <CCTerm width={700} size={22} hideStatus lines={[{ t: 'claude', at: inside + 4, kind: 'you' }]} />
              </div>
            </Pop>
            <div style={{ display: 'flex', gap: 14 }}>
              {names.map((n, i) => {
                const on = frame >= tools[i];
                return (
                  <div key={n} style={{ flex: 1, padding: '14px 0', borderRadius: 14, textAlign: 'center', border: `3px solid ${on ? CC : colors.line}`, background: on ? `${CC}30` : 'transparent', fontSize: 30, fontWeight: 800, color: on ? colors.text : colors.muted, boxShadow: on ? `0 0 ${30 * (1 - ramp(frame, tools[i] + 4, 14))}px ${CC}` : undefined }}>
                    {n}
                  </div>
                );
              })}
            </div>
            <Pop at={tools[3] + 6}><div style={{ fontSize: 26, color: colors.muted, fontWeight: 700 }}>It does the work, inside the project</div></Pop>
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 4 · The agent loop: model → tool call → result → model, until done. */
export const S04: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const tag = b('Under the hood,');
  const tools = b('The model gets');
  const decides = b('It decides which');
  const sees = b('sees the results,');
  const until = b('keeps going until');
  const agent = b("That's what makes");
  const takes = b('It takes it.');
  const cycle = frame >= decides && frame < until + 30 ? Math.floor((frame - decides) / 18) % 2 : -1;
  const done = frame >= until + 20;
  const arrowBox = (label: string, on: boolean, flip?: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ fontSize: 26, fontWeight: 800, color: on ? CC : colors.muted, fontFamily: fonts.mono }}>{label}</div>
      <div style={{ fontSize: 70, fontWeight: 800, color: on ? CC : colors.line, lineHeight: 0.8 }}>{flip ? '←' : '→'}</div>
    </div>
  );
  return (
    <Backdrop>
      <Header kicker="UNDER THE HOOD" title="The same agent loop" />
      <Phase from={0} style={{ ...MID, gap: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <Pop at={tag}><ModelCore size={250} label="Model" /></Pop>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <Pop at={decides}>{arrowBox('tool call', cycle === 0)}</Pop>
            <Pop at={sees}>{arrowBox('result', cycle === 1, true)}</Pop>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {['Read', 'Edit', 'Bash'].map((t, i) => (
              <Pop key={t} at={tools + i * 6}>
                <Box text={t} mono size={40} width={240} color={cycle === 0 && i === Math.floor((frame - decides) / 36) % 3 ? CC : colors.line} fill={cycle === 0 && i === Math.floor((frame - decides) / 36) % 3} />
              </Pop>
            ))}
          </div>
          <Pop at={until + 20} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Arrow size={60} color={done ? colors.success : colors.muted} />
            <Box text="Done" size={40} color={colors.success} fill />
          </Pop>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Same loop as MCP From Zero" at={tag + 10} color={TEAL} size={30} />
          <Label text="It doesn't suggest the next step. It takes it." at={takes - 10} color={CC} size={30} />
          <Label text="= an agent" at={agent} color={colors.ai} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 5 · Your new job: decide, set the rules, review. */
export const S05: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const job = b('Which changes your');
  const typing = b("You're not typing");
  const cards = [b("You're deciding what"), b('setting the rules,'), b('reviewing what comes')];
  const all = b('Everything in this');
  const items = [
    ['Decide what to build', 'Plan mode'],
    ['Set the rules', 'CLAUDE.md · permissions · hooks'],
    ['Review what comes back', 'The plan · the diff'],
  ];
  return (
    <Backdrop>
      <Header kicker="YOUR JOB NOW" title="Three things" color={colors.human} />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 80 }}>
        <Pop at={job} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <Person size={220} />
          <Pop at={typing}><Crossed at={typing + 12}><div style={{ fontSize: 34, fontWeight: 700, color: colors.muted }}>Typing the code</div></Crossed></Pop>
        </Pop>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {items.map(([t, ch], i) => (
            <Pop key={t} at={cards[i]} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <Card width={620} color={colors.human} style={{ fontSize: 42, fontWeight: 800 }}>
                <span style={{ color: colors.human, marginRight: 16 }}>{i + 1}</span>
                {t}
              </Card>
              <Pop at={all + i * 6} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <Arrow size={36} />
                <Chip text={ch} color={CC} size={28} />
              </Pop>
            </Pop>
          ))}
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 6 · Install: one command; check the version; which plans include it. */
export const S06: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const win = b('On Windows, in');
  const mac = b('On Mac and');
  const check = b('Check it worked');
  const plan = b("You'll need a");
  const free = b('The free plan');
  return (
    <Backdrop>
      <Header kicker="INSTALL" title="One command" />
      <Phase from={0} style={{ ...MID, gap: 34 }}>
        <Pop at={win}><Shell width={1400} size={34} title="Windows · PowerShell" lines={[{ t: `> ${INSTALL_WIN}`, at: win + 4, glow: { at: win + 10, color: CC } }]} /></Pop>
        <Pop at={mac}><Shell width={1400} size={34} title="Mac / Linux · Terminal" lines={[{ t: `$ ${INSTALL_MAC}`, at: mac + 4, glow: { at: mac + 10, color: CC } }]} /></Pop>
        <Pop at={check}>
          <Shell width={1400} size={34} title="Check it" tag={REAL} lines={[{ t: '> claude --version', at: check + 4 }, { t: VERSION, at: check + 16, color: colors.success }]} />
        </Pop>
        <Pop at={plan} style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Chip text="Pro, Max, Ultra, Team, Enterprise or Console" color={CC} size={32} />
          <Pop at={free}><Crossed at={free + 8}><Chip text="Free plan" color={colors.muted} size={32} /></Crossed></Pop>
        </Pop>
        <Pop at={plan + 10}><SourceTag text={SRC.setup} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 7 · Our test project, then `claude` in its folder and a sign-in card. */
export const S07: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const proj = b('Our test project');
  const server = b('the MCP server');
  const app = b('the app that');
  const evals = b('and the eval');
  const open = b('Open a terminal');
  const type = b('and type claude.');
  const first = b('The first time,');
  const rows: [string, string, number, string][] = [
    ['matters_server.py', 'MCP special', server, TEAL],
    ['app.py', 'MCP special', app, TEAL],
    ['evals/', 'Evals special', evals, '#38BDF8'],
  ];
  return (
    <Backdrop>
      <Header kicker="OUR TEST PROJECT" title="The Matter Tracker" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 70 }}>
        <Pop at={proj}>
          <Card width={700} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 30, color: colors.muted, fontWeight: 600 }}>matter-tracker/</div>
            {rows.map(([f, t, at, c]) => (
              <Pop key={f} at={at} style={{ display: 'flex', alignItems: 'center', gap: 18, marginLeft: 30 }}>
                <FileCard name={f} size={28} style={{ width: 380 }} />
                <Chip text={t} color={c} size={24} />
              </Pop>
            ))}
            <Pop at={evals + 10}><div style={{ fontSize: 24, color: colors.muted, fontWeight: 700 }}>Logs lawyers' time · all data made up</div></Pop>
          </Card>
        </Pop>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
          <Pop at={open}>
            <Shell width={780} size={32} title="PowerShell" lines={[{ t: '> cd matter-tracker', at: open + 4 }, { t: '> claude', at: type, color: CC }]} />
          </Pop>
          <Pop at={first}>
            <div style={{ width: 520, borderRadius: 18, border: `3px solid ${colors.line}`, background: colors.bgRaised, overflow: 'hidden' }}>
              <div style={{ display: 'flex', gap: 8, padding: '10px 16px', background: '#1B2340' }}>
                {['#FF5C7A', '#FFB547', '#3DDC97'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
              </div>
              <div style={{ padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
                <div style={{ fontSize: 36, fontWeight: 800 }}>Sign in</div>
                <div style={{ padding: '12px 40px', borderRadius: 12, background: CC, color: colors.bg, fontSize: 28, fontWeight: 800 }}>Continue</div>
              </div>
            </div>
          </Pop>
          <Pop at={first + 6}><Tag text={MOCK} style={{ fontSize: 16 }} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 8 · First session: "Explain this project in five bullet points." It found the bug on its own. */
export const S08: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const ask = b('Explain this project');
  const reads = b('Claude reads the');
  const more = b('Ours did more');
  const noticed = b('It noticed that');
  const bug = b("That's the bug");
  const safe = b("and it's safe,");
  const files = ['matters_server.py', 'app.py', 'evals/run_evals.py', 'CLAUDE.md'];
  return (
    <Backdrop>
      <Header kicker="FIRST SESSION" title="Start by asking questions" />
      <Phase from={0} style={{ ...MID, gap: 26 }}>
        <CCTerm
          width={1640}
          size={22}
          tag={REAL}
          lines={[
            { t: Q1, at: ask, kind: 'you' },
            ...files.map((f, i) => ({ t: `Read(${f})`, at: ask + 12 + i * 5, kind: 'tool' as const })),
            { t: 'Matter Tracker is a small AI app for a law firm.', at: reads + 6, kind: 'say' },
            ...Q1_BULLETS.map(([h, t], i) => ({ t: `- ${h} ${t}`, at: reads + 12 + i * 6, kind: 'plain' as const })),
            { t: '', at: more },
            { t: Q1_NOTE, at: more, kind: 'say', wrap: true, glow: { at: noticed, color: colors.human } },
          ]}
        />
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Found it on its own" at={noticed + 10} color={colors.human} size={30} />
          <Label text="The bug from the Evals special" at={bug} color="#38BDF8" size={30} />
          <Label text="Reading changes nothing" at={safe} color={colors.success} size={30} />
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 9 · The permission prompt: yes, yes and don't ask again, no. */
export const S09: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const wants = b('When Claude wants');
  const shows = b('It shows you');
  const choose = b('you choose: yes,');
  const again = b('no, or yes');
  const net = b("That's your safety");
  const sel = frame >= again ? 1 : 0;
  const opts = ['Yes', "Yes, and don't ask again for …", 'No'];
  return (
    <Backdrop>
      <Header kicker="BY DEFAULT" title="It asks first" />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 70 }}>
        <Pop at={wants}>
          <div style={{ width: 1100, padding: 28, borderRadius: 20, border: `3px solid ${colors.human}`, background: '#14110C', display: 'flex', flexDirection: 'column', gap: 18, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: 34, fontWeight: 800 }}>Edit file</span>
              <span style={{ marginLeft: 16, fontFamily: fonts.mono, fontSize: 30, color: colors.muted }}>matters_server.py</span>
              <Tag text={MOCK} style={{ marginLeft: 'auto', fontSize: 15, padding: '2px 10px' }} />
            </div>
            <Pop at={shows}>
              <div style={{ fontFamily: fonts.mono, fontSize: 24, padding: '14px 18px', borderRadius: 12, background: '#0A0F22', whiteSpace: 'pre', fontVariantLigatures: 'none', lineHeight: 1.5 }}>
                <div style={{ color: colors.warning }}>{'-        if text in m["client"].lower() or …'}</div>
                <div style={{ color: colors.success }}>{'+        if m.get("status", "open") == "open"'}</div>
                <div style={{ color: colors.success }}>{'+        and (text in m["client"].lower() or …)'}</div>
              </div>
            </Pop>
            <Pop at={choose} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>Do you want to make this edit?</div>
              {opts.map((o, i) => (
                <Pop key={o} at={choose + i * 6}>
                  <div style={{ fontSize: 30, fontWeight: 700, fontFamily: fonts.mono, color: sel === i ? colors.human : colors.text, display: 'flex', gap: 14 }}>
                    <span style={{ width: 24 }}>{sel === i ? '❯' : ' '}</span>
                    {`${i + 1}. ${o}`}
                  </div>
                </Pop>
              ))}
            </Pop>
          </div>
        </Pop>
        <Pop at={net} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <Shield size={200} color={colors.human} />
          <div style={{ fontSize: 40, fontWeight: 800, textAlign: 'center' }}>Your safety net</div>
          <div style={{ fontSize: 28, color: colors.muted, fontWeight: 700 }}>while you build trust</div>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 10 · Shift+Tab cycles the permission modes; the status bar shows the real label. */
export const S10: SceneComponent = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const frame = useCurrentFrame();
  const press = b('Press Shift Tab');
  const ats: [ModeKey, number, string][] = [
    ['manual', b('Manual asks before'), 'Asks before every edit and command'],
    ['edits', b('Accept edits lets'), 'Edits files without asking · still asks before most commands'],
    ['plan', b('Plan mode lets'), 'Researches and proposes · changes nothing'],
    ['auto', b('And auto mode'), 'A safety classifier reviews each action · blocks risky ones'],
  ];
  const bar = b('The status bar');
  const curIdx = ats.reduce((a, [, at], i) => (frame >= at ? i : a), 0);
  const tapped = ats.some(([, at]) => frame >= at - 4 && frame < at + 4);
  return (
    <Backdrop>
      <Header kicker="PERMISSION MODES" title="Shift + Tab" />
      <Phase from={0} style={{ ...MID, gap: 40 }}>
        <Pop at={press} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Key text="Shift" down={tapped} />
          <div style={{ fontSize: 50, fontWeight: 800, color: colors.muted }}>+</div>
          <Key text="Tab" down={tapped} />
        </Pop>
        <div style={{ display: 'flex', gap: 20 }}>
          {ats.map(([m, at, d], i) => {
            const on = curIdx === i && frame >= at;
            const c = modeColor(m);
            return (
              <Pop key={m} at={at}>
                <Card width={400} color={on ? c : colors.line} style={{ display: 'flex', flexDirection: 'column', gap: 16, minHeight: 250, background: on ? `${c}1C` : colors.bgRaised }}>
                  <div style={{ fontFamily: fonts.mono, fontSize: 28, fontWeight: 700, color: c, whiteSpace: 'nowrap' }}>{MODES[m]}</div>
                  <div style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.3 }}>{d}</div>
                </Card>
              </Pop>
            );
          })}
        </div>
        <Pop at={press}>
          <CCTerm width={1300} size={30} lines={[{ t: '', at: 0, kind: 'you' }]} mode={ats.map(([m, at]) => ({ m, at }))} />
        </Pop>
        <div style={{ display: 'flex', gap: 18 }}>
          <Label text="Always visible in the status bar" at={bar} color={CC} size={30} />
          <Pop at={bar + 6}><SourceTag text={SRC.modes} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};
