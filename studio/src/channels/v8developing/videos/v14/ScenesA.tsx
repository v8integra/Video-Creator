import { useCurrentFrame } from 'remotion';
import { ramp } from '../../components/Appear';
import { Backdrop } from '../../components/Backdrop';
import { beat } from '../../components/beats';
import type { SceneComponent } from '../../components/SceneTimeline';
import { SourceTag } from '../../components/Stats';
import { TitleCard } from '../../components/TitleCard';
import { colors } from '../../theme';
import { Tag } from '../v05/ScenesA';
import { Card, Chip } from '../v07/Roadmap';
import { ModelCore } from '../v09/Parts';
import { Arrow, Box, Phase, Pop } from '../v11/Parts';
import { Big, Header } from '../v13/Parts';
import { Counter, HBars, LayerStack, LIVE, PairBars, PostCard, Quote, SRC, TEAL } from './Parts';

/** Content area under the header. */
export const MID = { top: 120, bottom: 40 } as const;

export const BUZZ = ['LLM orchestration', 'RAG pipelines', 'Agentic workflows', 'Evaluation frameworks'] as const;

/** Scene 1 · A wall of buzzwords, stripped down. Then the title. */
export const S01: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const words = ['LLM orchestration.', 'RAG pipelines.', 'Agentic workflows.', 'Evaluation frameworks.'].map((p) => beat(scene, p));
  const strip = beat(scene, "So let's strip");
  const use = beat(scene, "We'll use a");
  const live = beat(scene, 'plus live posts');
  const less = beat(scene, "It's less mysterious");
  const fall = ramp(frame, strip + 6, 18);
  return (
    <Backdrop>
      <Phase from={0} to={use} style={{ top: 0 }}>
        <PostCard
          width={1100}
          size={40}
          lines={BUZZ.map((b, i) => ({
            text: <span style={{ padding: '4px 14px', borderRadius: 10, border: `3px solid ${colors.ai}`, translate: `0 ${fall * (80 + i * 30)}px`, opacity: 1 - fall, display: 'inline-block' }}>{b}</span>,
            at: words[i],
          }))}
        />
      </Phase>
      <Phase from={use} style={{ top: 0, gap: 50 }}>
        <TitleCard title="What Companies Actually Want From AI Engineers" subtitle="Job posts, broken down" align="center" size={88} highlights={[{ word: 'Actually Want', tone: 'ai' }]} />
        <div style={{ display: 'flex', gap: 24 }}>
          <Pop at={use + 10}><Chip text="2025 job posting data" color={TEAL} size={36} /></Pop>
          <Pop at={live}><Chip text="Live posts · Dec 2026" color={TEAL} size={36} /></Pop>
        </div>
        <Pop at={less}><LayerStack shown={0} ghosts width={900} size={30} /></Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 2 · The source; 2.56% of US postings ask for AI skills; one posting = many skills. */
export const S02: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const y25 = beat(scene, 'In 2025,');
  const small = beat(scene, "That's a small");
  const many = beat(scene, 'And one posting');
  const lit = (i: number) => i < 2 || (i === 2 && frame >= y25 + 40);
  return (
    <Backdrop>
      <Header kicker="THE DATA" title="Where the numbers come from" color={TEAL} />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 80 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: 700 }}>
          <Pop at={4}>
            <Card color={TEAL} style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.3 }}>
              Stanford AI Index 2026
              <div style={{ fontSize: 28, fontWeight: 600, color: colors.muted }}>Lightcast job posting data · US</div>
            </Card>
          </Pop>
          <Pop at={y25}><Big size={64} color={TEAL}>2.56%</Big></Pop>
          <Pop at={y25 + 6}><div style={{ fontSize: 34, textAlign: 'center' }}>of all US job postings asked for AI skills (2025)</div></Pop>
          <Pop at={small} style={{ display: 'flex', justifyContent: 'center' }}><Chip text="Small, but growing every year" color={colors.line} size={30} /></Pop>
          <Pop at={many} style={{ display: 'flex', justifyContent: 'center' }}><Chip text="1 posting = many skills" color={colors.human} size={34} /></Pop>
        </div>
        <Pop at={y25 - 10} style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 52px)', gap: 12 }}>
            {Array.from({ length: 100 }, (_, i) => (
              <div key={i} style={{ width: 52, height: 52, borderRadius: 26, background: lit(i) ? TEAL : colors.bgRaised, border: `2px solid ${lit(i) ? TEAL : colors.line}`, opacity: lit(i) ? 1 : 0.8, clipPath: i === 2 ? 'inset(0 45% 0 0)' : undefined }} />
            ))}
          </div>
          <div style={{ fontSize: 26, color: colors.muted, fontWeight: 700 }}>100 job postings</div>
          <SourceTag text={`${SRC.index} · Fig. 4.4.1`} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** The top 10 specialized skills in 2025 US AI job postings (AI Index Fig. 4.4.4). */
export const TOP10 = [
  { label: 'Python', value: 258674 },
  { label: 'Computer science', value: 257127 },
  { label: 'Scalability', value: 197744 },
  { label: 'Automation', value: 190758 },
  { label: 'Workflow management', value: 186325 },
  { label: 'Data analysis', value: 170396 },
  { label: 'SQL', value: 151191 },
  { label: 'Project management', value: 149865 },
  { label: 'Data science', value: 142120 },
  { label: 'Amazon Web Services', value: 142037 },
] as const;

/** Scene 3 · The #1 skill isn't AI: Python, then a software engineering top ten. */
export const S03: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const py = beat(scene, "It's Python,");
  const rest = beat(scene, 'And look at');
  const se = beat(scene, "That's a software");
  return (
    <Backdrop>
      <Header kicker="SURPRISE" title="The #1 skill in AI job posts" color={TEAL} />
      <Phase from={0} style={{ ...MID, gap: 18 }}>
        <div style={{ position: 'relative' }}>
          <HBars
            width={1600}
            labelWidth={420}
            size={28}
            barH={40}
            max={260000}
            rows={TOP10.map((r, i) => ({
              label: r.label,
              value: r.value,
              text: r.value.toLocaleString('en-US'),
              color: i === 0 ? TEAL : colors.muted,
              at: i === 0 ? py : rest + (i - 1) * 9,
            }))}
          />
          <div
            style={{
              position: 'absolute',
              left: 430,
              top: 240,
              padding: '14px 30px',
              border: `6px solid ${colors.human}`,
              borderRadius: 14,
              color: colors.human,
              fontSize: 58,
              fontWeight: 900,
              rotate: '-8deg',
              background: `${colors.bg}DD`,
              opacity: ramp(frame, se, 6),
              scale: String(1.3 - 0.3 * ramp(frame, se, 8)),
            }}
          >
            SOFTWARE ENGINEERING
          </div>
        </div>
        <Pop at={py} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <SourceTag text={`${SRC.index} · Fig. 4.4.4 · 2025, US`} />
          <Chip text="Python: up nearly 30% vs 2024" color={TEAL} size={28} />
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 4 · Layer 1: a software engineer. Live posts ask for 3–5+ years. */
export const S04: SceneComponent = ({ scene }) => {
  const first = beat(scene, 'So the first');
  const live = beat(scene, 'The live posts');
  const shipped = beat(scene, 'One asked that');
  const top = beat(scene, 'The AI part');
  const yrs = ['3+ yrs', '5+ yrs', '5+ yrs', '5–7+ yrs'];
  return (
    <Backdrop>
      <Header kicker="LAYER 1" title="A software engineer first" color={colors.human} />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 70 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
          <LayerStack shown={1} slideAt={[first]} width={760} size={38} />
          <Pop at={top}><Big size={40}>AI sits <span style={{ color: TEAL }}>on top</span>, not instead</Big></Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 760 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {yrs.map((y, i) => (
              <Pop key={i} at={live + i * 8}>
                <Card style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span style={{ fontSize: 22, color: colors.muted, fontWeight: 700 }}>Live post {String.fromCharCode(65 + i)}</span>
                  <span style={{ fontSize: 44, fontWeight: 800, color: colors.human }}>{y}</span>
                  <span style={{ fontSize: 22, color: colors.muted }}>{i === 3 ? 'AI/ML engineering' : 'engineering experience'}</span>
                </Card>
              </Pop>
            ))}
          </div>
          <Pop at={shipped}><Chip text="…including one shipped LLM feature" color={TEAL} size={32} /></Pop>
          <Pop at={live}><Tag text={LIVE} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 5 · Layer 2: build with models. LLMs ×2, prompt engineering ×3.6, RAG ×4.4. No training required. */
export const S05: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const llm = beat(scene, 'large language models');
  const pe = beat(scene, 'Prompt engineering more');
  const rag = beat(scene, 'And RAG,');
  const means = beat(scene, 'which means searching');
  const went = beat(scene, 'went from about');
  const none = beat(scene, 'In the live');
  const fine = beat(scene, 'Fine-tuning showed up');
  return (
    <Backdrop>
      <Header kicker="LAYER 2" title="Build with models, not train them" color={colors.ai} />
      <Phase from={0} to={none} style={{ ...MID, gap: 26 }}>
        <PairBars label="Large language models" a={19045} b={38526} aText="19,045" bText="38,526" change="×2" max={40000} at={llm} />
        <PairBars label="Prompt engineering" a={6152} b={22227} aText="6,152" bText="22,227" change="×3.6" max={40000} at={pe} />
        <PairBars label="RAG" a={2885} b={12609} aText="2,885" bText="12,609" change="×4.4" max={40000} at={went} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: 120 }}>
          <Pop at={means} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Box text="Your documents" color={colors.human} size={30} />
            <Arrow size={36} />
            <Box text="search" size={30} />
            <Arrow size={36} />
            <ModelCore size={100} />
          </Pop>
          <Pop at={rag}><SourceTag text={`${SRC.index} · Fig. 4.4.6 · AI job postings, US`} /></Pop>
        </div>
      </Phase>
      <Phase from={none} style={{ ...MID, flexDirection: 'row', gap: 70 }}>
        <LayerStack shown={2} slideAt={[undefined, none]} width={760} size={38} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 760 }}>
          <Pop at={none + 6}>
            <Card color={colors.warning} style={{ fontSize: 40, fontWeight: 800, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ textDecoration: frame >= none + 20 ? 'line-through' : 'none' }}>Train a model</span>
              <span style={{ color: colors.warning }}>0 of 4</span>
            </Card>
          </Pop>
          <Pop at={none + 14}><div style={{ fontSize: 28, color: colors.muted, fontWeight: 700 }}>live posts that required it</div></Pop>
          <Pop at={fine}><Chip text="Fine-tuning · nice to have" color={colors.line} size={34} /></Pop>
          <Pop at={none}><Tag text={LIVE} /></Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};

/** Scene 6 · Agents: agentic AI 151 → 16,541; AI agents 1,310 → 15,217; ChatGPT share −35%. */
export const S06: SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const agentic = beat(scene, 'Postings that mentioned');
  const agents = beat(scene, 'AI agents went');
  const chat = beat(scene, 'Meanwhile,');
  const care = beat(scene, 'Companies care less');
  const more = beat(scene, 'and more about');
  const shrink = ramp(frame, chat + 10, 24);
  return (
    <Backdrop>
      <Header kicker="LAYER 2" title="The fastest change: agents" color={colors.ai} />
      <Phase from={0} to={care} style={{ ...MID, gap: 34 }}>
        <div style={{ display: 'flex', gap: 60 }}>
          {[
            { label: 'Agentic AI', from: 151, to: 16541, at: agentic },
            { label: 'AI agents', from: 1310, to: 15217, at: agents },
          ].map((c) => (
            <Pop key={c.label} at={c.at - 4}>
              <Card color={TEAL} width={640} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 34, fontWeight: 800 }}>{c.label}</span>
                <span style={{ fontSize: 30, color: colors.muted, fontWeight: 700 }}>{`2024: ${c.from.toLocaleString('en-US')} postings`}</span>
                <Counter from={c.from} to={c.to} at={c.at + 6} size={100} />
                <span style={{ fontSize: 26, color: colors.muted, fontWeight: 700 }}>2025</span>
              </Card>
            </Pop>
          ))}
        </div>
        <Pop at={chat} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <span style={{ fontSize: 32, fontWeight: 700, width: 460, textAlign: 'right' }}>ChatGPT · share of AI postings</span>
          <div style={{ width: 600, height: 44, borderRadius: 8, background: `${colors.muted}44`, border: `3px solid ${colors.muted}`, transformOrigin: 'left', scale: `${1 - 0.35 * shrink} 1` }} />
          <span style={{ fontSize: 36, fontWeight: 800, color: colors.warning }}>{shrink > 0.5 ? '16% (−35%)' : '25%'}</span>
        </Pop>
        <Pop at={agentic}><SourceTag text={`${SRC.index} · Figs. 4.4.7–4.4.8 · US`} /></Pop>
      </Phase>
      <Phase from={care} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <Pop at={care}>
          <Card width={620} style={{ opacity: 0.5, fontSize: 40, fontWeight: 800, textAlign: 'center' }}>Uses a chat tool</Card>
        </Pop>
        <Pop at={more}>
          <Card color={TEAL} width={760} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <span style={{ fontSize: 40, fontWeight: 800 }}>Builds a system that does a task</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <ModelCore size={90} />
              <Arrow size={34} />
              <Box text="tool" color={colors.human} size={28} />
              <Arrow size={34} />
              <Box text="result" size={28} />
              <span style={{ fontSize: 50, color: TEAL }}>↺</span>
            </div>
            <Tag text="The agent loop · Video 10" />
          </Card>
        </Pop>
      </Phase>
    </Backdrop>
  );
};

/** Scene 7 · Layer 3: proof it works. Evals and monitoring in every live post; two quotes. */
export const S07: SceneComponent = ({ scene }) => {
  const layer = beat(scene, 'Layer three:');
  const every = beat(scene, 'Every live post');
  const q1 = beat(scene, 'One post put');
  const q2 = beat(scene, 'Another asked for');
  const v6 = beat(scene, "That's the testing");
  return (
    <Backdrop>
      <Header kicker="LAYER 3" title="Proof that it works" color={TEAL} />
      <Phase from={0} style={{ ...MID, flexDirection: 'row', gap: 60 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
          <LayerStack shown={3} slideAt={[undefined, undefined, layer]} width={720} size={36} />
          <Pop at={every} style={{ display: 'flex', gap: 16 }}>
            <Chip text="Evals · 4 of 4" color={TEAL} size={34} />
            <Chip text="Monitoring · 4 of 4" color={TEAL} size={34} />
          </Pop>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <Pop at={q1}><Quote text="with measured accuracy, not a convincing demo" width={800} size={42} /></Pop>
          <Pop at={q2}><Quote text="evals that teams can trust" width={800} size={42} /></Pop>
          <Pop at={v6} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <Tag text="Video 6" />
            <span style={{ fontSize: 32, fontWeight: 700 }}>Unit tests vs evals</span>
          </Pop>
        </div>
      </Phase>
    </Backdrop>
  );
};
