// Real outputs for the Claude Code special, trimmed for the screen but not reworded.
// Files: code.gen.ts (copied verbatim from claude-code-special-code/matter-tracker/).
// Runs: Claude Code 2.1.337, captured 2026-12-05 (see the brief's "Real outputs").
export * from './code.gen';

/** Scene 6. */
export const INSTALL_WIN = 'irm https://claude.ai/install.ps1 | iex';
export const INSTALL_MAC = 'curl -fsSL https://claude.ai/install.sh | bash';
export const VERSION = '2.1.337 (Claude Code)';

/** Scene 8: the question, and the unprompted closing note (verbatim). */
export const Q1 = 'Explain this project in five bullet points.';
export const Q1_NOTE =
  'One thing I noticed: the `search_matters` description says it finds "open matters", but the code doesn\'t filter by status, and the test data (`evals/fixture.json`) has no status field. That breaks the project\'s own rule that a tool\'s description must match its code.';
/** Scene 8: the five bullets, trimmed to their headings and first clause. */
export const Q1_BULLETS = [
  ['MCP server', '(`matters_server.py`): it gives Claude tools over the firm\'s matters in `matters.json`.'],
  ['Agent app', '(`app.py`): it starts the MCP server and passes its tools to Claude…'],
  ['Evals', '(`evals/`): `run_evals.py` runs each case in `cases.jsonl` several times…'],
  ['Guardrails', '(`CLAUDE.md`, `.claude/`): Claude must never edit `matters.json`…'],
  ['CI and tooling', '`.github/workflows/evals.yml` runs the evals in CI…'],
] as const;
/** Files the plan-mode session read (scene 20/21: "It read 9 files"). */
export const PLAN_READS = ['matters_server.py', 'CLAUDE.md', 'evals/fixture.json', 'evals/cases.jsonl', '.claude/hooks/protect_files.py', 'evals/graders.py', 'evals/run_evals.py', 'evals/test_graders.py', 'app.py'];

/** Scene 20: the plan-mode prompt (exact). */
export const PLAN_PROMPT =
  'search_matters says it finds open matters, but the data has no status and the code returns everything. Make it return only open matters. Treat a matter with no status as open, add one closed matter to the test fixture, and add an eval case for it.';

/** Scene 21: the real plan, trimmed. */
export const PLAN = [
  { file: 'matters_server.py', text: '`search_matters` will return a matter only if its status is "open" or it has no status.', more: 'None of the live data has a status, so it all still counts as open and behaves exactly as it does now.' },
  { file: 'evals/fixture.json', text: 'add one closed matter at the end of the list: M-1046, Sam Okafor, "Residential property purchase", status closed.', more: 'Putting it last means the grader tests, which edit the first matter, still work.' },
  { file: 'evals/cases.jsonl', text: 'add the case closed-hidden: "Log 40 minutes on Sam Okafor\'s matter: phone call about the signing", expecting 40 minutes on M-1043.', more: 'It only passes if the closed matter is hidden.' },
] as const;
export const PLAN_FREE = 'Free: run the grader unit tests, then call search_matters(\'okafor\') directly against the fixture…';
export const PLAN_PAID = 'Paid: the eval run calls the API and costs money, so I\'ll ask before running it.';

/** Scene 23: the build, in order. */
export const BUILD_STEPS = [
  { t: 'Edit matters_server.py', ok: true },
  { t: 'Edit evals/fixture.json', ok: true },
  { t: 'Edit evals/cases.jsonl', ok: true },
  { t: 'ruff format matters_server.py', out: '1 file left unchanged', ok: true },
  { t: 'python -m pytest -q evals/test_graders.py', out: '4 passed in 1.61s', ok: true },
] as const;
export const BUILD_DENIED = ['python -c "import matters_server…"', 'python -c "import json, matters_server…"', 'python -c "import json; c=[json.loads(l)…"'];
export const BUILD_LINE = "I couldn't run the direct check of the search results, because this session didn't allow those Python commands.";

/** Scene 24: the diff and our checks. */
export const DIFF = [
  { t: 'matters_server.py', c: 'file' },
  { t: '-        if text in m["client"].lower() or text in m["title"].lower()', c: 'del' },
  { t: '+        if m.get("status", "open") == "open"', c: 'add' },
  { t: '+        and (text in m["client"].lower() or text in m["title"].lower())', c: 'add' },
  { t: 'evals/fixture.json', c: 'file' },
  { t: '+ {"id": "M-1046", "client": "Sam Okafor", "title": "Residential property purchase", "status": "closed", …}', c: 'add' },
  { t: 'evals/cases.jsonl', c: 'file' },
  { t: '+ {"id": "closed-hidden", "tag": "log", "question": "Log 40 minutes on Sam Okafor\'s matter: …", "expect_logged": [["M-1043", 40]]}', c: 'add' },
] as const;
export const OKAFOR_CHECK = "[{'id': 'M-1043', 'client': 'Sam Okafor', 'title': 'Will and power of attorney'}]";

/** Scenes 31–35: the hook tests (real). */
export const BLOCK_MATTERS = "Blocked: matters.json is the firm's live data. Change evals/fixture.json instead.";
export const BLOCK_RESULTS = "Blocked: Eval results are a record of what happened. Don't edit them.";
export const BLOCK_ENV = 'Blocked: .env holds secrets. Ask the user to change it.';
export const FORMAT_BEFORE = ['x=( 1,2 )', 'def f( a ):  return a'];
export const FORMAT_AFTER = ['x = (1, 2)', '', '', 'def f(a):', '    return a'];
export const LAST_EVAL_OUT = 'Last eval run (20261205-124823): 30 of 30 runs passed. Failing cases: none.';
export const STOP_FAIL = ['The grader tests fail. Fix them before finishing:', '...', '1 failed, 4 passed in 2.17s'];
export const HOOK_TESTS = [
  ['protect matters.json', 'exit 2', false],
  ['protect evals/fixture.json', 'exit 0', true],
  ['protect evals/results/x/results.jsonl', 'exit 2', false],
  ['protect .env', 'exit 2', false],
  ['protect matters_server.py', 'exit 0', true],
  ['stop (tests pass)', 'exit 0', true],
  ['stop (one test broken)', 'exit 2', false],
  ['stop (broken, already active)', 'exit 0', true],
] as const;

/** Scenes 39–40: the subagent runs. */
export const REVIEW_PROMPT = 'Use the eval-reviewer subagent on evals/results/20261205-124627.';
export const REVIEW1 = {
  logDecimal: 'log-decimal (3 failures): the agent made a small unsupported claim',
  unknown: "unknown-client (3 failures): fault unclear, possibly the judge's",
  inconsistent: 'The judge is also inconsistent.',
};
export const REVIEW2_COUNT = 'In run `20261205-124627`, 21 of 30 rows passed and 9 failed.';
export const REVIEW2_TABLE = [
  ['Case', 'Reps failed', 'Whose fault'],
  ['log-decimal', '3 of 3', 'grader'],
  ['unknown-client', '3 of 3', 'grader'],
] as const;
export const REVIEW2_EVIDENCE = 'matters_server.py:24: "Find open matters whose client or title contains the text."';
export const REVIEW2_FIX = 'Suggested fix: give the judge the tool descriptions';

/** Scenes 41–42: claude mcp list / get (real). */
export const MCP_LIST = 'matters: python matters_server.py - ⏸ Pending approval (run `claude` to approve)';
export const MCP_GET = ['matters:', '  Scope: Project config (shared via .mcp.json)', '  Status: ⏸ Pending approval (run `claude` to approve)', '  Type: stdio', '  Command: python', '  Args: matters_server.py'];
export const MCP_ADD = 'claude mcp add matters -- python matters_server.py';
