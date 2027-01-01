import W from './words.json';
export const FPS = 30, END = 17.3, TOTAL = Math.round(20.9 * FPS);
type K = keyof typeof W; export type L = {id: K; w: string[]; key: number[]; en: string; to: number};
/** start of word i in line k (measured from the recording) */
export const at = (k: K, i = 0) => (W[k] as [string, number, number][])[i][1]; export const off = (k: K, i?: number) => {const a = W[k] as [string, number, number][]; return a[i ?? a.length - 1][2];};
export const LINES: L[] = [
  {id: 'a', w: ['صلُّوا', 'على', 'النبي'], key: [2], en: 'Send blessings upon the Prophet ﷺ', to: 1.17},
  {id: 'b', w: ['الصلاةُ', 'على', 'النبي،', 'أصلًا', 'من', 'الإيه؟'], key: [0, 1, 2], en: 'Sending blessings upon the Prophet: it is one of what?', to: 3.2},
  {id: 'c', w: ['إذًا', 'تُكفى', 'همَّك،', 'مش', 'كده؟'], key: [1, 2], en: '“Then your worries will be taken care of.” Right?', to: 6.45},
  {id: 'd', w: ['فهو', 'أصلًا', 'من', 'الأذكارِ', 'التي', 'تذهبُ', 'بالهموم'], key: [5, 6], en: 'So it is one of the remembrances that take worries away.', to: 10.42},
  {id: 'e', w: ['الصلاةُ', 'على', 'النبي،', 'عليه', 'الصلاةُ', 'والسلام'], key: [0, 1, 2], en: 'Blessings upon the Prophet, peace and blessings be upon him.', to: 12.88},
  {id: 'f', w: ['وإحنا', 'في', 'يومِ', 'جُمعة،', 'من', 'سُنَنِه', 'الإكثارُ', 'من', 'الصلاةِ', 'عليه'], key: [2, 3, 6], en: 'And today is Friday: one of its sunnahs is to send many blessings upon him.', to: 16.38},
];
