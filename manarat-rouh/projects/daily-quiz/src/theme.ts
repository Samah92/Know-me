import {ROUNDS, MID, PREV_AT} from './timeline';
// One palette per scene. text/acc sit on the sky, low sits on the hills, pop/ink/ok/no/box colour the cards.
export type Theme = {sky: string[]; hills: string[]; grass: string[]; rock: string[]; cloud: string; amb: string; sun: string; text: string; acc: string; low: string; pop: string; ink: string; ok: string; no: string; box: string; day: number};
const T = (sky: string, hills: string, grass: string, rock: string, cloud: string, amb: string, sun: string, text: string, acc: string, low: string, pop: string, ink: string, ok: string, no: string, box: string, day = 0): Theme =>
  ({sky: sky.split(' '), hills: hills.split(' '), grass: grass.split(' '), rock: rock.split(' '), cloud, amb, sun, text, acc, low, pop, ink, ok, no, box, day});
const W = '#fffaf0';
// Episode 3: skies and hills in contrasting colours. Cover and thumbnail first
export const HOOK = T('#063a5c #0c6a8e #1f97a4 #ffd9a0', '#e0566a #a83258 #5a1d44', '#f5a04a #d97b34 #ffd27a', '#7a4a6b #54305a', '#a8e4e4', '#e8fbff', '#ffe6c0', W, '#ffd84f', '#ffd84f', '#ffd84f', '#0b3550', '#e0566a', '#7fa0a8', '#06283c');
const PREV = T('#2c1250 #5a2488 #9a58c0 #e0a8dc', '#2f9a8a #1d6e6c #124650', '#58c4ac #2f9a88 #a8ecd8', '#6a5a80 #453a60', '#dcb8f0', '#f4e8ff', '#fff0d0', W, '#ffe07a', '#ffe07a', '#ffe07a', '#2c1250', '#1d8a78', '#9484a8', '#1e0c38');
const HALF = T('#123a9a #2460d0 #4f8fe6 #a8dcff', '#ff8a4a #d95a34 #8a3230', '#ffb060 #e07a3c #ffd89a', '#8a5a40 #633f2e', '#c4e0ff', '#eaf4ff', '#fff0d8', W, '#ffe45a', '#ffe45a', '#ffe45a', '#122a6a', '#d95a34', '#8a9ac0', '#0c1f52');
const R: Theme[] = [
  T('#4fd0d0 #86e2da #c2f2e6 #fdf6e0', '#ff9a7a #e2604f #a83a4c', '#ffb070 #ea7a4a #ffdca0', '#a05a48 #743c34', '#ffffff', '#f4fffd', '#fff4dc', '#0e3f4a', '#8f1f3a', '#fff6d8', '#ffd35a', '#0e3f4a', '#17805a', '#8aabaa', '#0a2f38', 1), // aqua sky, coral hills
  T('#4a1560 #8a2a80 #d9608a #ffb89a', '#2a8a90 #1a6272 #123f56', '#4cb8ac #2a8a8a #a4ecd8', '#5f5a70 #403c54', '#f0b8dc', '#ffeaf4', '#ffe4c8', W, '#ffdf7a', '#ffdf7a', '#ffdf7a', '#4a1560', '#1a7a7e', '#a088ac', '#300c40'), // magenta dusk, teal hills
  T('#cfe86a #def294 #eef8c0 #fbfdea', '#5a9ae0 #3a70c0 #24488a', '#7ab4f0 #4a84d0 #c0e0ff', '#7a7258 #58523e', '#ffffff', '#fdfff4', '#fffae0', '#1c3466', '#1f4a9a', '#ffffff', '#ffd04a', '#1c3466', '#1f7a4a', '#98a894', '#14264c', 1), // lime sky, blue hills
  T('#ffc4a0 #ffd6ba #ffe8d4 #fff6ea', '#a07ad8 #7a52b8 #4c2f84', '#b894ea #8a62c8 #e0ccff', '#8a5f7a #644258', '#ffffff', '#fffaf4', '#fff4e0', '#3f2470', '#6a35a8', '#fff0c0', '#ffb84f', '#3f2470', '#6a45b0', '#b0a0b0', '#2a164e', 1), // peach sky, lilac hills
  T('#5a0f24 #96203a #d04a4c #f59a6a', '#d99a30 #a86c20 #6a3f1a', '#f0b84a #c88a2c #ffe09a', '#8a5a34 #633e24', '#f5b0a0', '#fff0e8', '#ffe8c4', W, '#ffd86a', '#ffe9a8', '#ffd86a', '#5a0f24', '#24784a', '#b08c88', '#3a0a18'), // crimson sky, gold hills
  T('#263f52 #45697e #86aab0 #ecdfb8', '#c89a5a #94683a #5f4328', '#dcb478 #b08850 #f5dca8', '#8a6a48 #604830', '#c8dcdc', '#f4f8f4', '#fff0d0', W, '#ffdf8a', '#fff0c0', '#ffcf5a', '#263f52', '#2a7a6a', '#8f9c9c', '#182c3a'), // steel sky, sand hills
  T('#ff9ad0 #ffb8dc #ffd8ea #fff2f6', '#4a58b8 #343f92 #202860', '#7a88e0 #525ebc #c4ccff', '#6a5a88 #4a3e66', '#ffffff', '#fff8fc', '#fff4e4', '#2a1f62', '#7a1a6a', '#ffe9a0', '#ffd84f', '#2a1f62', '#3a49b8', '#b4a0c0', '#1a1444', 1), // pink sky, navy hills
  T('#14162e #2a2d56 #4f5290 #9a8ec4', '#c23a50 #8f2842 #561a32', '#e0607a #b03a58 #ffb0c0', '#6a4458 #4a2e40', '#a8a4d8', '#f0eeff', '#ffe8d0', W, '#ffc94f', '#ffd87a', '#ffc94f', '#1e2148', '#1f8070', '#8a8ca8', '#0e1022'), // charcoal night, red hills
  T('#8accf2 #b4e0fa #dcf1fc #f8fdff', '#3ab0a0 #1f8480 #12545c', '#6ad4bc #38a898 #c4f8e8', '#6f8088 #4e5c64', '#ffffff', '#fafeff', '#fff8e8', '#0f3f52', '#0c4a6a', '#ffffff', '#a8e86a', '#0f3f52', '#177a74', '#90a8b0', '#0a2e3c', 1), // ice sky, teal hills
  T('#a83210 #dc6420 #ff9f42 #ffdc8a', '#7a3a9a #562674 #341650', '#a86ac8 #7a42a0 #e4bcf5', '#6a4468 #4a2c4c', '#ffd8a8', '#fff4e4', '#ffeccc', W, '#ffe67a', '#ffe67a', '#ffe67a', '#341650', '#562674', '#a08aa8', '#240e3a'), // orange sky, violet hills
];
const SEQ: {at: number; t: Theme}[] = [{at: PREV_AT.start, t: PREV}, ...ROUNDS.map((r, i) => ({at: r.start, t: R[i]})), {at: MID.start, t: HALF}].sort((a, b) => a.at - b.at);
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
