/**
 * Lesson 3 · real, captured text. Nothing here is typed by hand.
 *
 * 1. Node output: the files below were run as hello.js with Node v26.15.0 (the current LTS) on
 *    2026-12-16 in a scratch folder. The only change is the folder path, replaced with
 *    C:\\Users\\sam\\learn-to-code (a C:\\Users\\sam folder can't be created on this machine).
 * 2. PATH error (scene 18): first line of the real Windows PowerShell 5.1 message, captured with
 *    PATH cleared (`$env:Path = "C:\\Windows\\System32"; node -v`).
 * 3. AI tie-in (scenes 28–29): `claude -p` (Claude Code 2.1.346, no tools) with the scene 28 prompt
 *    and the full ERROR_A output pasted under it. The screen shows AI_ANSWER trimmed (whole lines
 *    dropped), never reworded. Full answer below in AI_ANSWER_FULL.
 * 4. Browser Console (scenes 10–13, Short): console.log returns undefined (MDN), and the Console
 *    prints each line's return value, so `undefined` follows each logged line.
 */

export const NODE_VERSION = 'v26.15.0';
export const FOLDER = 'C:\\Users\\sam\\learn-to-code';
export const PROMPT_PS = `PS ${FOLDER}>`;
export const PROMPT_HOME = 'PS C:\\Users\\sam>';

/** File states (mock data spec in the brief). */
export const FILE_A = ['console.log("Hello, world");'];
export const FILE_B = ["console.log(\"Hello, world\");", "console.log(\"My name is Sam\");", "console.log(\"I'm learning to code\");"];
export const FILE_C = ["console.log(\"Hello, world\");", "consol.log(\"My name is Sam\");", "console.log(\"I'm learning to code\");"];
export const FILE_D = ["console.log(\"Hello, world\");", "console.log(\"My name is Sam);", "console.log(\"I'm learning to code\");"];

export const OUT_A = ["Hello, world"];
export const OUT_B = ["Hello, world", "My name is Sam", "I'm learning to code"];
/** File C · ReferenceError (line 1 printed, line 3 never ran). */
export const ERROR_A = ["Hello, world", "C:\\Users\\sam\\learn-to-code\\hello.js:2", "consol.log(\"My name is Sam\");", "^", "", "ReferenceError: consol is not defined", "    at Object.<anonymous> (C:\\Users\\sam\\learn-to-code\\hello.js:2:1)", "    at Module._compile (node:internal/modules/cjs/loader:1968:14)", "    at Object..js (node:internal/modules/cjs/loader:2108:10)", "    at Module.load (node:internal/modules/cjs/loader:1690:32)", "    at Module._load (node:internal/modules/cjs/loader:1480:12)", "    at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)", "    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:173:5)", "    at node:internal/main/run_main_module:33:47", "", "Node.js v26.15.0"];
/** File D · SyntaxError (nothing printed). */
export const ERROR_B = ["C:\\Users\\sam\\learn-to-code\\hello.js:2", "console.log(\"My name is Sam);", "            ^^^^^^^^^^^^^^^^^", "", "SyntaxError: Invalid or unexpected token", "    at wrapSafe (node:internal/modules/cjs/loader:1900:18)", "    at Module._compile (node:internal/modules/cjs/loader:1942:20)", "    at Object..js (node:internal/modules/cjs/loader:2108:10)", "    at Module.load (node:internal/modules/cjs/loader:1690:32)", "    at Module._load (node:internal/modules/cjs/loader:1480:12)", "    at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)", "    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:173:5)", "    at node:internal/main/run_main_module:33:47", "", "Node.js v26.15.0"];
/** `node -v` */
export const VERSION_OUT = ["v26.15.0"];
/** console.log(2 + 3), console.log("2 + 3"), console.log("5" + 3) run with Node. */
export const MATH_OUT = ["5", "2 + 3", "53"];
/** The puzzle's answer: never shown in Lesson 3 (Lesson 5 explains it). */
export const PUZZLE = 'console.log("5" + 3)';
export const PUZZLE_ANSWER = "53";

export const PATH_ERROR = "node : The term 'node' is not recognized as the name of a cmdlet, function, script file, or operable program.";

export const CONSOLE = [
  { input: 'console.log("Hello, world")', out: 'Hello, world' },
  { input: 'console.log(2 + 3)', out: MATH_OUT[0] },
  { input: 'console.log("2 + 3")', out: MATH_OUT[1] },
];

export const AI_PROMPT = "I'm learning JavaScript. I ran my program with Node and got the error below. Explain what each part of the error message means. Don't fix my code or show me the corrected line. I want to find the fix myself.";

/** The full real answer (markdown), kept for reference. */
export const AI_ANSWER_FULL = "Here's what each part of the error means, from top to bottom.\n\n### 1. `Hello, world`\nThis isn't part of the error. It's normal output from your program. It tells you line 1 ran fine, so the problem starts after that.\n\n### 2. `C:\\Users\\sam\\learn-to-code\\hello.js:2`\nThis is the file where the error happened, followed by a colon and the line number. Here that's line 2 of `hello.js`.\n\n### 3. The code line and the `^`\n```\nconsol.log(\"My name is Sam\");\n^\n```\nNode prints the line that caused the problem. The caret (`^`) points to where on that line it got stuck, which is the very first character here. Whatever starts at that spot is what Node couldn't handle.\n\n### 4. `ReferenceError: consol is not defined`\nThis is the most important line. It has two parts:\n- **`ReferenceError`** is the type of error. It means your code used a name (a variable, function or object), and JavaScript looked for something with that name but found nothing.\n- **`consol is not defined`** is the specific message. It tells you exactly which name it couldn't find: `consol`. JavaScript doesn't guess what you meant. It looks up the exact name you typed, character for character.\n\nSo the question to ask yourself is: \"Is `consol` really the name of something that exists in JavaScript? Compare it closely with how you've seen it written in examples.\"\n\n### 5. The stack trace (the `at ...` lines)\nThis is the chain of function calls that were running when the error happened, with the most recent call on top.\n- **`at Object.<anonymous> (C:\\Users\\sam\\learn-to-code\\hello.js:2:1)`** is your code. `<anonymous>` means the code is at the top level of your file, not inside a named function. `2:1` means **line 2, column 1**, which matches the `^`.\n- **All the `node:internal/...` lines** are Node's own code that loads and runs your file (`Module._compile`, `Module.load` and so on). You can almost always ignore these. The bug is nearly always in the lines that point to *your* files.\n\n**Tip:** In a long stack trace, look for the first line that shows a path to one of your own files. That's usually where to start.\n\n### 6. `Node.js v26.15.0`\nThis is just the version of Node you're running. It helps when you're searching online or asking someone for help, but it isn't related to this bug.\n\n---\n\n**To sum up:** Node is saying \"On line 2, column 1 of hello.js, you used a name called `consol`, and nothing with that name exists.\" Compare that line closely with line 1, which ran fine, and you should spot it.";

/** Trimmed for the screen: whole lines taken from AI_ANSWER_FULL, in order. */
export const AI_ANSWER = [
  { head: '1. Hello, world', text: 'It tells you line 1 ran fine, so the problem starts after that.' },
  { head: '2. C:\\Users\\sam\\learn-to-code\\hello.js:2', text: 'Here that\'s line 2 of hello.js.' },
  { head: '4. ReferenceError: consol is not defined', text: 'This is the most important line.' },
  { head: '', text: 'It means your code used a name (a variable, function or object), and JavaScript looked for something with that name but found nothing.' },
  { head: '5. The stack trace (the at ... lines)', text: 'You can almost always ignore these.' },
  { head: 'To sum up:', text: 'Compare that line closely with line 1, which ran fine, and you should spot it.' },
];

/** Throws at render time if the screen text drifts from the captures. */
const check = (label: string, ok: boolean) => {
  if (!ok) throw new Error(`lesson-03-real: ${label}`);
};
const plain = AI_ANSWER_FULL.replace(/[*`]/g, '');
for (const a of AI_ANSWER) {
  check(`AI line not in the real answer: "${a.text}"`, plain.includes(a.text));
  if (a.head) check(`AI heading not in the real answer: "${a.head}"`, plain.includes(a.head));
}
check('ReferenceError line', ERROR_A.includes('ReferenceError: consol is not defined'));
check('SyntaxError line', ERROR_B.includes('SyntaxError: Invalid or unexpected token'));
check('line 1 printed before the ReferenceError', ERROR_A[0] === 'Hello, world');
check('nothing printed before the SyntaxError', ERROR_B[0].endsWith('hello.js:2'));
check('Node version', ERROR_A[ERROR_A.length - 1] === `Node.js ${NODE_VERSION}` && VERSION_OUT[0] === NODE_VERSION);
check('2 + 3', MATH_OUT[0] === '5' && MATH_OUT[1] === '2 + 3');
