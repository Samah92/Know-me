// letter, word (first letter is highlighted), English, background colour, podium colour
export type Item = {k: string; l: string; w: [string, string]; en: string; bg: string; pod: string};
const I = (k: string, l: string, a: string, b: string, en: string, bg: string, pod: string): Item => ({k, l, w: [a, b], en, bg, pod});
export const ITEMS: Item[] = [
  I('rabbit', 'أ', 'أَ', 'رْنَب', 'Rabbit', '#16b7d9', '#ffe066'), I('duck', 'ب', 'بَ', 'طَّة', 'Duck', '#5b5bea', '#8fe3ff'), I('croc', 'ت', 'تِ', 'مْساح', 'Crocodile', '#ff9f1c', '#ffe9a8'), I('fox', 'ث', 'ثَ', 'عْلَب', 'Fox', '#1fa67a', '#c9f7b0'),
  I('camel', 'ج', 'جَ', 'مَل', 'Camel', '#7b4fe0', '#ffd23f'), I('horse', 'ح', 'حِ', 'صان', 'Horse', '#ffc21a', '#fff3c4'), I('sheep', 'خ', 'خَ', 'روف', 'Sheep', '#ff5d8f', '#ffd0df'), I('bear', 'د', 'دُ', 'بّ', 'Bear', '#19a7ce', '#ffe066'),
  I('wolf', 'ذ', 'ذِ', 'ئْب', 'Wolf', '#f2702b', '#ffe3b3'), I('raccoon', 'ر', 'ر', 'اكون', 'Raccoon', '#43b649', '#fff0a8'), I('giraffe', 'ز', 'زَ', 'رافَة', 'Giraffe', '#e0457b', '#b7f0ff'), I('turtle', 'س', 'سُ', 'لَحْفاة', 'Turtle', '#3a86ff', '#ffe89c'),
  I('cub', 'ش', 'شِ', 'بْل', 'Lion cub', '#12a594', '#ffd6a5'), I('falcon', 'ص', 'صَ', 'قْر', 'Falcon', '#ffb000', '#fff1c9'), I('frog', 'ض', 'ضِ', 'فْدَع', 'Frog', '#a14be0', '#ffd1f0'), I('peacock', 'ط', 'ط', 'اووس', 'Peacock', '#ff7a59', '#fff0b8'),
  I('gazelle', 'ظ', 'ظَ', 'بْي', 'Gazelle', '#2a9df4', '#c8f5c0'), I('sparrow', 'ع', 'عُ', 'صْفور', 'Sparrow', '#5bbf3a', '#fff3a6'), I('crow', 'غ', 'غُ', 'راب', 'Crow', '#ffcf33', '#ff9ecb'), I('elephant', 'ف', 'ف', 'يل', 'Elephant', '#ef4f91', '#ffe58a'),
  I('cat', 'ق', 'قِ', 'طَّة', 'Cat', '#3f6ff0', '#ffd6e8'), I('kangaroo', 'ك', 'كَ', 'نْغَر', 'Kangaroo', '#10b3a3', '#fff0b0'), I('stork', 'ل', 'لَ', 'قْلَق', 'Stork', '#8b5cf6', '#c9f2ff'), I('goat', 'م', 'م', 'اعِز', 'Goat', '#f0563f', '#d4f7a8'),
  I('bee', 'ن', 'نَ', 'حْلَة', 'Bee', '#24b3ea', '#ffe45c'), I('hoopoe', 'هـ', 'هُ', 'دْهُد', 'Hoopoe', '#3aa84f', '#ffe7c2'), I('rhino', 'و', 'وَ', 'حيدُ القَرْن', 'Rhino', '#ff8f1f', '#c7f3ff'), I('dove', 'ي', 'يَ', 'مامَة', 'Dove', '#e24a8b', '#fff2b3')];
