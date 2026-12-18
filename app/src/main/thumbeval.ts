// Thumbnail evaluation: our variants scored on the fixed rubric (RUBRIC in shared/types.ts), each round
// kept in videos/<id>/thumbs/eval-<N>/ with a copy of every image as it was scored.
//
// How a score is made, and why it is steady:
// - The app measures each image itself: RMS luminance contrast and mean brightness, from the pixels.
// - The model sees the image at full size and at phone size (168×94 for 16:9, 135×240 for 9:16) and
//   judges "readable" on the small one, the way a viewer meets it.
// - The model first writes down the text it sees and what the thumbnail promises, then scores; with
//   no readable text and no clear subject, the judgement criteria are 1-2 (so a blank image can't
//   "stand out" or "match the title").
// - Each image is scored 5 times (fixed seeds 1-5, low temperature); each criterion is the median.
// - Rule on top of the model: measured contrast under 0.10 caps "contrast" at 4, under 0.06 at 2.
// - Total = the sum of the six (6-60).
// Then Claude reads the scores and gives its own view (review_thumbnails); the user approves step 7.
// A revision is a new round: the app shows each label's change against the round before.
import fs from 'node:fs';
import path from 'node:path';
import { nativeImage } from 'electron';
import { RUBRIC, STEPS, type EvalVariant, type RubricKey, type Scores, type ThumbEval } from '../shared/types';
import { runTask, type TaskContext } from './jobs';
import { chat } from './ollama';
import { loadSettings } from './settings';
import { insideRepo, StepError } from './steps';
import { readVideo, repoRoot, writeVideo } from './store';
import { sendToClaude } from './terminal';
import { readResearch, refsDir } from './thumbs';
import { median } from './trendmath';

// For tests: VIDEO_CREATOR_EVAL_SEEDS="4,5,6" scores with other seeds, to check scores hold steady.
const SEEDS = (process.env.VIDEO_CREATOR_EVAL_SEEDS ?? '1,2,3,4,5').split(',').map(Number).filter((n) => Number.isInteger(n)).slice(0, 5);
const rel = (abs: string) => path.relative(repoRoot, abs).split(path.sep).join('/');
const evalsDir = (video: string) => path.join(repoRoot, 'videos', video, 'thumbs');
const evalFile = (video: string, id: string) => {
  if (!/^eval-\d{1,3}$/.test(id)) throw new StepError(`No evaluation "${id}".`);
  return path.join(evalsDir(video), id, 'eval.json');
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'variant';

export function readEval(video: string, id: string): ThumbEval | null {
  try {
    return JSON.parse(fs.readFileSync(evalFile(video, id), 'utf8')) as ThumbEval;
  } catch {
    return null;
  }
}

function writeEval(e: ThumbEval) {
  const f = evalFile(e.video!, e.id);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(`${f}.tmp`, JSON.stringify(e, null, 2) + '\n');
  fs.renameSync(`${f}.tmp`, f);
}

export function listEvals(video: string): ThumbEval[] {
  const dir = evalsDir(video);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((d) => /^eval-\d+$/.test(d))
    .map((d) => readEval(video, d))
    .filter((e): e is ThumbEval => !!e)
    .sort((a, b) => a.round - b.round);
}

// ---------- measuring ----------

/** RMS luminance contrast and mean brightness (both 0-1), measured on a 320-wide copy. */
export function measure(img: Electron.NativeImage) {
  const s = img.getSize();
  const small = s.width > 320 ? img.resize({ width: 320, quality: 'good' }) : img;
  const { width, height } = small.getSize();
  const bmp = small.toBitmap(); // BGRA
  let sum = 0;
  let sum2 = 0;
  const n = width * height;
  for (let i = 0; i < n; i++) {
    const b = bmp[i * 4] / 255;
    const g = bmp[i * 4 + 1] / 255;
    const r = bmp[i * 4 + 2] / 255;
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sum += y;
    sum2 += y * y;
  }
  const mean = sum / n;
  const std = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  return { contrast: Math.round(std * 1000) / 1000, brightness: Math.round(mean * 1000) / 1000 };
}

// ---------- scoring ----------

const SCORE_SCHEMA = {
  type: 'object',
  properties: {
    textSeen: { type: 'string' },
    subject: { type: 'string' },
    promise: { type: 'string' },
    ...Object.fromEntries(RUBRIC.map((r) => [r.key, { type: 'integer', minimum: 1, maximum: 10 }])),
    notes: { type: 'string' },
  },
  required: ['textSeen', 'subject', 'promise', ...RUBRIC.map((r) => r.key), 'notes'],
};

function systemPrompt(format: 'long' | 'short') {
  return [
    `You score a YouTube ${format === 'long' ? 'video thumbnail (16:9, shown in the home feed, search and sidebar)' : 'Shorts thumbnail (9:16, shown in the Shorts shelf)'} on a fixed rubric.`,
    'You get two images: the thumbnail at full size, then the same thumbnail at the small size a phone viewer often sees. Judge "readable" on the SMALL image only.',
    'First fill textSeen (the words you can read on the full image, exactly; empty if none), subject (the main visual, a few words; "none" if there is no clear subject) and promise (what a viewer expects the video to give them, one sentence). Then score each criterion from 1 to 10:',
    ...RUBRIC.map((r) => `- ${r.key}: ${r.ask}`),
    'Judge each criterion on its own; do not let one weakness pull down the others.',
    'matchesTitle: compare your promise with the title. Same specific promise = 8-10; related but vaguer or different angle = 4-6; unrelated or contradicting = 1-3.',
    'Hard rule: if there are no readable words AND no clear subject, readable, focus, curiosity, matchesTitle and standsOut are each 1 or 2. Being blank or empty is not standing out.',
    'Anchors: 1-3 = clearly failing (for example text you cannot read small, a muddy low-contrast image, no clear subject); 4-6 = ordinary; 7-8 = strong; 9-10 = exceptional. Most professional thumbnails score 5-8. Be strict and consistent: the same image must get the same scores.',
    'notes = 2-3 short sentences: the biggest strength and the one change that would help most.',
  ].join('\n');
}

async function scoreOnce(v: EvalVariant, context: string, seed: number, signal: AbortSignal) {
  const full = fs.readFileSync(path.join(repoRoot, v.image)).toString('base64');
  const small = fs.readFileSync(path.join(repoRoot, v.small)).toString('base64');
  return chat<Scores & { notes: string }>(
    [
      { role: 'system', content: systemPrompt(v.format) },
      { role: 'user', content: `Video title: "${v.title}"\n${context}\nFirst image: full size. Second image: phone size.`, images: [full, small] },
    ],
    { schema: SCORE_SCHEMA, signal, numCtx: 8192, temperature: 0.1, seed },
  );
}

const clamp = (n: number) => Math.max(1, Math.min(10, Math.round(Number(n) || 1)));

/** Medians, the measured-contrast cap and the total. Used for the model's samples and for Claude's scores. */
export function finalize(v: EvalVariant, samples: Scores[]) {
  const scores = Object.fromEntries(RUBRIC.map((r) => [r.key, clamp(median(samples.map((s) => clamp(s[r.key]))) ?? 1)])) as Scores;
  const adjustments: string[] = [];
  const cap = v.measured.contrast < 0.06 ? 2 : v.measured.contrast < 0.1 ? 4 : 10;
  if (scores.contrast > cap) {
    adjustments.push(`contrast capped at ${cap}: measured RMS contrast is ${v.measured.contrast} (under ${cap === 2 ? '0.06' : '0.10'})`);
    scores.contrast = cap;
  }
  v.scores = scores;
  v.samples = samples.map((s) => Object.fromEntries(RUBRIC.map((r) => [r.key, clamp(s[r.key])])) as Scores);
  v.total = RUBRIC.reduce((t, r) => t + scores[r.key as RubricKey], 0);
  v.adjustments = adjustments;
}

// ---------- the run ----------

export interface EvalRequest {
  video: string;
  variants: { path: string; label: string; title?: string }[];
  research?: string;
}

export function startEvaluation(req: EvalRequest) {
  const v = readVideo(req.video);
  if (!v) throw new StepError(`No video "${req.video}".`);
  const s7 = v.steps[6];
  if (s7.status === 'approved') throw new StepError('Step 7 is approved. Approved steps are final.');
  const open = v.steps.find((s) => s.n < 7 && s.status !== 'approved');
  if (open) throw new StepError(`Step 7 can't start: step ${open.n} (${STEPS[open.n - 1].name}) isn't approved yet.`);
  if (!req.variants.length || req.variants.length > 8) throw new StepError('Evaluate 1 to 8 variants.');
  const labels = new Set<string>();
  for (const x of req.variants) {
    if (!x.label.trim()) throw new StepError('Every variant needs a label, for example "A".');
    if (labels.has(x.label)) throw new StepError(`Two variants are labelled "${x.label}".`);
    labels.add(x.label);
    const abs = insideRepo(x.path);
    if (!/\.(png|jpe?g)$/i.test(abs) || !fs.existsSync(abs)) throw new StepError(`${x.path} isn't a PNG or JPEG in the Video-Creator folder.`);
    if (path.resolve(abs).startsWith(path.resolve(refsDir) + path.sep)) throw new StepError('That is a reference thumbnail. Only our own thumbnails are evaluated.');
  }
  if (req.research && !readResearch(req.research)) throw new StepError(`No thumbnail research "${req.research}".`);

  const prior = listEvals(v.id);
  const round = (prior.at(-1)?.round ?? 0) + 1;
  const id = `eval-${round}`;
  const dir = path.dirname(evalFile(v.id, id));
  fs.mkdirSync(dir, { recursive: true });
  const title = v.title;
  const variants: EvalVariant[] = req.variants.map((x) => {
    const img = nativeImage.createFromPath(insideRepo(x.path));
    if (img.isEmpty()) throw new StepError(`${x.path} couldn't be read as an image.`);
    const { width, height } = img.getSize();
    const format = width >= height ? 'long' : 'short';
    const base = slug(x.label);
    const imageAbs = path.join(dir, `${base}${path.extname(x.path).toLowerCase()}`);
    fs.copyFileSync(insideRepo(x.path), imageAbs);
    const smallImg = format === 'long' ? img.resize({ width: 168, height: 94, quality: 'best' }) : img.resize({ width: 135, height: 240, quality: 'best' });
    const smallAbs = path.join(dir, `${base}-small.png`);
    fs.writeFileSync(smallAbs, smallImg.toPNG());
    return { label: x.label, title: x.title?.trim() || title, format, image: rel(imageAbs), small: rel(smallAbs), width, height, source: rel(insideRepo(x.path)), measured: measure(img) };
  });
  const last = prior.at(-1);
  const analysis = loadSettings().thumbnailAnalysis;
  const e: ThumbEval = {
    id,
    round,
    video: v.id,
    created: new Date().toISOString(),
    status: 'running',
    analysis,
    ...(req.research ? { research: req.research } : {}),
    variants,
    ...(last ? { previous: Object.fromEntries(last.variants.filter((x) => x.total !== undefined).map((x) => [x.label, x.total!])) } : {}),
  };
  writeEval(e);
  if (s7.status === 'waiting') {
    const vv = readVideo(v.id)!;
    vv.steps[6].status = 'working';
    writeVideo(vv);
  }
  const local = analysis === 'local';
  const { job, position } = runTask({
    kind: 'thumb-eval',
    label: `thumbnail scores ${v.id} round ${round} (${variants.map((x) => x.label).join(', ')})`,
    command: `thumbnail evaluation ${v.id}/${id}: ${variants.length} variant(s), ${local ? `local vision model × ${SEEDS.length} samples` : 'scored by Claude'}`,
    video: v.id,
    step: 7,
    gpu: local,
    usesOllama: local,
    fn: (ctx) => doEval(e, local, ctx),
  });
  return { jobId: job.id, evalId: id, path: rel(evalFile(v.id, id)), position, variants: variants.map((x) => ({ label: x.label, format: x.format, measured: x.measured })) };
}

const fmtScores = (x: EvalVariant) => (x.scores ? `${x.label} ${x.total}/60 (${RUBRIC.map((r) => `${r.key} ${x.scores![r.key as RubricKey]}`).join(', ')})` : x.label);

async function doEval(e: ThumbEval, local: boolean, ctx: TaskContext): Promise<string> {
  const evalPath = rel(evalFile(e.video!, e.id));
  try {
    if (!local) {
      e.status = 'done';
      writeEval(e);
      sendToClaude(`[Video-Creator] Thumbnail evaluation ${e.video}/${e.id} is ready for you to score (thumbnail analysis is set to Claude). Look at each image and its phone-size copy in ${path.posix.dirname(evalPath)}/, score the six criteria 1-10 with review_thumbnails (scores per variant), then add_output kind "thumbeval" path ${evalPath} on step 7 and request_review.`);
      return 'Waiting for Claude to score';
    }
    let context = '';
    if (e.research) {
      const r = readResearch(e.research);
      if (r?.pattern)
        context = [
          `What most top thumbnails for this topic look like: ${r.pattern.summary} (${r.pattern.stats.join('; ')}).`,
          'Use this ONLY for "standsOut": a thumbnail that looks DIFFERENT from this typical look (other colours, no face where most have one, a different layout) is MORE noticeable in a feed of them and scores HIGHER; one that looks like all of them scores lower.',
          'Do not lower any score for missing a face or the common colours; those are not requirements.',
        ].join(' ');
    }
    const total = e.variants.length * SEEDS.length;
    let done = 0;
    for (const v of e.variants) {
      const samples: (Scores & { notes: string })[] = [];
      for (const seed of SEEDS) {
        ctx.signal.throwIfAborted();
        samples.push(await scoreOnce(v, context, seed, ctx.signal));
        done++;
        ctx.progress(done / total, `Scored ${v.label} sample ${samples.length}/${SEEDS.length}`);
      }
      finalize(v, samples);
      // The notes of the sample closest to the median total.
      const totals = samples.map((s) => RUBRIC.reduce((t, r) => t + clamp(s[r.key]), 0));
      const mid = median(totals)!;
      v.modelNotes = String(samples[totals.reduce((bi, t, i) => (Math.abs(t - mid) < Math.abs(totals[bi] - mid) ? i : bi), 0)].notes ?? '').trim();
      ctx.log(fmtScores(v) + (v.adjustments?.length ? ` [${v.adjustments.join('; ')}]` : ''));
      writeEval(e);
    }
    e.status = 'done';
    writeEval(e);
    const prev = e.previous ? ` Previous round: ${Object.entries(e.previous).map(([k, t]) => `${k} ${t}`).join(', ')}.` : '';
    sendToClaude(`[Video-Creator] Thumbnail scores for ${e.video} round ${e.round}: ${e.variants.map(fmtScores).join('; ')}.${prev} Give your own view with review_thumbnails (notes and keep/revise/drop per variant, plus a summary), then add_output kind "thumbeval" path ${evalPath} on step 7 and request_review.`);
    return e.variants.map((x) => `${x.label} ${x.total}/60`).join(', ');
  } catch (err) {
    e.status = 'failed';
    e.error = (err as Error).name === 'AbortError' ? 'Cancelled.' : (err as Error).message;
    writeEval(e);
    throw err;
  }
}

/** Claude's view of a round; with analysis set to Claude, also its scores (the same cap and total apply). */
export function reviewThumbnails(video: string, id: string, summary: string, notes: { label: string; notes: string; verdict?: 'keep' | 'revise' | 'drop'; scores?: Scores }[]) {
  const e = readEval(video, id);
  if (!e) throw new StepError(`No evaluation ${video}/${id}.`);
  if (e.status === 'running') throw new StepError('The scores are still being made.');
  for (const n of notes) {
    const v = e.variants.find((x) => x.label === n.label);
    if (!v) throw new StepError(`No variant "${n.label}" in ${id}. Labels: ${e.variants.map((x) => x.label).join(', ')}.`);
    if (n.scores) {
      if (e.analysis === 'local') throw new StepError('This round was scored by the local model; give notes and a verdict, not scores.');
      finalize(v, [n.scores]);
    }
    v.claude = { notes: n.notes.trim(), ...(n.verdict ? { verdict: n.verdict } : {}) };
  }
  e.claudeSummary = summary.trim();
  writeEval(e);
  return e;
}
