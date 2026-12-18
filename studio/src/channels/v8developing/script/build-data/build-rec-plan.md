# Tip Calculator: Build Plan

Build-along test project (not published) · App · Difficulty: Easy

## Goal

A small web app that splits a restaurant bill, including the tip, between a group of people. Everything runs in the browser. Nothing is saved.

**One sentence:** For people splitting a restaurant bill, it shows each person's share with tip in a few taps.

## How to work (instructions for Claude Code)

1. Read this whole plan first. Then build **one slice at a time**, in the order under "Build slices".
2. After each slice, stop and summarize what changed and how to test it. Wait for my OK before the next slice.
3. Keep changes small and focused. Don't add anything from "Not in this version".
4. Write the money tests before or alongside the math (slice 2).
5. If anything in this plan is unclear or seems wrong, ask instead of guessing.
6. I'm on Windows. Use commands that work in PowerShell.

## Must have

- Enter the bill amount.
- Pick a tip percentage from preset buttons: 10%, 15%, 18%, 20%, 25%.
- Enter the number of people (1–20).
- A clear result: tip amount, total, and each person's share.
- Rounding up: an option that rounds each person's share up to the next whole dollar, and shows the extra tip that creates.

## Not in this version

- A custom tip percentage.
- Saving favorite tip amounts.
- Splitting by item.
- Currencies other than US dollars.
- Dark mode.
- Sharing the result.

## Tech stack and limits

- Vite + React + TypeScript
- Vitest for tests
- One plain `styles.css` with CSS variables (no UI framework)
- No other dependencies without asking me first

## Data model

Nothing is saved. The app holds three inputs in memory:

```ts
type Inputs = {
  billCents: number;   // whole cents, never floating-point dollars
  tipPercent: 10 | 15 | 18 | 20 | 25;
  people: number;      // 1–20
};
```

## Tricky rules: money (put these in tests)

- Do all math in **whole cents** (integers). Convert to dollars only for display, always with two decimal places.
- Tip = bill × percent, rounded to the nearest cent (half rounds up).
- Total = bill + tip.
- **Splitting:** when the total doesn't divide evenly, some people pay one cent more. The shares must always add up exactly to the total, never a cent more or less. Show it as, for example, "2 people pay $33.34, 1 pays $33.33".
- **Rounding up:** each share rounds up to the next whole dollar. The extra is shown as "Extra tip from rounding: $X.XX". A share that is already a whole dollar stays the same.
- Empty, zero or invalid bill: show no result and a short hint, never "NaN" or "$0.00 each".

Test cases to include at minimum:
- $100.00 at 10% → tip $10.00, total $110.00.
- $100.00 at 15% split 3 ways → total $115.00 → shares $38.34, $38.33, $38.33 (they add up to $115.00).
- $50.00 at 15% → tip $7.50.
- $33.33 at 18% → tip $6.00 (5.9994 rounds to 6.00).
- $10.00 at 20% split 7 ways → $12.00 total → shares add up exactly to $12.00.
- Rounding up: $115.00 split 3 ways → each pays $39.00, extra tip $2.00.
- Rounding up when a share is already a whole dollar: $50.00 at 20% split 3 ways → total $60.00 → each pays $20.00, extra tip $0.00.
- Bill of $0.00 and an empty bill → no result.

## Screens

1. **Calculator (the only screen)**
   - Bill amount input (dollars and cents, numeric keyboard on phones).
   - Five tip buttons in a row; the selected one is highlighted.
   - People stepper (− and + buttons, 1–20).
   - "Round up each share" toggle.
   - Result card: tip, total, each person's share (or the split line when uneven), and the rounding extra when on.

## Build slices

1. **Setup.** Vite + React + TS, Vitest, a blank page, `npm run dev` and `npm test` working. Create `CLAUDE.md` (below).
2. **Math + tests.** Pure functions in `src/lib/money.ts` (parse dollars to cents, format cents, tip, total, split, round up) with all test cases above. No UI yet.
3. **Input form.** Bill input, tip buttons, people stepper, wired to state.
4. **Results view.** Result card showing tip, total and shares, including the uneven split line; hint when there's no valid bill.
5. **Rounding up.** The toggle, rounded shares and the extra-tip line, with tests.
6. **Polish and ship.** Phone layout, keyboard focus states, labels on every control, a production build that runs, and a README.

## Definition of done

- All tests pass with `npm test`.
- No TypeScript errors, and no console errors in the browser.
- Shares always add up exactly to the total (tested).
- Works at 375 px wide (phone) and 1440 px wide (desktop).
- Every control can be used with the keyboard and has an accessible label.

## Suggested CLAUDE.md

```md
# Tip Calculator

## Commands
- Dev server: npm run dev
- Tests: npm test
- Type check: npx tsc --noEmit
- Build: npm run build

## Rules
- Money is always integer cents. Never use floating-point dollars for math.
- Business logic lives in src/lib as pure functions with tests.
- Components stay small; one component per file.
- No new dependencies without asking.
- Build one slice at a time and stop for review after each.
- After I approve a slice, I run /checkpoint, which commits it. Don't commit on your own.
```
