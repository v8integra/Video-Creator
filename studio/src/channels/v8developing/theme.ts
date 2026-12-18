import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { spring, SpringConfig } from 'remotion';

const inter = loadInter('normal', { weights: ['400', '600', '700'], subsets: ['latin'] });
const mono = loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

export const colors = {
  bg: '#0B1020',
  bgRaised: '#121A33',
  dot: 'rgba(138, 147, 168, 0.14)',
  ai: '#4F8CFF', // AI, models
  human: '#FFB547', // the human, decisions, review
  success: '#3DDC97',
  warning: '#FF5C7A',
  text: '#E8ECF5',
  muted: '#8A93A8',
  line: 'rgba(232, 236, 245, 0.14)',
} as const;

export type Tone = 'ai' | 'human' | 'neutral' | 'success' | 'warning';

export const toneColor = (tone: Tone): string =>
  tone === 'neutral' ? colors.text : colors[tone];

export const fonts = {
  sans: inter.fontFamily,
  mono: mono.fontFamily,
} as const;

/** Type sizes for a 1920-wide frame. Shorts scale these with `scaleFor(width)`. */
export const type = {
  headline: 96,
  title: 72,
  subtitle: 44,
  body: 40,
  label: 30,
  code: 32,
} as const;

export const scaleFor = (width: number) => (width >= 1920 ? 1 : width / 1080);

export const safe = {
  long: 96,
  /** Shorts keep text in the middle 70% of the frame. */
  shortX: 0.15,
  shortY: 0.15,
} as const;

/** The house entrance: spring in from ~10 px below over ~12 frames, no overshoot. */
export const entrance: SpringConfig = {
  damping: 200,
  mass: 0.6,
  stiffness: 160,
  overshootClamping: true,
};

export const enter = (frame: number, fps: number, delay = 0, durationInFrames = 12) =>
  spring({ frame: frame - delay, fps, config: entrance, durationInFrames });

/** Style for the standard entrance: fades in while rising 10 px. */
export const enterStyle = (progress: number): React.CSSProperties => ({
  opacity: progress,
  translate: `0px ${(1 - progress) * 10}px`,
});
