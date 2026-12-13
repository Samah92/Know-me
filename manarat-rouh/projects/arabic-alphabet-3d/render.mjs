import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const what = process.argv[2] || 'stills';
const frames = (process.argv[3] || '').split(',').filter(Boolean).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const common = {serveUrl, browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: {gl: 'swangle'}};
const out = process.argv[4] || 'out';
const B = process.argv[5] === 'balloons';
const VID = B ? 'AlphabetBalloons' : 'AlphabetShort';
if (what === 'frames') {
  const comp = await selectComposition({...common, id: VID});
  for (const f of frames) await renderStill({...common, composition: comp, frame: f, output: `${out}/f${f}.png`, scale: 0.5});
} else if (what === 'stills') {
  for (const [id, file] of (B ? [['CoverBalloons', 'cover-9x16.png'], ['ThumbBalloons', 'thumbnail-16x9.png']] : [['Cover', 'cover-9x16.png'], ['Thumb', 'thumbnail-16x9.png']])) {
    const comp = await selectComposition({...common, id});
    await renderStill({...common, composition: comp, output: `${out}/${file}`});
  }
} else {
  const comp = await selectComposition({...common, id: VID});
  await renderMedia({...common, composition: comp, codec: 'h264', crf: 18, outputLocation: `${out}/${B ? 'arabic-alphabet-balloons-nasheed.mp4' : 'arabic-alphabet-3d.mp4'}`, concurrency: 4, onProgress: ({progress}) => { if (Math.round(progress*100) % 10 === 0) process.stdout.write(` ${Math.round(progress*100)}%`); }});
}
console.log('\ndone');
