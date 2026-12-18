import type { IconName } from '../components/Icons';
import type { Tone } from '../theme';

/**
 * A lesson is data: each scene lists blocks, and each block appears when the voice
 * says its `at` phrase (and leaves at its `until` phrase). Phrases must appear in that
 * scene's narration exactly; a typo fails loudly at render time.
 */
type Timing = { at?: string; until?: string; col?: 0 | 1 };

export type Block = Timing &
  (
    | { kind: 'title' }
    | { kind: 'heading'; text: string; tone?: Tone; size?: number }
    | { kind: 'progress'; current?: number; stagesAt?: string[]; chips?: string[][]; flagsAt?: string; highlight?: number[]; link?: { from: number; to: number; label: string; at: string }; dimRest?: boolean; note?: { text: string; at: string } }
    | { kind: 'goals'; goals: string[]; itemsAt?: string[]; tickFrom?: string; ticksAt?: string[] }
    | { kind: 'concept'; term: string; def: string }
    | { kind: 'callout'; variant: 'tip' | 'mistake' | 'pause'; text: string }
    | { kind: 'rule'; n: number; title: string }
    | { kind: 'code'; title?: string; lines: string[]; cps?: number; output?: { text: string; tone?: Tone; at: string }; diff?: ('add' | 'del' | null)[]; width?: number }
    | { kind: 'terminal'; lines: { cmd?: string; out?: string; at: string }[] }
    | { kind: 'browserForm'; url: string; heading: string; fields: { label: string; value: string; type?: 'text' | 'toggle' | 'choice'; at?: string; mark?: 'good' | 'bad' }[]; button?: string }
    | { kind: 'diagram'; steps: { label: string; tone?: Tone; at?: string }[] }
    | { kind: 'realWorld'; title: string; lines?: string[]; icon?: IconName }
    | { kind: 'aiTieIn'; examples?: { text: string; at?: string }[]; good?: { text: string; at?: string }[]; bad?: { text: string; at?: string }[] }
    | { kind: 'practice'; tasks: string[]; time: string; note: string; tasksAt?: string[] }
    | { kind: 'recap'; points: string[]; pointsAt?: string[] }
    | { kind: 'next' }
    | { kind: 'chips'; items: { text: string; tone?: Tone; mark?: 'good' | 'bad'; at?: string; mono?: boolean }[]; direction?: 'row' | 'column'; size?: number }
    | { kind: 'compare'; left: { title: string; lines: string[]; tone?: Tone }; right: { title: string; lines: string[]; tone?: Tone; at?: string } }
    | { kind: 'timeline'; items: { text: string; at?: string }[]; tone?: Tone }
    | { kind: 'icons'; items: { icon: IconName; label?: string; at?: string; tone?: Tone }[]; size?: number }
    | { kind: 'custom'; name: string }
  );

export type SceneSpec = {
  /** "stack" centers blocks in a column; "split" puts col 0 left and col 1 right. */
  layout?: 'stack' | 'split';
  blocks: Block[];
};

export type LessonData = {
  id: string;
  number: number;
  stage: string;
  title: string;
  next: { lesson: number; title: string };
  scenes: Record<number, SceneSpec>;
};
