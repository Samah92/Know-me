import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const frames = process.argv[2].split(',').map(Number); const outDir = process.argv[3]; const scale = Number(process.argv[4] || 0.5);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const bo = { browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: { gl: 'swangle' } };
const composition = await selectComposition({ serveUrl, id: process.env.COMP || 'Main', ...bo });
for (const f of frames) {
  await renderStill({ serveUrl, composition, frame: f, output: `${outDir}/f${String(f).padStart(4, '0')}.jpeg`, imageFormat: 'jpeg', jpegQuality: 92, scale, ...bo });
  process.stdout.write(f + ' ');
}
