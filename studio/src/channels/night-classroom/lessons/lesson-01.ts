import type { LessonData } from '../templates/blocks';

const GOALS = ['See how the course is laid out', 'Understand where AI fits', 'Learn how to actually learn', 'Set up GitHub'];

/**
 * Lesson 1 · Welcome and How to Actually Learn. Narration lives in the brief
 * (src/script/lesson-01.json); this file only says what appears on screen, and when
 * (by spoken phrase).
 */
export const lesson01: LessonData = {
  id: 'lesson-01',
  number: 1,
  stage: 'Year 1 · Foundations',
  title: 'Welcome',
  next: { lesson: 2, title: 'How Computers Work: Bits, Bytes, CPU and Memory' },
  scenes: {
    // ── Part 1 · Welcome ──
    1: { blocks: [{ kind: 'custom', name: 'nightDesk' }] },
    2: {
      blocks: [
        { kind: 'title' },
        {
          kind: 'chips',
          items: [
            { text: 'Mon', at: 'every Monday', tone: 'action' },
            { text: 'Wed', at: 'Wednesday and Friday', tone: 'action' },
            { text: 'Fri', at: 'Wednesday and Friday', tone: 'action' },
          ],
        },
      ],
    },
    3: {
      blocks: [
        { kind: 'heading', text: "Who's teaching this", tone: 'concept', size: 56 },
        {
          kind: 'timeline',
          items: [
            { text: 'Marine Corps · 12 years', at: 'I spent twelve years' },
            { text: 'Lean Six Sigma instructor', at: 'I taught Lean Six Sigma' },
            { text: 'B.S. Computer Science', at: "a bachelor's degree" },
            { text: "Master's in ICT", at: "a master's in information" },
            { text: 'Full-stack engineer', at: "I've worked as a full-stack engineer" },
          ],
        },
      ],
    },
    4: {
      blocks: [
        { kind: 'heading', text: 'No code today', tone: 'action', size: 48 },
        { kind: 'goals', goals: GOALS, itemsAt: ['One: see', 'Two: understand', 'Three: learn', 'And four: set'] },
      ],
    },

    // ── Part 2 · How this course works ──
    5: {
      blocks: [
        { kind: 'heading', text: 'Built like a degree', size: 56 },
        {
          kind: 'progress',
          stagesAt: ['Year 1 is foundations', 'Year 2 is core', 'Year 3 is engineering', 'Year 4 covers', 'Then we finish'],
          chips: [
            ['How computers work', 'JavaScript', 'Web pages'],
            ['Data structures', 'Algorithms', 'TypeScript', 'Your own back end'],
            ['Python, C, Java', 'Operating systems', 'Networking', 'Security'],
            ['System design', 'Job search'],
            ['ML', 'LLMs'],
          ],
        },
      ],
    },
    6: {
      blocks: [
        { kind: 'heading', text: 'Where you are', size: 56 },
        { kind: 'progress', current: 1, note: { text: 'Year = stage of the course · 78 lessons · about 6 months', at: 'A year here' } },
      ],
    },
    7: {
      blocks: [
        { kind: 'heading', text: 'Project lessons are your labs', tone: 'action', size: 56 },
        { kind: 'progress', current: 1, flagsAt: 'Every so often' },
        { kind: 'custom', name: 'projectCounter' },
      ],
    },
    8: {
      blocks: [
        { kind: 'heading', text: 'What you need today', size: 56 },
        {
          kind: 'icons',
          items: [
            { icon: 'computer', label: 'A computer', at: 'A computer' },
            { icon: 'browser', label: 'A web browser', at: 'a web browser' },
            { icon: 'internet', label: 'Internet', at: 'an internet connection' },
          ],
        },
        {
          kind: 'chips',
          items: [
            { text: 'Lesson 3 · code editor + JavaScript tools', at: 'In Lesson 3', tone: 'action' },
            { text: 'Free tools', at: 'The tools we start with' },
          ],
        },
      ],
    },
    9: {
      blocks: [
        { kind: 'heading', text: 'Honest expectations', size: 56 },
        {
          kind: 'chips',
          items: [
            { text: 'Skills employers look for', at: 'This course covers' },
            { text: 'No course can promise a job', at: 'But no course', tone: 'warning' },
          ],
        },
        { kind: 'callout', variant: 'tip', text: "Watching shows you what's possible. Practice teaches you how.", at: 'What I can promise' },
      ],
    },

    // ── Part 3 · Learning to code in the age of AI ──
    10: {
      blocks: [
        { kind: 'custom', name: 'promptToCode' },
        {
          kind: 'chips',
          size: 44,
          items: [
            { text: 'Decide', at: 'decide what to build', tone: 'action' },
            { text: 'Check', at: 'check whether the code', tone: 'action' },
            { text: 'Fix', at: 'and fix it', tone: 'action' },
          ],
        },
      ],
    },
    11: { blocks: [{ kind: 'custom', name: 'calculator' }] },
    12: {
      blocks: [
        { kind: 'custom', name: 'aiRule' },
        {
          kind: 'chips',
          items: [
            { text: '1 · Learn the skill yourself', at: 'You learn each skill' },
            { text: '2 · Use AI with it', at: 'how to use AI with it', tone: 'ai' },
            { text: '3 · Check what it gives you', at: 'how to check what', tone: 'action' },
          ],
        },
      ],
    },
    13: {
      blocks: [
        { kind: 'heading', text: "The AI's job grows with you", size: 56, until: "That's what this blue card" },
        {
          kind: 'diagram',
          until: "That's what this blue card",
          steps: [
            { label: 'Year 1 · Tutor', at: "In Year 1 it's a tutor", tone: 'ai' },
            { label: 'Year 2 · Reviewer', at: 'In Year 2', tone: 'ai' },
            { label: 'Year 3 · Pair programmer', at: 'In Year 3', tone: 'ai' },
            { label: 'Year 4 · Something you build', at: 'And in Year 4', tone: 'ai' },
          ],
        },
        { kind: 'aiTieIn', at: "That's what this blue card", examples: [{ text: "You'll see this card in every lesson", at: "You'll see it in every lesson" }] },
      ],
    },

    // ── Part 4 · How to actually learn ──
    14: {
      blocks: [
        { kind: 'heading', text: 'Most people quit because of how they study', size: 56, until: 'You watch video after video' },
        { kind: 'custom', name: 'thumbScroll', at: 'You watch video after video' },
        { kind: 'callout', variant: 'mistake', text: 'Tutorial hell: watching instead of doing', at: "It's called tutorial hell" },
        { kind: 'chips', items: [{ text: 'Do the reps', at: "You don't get stronger", tone: 'action' }] },
      ],
    },
    15: {
      blocks: [
        { kind: 'rule', n: 1, title: 'Type it yourself' },
        { kind: 'code', at: 'pause the video', until: 'Then change something', title: 'practice.js', lines: ['let name = "Sam";', 'console.log("Hi, " + name);'], output: { text: 'Hi, Sam', at: "Don't copy and paste" } },
        { kind: 'code', at: 'Then change something', title: 'practice.js', lines: ['let name = "Alex";', 'console.log("Hi, " + name);'], diff: ['add', null], cps: 400, output: { text: 'Hi, Alex', tone: 'success', at: 'see what happens' } },
      ],
    },
    16: {
      blocks: [
        { kind: 'rule', n: 2, title: 'A little, often' },
        { kind: 'custom', name: 'weekStrip' },
        { kind: 'callout', variant: 'pause', text: 'Pick your study times now', at: 'Pick your study times' },
      ],
    },
    17: {
      blocks: [
        { kind: 'rule', n: 3, title: 'Get stuck the right way' },
        {
          kind: 'chips',
          direction: 'column',
          items: [
            { text: "Stuck = the moment you're learning", at: "It's the moment", tone: 'success' },
            { text: '15 minutes on your own', at: 'Give it fifteen minutes' },
            { text: 'Reread the error', at: 'reread the error' },
            { text: 'One small change at a time', at: 'try one small change' },
            { text: "Then ask: explain, don't fix", at: 'Ask it to explain', tone: 'action' },
          ],
        },
      ],
    },
    18: {
      blocks: [
        { kind: 'rule', n: 4, title: 'Keep a learning journal' },
        { kind: 'custom', name: 'journalPage', until: 'The only comparison' },
        {
          kind: 'diagram',
          at: 'The only comparison',
          steps: [
            { label: 'You · last month', tone: 'neutral' },
            { label: 'You · today', at: 'you today against', tone: 'action' },
          ],
        },
      ],
    },

    // ── Part 5 · Git and GitHub, from zero ──
    19: { blocks: [{ kind: 'custom', name: 'projectLoss' }] },
    20: {
      blocks: [
        { kind: 'concept', at: 'the tool nearly everyone uses', term: 'Git', def: "A tool that keeps your project's history." },
        { kind: 'chips', items: [{ text: 'Stack Overflow Developer Survey 2022 · about 94% use Git', at: "In Stack Overflow's 2022", tone: 'neutral' }], size: 26 },
        { kind: 'custom', name: 'commitSaves', at: 'Every time you reach' },
      ],
    },
    21: {
      blocks: [
        { kind: 'custom', name: 'commitMessages' },
        { kind: 'concept', at: 'A project that Git tracks', term: 'Repository (repo)', def: 'A folder, plus its whole history.' },
      ],
    },
    22: {
      blocks: [
        {
          kind: 'compare',
          left: { title: 'Git · the tool', lines: ['On your computer', "Keeps your project's history"] },
          right: { title: 'GitHub · the place', lines: ['Online', 'Backed up, reachable anywhere, shareable'], tone: 'ai', at: 'GitHub is a website' },
        },
        { kind: 'heading', at: 'So: Git is the tool', text: 'Git is the tool. GitHub is the place.', size: 56 },
      ],
    },
    23: {
      blocks: [
        { kind: 'concept', at: 'Anyone on the internet', term: 'Public', def: 'Anyone can see it.' },
        { kind: 'concept', at: 'A private one', term: 'Private', def: 'Only you and the people you invite.' },
        { kind: 'callout', variant: 'mistake', at: 'never put passwords', text: 'Never commit passwords, keys or personal details.' },
      ],
    },
    24: {
      blocks: [
        { kind: 'custom', name: 'profileMock', until: "Today we'll use GitHub" },
        { kind: 'chips', at: "Today we'll use GitHub", items: [{ text: 'Today: everything in your web browser', tone: 'action' }] },
        { kind: 'progress', at: 'In Lesson 13', highlight: [1, 13], link: { from: 1, to: 13, label: 'Git, part 2', at: 'In Lesson 13' } },
      ],
    },

    // ── Part 6 · Set it up together ──
    25: {
      blocks: [
        { kind: 'callout', variant: 'pause', text: 'Pause whenever you need to', until: 'Step one' },
        {
          kind: 'browserForm',
          at: 'Step one',
          url: 'github.com/signup',
          heading: 'Create your account',
          fields: [
            { label: 'Email', value: 'sam@example.com', at: 'Enter your email address' },
            { label: 'Password', value: '••••••••••••', at: 'make a strong password' },
            { label: 'Username', value: 'sam-learns', at: 'pick a username' },
          ],
          button: 'Create account',
        },
        { kind: 'chips', at: 'A free account', items: [{ text: 'Free account' }] },
      ],
    },
    26: {
      blocks: [
        { kind: 'heading', text: 'Pick a professional username', size: 52 },
        {
          kind: 'chips',
          items: [
            { text: 'sam-learns', mono: true, mark: 'good', at: 'Your name, or' },
            { text: 'sam-dev', mono: true, mark: 'good', at: 'your name plus a few letters' },
            { text: 'xXcoderXx99', mono: true, mark: 'bad', at: 'keep it simple and professional' },
          ],
        },
        { kind: 'custom', name: 'inboxRow', at: 'Step two' },
      ],
    },
    27: {
      blocks: [
        {
          kind: 'browserForm',
          url: 'github.com/new',
          heading: 'Create a new repository',
          fields: [
            { label: 'Repository name', value: 'learning-journal', at: 'Name it learning-journal' },
            { label: 'Description', value: 'My notes and practice from Learn to Code.', at: 'Add a short description' },
            { label: 'Visibility', value: 'Public', type: 'choice', at: 'Set it to public' },
            { label: 'README', value: 'Add a README file', type: 'toggle', at: 'turn on the option' },
          ],
          button: 'Create repository',
        },
      ],
    },
    28: { blocks: [{ kind: 'custom', name: 'repoPage' }] },
    29: {
      blocks: [
        {
          kind: 'code',
          title: 'Editing README.md',
          cps: 34,
          lines: ['# My Learning Journal', '', "I'm Sam. I'm learning to code to build my own apps.", 'Goal: finish Year 1.', 'Study times: Mon, Wed, Fri at 8 pm.'],
        },
      ],
    },
    30: { blocks: [{ kind: 'custom', name: 'commitDialog' }] },

    // ── Part 7 · AI tie-in, practice and recap ──
    31: { blocks: [{ kind: 'custom', name: 'aiQuiz' }] },
    32: {
      blocks: [
        {
          kind: 'practice',
          tasks: [
            'Create your GitHub account and your learning-journal repo',
            'Write your README (who you are, your goal, your study times) and commit it',
            'Add journal.md with your first entry, and commit it',
            'Stretch: try the AI quiz and note any question you got wrong',
          ],
          tasksAt: ['One: create', 'Two: write', 'Three: add', 'Stretch goal'],
          time: '20–30 min',
          note: 'Answers and examples are in the course repo',
        },
      ],
    },
    33: {
      blocks: [
        { kind: 'goals', goals: GOALS, ticksAt: ['One: this course', 'Two: you first', 'Three: you learn', 'And four: Git'] },
        {
          kind: 'recap',
          at: 'One: this course',
          points: ['Built like a degree: 78 lessons, about 6 months', 'You first, then AI', 'Learn by doing: a little, often, stuck the right way', 'Git saves history in commits; GitHub stores repos online'],
          pointsAt: ['One: this course', 'Two: you first', 'Three: you learn', 'And four: Git'],
        },
      ],
    },
    34: { blocks: [{ kind: 'next' }] },
  },
};
