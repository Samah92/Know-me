import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const what = process.argv[2] || 'all';
const frames = process.argv[3] || '0';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.jsx') });
const common = { serveUrl, browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: { gl: 'swangle' }, timeoutInMilliseconds: 120000, logLevel: process.env.LOG || 'info' };
if (what === 'probe') {
  const comp = await selectComposition({ ...common, id: 'main' });
  for (const f of frames.split(',')) await renderStill({ ...common, composition: comp, frame: +f, output: path.resolve(`out/probe-${f}.png`), scale: 0.5 });
}
if (what === 'frames') {
  const comp = await selectComposition({ ...common, id: 'main' });
  for (const f of frames.split(',')) await renderStill({ ...common, composition: comp, frame: +f, output: path.resolve(`out/frame-${f}.png`) });
}
if (what === 'all' || what === 'stills') {
  const comp = await selectComposition({ ...common, id: 'cover' });
  await renderStill({ ...common, composition: comp, output: path.resolve('out/cover.jpg'), imageFormat: 'jpeg', jpegQuality: 92 });
}
if (what === 'all' || what === 'video') {
  const comp = await selectComposition({ ...common, id: 'main' });
  await renderMedia({ ...common, composition: comp, codec: 'h264', audioCodec: 'aac', audioBitrate: '128k', crf: 18, outputLocation: path.resolve('out/bassam.mp4'), concurrency: 4 });
  console.log('DONE');
}
