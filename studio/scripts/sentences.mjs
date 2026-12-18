import crypto from 'node:crypto';

/**
 * Splits narration into sentences at . ! ? followed by a space (or the end), so
 * dotted names like CLAUDE.md stay whole and quoted sentences stay intact.
 * Shared by voice.mjs and record.mjs so both agree on what "one sentence" is.
 */
export function sentences(text) {
  return text.split(/(?<=[.!?]["”']?)\s+/).map((s) => s.trim()).filter(Boolean);
}

/** Stable key for a recorded sentence. Editing the sentence's text means it needs a new take. */
export const sentenceKey = (text) => crypto.createHash('sha1').update(text.trim()).digest('hex').slice(0, 16);
