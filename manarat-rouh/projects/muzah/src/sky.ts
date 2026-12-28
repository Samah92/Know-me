import {at, TOTAL} from './timeline';
// The day passes with the story: morning, noon, golden hour, sunset, night.
export type Sky = {sky: string[]; dune: string[]; amb: string; ambI: number; sun: string; sunI: number; cloud: string; leaf: string; orb: string; orbX: number; orbY: number; orbS: number; star: number; brand: string};
const K = (sky: string, dune: string, amb: string, ambI: number, sun: string, sunI: number, cloud: string, leaf: string, orb: string, orbX: number, orbY: number, orbS: number, star: number, brand: string): Sky => ({sky: sky.split(' '), dune: dune.split(' '), amb, ambI, sun, sunI, cloud, leaf, orb, orbX, orbY, orbS, star, brand});
const MORNING = K('#3fb8c9 #7fd6d6 #c9efe0 #ffeccb', '#f3b38a #eb9a68 #f6c98a #e2a765', '#f2fbff', 1.35, '#fff0d2', 2.2, '#ffffff', '#1f9a6a', '#fff6cf', 2.6, 2.2, 0.8, 0, '#0b3d48');
const NOON = K('#2f8fe0 #66b6f0 #b2dffa #fdf3d8', '#f7c57e #efa95c #fbd695 #e8b266', '#f4faff', 1.45, '#fff6e2', 2.4, '#ffffff', '#2aa564', '#fffbe2', 2.3, 5.6, 0.75, 0, '#0c2f5c');
const GOLD = K('#ff9d5c #ffbd76 #ffdc9c #fff1cc', '#e58a5e #d9704c #f2b069 #cf8848', '#fff2e0', 1.3, '#ffe0a8', 2.3, '#fff3de', '#5d9a4a', '#fff4c4', 2.1, 4.0, 0.95, 0, '#6a1f2c');
const DUSK = K('#4b1f6b #a03a78 #ee6f5f #ffc27a', '#8a3a68 #6d2b5c #b85a62 #7a3350', '#ffdcd8', 1.05, '#ffb98a', 1.7, '#f7a7a0', '#3c5a56', '#ffe3a0', 0.4, 1.75, 1.7, 0.15, '#ffe3a0');
const NIGHT = K('#0d1638 #1d2a63 #3d4a93 #8a7fc0', '#3b3f7d #2f3269 #56569a #34366e', '#dfe2ff', 0.95, '#d8dcff', 1.3, '#8e93cf', '#2f6b6f', '#fff3c4', 1.6, 4.6, 0.65, 1, '#ffd97a');
const SEQ: [number, Sky][] = [[0, MORNING], [at('s2'), MORNING], [at('s3') + 40, NOON], [at('s5') + 20, NOON], [at('s6') + 30, GOLD], [at('s7') - 6, GOLD], [at('s7') + 70, DUSK], [at('s8') - 10, DUSK], [at('s9') + 30, NIGHT], [TOTAL + 1, NIGHT]];
const hex = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const COVER = MORNING;
export const skyAt = (f: number): Sky => {
  let i = 0; while (i < SEQ.length - 2 && f >= SEQ[i + 1][0]) i++;
  const x = Math.min(1, Math.max(0, (f - SEQ[i][0]) / (SEQ[i + 1][0] - SEQ[i][0]))), k = x * x * (3 - 2 * x), a: any = SEQ[i][1], b: any = SEQ[i + 1][1], o: any = {};
  for (const q of Object.keys(a)) o[q] = typeof a[q] === 'number' ? a[q] + (b[q] - a[q]) * k : Array.isArray(a[q]) ? a[q].map((c: string, j: number) => hex(c, b[q][j], k)) : hex(a[q], b[q], k);
  return o;
};
