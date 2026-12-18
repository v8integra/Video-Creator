import type { PlanSection } from '../../components/PlanPeek';

/**
 * The habit tracker plan as shown on screen: the real section headings from
 * habit-tracker-plan.md, with each section condensed to a few lines.
 */
export const HABIT_PLAN: PlanSection[] = [
  { title: 'Goal', lines: ['A small web app: add daily habits, check them off,', 'see streaks and a calendar heatmap. Saves locally.', 'One sentence: For anyone building better habits,', 'it shows at a glance what they did today', 'and how long their streaks are.'] },
  { title: 'How to work', lines: ['1. Read this whole plan first.', '2. Build one slice at a time, in order.', '3. Stop after each slice for my review.', '4. Ask instead of guessing.'] },
  { title: 'Must have', lines: ['- Add, rename and delete habits', '- Check off today with one click', '- Current and best streak', '- 12-week calendar heatmap', '- Saved locally; export and import'] },
  { title: 'Not in this version', lines: ['- Accounts, login, cloud sync', '- Weekly habits', '- Reminders or notifications', '- Charts beyond the heatmap'] },
  { title: 'Tech stack', lines: ['- Vite + React + TypeScript', '- Vitest for tests', '- date-fns for date math', '- No other dependencies without asking me first'] },
  { title: 'Data model', lines: ['Habit: id, name, color, createdAt', 'Completions: habitId -> list of days', 'Dates are local "YYYY-MM-DD" strings,', 'never timestamps.'] },
  { title: 'Streak rules', lines: ['- Current streak counts back from today', '- Today not done but yesterday done: still counts', '- Best streak: longest run ever', '- Tests: month boundary, year boundary, duplicates'] },
  { title: 'Screens', lines: ['1. Today: habits, checkboxes, progress bar', '2. Habit detail: streaks + 12-week heatmap', '3. Settings: export, import, clear'] },
  { title: 'Build slices', lines: ['1. Setup   2. Date + streak logic   3. Storage', '4. Today view   5. Streaks on cards', '6. Detail + heatmap   7. Edit and delete', '8. Settings   9. Polish   10. Ship'] },
  { title: 'Definition of done', lines: ['- All tests pass', '- No TypeScript or console errors', '- Works at phone and desktop widths', '- Keyboard usable, with labels'] },
  { title: 'Suggested CLAUDE.md', lines: ['Commands: npm run dev, npm test', 'Rules: strict TypeScript, small components,', 'no new dependencies without asking,', 'one slice at a time.'] },
];
