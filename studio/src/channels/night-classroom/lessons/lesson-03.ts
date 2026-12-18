import type { LessonData } from '../templates/blocks';
import { PUZZLE } from './lesson-03-real';

const GOALS = ['Source code, machine code and how JavaScript runs', 'Install VS Code and Node (free)', 'Write and run your first program', 'Read an error message'];

/**
 * Lesson 3 · How Programs Run. Narration lives in the brief (src/script/lesson-03.json);
 * this file only says what appears on screen, and when (by spoken phrase). Every line of code
 * and output in a custom scene comes from lesson-03-real.ts.
 */
export const lesson03: LessonData = {
  id: 'lesson-03',
  number: 3,
  stage: 'Year 1 · Foundations',
  title: 'How Programs Run',
  next: { lesson: 4, title: 'Variables and Data Types' },
  scenes: {
    // ── Part 1 · Your first program ──
    1: { blocks: [{ kind: 'custom', name: 'intro' }] },
    2: {
      blocks: [
        { kind: 'title', until: 'Last lesson' },
        { kind: 'progress', at: 'Last lesson', current: 3 },
        {
          kind: 'chips',
          at: 'Last lesson',
          items: [
            { text: 'Last lesson · bits, the kitchen, machine code', at: 'Last lesson', tone: 'success' },
            { text: 'Today · your first program', at: 'Today we finally use one', tone: 'action' },
            { text: 'Have your computer ready', at: 'Have your computer ready', tone: 'concept' },
          ],
          size: 32,
        },
      ],
    },
    3: {
      blocks: [
        { kind: 'heading', text: 'Hands-on: your first program', tone: 'action', size: 48 },
        { kind: 'goals', goals: GOALS, itemsAt: ['One: understand', 'Two: install', 'Three: write', 'And four: read'] },
        { kind: 'chips', at: 'two free tools', items: [{ text: 'Free · VS Code + Node', tone: 'success' }], size: 30 },
      ],
    },

    // ── Part 2 · From source code to machine code ──
    4: { blocks: [{ kind: 'custom', name: 'sourceMachine' }] },
    5: {
      blocks: [
        { kind: 'concept', term: 'Programming language', def: 'Words, symbols and rules a program can translate, without guessing.', until: 'are called syntax' },
        { kind: 'concept', at: 'are called syntax', term: 'Syntax', def: 'The rules for how code is written: every bracket, quote and comma.' },
        { kind: 'custom', name: 'missingQuote', at: 'A translating program' },
      ],
    },
    6: {
      blocks: [
        { kind: 'heading', text: 'This course starts with JavaScript', size: 60 },
        {
          kind: 'chips',
          items: [
            { text: 'Every major web browser', at: 'every major web browser', tone: 'concept' },
            { text: 'Your computer · with Node', at: 'on your computer', tone: 'success' },
            { text: 'Servers', at: 'and on servers', tone: 'action' },
          ],
          size: 36,
        },
        { kind: 'chips', at: 'one language takes you', items: [{ text: 'First program → web pages → back ends', tone: 'neutral' }], size: 32 },
        { kind: 'chips', at: 'In Year 3', items: [{ text: 'Year 3 · Python · C · Java', tone: 'concept' }], size: 32 },
      ],
    },
    7: {
      blocks: [
        {
          kind: 'compare',
          at: 'A compiler translates',
          left: { title: 'Compiler', lines: ['The whole program, ahead of time', '→ a machine-code file you run later'] },
          right: { title: 'Interpreter', lines: ['Reads your program and runs it', 'one instruction at a time, as it goes'], tone: 'action', at: 'An interpreter reads' },
        },
        {
          kind: 'chips',
          at: 'Think of translating',
          items: [
            { text: 'Translating a whole book first', at: 'Think of translating', tone: 'concept' },
            { text: 'An interpreter at a meeting, live', at: 'versus an interpreter', tone: 'action' },
          ],
          size: 32,
        },
        {
          kind: 'chips',
          at: 'C is a classic',
          items: [
            { text: 'C · compiled', at: 'C is a classic', tone: 'neutral', mono: true },
            { text: 'JavaScript · long described as interpreted', at: 'JavaScript has long been', tone: 'neutral' },
          ],
          size: 32,
        },
      ],
    },
    8: {
      blocks: [
        { kind: 'concept', term: 'JavaScript engine', def: 'The program that runs JavaScript.', until: 'The engine starts running' },
        { kind: 'chips', at: "Chrome's engine is called V8", until: 'The engine starts running', items: [{ text: "V8 · Chrome's JavaScript engine", tone: 'concept' }], size: 36 },
        { kind: 'custom', name: 'jit', at: 'The engine starts running' },
      ],
    },
    9: {
      blocks: [
        { kind: 'custom', name: 'v8Lift', until: 'So the path from last lesson' },
        { kind: 'heading', at: 'So the path from last lesson', text: 'The path from Lesson 2, with names', size: 52 },
        {
          kind: 'diagram',
          at: 'So the path from last lesson',
          steps: [
            { label: 'hello.js · source code (text)', at: 'Your source code', tone: 'concept' },
            { label: 'Node (V8 inside)', at: 'goes to Node', tone: 'success' },
            { label: 'Machine code', at: 'turns it into machine code', tone: 'action' },
            { label: 'The CPU runs it', at: 'and the CPU runs it', tone: 'neutral' },
          ],
        },
      ],
    },

    // ── Part 3 · Hello, world in the browser ──
    10: { blocks: [{ kind: 'custom', name: 'consoleOpen' }] },
    11: { blocks: [{ kind: 'custom', name: 'consoleHello' }] },
    12: { blocks: [{ kind: 'custom', name: 'consoleParts' }] },
    13: { blocks: [{ kind: 'custom', name: 'consoleMath' }] },

    // ── Part 4 · Install VS Code and Node ──
    14: { blocks: [{ kind: 'custom', name: 'editorIntro' }] },
    15: { blocks: [{ kind: 'custom', name: 'vscodeInstall' }] },
    16: { blocks: [{ kind: 'custom', name: 'macSetup' }] },
    17: { blocks: [{ kind: 'custom', name: 'nodeInstall' }] },
    18: { blocks: [{ kind: 'custom', name: 'nodeCheck' }] },

    // ── Part 5 · Your first program file ──
    19: { blocks: [{ kind: 'custom', name: 'openFolder' }] },
    20: { blocks: [{ kind: 'custom', name: 'helloFile' }] },
    21: { blocks: [{ kind: 'custom', name: 'runHello' }] },
    22: { blocks: [{ kind: 'custom', name: 'topToBottom' }] },

    // ── Part 6 · Reading error messages, with AI as a tutor ──
    23: { blocks: [{ kind: 'custom', name: 'breakIt' }] },
    24: { blocks: [{ kind: 'custom', name: 'readError' }] },
    25: { blocks: [{ kind: 'custom', name: 'stackTrace' }] },
    26: { blocks: [{ kind: 'custom', name: 'syntaxErr' }] },
    27: {
      blocks: [
        { kind: 'heading', text: 'How to read any error message', size: 60 },
        {
          kind: 'chips',
          direction: 'column',
          size: 40,
          items: [
            { text: '1 · The type and message (the line with "Error")', at: 'One: find the type', tone: 'warning' },
            { text: '2 · The file name and line number', at: 'Two: find the file', tone: 'concept' },
            { text: '3 · Where the caret ^ points', at: 'Three: look where', tone: 'action' },
          ],
        },
        { kind: 'callout', variant: 'tip', at: 'Sometimes the real mistake', text: 'The real mistake can be a little earlier: check the line above too.' },
        { kind: 'chips', at: 'Then write down', items: [{ text: 'Write down what you think it means, first', tone: 'action' }], size: 32 },
      ],
    },
    28: { blocks: [{ kind: 'custom', name: 'aiAsk' }] },
    29: { blocks: [{ kind: 'custom', name: 'aiAnswer' }] },

    // ── Part 7 · Puzzle, practice and recap ──
    30: { blocks: [{ kind: 'custom', name: 'realWorld' }] },
    31: {
      blocks: [
        { kind: 'heading', text: 'A puzzle', tone: 'action', size: 56 },
        { kind: 'chips', at: 'What do you think', items: [{ text: PUZZLE, tone: 'action', mono: true }], size: 64 },
        {
          kind: 'chips',
          at: 'Is it 8',
          items: [
            { text: '8?', at: 'Is it 8', tone: 'neutral' },
            { text: 'An error?', at: 'Is it an error', tone: 'neutral' },
            { text: 'Something else?', at: 'Something else', tone: 'neutral' },
          ],
          size: 40,
        },
        { kind: 'callout', variant: 'pause', at: 'Write your guess', text: 'Guess, write it in your journal, then run it.' },
        { kind: 'chips', at: 'In Lesson 5', items: [{ text: 'Lesson 5 · the answer', tone: 'concept' }], size: 30 },
      ],
    },
    32: {
      blocks: [
        {
          kind: 'practice',
          tasks: [
            'Install VS Code and Node; check node -v',
            'hello.js: print your name, why you’re learning, one thing you learned today',
            'Break it twice (misspelled name, missing quote); write both errors in your journal',
            'Upload hello.js to learning-journal (Add file › Upload files) and commit',
            'Stretch: ask an AI to explain one error, without fixing it, and compare',
          ],
          tasksAt: ['One: install', 'Two: in hello.js', 'Three: break it', 'Four: put hello.js', 'Stretch goal'],
          time: '20–30 min',
          note: 'Examples are in the course repo · Lesson 13: the same upload with Git',
        },
      ],
    },
    33: {
      blocks: [
        { kind: 'goals', goals: GOALS, ticksAt: ['One: source code', 'Two: JavaScript runs', 'Three: console.log', 'And four: read'] },
        {
          kind: 'recap',
          at: 'One: source code',
          points: ['Source code = text for people · machine code = bits for the CPU', 'An engine (V8) compiles JavaScript just in time; Node runs it outside the browser', 'console.log prints a line; programs run top to bottom', 'Read the error: type, line number, caret, before you ask anyone'],
          pointsAt: ['One: source code', 'Two: JavaScript runs', 'Three: console.log', 'And four: read'],
        },
      ],
    },
    34: { blocks: [{ kind: 'next' }] },
  },
};
