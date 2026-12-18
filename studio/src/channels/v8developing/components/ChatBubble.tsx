import { useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter, enterStyle, scaleFor, type } from '../theme';

type Props = {
  from: 'user' | 'ai';
  text: string;
  delay?: number;
  /** Fades the bubble back out, e.g. for a vague prompt that gets replaced. */
  dim?: boolean;
};

/** A user or AI message. User bubbles are amber and sit right; AI bubbles are blue and sit left. */
export const ChatBubble: React.FC<Props> = ({ from, text, delay = 0, dim = false }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(width);
  const p = enter(frame, fps, delay);
  const isUser = from === 'user';
  const accent = isUser ? colors.human : colors.ai;
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', width: '100%' }}>
      <div
        style={{
          ...enterStyle(p),
          opacity: p * (dim ? 0.35 : 1),
          maxWidth: 900 * s,
          padding: `${22 * s}px ${30 * s}px`,
          borderRadius: 26 * s,
          borderBottomRightRadius: isUser ? 6 * s : 26 * s,
          borderBottomLeftRadius: isUser ? 26 * s : 6 * s,
          background: `${accent}1F`,
          border: `2px solid ${accent}`,
          fontSize: type.body * s,
          lineHeight: 1.35,
        }}
      >
        <div style={{ fontSize: 22 * s, fontWeight: 600, color: accent, marginBottom: 8 * s, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {isUser ? 'You' : 'AI'}
        </div>
        {text}
      </div>
    </div>
  );
};
