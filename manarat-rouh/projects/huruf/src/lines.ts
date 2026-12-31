import TL from './timeline.json';
export const FPS = 30, TOTAL = Math.round(TL.total * FPS);
export type It = {t0: number; l: number; le: number; a: number; ae: number; r: number; re: number; end: number};
export const TI = TL as {total: number; intro: {s: number; e: number; q: number}; outro: {t0: number; s: number; e: number}; items: It[]};
export const idx = (s: number) => {if (s < TI.items[0].t0) return -1; if (s >= TI.outro.t0) return 28; let i = 27; while (i > 0 && s < TI.items[i].t0) i--; return i;};
