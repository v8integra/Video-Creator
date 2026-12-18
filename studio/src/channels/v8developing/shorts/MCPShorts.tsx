import type { Caption } from '@remotion/captions';
import { beat } from '../components/beats';
import type { TimedScene } from '../script/load';
import wordsMcp1 from '../script/words/short-mcp-1.json';
import wordsMcp2 from '../script/words/short-mcp-2.json';
import { colors } from '../theme';
import { Chip } from '../videos/v07/Roadmap';
import { Arrow, Pop } from '../videos/v11/Parts';
import { PARSE_ERR, PRINT_LINE, SERVER } from '../videos/vMCP/code';
import { Crossed, Pane, REAL, Term } from '../videos/vMCP/Parts';
import { MiddlePath } from '../videos/vMCP/ScenesA';
import { StdoutPipe } from '../videos/vMCP/ScenesC';
import { ShortFrame } from './ShortFrame';

type ShortProps = { channelName: string };
type VisualProps = { scene: TimedScene };

/** Short MCP-1 · The model never talks to your server: the host is in the middle (scene 9 audio). */
const V1: React.FC<VisualProps> = ({ scene }) => (
  <div style={{ display: 'flex', justifyContent: 'center' }}>
    <MiddlePath
      vertical
      never={beat(scene, 'The model never')}
      host={beat(scene, 'The host does.')}
      asks={beat(scene, 'The host asks')}
      call={beat(scene, 'the host makes')}
      back={beat(scene, 'gets the result,')}
      permission={beat(scene, 'Because the host')}
    />
  </div>
);

/** Short MCP-2 · Never print() in a stdio server: the stream is the protocol; log to stderr (scene 37 audio). */
const V2: React.FC<VisualProps> = ({ scene }) => {
  const rule = beat(scene, 'And one rule');
  const added = beat(scene, 'When we added');
  const logged = beat(scene, 'the client logged');
  const skipped = beat(scene, 'Our test client');
  const warn = beat(scene, 'but the docs');
  const stderr = beat(scene, 'Send logs to');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center' }}>
      <Pop at={rule}><StdoutPipe strayAt={added + 10} width={756} size={0.9} /></Pop>
      <Pop at={added}>
        <Crossed at={added + 15}>
          <Pane file="matters_server.py" lines={SERVER} from={21} to={24} size={16} width={756} insert={{ after: 21, text: PRINT_LINE, at: added }} />
        </Crossed>
      </Pop>
      <Pop at={logged}><Term width={756} size={20} title="Client log" tag={REAL} lines={[{ t: PARSE_ERR, at: logged, color: colors.warning }]} /></Pop>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Pop at={skipped}><Chip text="Our client skipped it" color={colors.muted} size={24} /></Pop>
        <Pop at={warn}><Chip text="Docs: can break the connection" color={colors.warning} size={24} /></Pop>
      </div>
      <Pop at={stderr} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Chip text="logging" color={colors.success} size={34} />
        <Arrow size={40} color={colors.success} />
        <Chip text="stderr ✓" color={colors.success} size={34} />
      </Pop>
    </div>
  );
};

export const ShortMCP1: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-mcp-1" words={wordsMcp1 as Caption[]} channelName={channelName} Visual={V1} visualTop={640} hookSize={84} />;
export const ShortMCP2: React.FC<ShortProps> = ({ channelName }) => <ShortFrame id="short-mcp-2" words={wordsMcp2 as Caption[]} channelName={channelName} Visual={V2} visualTop={640} hookSize={84} />;
