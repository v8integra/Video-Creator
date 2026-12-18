import { Audio } from '@remotion/media';
import { AbsoluteFill, Series, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from './components/Backdrop';
import { Callout } from './components/Callout';
import { ChatBubble } from './components/ChatBubble';
import { CodePanel } from './components/CodePanel';
import { CoreSystem } from './components/CoreSystem';
import { FlowDiagram } from './components/FlowDiagram';
import { LowerThird } from './components/LowerThird';
import { Outro } from './components/Outro';
import { TermCard } from './components/TermCard';
import { TitleCard } from './components/TitleCard';
import { colors, enter, enterStyle, type } from './theme';

const Center: React.FC<{ children: React.ReactNode; label: string }> = ({ children, label }) => (
  <Backdrop>
    <div style={{ position: 'absolute', top: 0, left: 0, fontSize: 24, color: colors.muted, fontWeight: 600, letterSpacing: '0.1em' }}>{label}</div>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40 }}>{children}</AbsoluteFill>
  </Backdrop>
);

/** Every reusable component, 3 s each, for checking the look in the studio. */
export const Showcase: React.FC = () => {
  const { fps } = useVideoConfig();
  const d = 3 * fps;
  return (
    <Series>
      <Series.Sequence durationInFrames={d}>
        <Center label="TITLECARD">
          <TitleCard title="What Is AI Engineering?" subtitle="No hype, no math" highlights={[{ word: 'AI', tone: 'ai' }]} />
        </Center>
      </Series.Sequence>
      <Series.Sequence durationInFrames={d}>
        <Center label="TERMCARD">
          <TermCard term="RAG" definition="Look up relevant info first, then let the model answer with it." />
        </Center>
      </Series.Sequence>
      <Series.Sequence durationInFrames={d * 1.5}>
        <Center label="FLOWDIAGRAM">
          <FlowDiagram
            steps={[
              { label: 'Receipt photo', tone: 'human' },
              { label: 'Model reads it', tone: 'ai' },
              { label: 'Structured data', tone: 'human' },
              { label: 'Totals add up?', tone: 'human', decision: true },
              { label: 'Spreadsheet', tone: 'success' },
            ]}
            loop={[1, 3]}
          />
        </Center>
      </Series.Sequence>
      <Series.Sequence durationInFrames={d * 1.5}>
        <Center label="CODEPANEL">
          <CodePanel title="system-prompt.txt" lines={['You read receipts.', 'Reply only in JSON with store,', 'date, items and total.']} />
        </Center>
      </Series.Sequence>
      <Series.Sequence durationInFrames={d}>
        <Center label="CHATBUBBLE">
          <div style={{ width: 1300, display: 'flex', flexDirection: 'column', gap: 30 }}>
            <ChatBubble from="user" text="Add a screen where I can upload a receipt photo." />
            <ChatBubble from="ai" text="Here's my plan: 1. Add the route. 2. Build the upload form. 3. Add a test." delay={15} />
          </div>
        </Center>
      </Series.Sequence>
      <Series.Sequence durationInFrames={d}>
        <Center label="CALLOUT">
          <Callout typed text="AI engineering is building reliable, useful products around AI models, and using AI tools to build them faster." />
        </Center>
      </Series.Sequence>
      <Series.Sequence durationInFrames={d}>
        <Center label="LOWERTHIRD">
          <LowerThird label="Part 2 · The loop" />
        </Center>
      </Series.Sequence>
      <Series.Sequence durationInFrames={d * 2}>
        <Center label="CORESYSTEM">
          <CoreSystem
            size={640}
            slots={['Instructions', 'Context and data', 'Tools', 'Evals', 'Guardrails, cost, speed', 'Interface']}
            fillAt={[20, 30, 40, 50, 60, 70]}
          />
        </Center>
      </Series.Sequence>
      <Series.Sequence durationInFrames={d * 1.5}>
        <Center label="OUTRO">
          <Outro cards={[{ title: 'What Is AI Engineering?' }, { title: 'Build-along #1', comingSoon: true }]} />
        </Center>
      </Series.Sequence>
    </Series>
  );
};

const VOICES = [
  { id: 'af_heart', desc: 'American, female, warm' },
  { id: 'af_bella', desc: 'American, female, bright' },
  { id: 'am_michael', desc: 'American, male, steady' },
  { id: 'bf_emma', desc: 'British, female, calm' },
];
export const AUDITION_SECONDS = 30;

/** Plays the four audition clips back to back with the voice name on screen. */
export const Audition: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <Series>
      {VOICES.map((v, i) => (
        <Series.Sequence key={v.id} durationInFrames={AUDITION_SECONDS * fps}>
          <AuditionCard n={i + 1} {...v} />
          <Audio src={staticFile(`audio/audition/${v.id}.wav`)} />
        </Series.Sequence>
      ))}
    </Series>
  );
};

const AuditionCard: React.FC<{ n: number; id: string; desc: string }> = ({ n, id, desc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Backdrop>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 24, ...enterStyle(enter(frame, fps, 0)) }}>
        <div style={{ fontSize: type.label, color: colors.muted, fontWeight: 600, letterSpacing: '0.12em' }}>VOICE {n} OF 4</div>
        <div style={{ fontSize: 120, fontWeight: 700, color: colors.human }}>{id}</div>
        <div style={{ fontSize: type.subtitle, color: colors.text }}>{desc}</div>
      </AbsoluteFill>
    </Backdrop>
  );
};
