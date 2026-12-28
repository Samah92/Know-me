import D from '../data/durations.json';
const d = D as Record<string, number>;
export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const GAP: Record<string, number> = {s1: 0.25, s2: 0.75, s3: 0.55, s4: 0.55, s5: 0.7, s6: 1.0, s7: 0.7, s8: 0.45, s9: 1.3}; // pause after each line
export type Clip = {id: string; at: number; len: number; end: number};
export const CLIPS: Clip[] = [];
let t = f(0.12);
for (const id of Object.keys(GAP)) {const len = f(d[id]), end = t + len + f(GAP[id]); CLIPS.push({id, at: t, len, end}); t = end;}
export const TOTAL = t;
export const at = (id: string) => CLIPS.find(c => c.id === id)!.at;
