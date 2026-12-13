import glyphs from './data/glyphs.json';
import timing from './data/timing.json';

export const NAMES = ['أَلِف','بَاء','تَاء','ثَاء','جِيم','حَاء','خَاء','دَال','ذَال','رَاء','زَاي','سِين','شِين','صَاد','ضَاد','طَاء','ظَاء','عَيْن','غَيْن','فَاء','قَاف','كَاف','لَام','مِيم','نُون','هَاء','وَاو','يَاء'];
export const AR_NUM = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
// candy palette: saturated, glossy, high contrast on the dark stage
const BASE = ['#ff3b3b','#2f8cff','#ffc21a','#18c96b','#ff5fb8','#8a4dff','#ff8a1f','#16c7d9'];
export const COLORS = glyphs.map((_, i) => BASE[(i * 3) % BASE.length]);
export const GLYPHS = glyphs as {ch: string; cmds: any[]; bb: number[]}[];
export const T = timing as {intro: number; step: number; outro: number; total: number};
