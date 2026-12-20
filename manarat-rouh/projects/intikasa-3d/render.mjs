import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const what = process.argv[2] || 'all';
const frames = process.argv[3]||"0";
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.jsx') });
const common = { serveUrl, browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: { gl: 'swangle' } };
if (what === 'probe') {
  const comp = await selectComposition({ ...common, id: 'main' });
  for (const f of frames.split(',')) await renderStill({ ...common, composition: comp, frame: +f, output: `out/fix-${f}.png`, scale: +(process.env.SCALE||0.5) });
}
if (what === 'all' || what === 'stills') {
  for (const [id, ext] of [['cover', 'jpg'], ['thumb', 'jpg']]) {
    const comp = await selectComposition({ ...common, id });
    await renderStill({ ...common, composition: comp, output: `out/${id}.${ext}`, imageFormat: 'jpeg', jpegQuality: 92 });
  }
}
if (what === 'all' || what === 'video') {
  const comp = await selectComposition({ ...common, id: 'main' });
  const r = await renderMedia({ ...common, composition: comp, codec: 'h264', audioCodec: 'aac', audioBitrate: '128k', crf: 18, outputLocation: path.resolve('out/intikasa.mp4'), concurrency: 4,
    onProgress: ({ progress, stitchStage }) => { const p = Math.round(progress * 100); if (p % 25 === 0) console.log(p, stitchStage); } });
  console.log('DONE', JSON.stringify(Object.keys(r||{})));
}
