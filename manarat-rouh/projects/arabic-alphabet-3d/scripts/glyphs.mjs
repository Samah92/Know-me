import opentype from 'opentype.js';
import fs from 'fs';
const buf = fs.readFileSync('node_modules/@fontsource/baloo-bhaijaan-2/files/baloo-bhaijaan-2-arabic-800-normal.woff');
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const letters = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
letters[0] = 'أ';
const out = letters.map(ch => {
  const p = font.getPath(ch, 0, 0, 100);
  const bb = p.getBoundingBox();
  return { ch, cmds: p.commands, bb: [bb.x1, bb.y1, bb.x2, bb.y2] };
});
fs.writeFileSync('src/data/glyphs.json', JSON.stringify(out));
console.log(out.map(o => o.ch + ':' + o.cmds.length + ':' + o.bb.map(Math.round).join(',')).join('\n'));
