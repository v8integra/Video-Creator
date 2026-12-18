/**
 * Lesson 1 · scene 31: the real AI quiz, captured 2026-12-11 with `claude -p` in an empty
 * scratch folder (first turn), then `claude -p --resume <session>` with the sample answer.
 * The screen shows these texts trimmed (whole sentences dropped), never reworded.
 *
 * Full first reply:
 *   Let's do it. I'll ask one question at a time and tell you how you did after each answer.
 *   **Question 1:** What is the difference between **Git** and **GitHub**?
 *   Answer in your own words. It doesn't need to be perfect.
 *
 * Full second reply:
 *   **Correct!** ✅
 *   - **Git** is version control software. It runs on your computer and tracks your project's
 *     history, and it works fine without the internet.
 *   - **GitHub** is a website that hosts Git repositories online, so you can back them up, share
 *     them and collaborate. It also adds features like pull requests and issues.
 *   GitHub isn't the only host. GitLab and Bitbucket do the same job, and Git works the same with
 *   any of them.
 *   **Question 2:** What is a **repository**?
 */
export const AI_QUIZ = {
  prompt:
    "I'm learning Git. Quiz me on the difference between Git, GitHub, a repository and a commit. Ask one question at a time, and tell me whether I'm right.",
  question1: ['Question 1:', 'What is the difference between Git and GitHub?', "Answer in your own words. It doesn't need to be perfect."],
  sampleAnswer: "Git is the tool on my computer that keeps my project's history. GitHub is a website that stores my repositories online.",
  reply: [
    'Correct! ✅',
    "Git is version control software. It runs on your computer and tracks your project's history, and it works fine without the internet.",
    'GitHub is a website that hosts Git repositories online, so you can back them up, share them and collaborate.',
  ],
  question2: ['Question 2:', 'What is a repository?'],
};
