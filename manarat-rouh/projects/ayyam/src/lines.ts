import TL from './timeline.json';
export const FPS = 30, TOTAL = Math.round(TL.total * FPS); export const C = TL.clips as Record<string, {s: number; e: number; gaps: number[][]}>;
export const VOICE_END = C.m.e;
type L = {id: string; t: string; key: number[]; en: string; src?: [string, string]};
// '|' = a real pause in the recording (measured), '/' = line break on screen
export const LINES: L[] = [
  {id: 'a', t: 'لو تكلَّم هذا اليوم،|ماذا يقولُ لك؟', key: [2, 3], en: 'If today could speak, what would it say to you?'},
  {id: 'b', t: 'في كتابٍ عمرُه|أكثرُ من ألفِ عام:', key: [1], en: 'In a book more than a thousand years old:'},
  {id: 'c', t: '«ليس من يومٍ إلا وهو يُنادي:', key: [2, 5], en: '“There is no day that does not call out:'},
  {id: 'd', t: 'أنا يومٌ جديد، وأنا عليكم شهيد،', key: [2, 5], en: 'I am a new day, and I am a witness over you.'},
  {id: 'e', t: 'ابنَ آدم،|إني لن أمرَّ بك أبدًا،|فاعملْ فيَّ خيرًا»', key: [6, 9], en: 'Son of Adam, I will never pass by you again, so do good in me.”'},
  {id: 'f', t: 'وقال الحسنُ البصري:', key: [1, 2], en: 'And al-Hasan al-Basri said:'},
  {id: 'g', t: '«ابنَ آدم،|اليومُ ضيفُك،|والضيفُ مُرتحلٌ|بحمدِك أو بذمِّك،|وكذلك ليلتُك»', key: [2, 3, 5], en: '“Son of Adam, today is your guest, and the guest will leave praising you or blaming you, and so will your night.”'},
  {id: 'h', t: 'و«ما من ليلةٍ إلا تقول:', key: [2], en: 'And “there is no night that does not say:'},
  {id: 'i', t: 'ابنَ آدم،|أحدِثْ|فيَّ خيرًا،|فإني لن أعودَ إليك أبدًا»', key: [4, 7, 9], en: 'Son of Adam, do some good in me, for I will never return to you.”'},
  {id: 'j', t: 'وقال مالكُ بن دينار:', key: [1, 2, 3], en: 'And Malik ibn Dinar said:'},
  {id: 'k', t: '«إنَّ هذا الليلَ والنهارَ خزانتان،|فانظروا ما تضعون فيهما»', key: [4], en: '“This night and day are two treasure chests, so look at what you put in them.”'},
  {id: 'l', t: 'فماذا ستضعُ اليومَ في خزانتك؟', key: [4], en: 'So what will you put in your chest today?'},
  {id: 'm', t: 'اكتب|لنا خيرًا واحدًا،|تفعلُه قبل أن يرحلَ هذا اليوم', key: [2, 3], en: 'Write one good deed you will do before this day leaves.'},
];
export const SRC: {from: string; to: string; who: string; p: string}[] = [{from: 'c', to: 'e', who: 'عبد الرحمن بن زُبَيد اليامي', p: 'ص ١٧'}, {from: 'f', to: 'g', who: 'الحسن البصري', p: 'ص ٢٥-٢٦'}, {from: 'h', to: 'i', who: 'موسى الجُهَني', p: 'ص ١٧'}, {from: 'j', to: 'k', who: 'مالك بن دينار', p: 'ص ٢٤'}];
export const wordsAt = (l: L) => {const c = C[l.id], parts = l.t.split('|'); const gaps = c.gaps.slice(0, parts.length - 1); let a = c.s; const out: {x: string; at: number}[] = [];
  if (gaps.length < parts.length - 1) throw new Error('gaps ' + l.id);
  parts.forEach((p, i) => {const b = gaps[i]?.[0] ?? c.e, w = p.split(' '), n = w.map(x => x.replace(/[\u064b-\u0652«»؟،:]/g, '').length + 0.8), T = n.reduce((q, r) => q + r, 0); let k = 0; w.forEach((x, j) => {out.push({x, at: a + (b - a) * k / T}); k += n[j];}); a = gaps[i]?.[1] ?? b;}); return out;};
