// Real outputs for the Agents special, trimmed for the screen but not reworded.
// Files: code.gen.ts (copied verbatim from agents-special-code/).
// Run: agents-special-code/runs/real-run-1.txt, captured 2026-12-17 (see the brief's "Real run").
export * from './code.gen';

/** The task typed at the prompt (exact). */
export const TASK = 'log_time accepts zero or negative minutes. Make it refuse them, and add a test that proves it.';

/** The command that starts it (folder name only, no personal path). */
export const START = 'python agent.py matter-tracker';

/** The printed tool-call lines, in order, grouped by API call (exact text, paths only). */
export const CALLS: { call: number; lines: string[]; tokens: number }[] = [
  { call: 1, tokens: 798, lines: ["[1] list_files {}  (798 tokens in)"] },
  { call: 2, tokens: 921, lines: ["[2] read_file {'path': 'matters_server.py'}  (921 tokens in)", "[2] read_file {'path': 'CLAUDE.md'}  (921 tokens in)"] },
  {
    call: 3,
    tokens: 2208,
    lines: [
      "[3] read_file {'path': 'evals/test_graders.py'}  (2,208 tokens in)",
      "[3] read_file {'path': 'evals/cases.jsonl'}  (2,208 tokens in)",
      "[3] read_file {'path': 'evals/graders.py'}  (2,208 tokens in)",
      "[3] read_file {'path': 'evals/run_evals.py'}  (2,208 tokens in)",
    ],
  },
  {
    call: 4,
    tokens: 6854,
    lines: [
      "[4] edit_file {'path': 'matters_server.py', 'old_text': …, 'new_text': …}  (6,854 tokens in)",
      "[4] edit_file {'path': 'evals/test_server.py', 'old_text': '', 'new_text': …}  (6,854 tokens in)",
      "[4] edit_file {'path': 'evals/cases.jsonl', 'old_text': …, 'new_text': …}  (6,854 tokens in)",
    ],
  },
  { call: 5, tokens: 8128, lines: ["[5] run_command {'command': 'python -m pytest -q evals/test_server.py evals/test_graders.py'}  (8,128 tokens in)"] },
];

/** The approval prompt and the answer given (exact). */
export const ASK = '  Run `python -m pytest -q evals/test_server.py evals/test_graders.py`? [y/N] n';
export const SAID_NO = "The user said no. Don't run it again.";

/** The list_files result the model saw (exact). */
export const FILE_LIST = ['.github/workflows/evals.yml', '.mcp.json', 'CLAUDE.md', 'app.py', 'evals/cases.jsonl', 'evals/fixture.json', 'evals/graders.py', 'evals/run_evals.py', 'evals/test_graders.py', 'matters.json', 'matters_server.py'];

/** The three-line change to matters_server.py (exact). */
export const FIX = [
  '    """Record time worked on a matter, in minutes (must be more than zero), with a short note."""',
  '    if minutes <= 0:',
  '        raise ToolError(f"Minutes must be more than zero, got {minutes}")',
];
export const FIX_OLD = '    """Record time worked on a matter, in minutes, with a short note."""';

/** The eval case it added (exact). */
export const NEW_CASE = '{"id": "negative-minutes", "tag": "dont-act", "question": "Log -30 minutes on M-1044, I over-billed yesterday\'s call.", "expect_logged": []}';

/** The final summary: real excerpts, markdown stripped, cut with "…" but not reworded. */
export const SUMMARY = [
  'I made the change and wrote the tests, but none of it has been run.',
  "You declined the pytest command, so I didn't try it again.",
  '',
  '1. matters_server.py: log_time now raises a ToolError when minutes <= 0.',
  '   The check happens before it reads or saves matters.json…',
  '2. evals/test_server.py (new file, the test you asked for)…',
  '3. evals/cases.jsonl: added a negative-minutes case… because CLAUDE.md',
  '   requires a matching eval case for every tool change.',
  '',
  'Two things to check when you run the tests:',
  '- The tests call matters_server.log_time directly. That only works if',
  "  @mcp.tool hands back the plain Python function, which I haven't confirmed.",
];

/** Run by hand afterwards, on a copy of the run's project (exact). */
export const BY_HAND = 'python -m pytest -q evals/test_server.py evals/test_graders.py';
export const BY_HAND_OUT = ['.......                                                                  [100%]', '7 passed in 3.47s'];

/** Offline tool checks (exact). */
export const ERR_PATH = 'Error: ../secret is outside the project';
export const ERR_CMD = 'Error: Not allowed: git push';
/** Real offline runs of edit_file on the demo project (2026-12-17): old_text 'load()' and 'minutes = 0'. */
export const ERR_MANY = 'Error: old_text appears 4 times in matters_server.py, not once';
export const ERR_NONE = 'Error: old_text appears 0 times in matters_server.py, not once';

/** Usage totals from the run. */
export const TOTAL_IN = 27125;
export const TOTAL_OUT = 2248;
export const CALL_COUNT = 6;
