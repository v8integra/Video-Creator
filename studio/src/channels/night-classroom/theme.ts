import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { spring, SpringConfig } from 'remotion';

const inter = loadInter('normal', { weights: ['400', '600', '700'], subsets: ['latin'] });
const mono = loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

/** Learn to Code palette on The Night Classroom (its own look, separate from V8developing's AI Engineering series). */
export const colors = {
  bg: '#0F172A',
  bgRaised: '#1E293B',
  bgDeep: '#0B1222',
  grid: 'rgba(148, 163, 184, 0.07)',
  concept: '#2DD4BF', // teal: ideas, terms, tips
  action: '#FBBF24', // amber: practice, pause prompts, the learner's actions
  ai: '#4F8CFF', // blue: AI tie-in (matches the AI Engineering series)
  warning: '#F87171', // coral: mistakes, errors
  success: '#4ADE80',
  text: '#F1F5F9',
  muted: '#94A3B8',
  line: 'rgba(241, 245, 249, 0.14)',
} as const;

export type Tone = 'concept' | 'action' | 'ai' | 'warning' | 'success' | 'neutral';
export const toneColor = (t: Tone): string => (t === 'neutral' ? colors.text : colors[t]);

export const fonts = { sans: inter.fontFamily, mono: mono.fontFamily } as const;

/** Type sizes for a 1920-wide frame. */
export const type = { hero: 104, title: 72, subtitle: 44, body: 38, label: 30, small: 24, code: 32 } as const;

export const SAFE = 96;

/** Calm entrance: fade while rising 10 px over about 12 frames, no overshoot. */
const calm: SpringConfig = { damping: 200, mass: 0.6, stiffness: 140, overshootClamping: true };
export const enter = (frame: number, fps: number, delay = 0, durationInFrames = 14) =>
  spring({ frame: frame - delay, fps, config: calm, durationInFrames });
export const enterStyle = (p: number): React.CSSProperties => ({ opacity: p, translate: `0px ${(1 - p) * 10}px` });
