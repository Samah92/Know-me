import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const out = process.argv[2];
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const common = {serveUrl, browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: {gl: 'swangle'}};
for (const [id, file] of [['ProfileLogo', 'profile-picture-800.png'], ['Watermark', 'watermark-300.png'], ['LogoHorizontal', 'logo-horizontal-transparent.png'], ['Banner', 'banner-2560x1440.png'], ['BrandBoard', 'brand-board.png']]) {
  const comp = await selectComposition({...common, id});
  await renderStill({...common, composition: comp, output: `${out}/${file}`, imageFormat: 'png'});
  console.log('ok', file);
}
