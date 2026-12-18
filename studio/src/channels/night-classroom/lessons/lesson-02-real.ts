/**
 * Lesson 2 · real, checked values.
 *
 * 1. Every binary/decimal pair on screen is computed here with parseInt(x, 2) (and code points
 *    with codePointAt), never typed by hand, so the screen can't disagree with the math.
 * 2. Scene 30's AI tutor chat, captured 2026-12-12 with `claude -p --output-format json` in an
 *    empty scratch folder (first turn), then `claude -p --resume <session>` with the sample
 *    wrong answer "9". The screen shows these texts trimmed (table rows and whole sentences
 *    dropped), never reworded.
 *
 * Full first reply:
 *   Let's do it! For 4-bit numbers, each position (from left to right) is worth:
 *   | 8 | 4 | 2 | 1 |
 *   Add up the place values wherever there's a **1**.
 *   **Question 1:** What is **`1011`** in decimal?
 *
 * Full second reply (to "9"):
 *   Not quite, but you're close! Here's how `1011` breaks down:
 *   | Bit         | **1** | 0 | **1**              | **1** |
 *   | Place value | 8     | 4 | 2                  | 1     |
 *   | Counts?     | ✅ 8  | — | ✅ **2** ← missed  | ✅ 1  |
 *   Your 9 is 8 + 1, so you got the outer two bits. You left out the **2s place**: the third bit
 *   from the left is also a 1. Add it in and try again. What's the total?
 */

/** Decimal value of a binary string. */
export const bin = (b: string): number => parseInt(b, 2);
/** Place values for a binary string, left to right (e.g. "1101" → [8, 4, 2, 1]). */
export const places = (b: string): number[] => [...b].map((_, i) => 2 ** (b.length - 1 - i));
/** The place values that hold a 1. */
export const onPlaces = (b: string): number[] => places(b).filter((_, i) => b[i] === '1');
/** 8-bit binary of a number. */
export const byte = (n: number): string => n.toString(2).padStart(8, '0');

export const WORKED = '1101';
export const TRY = '1011';
export const FULL_BYTE = '11111111';
export const LETTER_A = 'A';
export const LETTER_a = 'a';
export const NAME = 'Sam';
export const PRACTICE = ['0110', '1001', '1111', '10100'];

export const VALUES = {
  worked: bin(WORKED), // 13
  try: bin(TRY), // 11
  fullByte: bin(FULL_BYTE), // 255
  oneHand: 2 ** 5 - 1, // 31
  twoHands: 2 ** 10 - 1, // 1023
  A: LETTER_A.codePointAt(0)!, // 65
  a: LETTER_a.codePointAt(0)!, // 97
  name: [...NAME].map((c) => c.codePointAt(0)!), // 83, 97, 109
  colors: 256 ** 3, // 16,777,216
  pixels: 1920 * 1080, // 2,073,600
  frameBytes: 1920 * 1080 * 3, // 6,220,800
  params: 405e9,
  modelBytes: 405e9 * 2, // 810 GB
  practice: PRACTICE.map(bin), // 6, 9, 15, 20
};

/** Throws at render time if a hand-written number in the scenes ever drifts from the math. */
const check = (label: string, got: number, want: number) => {
  if (got !== want) throw new Error(`lesson-02-real: ${label} is ${got}, expected ${want}`);
};
check('1101', VALUES.worked, 13);
check('1011', VALUES.try, 11);
check('11111111', VALUES.fullByte, 255);
check('A', VALUES.A, 65);
check('a', VALUES.a, 97);
check('01000001', bin(byte(65)), 65);
check('810 GB', VALUES.modelBytes / 1e9, 810);

export const AI_TUTOR = {
  prompt:
    "I'm learning how computers work. Quiz me on converting binary numbers to decimal. Give me one 4-bit number at a time and wait for my answer. If I get it wrong, show me which place values I missed instead of just giving me the answer.",
  first: {
    intro: "Let's do it! For 4-bit numbers, each position (from left to right) is worth:",
    table: [8, 4, 2, 1],
    howTo: "Add up the place values wherever there's a 1.",
    question: ['Question 1:', 'What is 1011 in decimal?'],
    number: '1011',
  },
  sampleAnswer: '9',
  second: {
    opener: "Not quite, but you're close! Here's how 1011 breaks down:",
    bits: ['1', '0', '1', '1'],
    places: [8, 4, 2, 1],
    counts: ['✅ 8', '—', '✅ 2 ← missed', '✅ 1'],
    missedIndex: 2,
    explain: 'Your 9 is 8 + 1, so you got the outer two bits. You left out the 2s place: the third bit from the left is also a 1.',
    close: "Add it in and try again. What's the total?",
  },
};
check('AI number', bin(AI_TUTOR.first.number), 11);
