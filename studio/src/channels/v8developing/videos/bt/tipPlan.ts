import type { PlanSection } from '../../components/PlanPeek';
import data from '../../script/build-data/build-test.json';

/** The tip calculator plan as shown on screen: real headings from tip-calculator-plan.md, condensed. */
export const TIP_PLAN: PlanSection[] = [
  { title: 'Goal', lines: ['Split a restaurant bill, tip included, between a group.', 'Runs in the browser. Nothing is saved.', 'One sentence: For people splitting a restaurant bill,', "it shows each person's share with tip in a few taps."] },
  { title: 'How to work', lines: ['1. Read this whole plan first.', '2. Build one slice at a time, in order.', '3. Stop after each slice and wait for my OK.', '5. If anything is unclear, ask instead of guessing.'] },
  { title: 'Must have', lines: ['- Enter the bill amount', '- Preset tips: 10%, 15%, 18%, 20%, 25%', '- Number of people (1–20)', "- Result: tip, total, each person's share", '- Rounding up to the next whole dollar'] },
  { title: 'Not in this version', lines: ['- A custom tip percentage', '- Saving favorite tip amounts', '- Splitting by item', '- Other currencies, dark mode, sharing'] },
  { title: 'Tech stack', lines: ['- Vite + React + TypeScript, Vitest', '- One plain styles.css', '- No other dependencies without asking me first'] },
  { title: 'Tricky rules: money', lines: ['- All math in whole cents, never decimal dollars', '- Uneven splits: some pay one cent more;', '  shares always add up exactly to the total', '- $100.00 at 15% split 3 ways → $38.34, $38.33, $38.33', '- Rounding up: $115.00 split 3 ways → $39.00 each'] },
  { title: 'Build slices', lines: ['1. Setup   2. Math + tests   3. Input form', '4. Results view   5. Rounding up', '6. Polish and ship'] },
];

export const SLICE_TITLES = data.slices.map((s) => s.title);
export const SLICES = data.slices;
export const slice = (n: number) => data.slices[n - 1];
