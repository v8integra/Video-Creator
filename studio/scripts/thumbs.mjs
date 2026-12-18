// Renders thumbnail compositions (Remotion <Still>s) to PNG at full size.
//   npm run thumbs -- <CompositionId>... [--out=out/thumbs]
// Writes <out>/<CompositionId>.png and prints each path. Long-video thumbnails are 1280×720,
// Short thumbnails 1080×1920; the size comes from the composition.
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { studioRoot as root } from './lib/channels.mjs';

const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const outDir = path.resolve(root, process.argv.find((a) => a.startsWith('--out='))?.slice(6) ?? 'out/thumbs');
if (!ids.length) throw new Error('Usage: npm run thumbs -- <CompositionId>... [--out=dir]');
fs.mkdirSync(outDir, { recursive: true });
console.log(`Bundling for ${ids.length} thumbnail(s)…`);
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
for (const [i, id] of ids.entries()) {
  const composition = await selectComposition({ serveUrl, id });
  const output = path.join(outDir, `${id}.png`);
  await renderStill({ serveUrl, composition, frame: 0, output, overwrite: true });
  console.log(`${i + 1}/${ids.length} ${path.relative(root, output).split(path.sep).join('/')} (${composition.width}x${composition.height})`);
}
