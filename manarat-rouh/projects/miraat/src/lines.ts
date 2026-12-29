export const FPS = 30, VOICE_END = 29.8, TOTAL = Math.round(34.6 * FPS);
// t0/t1: when the line is on screen (seconds, measured from the clip); k: when the golden word is said
export type Line = {t0: number; t1: number; w: string[]; key: number; k: number; en: string};
export const LINES: Line[] = [
  {t0: 0, t1: 2.0, w: ['صغيرٌ', 'يشتهي', 'الكِبَرا'], key: 2, k: 1.1, en: 'The young one longs to be older,'},
  {t0: 2.0, t1: 4.03, w: ['وشيخٌ', 'ودَّ', 'لو', 'صَغُرا'], key: 3, k: 3.13, en: 'the old one wishes to be young.'},
  {t0: 4.03, t1: 6.0, w: ['وخالٍ', 'يبتغي', 'عملًا'], key: 2, k: 5.2, en: 'The idle one is seeking work,'},
  {t0: 6.0, t1: 8.1, w: ['وذو', 'عملٍ', 'به', 'ضَجِرا'], key: 3, k: 7.07, en: 'the one with work is weary of it.'},
  {t0: 8.1, t1: 10.0, w: ['وربُّ', 'المالِ', 'في', 'تعبٍ'], key: 1, k: 8.58, en: 'The wealthy one is tired,'},
  {t0: 10.0, t1: 12.17, w: ['وفي', 'تعبٍ', 'من', 'افتقرا'], key: 3, k: 11.07, en: 'and tired is the one in need.'},
  {t0: 12.17, t1: 14.2, w: ['ومن', 'فقد', 'الجمالَ', 'شكا'], key: 2, k: 12.94, en: 'Whoever lost their beauty complains,'},
  {t0: 14.2, t1: 16.12, w: ['وقد', 'يشكو', 'الذي', 'بَهَرا'], key: 3, k: 15.3, en: 'and the dazzling may complain too.'},
  {t0: 16.12, t1: 17.8, w: ['شَكاةٌ', 'ما', 'لها', 'حَكَمٌ'], key: 3, k: 17.2, en: 'A complaint that has no judge,'},
  {t0: 17.8, t1: 20.0, w: ['سوى', 'الخصمينِ', 'إن', 'حضرا'], key: 1, k: 18.27, en: 'but the two rivals, if they come.'},
  {t0: 20.0, t1: 21.8, w: ['ويشقى', 'المرءُ', 'منهزمًا'], key: 2, k: 20.87, en: 'One is wretched in defeat,'},
  {t0: 21.8, t1: 23.25, w: ['ولا', 'يرتاحُ', 'منتصرا'], key: 2, k: 22.64, en: 'and restless in victory.'},
  {t0: 23.25, t1: 24.75, w: ['فهل', 'حاروا', 'مع', 'الأقدارِ'], key: 3, k: 24.3, en: 'Are they bewildered by destiny,'},
  {t0: 24.75, t1: 26.0, w: ['أم', 'هم', 'حيّروا', 'القَدَرا'], key: 3, k: 25.55, en: 'or have they bewildered it?'},
  {t0: 26.0, t1: 27.9, w: ['أنت', 'لن', 'ترتاح'], key: 2, k: 27.2, en: 'You will never be at rest'},
  {t0: 27.9, t1: 30.1, w: ['في', 'حالةٍ', 'من', 'أحوالك'], key: 3, k: 28.84, en: 'in any state you are in.'},
];
/** When word i of a line is spoken: spread by length on either side of the measured golden word. */
export const wordAt = (l: Line, i: number) => {
  const n = l.w.map(x => x.replace(/[\u064b-\u0652]/g, '').length + 1), sum = (a: number, b: number) => n.slice(a, b).reduce((p, q) => p + q, 0);
  return i <= l.key ? l.t0 + (l.k - l.t0) * (l.key ? sum(0, i) / sum(0, l.key) : 0) : l.k + (Math.min(l.t1, VOICE_END - 0.5) - 0.25 - l.k) * sum(l.key, i) / sum(l.key, l.w.length);
};
export const SCENES = [0, 4.03, 8.1, 12.17, 16.12, 20.0, 23.25, 26.0]; // start of each mirror
export const FLIPS = [2.0, 6.0, 10.0, 14.2, 17.8, 21.8, 99, 99];
