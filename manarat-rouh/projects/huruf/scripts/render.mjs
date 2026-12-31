// node scripts/render.mjs bundle | stills <comp> <f,f,..> <dir> <scale> | part <from> <to> <outdir>
import {bundle} from '@remotion/bundler'; import {renderStill, renderFrames, selectComposition} from '@remotion/renderer'; import path from 'path'; import fs from 'fs';
const [,, cmd, ...a] = process.argv; const B = path.resolve(process.env.BUNDLE || 'out/bundle');
const bo = {browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: {gl: 'swangle'}};
if (cmd === 'bundle') {await bundle({entryPoint: path.resolve('src/index.ts'), outDir: B}); console.log('bundled');}
else {const id = cmd === 'stills' ? a[0] : (process.env.COMP || 'Main'); const composition = await selectComposition({serveUrl: B, id, ...bo});
  // note: parts are zero-padded by their own last frame; rename to 4 digits before joining
  if (cmd === 'stills') {fs.mkdirSync(a[2], {recursive: true}); for (const f of a[1].split(',').map(Number)) {await renderStill({serveUrl: B, composition, frame: f, output: `${a[2]}/${id}${String(f).padStart(4, '0')}.jpeg`, imageFormat: 'jpeg', jpegQuality: 94, scale: Number(a[3] || 0.5), ...bo});}}
  else {fs.mkdirSync(a[2], {recursive: true}); let n = 0; const t0 = Date.now(); await renderFrames({serveUrl: B, composition, inputProps: {}, frameRange: [+a[0], Math.min(+a[1], composition.durationInFrames - 1)], outputDir: a[2], imageFormat: 'jpeg', jpegQuality: 94, concurrency: Number(a[3] || 3), muted: true, onStart: () => {}, onFrameUpdate: k => {if (k - n >= 100) {n = k; console.log(k, ((Date.now() - t0) / k).toFixed(0) + 'ms/f');}}, ...bo});}
  console.log('done', composition.durationInFrames);}
