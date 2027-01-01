import J from './lines.json';
export const FPS = 30, TOTAL = Math.round(179.2 * FPS), END = 175.5;
export type L = {w: string[]; at: number[]; e: number; k: string; en: string};
export const LINES = J as L[];
/** film time of word w in caption line i (measured from the recording) */
export const T = (i: number, w = 0) => LINES[i].at[w];
/** scene borders */
export const SC = [0, 35.9, 71.5, 92.2, 104.1, 127.3, 138.0, 160.2, 999];
