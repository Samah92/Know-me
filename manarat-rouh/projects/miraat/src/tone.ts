import {SCENES, FPS, VOICE_END} from './lines';
export type Tone = {sky: string[]; amb: string; rim: string; glow: string; dream: string; disc: string};
const K = (sky: string, amb: string, rim: string, glow: string, dream: string, disc: string): Tone => ({sky: sky.split(' '), amb, rim, glow, dream, disc});
// deep jewel tones, one per mirror
const R = [
  K('#061a1f #0e3b3d #1f6460 #0a2a2e', '#cfeee6', '#7fe0cc', '#f0c667', '#9be4d4', '#062628'), // emerald
  K('#0a1230 #1a2a62 #3a509a #101a40', '#d6defa', '#8fb0ff', '#f0c667', '#a9c2ff', '#0b1640'), // sapphire
  K('#1f0f08 #4d2814 #8a5226 #2a150b', '#fbe6cc', '#ffb870', '#ffd37a', '#ffd9a0', '#2c1406'), // amber
  K('#230a18 #571a38 #96405f #310f22', '#fbdce6', '#ff9ab8', '#f6c878', '#ffb9cb', '#330a1e'), // garnet
  K('#0d1a20 #22414c #4a7480 #132830', '#dcecf0', '#a4d8e8', '#f0c667', '#b4e0ea', '#0e2530'), // slate
  K('#170c2c #38215f #6a4a9c #20123c', '#e6dcfa', '#c0a0ff', '#f4c86e', '#cdb8ff', '#1d0d3c'), // amethyst
  K('#04101c #0c2b42 #1f5572 #081c2c', '#d2e8f4', '#80ccf0', '#f0c667', '#9ed6ee', '#061e32'), // midnight sea
  K('#10141c #29323f #4c5a6a #181e28', '#dfe6ee', '#a8bccf', '#e8c882', '#bccfdd', '#151d28'), // storm
  K('#071a2c #12405a #3c7a8c #0d2c3e', '#f0f4e8', '#ffe2a4', '#ffe09a', '#ffe9ba', '#0a2a3c'), // calm
];
const SEQ: [number, Tone][] = [...SCENES.map((s, i) => [s, R[i]] as [number, Tone]), [VOICE_END + 0.6, R[8]]];
const hex = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const toneAt = (f: number): Tone => {
  const s = f / FPS; let i = SEQ.length - 1; while (i > 0 && s < SEQ[i][0] - 0.3) i--;
  if (!i) return SEQ[0][1]; const x = Math.min(1, (s - SEQ[i][0] + 0.3) / (i === 8 ? 1.6 : 0.8)), k = x * x * (3 - 2 * x), a: any = SEQ[i - 1][1], b: any = SEQ[i][1], o: any = {};
  for (const q of Object.keys(a)) o[q] = Array.isArray(a[q]) ? a[q].map((c: string, j: number) => hex(c, b[q][j], k)) : hex(a[q], b[q], k);
  return o;
};
