export const FPS = 30, VOICE_END = 57.25, TOTAL = Math.round(59.7 * FPS);
export type Line = {s: number; e: number; t: string; key: number[]; en: string};
// s/e: when the words are spoken, measured from the pauses of the recording. key: words shown in clay
const L = (s: number, e: number, t: string, key: number[], en: string): Line => ({s, e, t, key, en});
export const LINES: Line[] = [
  L(0.2, 2.28, 'ما السرُّ من وجودِ الكعبةِ في الأرض؟', [1, 4], 'What is the secret of the Kaaba being on earth?'),
  L(2.93, 4.88, 'أنت إذا أحببتَ شخصًا في الدنيا', [2], 'When you love someone in this world,'),
  L(5.18, 6.22, 'تشتاقُ للقائه', [0], 'you long to meet them'),
  L(6.4, 7.42, 'وتزورُه في بيته', [2], 'and you visit them at home.'),
  L(7.88, 10.22, 'والله تعالى يعلمُ ما في قلوبِ المؤمنين', [2, 5], 'Allah knows what is in the hearts of believers,'),
  L(10.53, 12.37, 'من محبّتِه والشوقِ للقائه', [1, 2], 'their love, and their longing to meet Him.'),
  L(12.78, 13.92, 'لكننا في الدنيا', [2], 'But in this world'),
  L(14.33, 16.67, 'لا نستطيعُ أن نزورَ ربَّنا ونراه', [3], 'we cannot visit our Lord and see Him,'),
  L(17.13, 18.35, 'لعظمتِه جلَّ وعلا', [0], 'for His greatness, exalted is He.'),
  L(18.38, 20.12, 'أما في الجنةِ فالله يقول', [2], 'But in Paradise, Allah says:'),
  L(23.58, 25.58, 'نسألُ الله لذةَ النظرِ إلى وجهه', [2, 3], 'We ask Allah for the joy of seeing His Face.'),
  L(25.93, 28.22, 'لكن جَبَرَ الله تعالى', [1], 'Yet Allah, the Exalted, mended'),
  L(28.53, 29.82, 'خواطرَ المشتاقين', [1], 'the hearts of those who long.'),
  L(30.18, 32.57, 'فجعل في الأرضِ بيتًا هو بيتُه الحرام', [3, 5, 6], 'He made a House on earth: His Sacred House.'),
  L(32.93, 35.62, 'وجعل من زاره بالحجِّ أو العمرة', [3, 5], 'And whoever visits it for Hajj or Umrah,'),
  L(35.88, 38.62, 'فكأنما زار الله جلَّ وعلا', [1], 'it is as if they visited Allah, exalted is He.'),
  L(38.93, 40.77, 'هناك تشعرُ بلذةِ القُرب', [3], 'There you feel the joy of nearness'),
  L(41.13, 43.17, 'وحلاوةِ الأُنسِ بالله جلَّ وعلا', [1], 'and the sweetness of closeness to Allah.'),
  L(43.53, 45.47, 'هذه والله المتعةُ الحقيقية', [2, 3], 'This, by Allah, is the true joy.'),
  L(45.7, 47.22, 'يقول ابنُ عمر رضي الله عنهما', [1, 2], 'Ibn Umar, may Allah be pleased with them both, says:'),
  L(47.58, 49.27, '«استمتعوا بهذا البيت»', [0], '“Enjoy this House.”'),
  L(49.63, 53.42, 'نسألُ الله تعالى لذةَ قُربِه جلَّ وعلا', [3, 4], 'We ask Allah, the Exalted, for the joy of His nearness,'),
  L(53.45, 54.87, 'عند بيتِه وفي كلِّ مكان', [1, 4], 'at His House and in every place.'),
  L(55.48, 57.2, 'والحمد لله ربِّ العالمين', [0], 'And all praise is for Allah, Lord of the worlds.'),
];
export const VERSE: [number, string][] = [[20.38, 'وُجُوهٌ يَوْمَئِذٍ نَاضِرَةٌ'], [22.23, 'إِلَى رَبِّهَا نَاظِرَةٌ']];
export const wordsAt = (l: Line) => {const w = l.t.split(' '), n = w.map(x => x.replace(/[\u064b-\u0652«»؟]/g, '').length + 0.8), T = n.reduce((a, b) => a + b, 0); let c = 0; return w.map((x, i) => {const at = l.s + (l.e - l.s) * c / T; c += n[i]; return {x, at};});};
