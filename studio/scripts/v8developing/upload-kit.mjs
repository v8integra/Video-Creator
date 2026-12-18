// Writes out/<id>/<id>-youtube.txt: title, description (with chapter timestamps from the
// real scene timings), tags and upload settings. Title, opener and tags come from the brief.
//
//   npm run upload-kit -- video-01
import fs from 'node:fs';
import path from 'node:path';
import { leadSeconds, leadFrames } from './conventions.mjs';
import { channelNamed, studioRoot } from '../lib/channels.mjs';

// Video-Creator: root is the studio folder (shared public/, out/, whisper/); src and briefs come from channels/v8developing.json.
const ch = await channelNamed('v8developing');
const root = studioRoot;
const chSrc = ch.src;
const briefsDir = ch.briefsDir;
const FPS = 30;
const SCENE_PAD = 0.5;

// Chapters: [first scene number, label]. YouTube needs the first at 0:00, at least
// three, each at least 10 seconds long.
const CHAPTERS = {
  'video-01': [
    [1, 'Intro'],
    [3, 'AI engineering in one sentence'],
    [4, 'Foundation models and APIs'],
    [5, 'Chatting vs building a product'],
    [6, "Why you can't just ship the model"],
    [8, 'Part 1: Instructions'],
    [9, 'Part 2: Context and data (RAG)'],
    [10, 'Part 3: Tools and agents'],
    [11, 'Part 4: Evals'],
    [12, 'Part 5: Guardrails, cost and speed'],
    [13, 'Part 6: Interface'],
    [14, 'A real example: receipts to a spreadsheet'],
    [15, 'Building software with AI tools'],
    [16, 'Do you need a PhD?'],
    [17, 'Recap'],
  ],
  'video-02': [
    [1, 'The one-prompt myth'],
    [2, 'The eight-step map'],
    [3, 'Step 1: Pick a real problem'],
    [4, 'Step 2: Write a plan'],
    [5, 'Step 3: Set up context with CLAUDE.md'],
    [6, 'Step 4: Build in small slices'],
    [7, 'What a good slice request looks like'],
    [8, 'Step 5: Review the changes'],
    [9, 'Step 6: Test it'],
    [10, 'Save a checkpoint and repeat'],
    [11, 'One real lap'],
    [12, 'Step 7: Ship it'],
    [13, 'Step 8: Learn and update'],
    [14, 'Honest warnings'],
    [15, 'When the agent goes in circles'],
    [16, 'Recap'],
  ],
  'video-03': [
    [1, 'Three titles that sound alike'],
    [2, 'The restaurant analogy'],
    [3, 'What an ML engineer does'],
    [4, 'What an AI engineer does'],
    [5, 'What a software engineer does'],
    [6, 'One app, three roles'],
    [7, 'How to read a job post'],
    [8, 'Side by side'],
    [9, 'What all three share'],
    [10, 'Where should you start?'],
    [11, 'Mistakes when picking a path'],
    [12, 'A simple first step'],
    [13, 'What this channel is for'],
  ],
};

// The AI series brief is only needed for video-0N kits, and it may have been moved
// out of the series folder once those videos shipped, so load it lazily.
const briefName = fs.readdirSync(briefsDir).find((f) => f.endsWith('.md') && f.includes('Video Series Brief'));
const brief = briefName ? fs.readFileSync(path.resolve(briefsDir, briefName), 'utf8') : '';
const timings = JSON.parse(fs.readFileSync(path.join(chSrc, 'script/timings.json'), 'utf8'));
const tags = brief.match(/\*\*Tags \(all three\):\*\* (.+)/)?.[1].replace(/\.$/, '') ?? '';

const stamp = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const LONG_TITLES = {
  'Video 1': 'What Is AI Engineering? (No Hype, No Math)',
  'Video 2': 'How I Build Apps With AI Tools (The Real Workflow)',
  'Video 3': 'AI Engineer vs ML Engineer vs Software Engineer',
  'Video 4': 'The Software Job Market Right Now: What the Data Shows',
  'Video 5': 'Same Input, Same Output? The Biggest Difference Between Code and AI',
  'Video 6': 'Unit Tests vs Evals: How to Test Something That Changes Its Answers',
  'Video 7': "How I'd Become an AI Engineer From Zero (Roadmap)",
  'Video 8': 'Are AI Jobs Growing While Software Jobs Shrink? (The Data, Nov 2026)',
  'Video 9': 'Bugs vs Hallucinations: Two Kinds of "Wrong"',
  'Video 10': 'The 5 Words Every AI Beginner Needs: Tokens, Context Window, Prompt, RAG, Agent',
  'Video 12': 'Servers vs Tokens: How AI Costs Work Differently',
  'Video 13': 'Your First AI App in an Afternoon (Python, Step by Step)',
  'Video 14': 'What Companies Actually Want From AI Engineers (Job Posts Broken Down)',
  'Video 15': 'Adding an AI Feature to an App You Already Have',
  'Video 16': "What AI Actually Changes About a Software Engineer's Job",
  'Video 17': 'Colleges and Degrees That Teach AI Engineering',
  'build-00': 'Plan Before You Prompt: How I Plan Every App I Build With AI',
  'build-01': 'Building a Habit Tracker With Claude Code: The Real Build, Start to Finish',
  'build-02': 'Building a Snake Game With Claude Code: Power-Ups, Phone Controls and a Real Engineering Doc',
  'build-03': 'Building an Expense Splitter With Claude Code: The Bug My AI Missed',
  'Special-MCP': 'MCP From Zero: What It Is, How It Works, and How to Build One',
  'Special-Evals': 'How to Test Your AI Agent: Evals From Zero',
  'Special-ClaudeCode': 'Claude Code From Zero: The Full Setup (CLAUDE.md, Skills, Hooks, Subagents)',
  'Special-Agents': 'AI Agents From Zero: Build One in 100 Lines of Code',
};

const AI_USE = `- AI use (Studio asks four questions): answer No to all four.
  - Real person appears to say or do something they didn't: No. A generic synthetic voice reads your own script; it isn't a clone of anyone.
  - Altered footage of a real event or place: No. There's no real footage.
  - Realistic-looking scene that didn't happen: No. These are flat, clearly animated graphics and original mock-ups.
  - Music that's the main focus: No. It's a quiet background pad.`;

/** Build-alongs: title, tags and playlist from the brief's table; its description template with real chapter times. */
// Narration: every new video is the channel owner's own voice, cloned locally with voice-bench
// (channels/v8developing.json disclosure.narration). YouTube's "Disclosing use of GenAI content" help page
// (support.google.com/youtube/answer/14328491, checked 2026-12-02) lists "Cloning one's own voice to
// create voice overs or dubs" among the uses that don't need disclosure.
// Videos published before voice-bench used other voices. These lists are history only, so a kit
// regenerated for an old video still states what that upload really used. Never add to them.
const PAST_STOCK_AI_VOICE = new Set(['video-01', 'video-02', 'video-03', 'video-04', 'video-05', 'video-06', 'build-sample', 'build-rec', 'build-rec2', 'build-rec2-header', 'build-01', 'build-02', 'build-03', 'short-01', 'short-02', 'short-03', 'short-04', 'short-05', 'short-06', 'short-07', 'short-08', 'short-09', 'short-10', 'short-11', 'short-12', 'short-13', 'short-14', 'short-15', 'build-00', 'build-test', 'build-00-short-01', 'build-00-short-02', 'build-01-short-01', 'build-01-short-02', 'build-02-short-01', 'build-02-short-02', 'build-03-short-01', 'build-03-short-02']);
const PAST_HOSTED_CLONE = new Set(['video-07', 'short-16', 'short-17', 'video-08', 'short-18', 'short-19', 'video-09', 'short-20', 'short-21', 'short-22', 'video-10', 'short-23', 'short-24', 'video-11', 'short-25', 'short-26', 'short-27', 'video-12', 'short-28', 'short-29', 'short-30', 'video-13', 'short-31', 'short-32', 'video-14', 'short-33', 'short-34', 'short-35', 'video-15', 'short-36', 'short-37', 'video-16', 'short-38', 'short-39', 'short-40', 'special-mcp', 'short-mcp-1', 'short-mcp-2']);
const SELF_CLONE = { has: (id) => !PAST_STOCK_AI_VOICE.has(id) };
const cloneTool = (id) => (PAST_HOSTED_CLONE.has(id) ? 'ElevenLabs' : 'voice-bench with Qwen3-TTS, run locally');
const aiUse = (id, visuals = 'These are flat, clearly animated graphics and original mock-ups.') =>
  SELF_CLONE.has(id)
    ? `- AI use (Studio asks four questions): answer No to all four.
  - Real person appears to say or do something they didn't: No. The narration is an AI clone of my own voice, reading my own script. YouTube lists using a clone of your own voice as not needing disclosure.
  - Altered footage of a real event or place: No. There's no real footage.
  - Realistic-looking scene that didn't happen: No. ${visuals}
  - Music that's the main focus: No. It's a quiet background pad.
  - The description says "Narration: my own voice, cloned with AI (${cloneTool(id)})" for transparency.`
    : `${AI_USE}
  - The description still says "Narration: AI voice" for transparency.`;
const narrationLine = (id) => (!SELF_CLONE.has(id) ? 'Narration: AI voice.' : PAST_HOSTED_CLONE.has(id) ? `Narration: my own voice, cloned with AI (${cloneTool(id)}).` : ch.disclosure.narration);

// For build-alongs cut from a real screen recording: same four answers, worded for real footage.
const AI_USE_RECORDED = `- AI use (Studio asks four questions): answer No to all four.
  - Real person appears to say or do something they didn't: No. A generic synthetic voice narrates my own build; it isn't a clone of anyone.
  - Altered footage of a real event or place: No. The footage is my own screen recording of the build, only cropped and sped up, with the speed shown on screen.
  - Realistic-looking scene that didn't happen: No. The code-writing scenes are labeled replays of Claude's real edits, drawn as clearly animated graphics.
  - Music that's the main focus: No. It's a quiet background pad.`;

function buildKit(id) {
  const n = Number(id.split('-')[1]);
  const file = fs.readdirSync(briefsDir).find((f) => new RegExp(`^Build-Along #${n} Brief`).test(f));
  const b = fs.readFileSync(path.resolve(briefsDir, file), 'utf8');
  const field = (name) => b.match(new RegExp(`^\\| ${name} \\| (.+) \\|\\r?$`, 'm'))?.[1] ?? '';
  const script = JSON.parse(fs.readFileSync(path.join(chSrc, 'script', `${id}.json`), 'utf8'));
  const partStart = {};
  let t = leadSeconds(id);
  for (const s of timings[id]) {
    const part = script.scenes.find((x) => x.n === s.n).part;
    if (partStart[part] === undefined) partStart[part] = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
  }
  let chapter = 0;
  const description = b
    .match(/\*\*Description template\*\*\s*```\s*\r?\n([\s\S]*?)```/)[1]
    .split(/\r?\n/)
    .map((line) => {
      const m = line.match(/^(\d+:\d\d) (.+)$/);
      if (!m) return line;
      chapter += 1;
      return `${stamp(partStart[chapter] ?? 0)} ${m[2]}`;
    })
    .join('\n')
    .trimEnd();
  return `TITLE
${field('Title')}

DESCRIPTION
${description}

TAGS
${field('Tags')}

PLAYLIST
${field('Playlist')}

UPLOAD SETTINGS
- Thumbnail: out/${id}/${id}-thumb.png
- Audience: No, it's not made for kids
${n >= 1 ? AI_USE_RECORDED : AI_USE}
- Subtitles: upload out/${id}/${id}.srt (English)
- When Build-Along #${n + 1} is announced: add its link and an end screen. Replace any "<link>" placeholders before publishing.
`;
}

/** Shorts: title from the hook, a one-line description, and a pointer to the long video. */
function shortKit(id) {
  const s = JSON.parse(fs.readFileSync(path.join(chSrc, 'script', `${id}.json`), 'utf8'));
  const long = LONG_TITLES[s.pointsTo];
  const firstSentence = SHORT_DESCRIPTIONS[id] ?? s.scenes[0].narration.split(/(?<=[.?!])\s+/)[0];
  return `TITLE
${s.hook}

DESCRIPTION
${firstSentence}

Full video: ${long}
<link to ${s.pointsTo}>
${SELF_CLONE.has(id) ? `
${narrationLine(id)}
` : ''}
${s.pointsTo === 'Special-MCP' ? '#Shorts #MCP #AIEngineering' : s.pointsTo === 'Special-Evals' ? '#Shorts #AIAgents #Evals' : s.pointsTo === 'Special-ClaudeCode' ? '#Shorts #ClaudeCode #AICoding' : s.pointsTo === 'Special-Agents' ? '#Shorts #AIAgents #AgenticAI' : '#Shorts #AIEngineering #ClaudeCode'}

UPLOAD SETTINGS
- Upload out/${id}/${id}.mp4 as a Short (vertical, under 60 s). Captions are burned in, so no .srt is needed.
- Thumbnail: out/${id}/${id}-thumb.png (if there is one; render it with npx remotion still ${SHORT_THUMBS[id] ?? 'ThumbS<NN>'})
- Audience: No, it's not made for kids
${aiUse(id, 'These are flat, clearly animated graphics.')}
- In Studio, link the Short to "${long}" as its related video.
`;
}

/** Videos with their own brief ("Video N Brief …"): title, opener, tags, chapters and sources all come from it. */
function videoBriefKit(id, file) {
  const b = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  const field = (name) => b.split('\n').find((l) => l.startsWith(`**${name}:** `))?.slice(name.length + 6).trim() ?? '';
  const sources = b.split('**Sources for the description:**')[1]?.trim().split('\n').filter((l) => l.startsWith('- ')).join('\n') ?? '';
  const chapterLine = b.match(/^Chapters for the upload kit: (.+)$/m)[1];
  const starts = {};
  let t = leadSeconds(id);
  for (const s of timings[id]) {
    starts[s.n] = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
  }
  const chapters = [...chapterLine.matchAll(/(\d+) ([^·]+)/g)].map((m) => `${stamp(starts[Number(m[1])])} ${m[2].trim().replace(/\.$/, '')}`).join('\n');
  const n = Number(id.split('-')[1]);
  return `TITLE
${field('Title')}

DESCRIPTION
${field('Description opener')}

Chapters
${chapters}

Sources
${sources}

Next video: coming soon

Made with Claude Code and Remotion. ${narrationLine(id)}

TAGS
${field('Tags')}

UPLOAD SETTINGS
- Thumbnail: out/${id}/thumb-${String(n).padStart(2, '0')}.png
- Audience: No, it's not made for kids
${aiUse(id)}
- Subtitles: upload out/${id}/${id}.srt (English)
- After the next video is live: replace "coming soon" with its link and add an end screen.
`;
}

/** Thumbnail compositions for Shorts whose names don't follow ThumbS<NN>. */
const SHORT_THUMBS = { 'short-mcp-1': 'ThumbSMCP1', 'short-mcp-2': 'ThumbSMCP2', 'short-evals-1': 'ThumbSEvals1', 'short-evals-2': 'ThumbSEvals2', 'short-cc-1': 'ThumbSCC1', 'short-cc-2': 'ThumbSCC2', 'short-agents-1': 'ThumbSAgents1', 'short-agents-2': 'ThumbSAgents2' };

/** Descriptions for Shorts whose first sentence doesn't stand on its own. */
const SHORT_DESCRIPTIONS = {
  'short-mcp-1': "The model never talks to an MCP server directly. The host sits in the middle: it lists each server's tools, makes the call when the model asks, and can ask you for permission first.",
  'short-mcp-2': 'One rule for stdio MCP servers: never print to standard output, because that stream is the protocol. Log to stderr instead.',
  'short-evals-1': "We ran an AI agent that does nothing at all through our eval. With code graders alone it scored 40%, because doing nothing is the right end state for most don't-act cases. An \"answers the user\" check fixes that.",
  'short-evals-2': 'Two ways to read three runs of the same case: pass@k (passed at least once) and pass^k (passed every time). An agent that gets it right 75% of the time passes all three runs only about 42% of the time.',
  'short-cc-1': "CLAUDE.md is a request: the model usually follows it, but not always. For anything that must never happen, use a hook. Ours blocks every edit to the firm's live data with exit code 2 and tells Claude why.",
  'short-cc-2': "A Stop hook runs the tests when Claude is about to say it's done. If they fail, Claude keeps working with the test output. stop_hook_active makes sure it retries once instead of looping forever.",
  'short-agents-1': "One tool call is just a tool call. Put it in a loop, where the model looks at each result and decides the next step, and you have an AI agent. The loop in our agent is about 20 lines of Python, with no framework.",
  'short-agents-2': "We ran a small coding agent on a real bug. Call 1 sent 798 tokens; call 6 sent 8,216, because every file it reads rides along in every call after. Old context piles up, and long runs get slower, pricier and less focused: context pollution.",
};

// Special-MCP: chapter scenes and labels follow the brief's chapter list. Scene 15 (the
// building-blocks card, under 10 s) folds into "Tools and tool results".
const SPECIAL_MCP_CHAPTERS = [
  [1, 'Intro'],
  [3, 'Why MCP exists: tool use in 30 seconds'],
  [4, 'The 10×10 problem'],
  [5, 'One shared standard'],
  [6, 'When you need MCP'],
  [7, 'Where MCP came from'],
  [8, 'How it works: hosts, clients, servers'],
  [10, 'Tracing one request'],
  [11, 'stdio vs Streamable HTTP'],
  [12, 'JSON-RPC on the wire'],
  [13, 'What changed in the 2026 spec'],
  [14, 'Notifications'],
  [15, 'Tools and tool results'],
  [18, 'Resources'],
  [19, 'Prompts'],
  [20, "Elicitation (and what's deprecated)"],
  [21, 'Using MCP servers'],
  [22, 'Claude Code and config files'],
  [24, 'Permissions and prompt injection'],
  [26, 'Building a server: the plan'],
  [28, 'Setup'],
  [30, 'Your first tool'],
  [32, 'Errors the model can use'],
  [34, 'Annotations'],
  [35, 'Resources and prompts in code'],
  [37, 'The stdout rule'],
  [38, 'Testing: Inspector and pytest'],
  [40, 'Connecting to Claude Code'],
  [43, 'Going remote'],
  [44, 'Authentication with OAuth'],
  [45, 'Build your own AI app'],
  [47, 'The tool loop'],
  [49, 'Shortcuts: SDK helpers and the MCP connector'],
  [50, 'Designing a good server'],
  [53, 'Extensions'],
  [54, 'Recap'],
];

/** The MCP special: title, opener, tags and sources from "MCP Special Brief MCP From Zero.md"; chapters from real timings. */
function specialMcpKit(id) {
  const starts = {};
  let t = leadSeconds(id);
  for (const s of timings[id]) {
    starts[s.n] = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
  }
  const rows = SPECIAL_MCP_CHAPTERS.map(([sc, label], i) => {
    const start = i === 0 ? 0 : starts[sc];
    const end = i + 1 < SPECIAL_MCP_CHAPTERS.length ? starts[SPECIAL_MCP_CHAPTERS[i + 1][0]] : t;
    if (end - start < 10) throw new Error(`Chapter "${label}" is only ${(end - start).toFixed(1)} s (YouTube needs 10 s)`);
    return `${stamp(start)} ${label}`;
  });
  return `TITLE
MCP From Zero: What It Is, How It Works, and How to Build One

A/B TITLE ALTERNATIVES (Studio > Test & compare)
- MCP Explained in Depth: From Zero to Your Own Server (2026)
- Everything You Need to Know About MCP (and How to Build a Server)

DESCRIPTION
Everything you need to know about MCP, the Model Context Protocol, starting from zero. What it is and why it exists, how hosts, clients and servers fit together, what actually goes over the wire, and the three building blocks: tools, resources and prompts. Then how to use MCP servers in tools like Claude Code, how to design, test and secure your own server in Python for a real app, and how to build your own AI app that uses it through the Claude API, with every line explained. Based on the current MCP spec (2026-07-28) and the official Python SDK, version 2.

Code from this video (server, tests and the AI app): <link to the code>
All data in the demo app is made up.

Chapters
${rows.join('\n')}

Sources
- MCP specification 2026-07-28: https://modelcontextprotocol.io/specification/2026-07-28
- What changed in 2026-07-28: https://modelcontextprotocol.io/specification/2026-07-28/changelog
- The 2026-07-28 release post: https://blog.modelcontextprotocol.io/posts/2026-07-28/
- MCP joins the Agentic AI Foundation: https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/
- Anthropic, donating MCP: https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation
- MCP Python SDK: https://github.com/modelcontextprotocol/python-sdk
- mcp on PyPI: https://pypi.org/project/mcp/
- Build an MCP server: https://modelcontextprotocol.io/docs/develop/build-server
- Authorization (OAuth): https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- Tools: https://modelcontextprotocol.io/specification/2026-07-28/server/tools
- Claude API, MCP connector: https://platform.claude.com/docs/en/agents-and-tools/mcp-connector
- Claude API, tool use: https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview

Coming up: Build an MCP Server for Your Own App in 20 Minutes (coming soon)

Made with Claude Code and Remotion. ${narrationLine(id)}

#MCP #AIEngineering #ClaudeCode

TAGS
MCP, Model Context Protocol, MCP server, MCP tutorial, build an MCP server, MCP Python, MCP explained, Claude Code MCP, AI tools, AI agents, tool use, AI engineering

PLAYLIST
AI Engineering

UPLOAD SETTINGS
- Thumbnail: out/${id}/thumb-mcp.png (A/B: out/${id}/thumb-mcp-b.png in Test & compare)
- Audience: No, it's not made for kids
${aiUse(id, 'These are flat, clearly animated graphics and original mock-ups; the code and terminal output are real captures, and any model output not yet run is labelled "Example output".')}
- Subtitles: upload out/${id}/${id}.srt (English)
- End screen: the last 20 s hold the outro cards. Add the subscribe element and the "What AI Actually Changes About a Software Engineer's Job" video.
- Before publishing: replace "<link to the code>" with the published code (gist or series repo).
- When Video-57 (the 20-minute build) is live: replace "coming soon" with its link and point the end screen at it.
`;
}

/** The Evals special: chapters from "Evals Special Brief How to Test Your AI Agent.md", first scene of each. */
const SPECIAL_EVALS_CHAPTERS = [
  [1, 'Intro'],
  [3, 'Why agents need evals: our test subject'],
  [4, "Why normal tests aren't enough"],
  [5, 'Cases, harness, graders'],
  [7, 'What to measure'],
  [8, 'Grade the outcome, not the path'],
  [9, 'Grade the end state'],
  [10, 'Test both directions'],
  [11, 'Writing cases'],
  [13, 'Building the harness'],
  [16, 'Saving traces'],
  [17, 'Code graders'],
  [20, 'LLM-as-judge'],
  [21, 'Writing the rubric'],
  [22, 'Structured verdicts'],
  [24, 'Testing the eval itself'],
  [25, 'The do-nothing baseline'],
  [27, 'The perfect stand-in'],
  [28, 'Running the real agent'],
  [30, 'The noise in your score'],
  [31, 'pass@k vs pass^k'],
  [32, 'Reading failing traces'],
  [34, 'Checking the judge'],
  [35, 'Fixing a failure'],
  [37, 'Proving the fix'],
  [39, 'Evals in CI'],
  [41, 'Growing the eval'],
  [42, 'When to run it'],
  [43, 'Do you need a framework?'],
  [44, 'Recap'],
];

/** The Evals special: titles, opener, tags and sources from its brief; chapters from real timings. */
function specialEvalsKit(id) {
  const starts = {};
  let t = leadSeconds(id);
  for (const s of timings[id]) {
    starts[s.n] = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
  }
  const total = t + 10; // the outro hold
  const rows = SPECIAL_EVALS_CHAPTERS.map(([sc, label], i) => {
    const start = i === 0 ? 0 : starts[sc];
    const end = i + 1 < SPECIAL_EVALS_CHAPTERS.length ? starts[SPECIAL_EVALS_CHAPTERS[i + 1][0]] : total;
    if (end - start < 10) throw new Error(`Chapter "${label}" is only ${(end - start).toFixed(1)} s (YouTube needs 10 s)`);
    return `${stamp(start)} ${label}`;
  });
  const minutes = Math.round(total / 60);
  return `TITLE
How to Test Your AI Agent: Evals From Zero

A/B TITLE ALTERNATIVES (Studio > Test & compare)
- How to Test Your AI Agent (Evals From Zero, in ${minutes} Minutes)
- AI Agent Testing From Zero: Build Your First Eval in Python

DESCRIPTION
How do you know your AI agent actually works? Build an eval. Starting from zero, we build a real eval for a real AI agent, the Matter Tracker app from the MCP special. You'll see how to decide what to measure, write test cases (including the ones where the agent shouldn't act), grade the end state with code, grade the reply with an LLM-as-judge, test the eval itself, run each case several times and read the numbers honestly (noise, pass@k and pass^k), read failing traces and find out that the first real failure was the grader's fault, and run it in CI with GitHub Actions. Plain Python, about 130 lines, no framework needed.

Code from this video (the agent, the MCP server, the cases, the graders and the runner): <link to the code>
All data in the demo app is made up. The eval results shown are from real runs on 2026-12-05.

Chapters
${rows.join('\n')}

Sources
- Anthropic, Demystifying evals for AI agents: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
- Anthropic, Define success criteria and build evaluations: https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
- Anthropic Python SDK: https://github.com/anthropics/anthropic-sdk-python
- MCP Python SDK: https://github.com/modelcontextprotocol/python-sdk

Previous special: MCP From Zero: <link to MCP From Zero>
Next special: Claude Code From Zero (coming soon)

Made with Claude Code and Remotion. ${narrationLine(id)}

#AIAgents #Evals #AIEngineering

TAGS
how to test AI agent, AI agent testing, AI testing, evals, AI evals, LLM evals, LLM evaluation, LLM as a judge, agent evaluation, eval suite, pass@k, AI agents, Claude API, MCP, AI engineering

PLAYLIST
AI Engineering (next to MCP From Zero)

UPLOAD SETTINGS
- Thumbnail: out/${id}/thumb-evals-a.png. Test & compare: add out/${id}/thumb-evals-b.png and out/${id}/thumb-evals-c.png.
- Title test & compare: the title above plus the two alternatives.
- Audience: No, it's not made for kids
${aiUse(id, 'These are flat, clearly animated graphics and original mock-ups; the code, terminal output and eval results are real captures, and the few made-up examples are labelled "Illustrative" or "Example".')}
- Subtitles: upload out/${id}/${id}.srt (English)
- End screen: the last 10 s hold the outro cards. Add the subscribe element and the "MCP From Zero" video.
- Before publishing: replace "<link to the code>" with the published code (evals-special-code/matter-tracker/ without evals/results/), and "<link to MCP From Zero>" with its link.
- When Claude Code From Zero is live: replace "coming soon" with its link and point the end screen at it.
`;
}

/** The Claude Code special: chapters from "Claude Code Special Brief Claude Code From Zero.md", first scene of each. */
const SPECIAL_CC_CHAPTERS = [
  [1, 'Intro'],
  [3, 'Why Claude Code is different'],
  [6, 'Installing it'],
  [7, 'Our test project'],
  [8, 'Start by asking questions'],
  [9, 'Permission prompts and modes'],
  [11, 'CLAUDE.md'],
  [13, 'Cutting the /init draft down'],
  [15, 'Other places for instructions'],
  [16, 'CLAUDE.md is a request, not a rule'],
  [17, 'Permissions in settings.json'],
  [19, 'Plan mode: fixing a real bug'],
  [21, 'Reviewing the plan'],
  [23, 'The build and the diff'],
  [25, 'Skills'],
  [28, 'Skills only you can start'],
  [29, 'Hooks'],
  [31, 'Hook 1: protect files'],
  [32, 'Hook 2: format after edits'],
  [33, 'Hook 3: check before stopping'],
  [34, 'Hooks 4 and 5: notifications and session context'],
  [35, 'Testing the hooks'],
  [36, 'Subagents'],
  [38, 'A read-only eval-reviewer subagent'],
  [40, 'Improving the subagent'],
  [41, 'Sharing an MCP server'],
  [42, 'Approving shared servers'],
  [43, 'Plugins'],
  [44, 'Recap'],
];

/** The Claude Code special: titles, opener, tags and sources from its brief; chapters from real timings. */
function specialClaudeCodeKit(id) {
  const starts = {};
  let t = leadSeconds(id);
  for (const s of timings[id]) {
    starts[s.n] = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
  }
  const total = t + 10; // the outro hold
  const rows = SPECIAL_CC_CHAPTERS.map(([sc, label], i) => {
    const start = i === 0 ? 0 : starts[sc];
    const end = i + 1 < SPECIAL_CC_CHAPTERS.length ? starts[SPECIAL_CC_CHAPTERS[i + 1][0]] : total;
    if (end - start < 10) throw new Error(`Chapter "${label}" is only ${(end - start).toFixed(1)} s (YouTube needs 10 s)`);
    return `${stamp(start)} ${label}`;
  });
  return `TITLE
Claude Code From Zero: The Full Setup (CLAUDE.md, Skills, Hooks, Subagents)

A/B TITLE ALTERNATIVES (Studio > Test & compare)
- Claude Code Full Setup: CLAUDE.md, Hooks, Skills and Subagents
- Claude Code Tutorial: Set It Up Right (From Zero)

DESCRIPTION
Set up Claude Code properly, starting from zero. We install it, write a short CLAUDE.md, set permissions (allow, ask, deny), use plan mode to fix a real bug, and extend it with a skill, five day-one hooks (protect files, format after edits, run tests before stopping, desktop notifications, session context), a read-only subagent, and a shared MCP server. Every file is real, tested, and linked below. Copy them into your own project.

Code from this video (CLAUDE.md, .claude/ with settings, hooks, skill and subagent, and .mcp.json): <link to the code>
Setup note: start claude with the project's virtual environment active, with pytest and ruff installed, because the hooks run python from PATH.
All data in the demo app is made up. The Claude Code outputs shown are from real runs on 2026-12-05 (Claude Code 2.1.337); screens marked "Mock-up" are drawn, not captured.

Chapters
${rows.join('\n')}

Sources
- Quickstart: https://code.claude.com/docs/en/quickstart
- Setup: https://code.claude.com/docs/en/setup
- Memory (CLAUDE.md, /init, rules): https://code.claude.com/docs/en/memory
- Permissions: https://code.claude.com/docs/en/permissions
- Permission modes: https://code.claude.com/docs/en/permission-modes
- Settings: https://code.claude.com/docs/en/settings
- Skills: https://code.claude.com/docs/en/skills
- Hooks reference: https://code.claude.com/docs/en/hooks
- Hooks guide: https://code.claude.com/docs/en/hooks-guide
- Subagents: https://code.claude.com/docs/en/sub-agents
- MCP in Claude Code: https://code.claude.com/docs/en/mcp
- Plugins: https://code.claude.com/docs/en/plugins/overview
- Which extension when: https://code.claude.com/docs/en/features-overview

Previous special: Evals From Zero: <link to Evals From Zero>
Next special: AI Agents From Zero (coming soon)

Made with Claude Code and Remotion. ${narrationLine(id)}

#ClaudeCode #AICoding #AIEngineering

TAGS
claude code, claude code tutorial, claude code setup, CLAUDE.md, claude code hooks, claude code skills, claude code subagents, claude code plan mode, claude code permissions, claude code mcp, agentic coding, AI coding, Anthropic, AI engineering

PLAYLIST
AI Engineering (after Evals From Zero)

UPLOAD SETTINGS
- Thumbnail: out/${id}/thumb-claude-code-a.png. Test & compare: add out/${id}/thumb-claude-code-b.png and out/${id}/thumb-claude-code-c.png.
- Title test & compare: the title above plus the two alternatives.
- Audience: No, it's not made for kids
${aiUse(id, 'These are flat, clearly animated graphics and original mock-ups; the code, terminal output and Claude Code replies are real captures, and the few drawn screens are labelled "Mock-up" or "Example".')}
- Subtitles: upload out/${id}/${id}.srt (English)
- End screen: the last 10 s hold the outro cards. Add the subscribe element and the "Evals From Zero" video.
- Before publishing: re-check install commands, claude --version, mode labels, /init, /permissions, /hooks and /plugin against the current Claude Code release; replace "<link to the code>" with the published code (claude-code-special-code/matter-tracker/, including .claude/, .mcp.json and both evals/results/ folders), and "<link to Evals From Zero>" with its link.
- When AI Agents From Zero is live: replace "coming soon" with its link and point the end screen at it.
`;
}

const SPECIAL_AGENTS_CHAPTERS = [
  [1, 'Intro'],
  [3, 'A plain model call'],
  [4, 'Giving a model tools'],
  [5, 'Tool call vs agent'],
  [6, 'Workflow vs agent'],
  [7, 'When to build an agent'],
  [9, 'What a tool definition is'],
  [10, 'The description is a prompt'],
  [11, 'tool_use and tool_result'],
  [12, 'Parallel tool calls'],
  [13, 'Structured output'],
  [14, 'Strict tools, and no forced tool_choice'],
  [16, 'Building it: the whole file'],
  [17, 'Setup and system prompt'],
  [19, 'The four tools'],
  [20, 'Keeping paths safe'],
  [21, 'edit_file: search and replace'],
  [22, 'run_command: three checks'],
  [23, 'Errors become results'],
  [24, 'The loop'],
  [26, 'Running it on a real bug'],
  [28, 'Calls 1–3: it reads first'],
  [30, 'Call 4: three edits'],
  [31, 'We said no'],
  [32, 'Running the tests ourselves'],
  [33, 'Stop conditions'],
  [34, 'Turn limit and cost'],
  [36, 'Effort'],
  [37, 'Safety lives in the tools'],
  [39, 'Context pollution'],
  [40, 'The real token numbers'],
  [42, 'Keeping context clean'],
  [45, 'Do you need a framework?'],
  [46, 'The SDK tool runner'],
  [47, 'Agent SDK and Managed Agents'],
  [48, 'Our advice'],
  [49, 'Recap'],
];

/** The Agents special: titles, opener, tags and sources from its brief; chapters from real timings. */
function specialAgentsKit(id) {
  const starts = {};
  let t = leadSeconds(id);
  for (const s of timings[id]) {
    starts[s.n] = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
  }
  const total = t + 10; // the outro hold
  const rows = SPECIAL_AGENTS_CHAPTERS.map(([sc, label], i) => {
    const start = i === 0 ? 0 : starts[sc];
    const end = i + 1 < SPECIAL_AGENTS_CHAPTERS.length ? starts[SPECIAL_AGENTS_CHAPTERS[i + 1][0]] : total;
    if (end - start < 10) throw new Error(`Chapter "${label}" is only ${(end - start).toFixed(1)} s (YouTube needs 10 s)`);
    return `${stamp(start)} ${label}`;
  });
  return `TITLE
AI Agents From Zero: Build One in 100 Lines of Code

A/B TITLE ALTERNATIVES (Studio > Test & compare)
- AI Agents Explained: It's Just a Loop (Build One From Zero)
- Build an AI Agent From Scratch in Python (100 Lines)

DESCRIPTION
What is an AI agent, really? A model, some tools, and a loop. We build a coding agent from zero in about 100 lines of Python with the Anthropic SDK, point it at a real bug, and watch every step it takes. Then: tool calling and structured output, stopping conditions and safety, why agents get dumber the longer they run (context pollution), and when you actually need an agent framework.

Code from this video (agent.py, structured_demo.py, and the Matter Tracker project it fixed): <link to the code>
Run it: pip install anthropic, sign in with "ant auth login" (or set ANTHROPIC_API_KEY), then: python agent.py <your project folder>
The agent run shown is real: Claude Opus 5.5, 2026-12-17, 6 API calls, 27,125 tokens in and 2,248 out, about $0.15. All data in the demo app is made up; screens marked "Mock-up" are drawn, not captured.

Chapters
${rows.join('\n')}

Sources
- Tool use: https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
- Parallel tool use: https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use
- Tool runner: https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-runner
- Structured outputs: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- Handling stop reasons: https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons
- Effort: https://platform.claude.com/docs/en/build-with-claude/effort
- Pricing: https://platform.claude.com/docs/en/about-claude/pricing
- Prompt caching: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- Context editing: https://platform.claude.com/docs/en/build-with-claude/context-editing
- Compaction: https://platform.claude.com/docs/en/build-with-claude/compaction
- Claude Agent SDK: https://code.claude.com/docs/en/agent-sdk
- Managed Agents: https://platform.claude.com/docs/en/managed-agents/overview

Previous special: Claude Code From Zero: <link to Claude Code From Zero>
Next special: RAG From Zero (coming soon)

Made with Claude Code and Remotion. ${narrationLine(id)}

#AIAgents #AgenticAI #AIEngineering

TAGS
ai agents, ai agent, build ai agent, agentic ai, ai agent tutorial, ai agent python, tool calling, function calling, structured output, context engineering, claude api, anthropic, ai engineering

PLAYLIST
AI Engineering (after Claude Code From Zero)

UPLOAD SETTINGS
- Thumbnail: out/${id}/thumb-agents-a.png. Test & compare: add out/${id}/thumb-agents-b.png and out/${id}/thumb-agents-c.png.
- Title test & compare: the title above plus the two alternatives.
- Audience: No, it's not made for kids
${aiUse(id, 'These are flat, clearly animated graphics and original mock-ups; the code, the agent run and its token counts are real captures, and the few drawn screens are labelled "Mock-up".')}
- Subtitles: upload out/${id}/${id}.srt (English)
- End screen: the last 10 s hold the outro cards. Add the subscribe element and the "Claude Code From Zero" video.
- Before publishing: re-check model IDs, prices ($4 / $20 per million on Opus 5.5), the effort default (medium) and the forced tool_choice error against the current API docs; replace "<link to the code>" with the published code (agents-special-code/: tiny-agent/agent.py, structured_demo.py, matter-tracker/, and runs/real-run-1.txt with personal paths removed), and "<link to Claude Code From Zero>" with its link.
- When RAG From Zero is live: replace "coming soon" with its link and point the end screen at it.
`;
}

for (const id of process.argv.slice(2)) {
  const vn = id.match(/^video-0*(\d+)$/)?.[1];
  // A video's own brief may sit next to the project or in completed/.
  const ownBrief = vn && [briefsDir, path.resolve(briefsDir, 'completed')].filter((d) => fs.existsSync(d)).flatMap((d) => fs.readdirSync(d).filter((f) => new RegExp(`^Video ${vn} Brief`).test(f)).map((f) => path.join(d, f)))[0];
  if (ownBrief) {
    fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
    fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), videoBriefKit(id, ownBrief));
    console.log(`${id}: out/${id}/${id}-youtube.txt`);
    continue;
  }
  if (id === 'special-agents') {
    fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
    fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), specialAgentsKit(id));
    console.log(`${id}: out/${id}/${id}-youtube.txt`);
    continue;
  }
  if (id === 'special-claude-code') {
    fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
    fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), specialClaudeCodeKit(id));
    console.log(`${id}: out/${id}/${id}-youtube.txt`);
    continue;
  }
  if (id === 'special-evals') {
    fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
    fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), specialEvalsKit(id));
    console.log(`${id}: out/${id}/${id}-youtube.txt`);
    continue;
  }
  if (id === 'special-mcp') {
    fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
    fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), specialMcpKit(id));
    console.log(`${id}: out/${id}/${id}-youtube.txt`);
    continue;
  }
  if (/^build-\d+$/.test(id)) {
    fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
    fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), buildKit(id));
    console.log(`${id}: out/${id}/${id}-youtube.txt`);
    continue;
  }
  if (id.includes('short-')) {
    fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
    fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), shortKit(id));
    console.log(`${id}: out/${id}/${id}-youtube.txt`);
    continue;
  }
  const n = Number(id.split('-')[1]);
  const uploadSection = brief.slice(brief.indexOf('## Upload kit'));
  const row = uploadSection.split(/\r?\n/).find((l) => new RegExp(`^\\| ${n} \\| [^|]+ \\| [^|]+ \\| [^|]+ \\|$`).test(l));
  const [, title, , opener] = row.split('|').slice(1, -1).map((c) => c.trim());

  const starts = {};
  let t = leadSeconds(id);
  for (const s of timings[id]) {
    starts[s.n] = t;
    t += Math.ceil((s.seconds + SCENE_PAD) * FPS) / FPS;
  }
  const chapters = CHAPTERS[id].map(([sc, label]) => `${stamp(starts[sc])} ${label}`).join('\n');

  const text = `TITLE
${title}

DESCRIPTION
${opener}

Chapters
${chapters}

Next video: coming soon
Build-along playlist: coming soon

Made with Claude Code and Remotion. Narration: AI voice.

TAGS
${tags}

UPLOAD SETTINGS
- Thumbnail: out/${id}/thumb-0${n}.png
- Audience: No, it's not made for kids
- AI use (Studio asks four questions): answer No to all four.
  - Real person appears to say or do something they didn't: No. A generic synthetic voice reads your own script; it isn't a clone of anyone.
  - Altered footage of a real event or place: No. There's no real footage.
  - Realistic-looking scene that didn't happen: No. These are flat, clearly animated graphics.
  - Music that's the main focus: No. It's a quiet background pad.
  - The description still says "Narration: AI voice" for transparency.
- Subtitles: upload out/${id}/${id}.srt (English)
- After the next video is live: replace "coming soon" with its link and add an end screen.
`;
  fs.mkdirSync(path.join(root, 'out', id), { recursive: true });
  fs.writeFileSync(path.join(root, 'out', id, `${id}-youtube.txt`), text);
  console.log(`${id}: out/${id}/${id}-youtube.txt`);
}
