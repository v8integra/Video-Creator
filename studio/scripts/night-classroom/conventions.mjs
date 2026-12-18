// The Night Classroom id conventions, used through lib/channels.mjs by every shared pipeline script.
// Ids: lesson-NN and lesson-NN-short-NN.

/** Shorts: lesson-NN-short-NN. */
export const isShort = (id) => id.includes('-short-');

// Quiet beat before the first word of a long lesson (Shorts start on the hook).
// Must match LEAD_IN_SECONDS (0.75) in src/channels/night-classroom/templates/Lesson.tsx.
const LEAD_IN_SECONDS = 0.75;
export const leadFrames = (id) => (isShort(id) ? 0 : Math.round(LEAD_IN_SECONDS * 30));
export const leadSeconds = (id) => leadFrames(id) / 30;

/** Seconds held after the last scene; must match Root.tsx (END_HOLD_SECONDS) and SHORT_END_SECONDS. */
export const holdSeconds = (id) => (isShort(id) ? 2.5 : 10);

/** Folder under public/audio for an id's scene clips: the id itself. */
export const audioSub = (id) => id;

/** lesson-01 -> Lesson01, lesson-01-short-02 -> Lesson01Short02 */
export const compositionFor = (id) => id.split('-').map((p) => (/^\d+$/.test(p) ? p : p[0].toUpperCase() + p.slice(1))).join('');

/** Lesson01 -> lesson-01, Lesson01Short02 -> lesson-01-short-02 */
export const idForComposition = (comp) => comp.replace(/([A-Za-z])(\d)/g, '$1-$2').replace(/(\d)([A-Z])/g, '$1-$2').toLowerCase();
