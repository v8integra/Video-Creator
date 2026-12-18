import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { ramp } from '../components/Appear';
import { beat } from '../components/beats';
import type { TimedScene } from '../script/load';
import wordsCC1 from '../script/words/short-cc-1.json';
import wordsCC2 from '../script/words/short-cc-2.json';
import { colors, fonts } from '../theme';
import { Card, Chip } from '../videos/v07/Roadmap';
import { LockIcon } from '../videos/v09/Parts';
import { Pop } from '../videos/v11/Parts';
import { Pane } from '../videos/vMCP/Parts';
import { Shell } from '../videos/vEvals/Parts';
import { CHECK, PROTECT, STOP_FAIL } from '../videos/vClaudeCode/code';
import { Bubble, CC, CCTerm, mk, REAL, REAL_FILE, StopSign } from '../videos/vClaudeCode/Parts';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Shows its children between two frames, with short fades. */
const Window: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = 1e9, children }) => {
  const frame = useCurrentFrame();
  const o = ramp(frame, from, 8) * (1 - ramp(frame, to - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, opacity: o }}>{children}</div>;
};

/** Short CC-1 · CLAUDE.md is a request; a hook is a rule (scenes 16 + 31 audio, the real protect hook). */
const V1: React.FC<VisualProps> = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const request = b('CLAUDE.md is a');
  const usually = b('The model reads');
  const isnt = b("But usually isn't");
  const enforce = b('For anything that');
  const before = b('Before any edit');
  const which = b("If it's matters");
  const exit2 = b('Exit code two');
  const reason = b('and the reason');
  const cant = b("That's the enforcement");
  const exitLine = PROTECT.findIndex((l) => l.includes('sys.exit(2)'));
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Window from={0} to={before}>
        <Pop at={request}><Bubble text="Request" color={colors.ai} size={40} /></Pop>
        <Pop at={request}>
          <Card width={756} color={colors.ai} style={{ fontFamily: fonts.mono, fontSize: 28 }}>
            <div style={{ color: CC, fontSize: 22 }}>CLAUDE.md</div>
            <div>- `matters.json` … Never edit it.</div>
          </Card>
        </Pop>
        <Pop at={usually} style={{ display: 'flex', gap: 14 }}>
          <Chip text="Usually followed" color={colors.success} size={28} />
          <Pop at={isnt}><Chip text="≠ always" color={colors.warning} size={28} /></Pop>
        </Pop>
        <Pop at={enforce} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <LockIcon size={110} color={colors.human} />
          <div style={{ fontSize: 50, fontWeight: 800, color: colors.human }}>Rule = a hook</div>
        </Pop>
      </Window>
      <Window from={before}>
        <Pane file="protect_files.py" tag={REAL_FILE} lines={PROTECT} from={14} size={19} width={756} color={CC} marks={[mk([14], which, colors.human), mk([exitLine - 1, exitLine], exit2, colors.warning)]} />
        <Pop at={which} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ padding: '12px 18px', borderRadius: 14, border: `3px solid ${colors.line}`, fontFamily: fonts.mono, fontSize: 30 }}>Edit(matters.json)</div>
          <Pop at={exit2}><StopSign size={120} text="exit 2" /></Pop>
        </Pop>
        <Pop at={reason}>
          <Shell width={756} size={24} title="Back to Claude" tag={REAL} lines={[{ t: 'Blocked: matters.json is the', at: reason, color: colors.warning }, { t: "firm's live data. Change", at: reason, color: colors.warning }, { t: 'evals/fixture.json instead.', at: reason, color: colors.warning }]} />
        </Pop>
        <Pop at={cant}><Chip text="CLAUDE.md asks · hooks enforce" color={CC} size={32} /></Pop>
      </Window>
    </div>
  );
};

/** Short CC-2 · Claude can't say "done" until the tests pass (scene 33 audio, the real Stop hook). */
const V2: React.FC<VisualProps> = ({ scene }) => {
  const b = (p: string) => beat(scene, p);
  const about = b('When Claude is');
  const fail = b('If they fail,');
  const keeps = b('and Claude keeps');
  const detail = b('One detail: the');
  const ifis = b('If it is,');
  const loop = b('so a test');
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Window from={0} to={detail}>
        <CCTerm width={756} size={24} hideStatus lines={[{ t: '`search_matters` now returns only open matters…', at: about, kind: 'say' }, { t: 'Stop hook: check_tests.py', at: about + 20, kind: 'tool' }]} tag="Mock-up" />
        <Pop at={fail}>
          <Shell width={756} size={24} title="Stop hook · one test broken" tag={REAL} lines={[...STOP_FAIL.map((t, i) => ({ t, at: fail + 4 + i * 4, color: i === 2 ? colors.warning : colors.text })), { t: '→ exit 2', at: fail + 18, color: colors.warning }]} />
        </Pop>
        <Pop at={keeps}><Chip text="Claude keeps working, with the output" color={CC} size={30} /></Pop>
      </Window>
      <Window from={detail}>
        <Pane file="check_tests.py" tag={REAL_FILE} lines={CHECK} from={5} to={9} size={22} width={756} color={CC} marks={[mk([6, 7], detail, colors.human)]} />
        <Pop at={ifis}><Shell width={756} size={24} title="test: broken, already active" tag={REAL} lines={[{ t: 'stop_hook_active: true → exit 0', at: ifis + 4, color: colors.success }]} /></Pop>
        <Pop at={loop} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ fontSize: 110, color: CC, lineHeight: 1 }}>↻</div>
          <Chip text="One retry · no endless loop" color={colors.human} size={32} />
        </Pop>
      </Window>
    </div>
  );
};

export const ShortCC1: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-cc-1" words={wordsCC1 as Caption[]} channelName={channelName} Visual={V1} visualTop={640} hookSize={84} />;
export const ShortCC2: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-cc-2" words={wordsCC2 as Caption[]} channelName={channelName} Visual={V2} visualTop={640} hookSize={84} />;
