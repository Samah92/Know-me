import {ROUNDS, HOOK_END, MID, PREV_AT} from './timeline';
// One palette per scene. text/acc sit on the sky, low sits on the hills, pop/ink/ok/no/box colour the cards.
export type Theme = {sky: string[]; hills: string[]; grass: string[]; rock: string[]; cloud: string; amb: string; sun: string; text: string; acc: string; low: string; pop: string; ink: string; ok: string; no: string; box: string; day: number};
const T = (sky: string, hills: string, grass: string, rock: string, cloud: string, amb: string, sun: string, text: string, acc: string, low: string, pop: string, ink: string, ok: string, no: string, box: string, day = 0): Theme =>
  ({sky: sky.split(' '), hills: hills.split(' '), grass: grass.split(' '), rock: rock.split(' '), cloud, amb, sun, text, acc, low, pop, ink, ok, no, box, day});
const W = '#fffaf0';
// sunset: opening, cover, thumbnail
export const HOOK = T('#3b1c6b #8c2f7f #e8604c #f9a03f', '#a63a6b #6f2a68 #43205a', '#f0a24a #d97b34 #ffd27a', '#7a4a6b #54305a', '#ffb9a0', '#ffe3e0', '#ffd9a0', W, '#ffd76a', '#ffd76a', '#ffd76a', '#43205a', '#a63a6b', '#9a7fa8', '#2a1340');
const PREV = T('#12205c #2647a8 #4c7fd8 #7fb2ea', '#2f5fb8 #244894 #182f6b', '#5f9be0 #3a74c4 #a8d0f5', '#4a5a94 #334274', '#a8ccf5', '#dfe9ff', '#ffe9c0', W, '#ffd76a', '#ffd76a', '#ffd76a', '#182f6b', '#2a5cc0', '#7a90bd', '#0e1a45');
const HALF = T('#6a1f6e #b8327a #ee5f7f #ffa07a', '#c23a7a #8f2a70 #5c1f58', '#f58aa0 #d65a86 #ffc4c0', '#8a4a70 #5f3055', '#ffc0cc', '#ffe4ea', '#ffdcc0', W, '#ffe08a', '#ffe08a', '#ffe08a', '#5c1f58', '#b8327a', '#a884a4', '#3a1238');
const R: Theme[] = [
  T('#ffb27a #ffc994 #ffdfb0 #fff0cf', '#e88a5c #cc6248 #96403c', '#f0a860 #cf6f3f #ffd59a', '#9a5a42 #74402f', '#fff3e0', '#fff0e0', '#fff0d8', '#6b2420', '#a8321f', '#ffe3a0', '#ffc25a', '#6b2420', '#2a8a55', '#b58d80', '#4a1814', 1), // sunrise
  T('#5cb8ee #8dd0f4 #bfe6f8 #e8f7f5', '#7cc46a #4ca65a #2c7a4c', '#8fd06a #4ca65a #c4e88a', '#a87848 #80582f', '#ffffff', '#f4fbff', '#fff6dc', '#0f3a5c', '#0f4a80', '#fff3a0', '#ffd84a', '#0f3a5c', '#1f8f5a', '#84a3b0', '#0c2c45', 1), // blue morning
  T('#0b6f86 #17a0ac #5fcfc8 #b8efe0', '#2a9aa6 #1a7488 #10506a', '#58c4a4 #2f9f8a #a8ecd0', '#6f7f78 #4d5f60', '#e0fbf5', '#ecfffb', '#fff0d0', W, '#fff0a0', '#fff0a0', '#ffe07a', '#0c4257', '#0f8290', '#7fa5a8', '#08303f'), // turquoise sea
  T('#3a1f8c #6a3fc4 #a477e8 #d8b8f8', '#7d4fd0 #5a34a4 #3a2078', '#a884ec #7d55cc #dcc8ff', '#5f4a8c #43336a', '#dcc8ff', '#f0e8ff', '#fff0d0', W, '#ffdf70', '#ffdf70', '#ffdf70', '#3a2078', '#6a3fc4', '#9484b4', '#24124f'), // royal violet
  T('#ffd24a #ffdf7c #ffecaa #fff8dc', '#ecb050 #d58a38 #a35f28', '#f2c464 #d99a3c #fff0b0', '#b07a40 #855628', '#ffffff', '#fffaf0', '#fff6dc', '#5a3208', '#9a4a00', '#4a2c10', '#6fd6d8', '#4a2c10', '#0f8088', '#b0a084', '#3a220a', 1), // desert noon
  T('#7a2a1c #c2502a #ee8a3c #ffc46a', '#cc6a30 #9a4426 #64291f', '#e8a04c #c0702f #ffd08a', '#8a4f30 #633522', '#ffd6a0', '#ffeedd', '#ffe0b0', W, '#ffe28a', '#ffe28a', '#ffc85a', '#5a2218', '#3a8a48', '#ab8a78', '#3a140e'), // dust storm
  T('#0a1440 #16296f #2a4aa0 #4a78cc', '#25479a #1a3374 #101f50', '#4a7cd0 #2c58a8 #9cc4f8', '#42507e #2c375e', '#8fb0ee', '#e0e8ff', '#ffe6b0', W, '#ffd76a', '#ffd76a', '#ffd76a', '#13235a', '#2a55b8', '#788bb5', '#0a1236'), // ink-blue night
  T('#7fdcc0 #a8ead2 #ccf4e2 #f0fcf2', '#5cc49c #34a07e #1c7560', '#7cd6a4 #3aa882 #c4f4cc', '#8a7a58 #665a3e', '#ffffff', '#f6fffa', '#fff6e0', '#0d4a40', '#0b5f50', '#0a362f', '#ffb8a0', '#0d4a40', '#0f8a5c', '#86aaa0', '#0a362f', 1), // mint
  T('#f58fb0 #fbb0c4 #ffd0d6 #fff0ec', '#ee8aa8 #d0608c #963f6c', '#f7a8b8 #d8708f #ffe0e4', '#a06a78 #78485a', '#ffffff', '#fff4f6', '#fff0e4', '#6a1a44', '#8f1f52', '#5a1a40', '#8fd0f4', '#5a1a40', '#2878a8', '#b896a6', '#44122f', 1), // rose dawn
  T('#150b3c #38207c #7040b4 #c070c8', '#5a35a0 #40257c #281654', '#9468d0 #6a45ac #e0b0f0', '#54407c #3a2b5c', '#c8a0ec', '#efe4ff', '#ffe6c0', W, '#ffd76a', '#ffd76a', '#ffd76a', '#281654', '#7040b4', '#8f80ae', '#190c3a'), // starry indigo
];
const SEQ: {at: number; t: Theme}[] = [{at: 0, t: HOOK}, {at: PREV_AT.start, t: PREV}, ...ROUNDS.map((r, i) => ({at: r.start, t: R[i]})), {at: MID.start, t: HALF}].sort((a, b) => a.at - b.at);
const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/** Palette at a frame: each scene's colours blend in over its first 12 frames. */
export const themeAt = (f: number): Theme => {
  let i = SEQ.length - 1; while (i > 0 && f < SEQ[i].at) i--;
  const b = SEQ[i].t, k = Math.min(1, (f - SEQ[i].at + 1) / 12);
  if (i === 0 || k >= 1) return b;
  const a = SEQ[i - 1].t, o: any = {};
  for (const q of Object.keys(b) as (keyof Theme)[]) {const x: any = a[q], y: any = b[q]; o[q] = typeof y === 'number' ? x + (y - x) * k : Array.isArray(y) ? y.map((c: string, j: number) => mix(x[j], c, k)) : mix(x, y, k);}
  return o;
};
