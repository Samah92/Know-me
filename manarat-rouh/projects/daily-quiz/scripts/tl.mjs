// writes data/timeline.json (clip start frames) from src/timeline.ts
import fs from 'fs'; import ts from 'typescript';
const js = ts.transpileModule(fs.readFileSync('src/timeline.ts', 'utf8').replace(/import D.*\n/, `const D=${fs.readFileSync('data/durations.json')};\n`), {compilerOptions: {module: 'ESNext', target: 'ES2020'}}).outputText;
const m = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
fs.writeFileSync('data/timeline.json', JSON.stringify({total: m.TOTAL, clips: m.CLIPS, rounds: m.ROUNDS, mid: m.MID, prev: m.PREV_AT, share: m.SHARE}, null, 1)); console.log(m.TOTAL, m.TOTAL / 30, m.ROUNDS.map(r => [r.start, r.count, r.reveal, r.end].join('/')).join(' '));
