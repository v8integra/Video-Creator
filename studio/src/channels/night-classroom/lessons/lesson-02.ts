import type { LessonData } from '../templates/blocks';
import { PRACTICE } from './lesson-02-real';

const GOALS = ['What a bit is, and why two digits', 'Count in binary', 'How text, colors and pictures become numbers', 'The parts inside a computer'];

/**
 * Lesson 2 · How Computers Work. Narration lives in the brief (src/script/lesson-02.json);
 * this file only says what appears on screen, and when (by spoken phrase). Every number shown
 * in a custom scene comes from lesson-02-real.ts.
 */
export const lesson02: LessonData = {
  id: 'lesson-02',
  number: 2,
  stage: 'Year 1 · Foundations',
  title: 'How Computers Work',
  next: { lesson: 3, title: 'How Programs Run: Source Code, VS Code, Node and Your First Program' },
  scenes: {
    // ── Part 1 · Inside the machine ──
    1: { blocks: [{ kind: 'custom', name: 'intoNumbers' }] },
    2: {
      blocks: [
        { kind: 'title', until: 'Last lesson' },
        { kind: 'progress', at: 'Last lesson', current: 2 },
        {
          kind: 'chips',
          at: 'Last lesson',
          items: [
            { text: 'Last lesson · GitHub, journal, first commit', at: 'Last lesson', tone: 'success' },
            { text: 'Today · inside the machine', at: 'Today we go inside', tone: 'concept' },
            { text: 'Friday · your first program', at: 'On Friday', tone: 'action' },
          ],
          size: 32,
        },
      ],
    },
    3: {
      blocks: [
        { kind: 'heading', text: 'No code yet. Inside the machine.', tone: 'action', size: 48 },
        { kind: 'goals', goals: GOALS, itemsAt: ['One: understand', 'Two: count', 'Three: see', 'And four: meet'] },
      ],
    },

    // ── Part 2 · Bits: just two states ──
    4: { blocks: [{ kind: 'custom', name: 'calibration' }] },
    5: { blocks: [{ kind: 'custom', name: 'voltageBands' }] },
    6: {
      blocks: [
        { kind: 'concept', term: 'Bit', def: 'A binary digit: 0 or 1.' },
        { kind: 'chips', at: 'The name goes back', items: [{ text: 'Shannon, 1948 · word suggested by John Tukey', tone: 'neutral' }], size: 26 },
        { kind: 'custom', name: 'bitRow', at: 'One bit on its own' },
      ],
    },
    7: {
      blocks: [
        { kind: 'concept', term: 'Transistor', def: 'A tiny electronic switch: on or off.' },
        { kind: 'custom', name: 'transistorCount', at: "Apple's M4 chip" },
      ],
    },

    // ── Part 3 · Counting in binary ──
    8: { blocks: [{ kind: 'custom', name: 'decimalBoard' }] },
    9: { blocks: [{ kind: 'custom', name: 'binaryBoard' }] },
    10: { blocks: [{ kind: 'custom', name: 'workedExample' }] },
    11: { blocks: [{ kind: 'custom', name: 'tryIt' }] },
    12: { blocks: [{ kind: 'custom', name: 'handCount' }] },
    13: {
      blocks: [
        { kind: 'heading', text: 'Every bit doubles the values', size: 60 },
        {
          kind: 'chips',
          direction: 'column',
          size: 48,
          items: [
            { text: '1 bit → 2 values', at: 'Notice the pattern', tone: 'neutral' },
            { text: '5 bits → 32 values', at: 'Five bits', tone: 'concept' },
            { text: '10 bits → 1,024 values', at: 'Ten bits', tone: 'concept' },
          ],
        },
        { kind: 'chips', at: 'powers of two', items: [{ text: 'Powers of two: 2, 4, 8, 16, 32 …', tone: 'action' }] },
      ],
    },

    // ── Part 4 · Bytes: how everything becomes numbers ──
    14: { blocks: [{ kind: 'custom', name: 'byteScene' }] },
    15: { blocks: [{ kind: 'custom', name: 'letters' }] },
    16: { blocks: [{ kind: 'custom', name: 'colorMixer' }] },
    17: { blocks: [{ kind: 'custom', name: 'pixels' }] },
    18: {
      blocks: [
        { kind: 'custom', name: 'sameBits' },
        { kind: 'callout', variant: 'tip', at: 'What it means depends', text: 'Same bits, different meaning: it depends on how the program reads them.' },
        { kind: 'chips', at: 'data types', items: [{ text: 'Lesson 4 · data types', tone: 'action' }], size: 30 },
      ],
    },

    // ── Part 5 · Inside the computer: a kitchen ──
    19: { blocks: [{ kind: 'custom', name: 'kitchenIntro' }] },
    20: { blocks: [{ kind: 'custom', name: 'kitchenCpu' }] },
    21: { blocks: [{ kind: 'custom', name: 'kitchenRam' }] },
    22: { blocks: [{ kind: 'custom', name: 'kitchenStorage' }] },
    23: { blocks: [{ kind: 'custom', name: 'kitchenCache' }] },
    24: {
      blocks: [
        { kind: 'custom', name: 'kitchenGpu', until: 'A GPU has hundreds' },
        {
          kind: 'compare',
          at: 'A GPU has hundreds',
          left: { title: 'CPU · the chef', lines: ['A few powerful cores', 'Plans and runs the program'] },
          right: { title: 'GPU · line cooks', lines: ['Hundreds of simpler cores', 'Thousands of tasks at once'], tone: 'action', at: 'A GPU has hundreds' },
        },
        { kind: 'custom', name: 'pixelFill', at: "That's perfect for drawing" },
      ],
    },
    25: { blocks: [{ kind: 'custom', name: 'tooManyTabs' }] },
    26: { blocks: [{ kind: 'custom', name: 'specSheet' }] },

    // ── Part 6 · Machine code and AI ──
    27: {
      blocks: [
        { kind: 'concept', at: "That's called machine code", term: 'Machine code', def: 'Instructions as bits that the CPU runs directly.' },
        { kind: 'custom', name: 'machineCode' },
      ],
    },
    28: {
      blocks: [
        { kind: 'heading', text: 'Why we have programming languages', size: 56 },
        {
          kind: 'diagram',
          steps: [
            { label: 'Your code · text people can read', at: 'You write instructions', tone: 'concept' },
            { label: 'A program turns it into machine code', at: 'Then another program', tone: 'action' },
            { label: 'The CPU runs it', at: 'the machine can run', tone: 'neutral' },
          ],
        },
        { kind: 'chips', at: 'On Friday', items: [{ text: 'Friday · JavaScript + Node · your first program', tone: 'action' }] },
      ],
    },
    29: { blocks: [{ kind: 'custom', name: 'aiNumbers' }] },
    30: { blocks: [{ kind: 'custom', name: 'aiTutor' }] },

    // ── Part 7 · Practice and recap ──
    31: {
      blocks: [
        {
          kind: 'practice',
          tasks: [
            `Convert to decimal: ${PRACTICE.join(' · ')}`,
            'Count from 0 to 31 on one hand',
            "Write your computer's processor, RAM and storage (and their kitchen jobs) in your journal, then commit",
            'Stretch: your first name in Unicode numbers, then in binary',
          ],
          tasksAt: ['One: convert', 'Two: count', 'Three: find', 'Stretch goal'],
          time: '20–30 min',
          note: 'Answers are in the course repo',
        },
      ],
    },
    32: {
      blocks: [
        { kind: 'goals', goals: GOALS, ticksAt: ['One: a bit', 'Two: binary', 'Three: eight bits', 'And four: the CPU'] },
        {
          kind: 'recap',
          at: 'One: a bit',
          points: ['A bit is a 0 or a 1: two states, simple and reliable', 'Binary place values double: 1, 2, 4, 8, 16', '8 bits = a byte; agreed codes turn bytes into text, colors, pictures', 'CPU = chef · cache = spice rack · RAM = counter · storage = pantry · GPU = line cooks'],
          pointsAt: ['One: a bit', 'Two: binary', 'Three: eight bits', 'And four: the CPU'],
        },
      ],
    },
    33: { blocks: [{ kind: 'next' }] },
  },
};
