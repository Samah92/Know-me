import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Scene, C, lerp, clamp01 } from './Scene';
import CAPS from '../data/captions.json';

const FONTS = [
  ['El Messiri', 'el-messiri-arabic-700-normal', '700'], ['El Messiri', 'el-messiri-latin-700-normal', '700'],
  ['Tajawal', 'tajawal-arabic-800-normal', '800'], ['Tajawal', 'tajawal-arabic-500-normal', '500'],
  ['Tajawal', 'tajawal-latin-500-normal', '500'], ['Amiri', 'amiri-arabic-700-normal', '700'],
];
export const fontCss = FONTS.map(([f, file, w]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(${staticFile('fonts/' + file + '.woff2')}) format('woff2');}`).join('');
export const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load("700 40px 'El Messiri'", 'صلاة'), document.fonts.load("800 40px 'Tajawal'", 'صلاة'),
      document.fonts.load("500 40px 'Tajawal'", 'abc صلاة'), document.fonts.load("700 40px 'Amiri'", 'صل'),
    ]).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};
export const GlReady = () => {
  const frame = useCurrentFrame();
  const { gl, scene, camera } = useThree();
  React.useLayoutEffect(() => {
    const h = delayRender('gl frame ' + frame);
    gl.render(scene, camera);
    requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
  }, [frame, gl, scene, camera]);
  return null;
};

const Line = ({ t, a, b, children, style, out = 0.45 }) => {
  const i = clamp01((t - a) / 0.5), o = 1 - clamp01((t - (b - out)) / out);
  const k = Math.min(i, o);
  if (k <= 0.01) return null;
  const e = 1 - Math.pow(1 - i, 3);
  return <div style={{ opacity: k, transform: `translateY(${(1 - e) * 28}px) scale(${lerp(0.97, 1, e)})`, ...style }}>{children}</div>;
};
const sh = '0 6px 0 rgba(0,0,0,.35), 0 0 30px rgba(0,0,0,.55)';
const ar = { fontFamily: 'El Messiri', fontWeight: 700, color: C.paper, textAlign: 'center', direction: 'rtl', textShadow: sh, whiteSpace: 'nowrap' };
const en = { fontFamily: 'Tajawal', fontWeight: 500, color: '#cfe0d8', textAlign: 'center', fontSize: 30, marginTop: 10, textShadow: '0 3px 0 rgba(0,0,0,.45)' };
const card = {
  margin: '0 auto', width: 960, padding: '18px 28px', borderRadius: 28, background: 'rgba(12,32,28,.86)',
  border: `3px solid ${C.gold}`, boxShadow: '0 12px 0 rgba(0,0,0,.3)', direction: 'rtl', textAlign: 'center', boxSizing: 'border-box',
};
const quote = { fontFamily: 'Amiri', fontWeight: 700, color: C.goldL, fontSize: 42, lineHeight: 1.6 };
const ref = { fontFamily: 'Tajawal', fontWeight: 500, color: '#cfe0d8', fontSize: 26, marginTop: 6, lineHeight: 1.4 };
const g = { color: C.goldL };
const red = { color: '#e0675c' };
const grey = { color: C.grey };
const TOP = 170;

// a heading line in a cream tag + optional subtitle
const Title = ({ t, a, b, children, sub, size = 66 }) => (
  <Line t={t} a={a} b={b} style={{ position: 'absolute', top: TOP, width: 1000, left: 40 }}>
    <div style={{ ...ar, fontSize: size, lineHeight: 1.35, whiteSpace: 'normal' }}>{children}</div>
    {sub && <div style={en}>{sub}</div>}
  </Line>
);
const Big = ({ t, a, b, n, label, color = C.goldL, x = 0 }) => (
  <Line t={t} a={a} b={b} style={{ position: 'absolute', top: TOP + 150, left: 540 - 170 + x, width: 340 }}>
    <div style={{ ...ar, fontSize: 130, color, lineHeight: 1 }}>{n}</div>
    <div style={{ ...ar, fontSize: 40, marginTop: 6 }}>{label}</div>
  </Line>
);
const Card = ({ t, a, b, top = TOP, children }) => (
  <Line t={t} a={a} b={b} style={{ position: 'absolute', top, left: 60, width: 960 }}><div style={card}>{children}</div></Line>
);
const Stamp = ({ n, children }) => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, direction: 'rtl' }}>
    <div style={{ width: 78, height: 78, borderRadius: 39, background: C.gold, color: C.night0, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 0 rgba(0,0,0,.3)' }}>{n}</div>
    <div style={{ ...ar, fontSize: 58, color: C.goldL }}>{children}</div>
  </div>
);
const Chips = ({ t, a, b, items, top = TOP + 130 }) => (
  <div style={{ position: 'absolute', top, left: 0, width: 1080, display: 'flex', justifyContent: 'center', gap: 18, direction: 'rtl', flexWrap: 'wrap' }}>
    {items.map(([at, txt], i) => {
      const k = Math.min(clamp01((t - at) / 0.4), 1 - clamp01((t - (b - 0.4)) / 0.4));
      if (k <= 0.01) return null;
      return <div key={i} style={{ opacity: k, transform: `scale(${lerp(0.7, 1, k)})`, padding: '10px 26px', borderRadius: 40, background: C.cream, color: C.night0, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 40, boxShadow: '0 6px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap' }}>{txt}</div>;
    })}
  </div>
);

export const Texts = ({ t }) => (
  <AbsoluteFill>
    {/* hook */}
    <Title t={t} a={0} b={5.0} size={74} sub="Why do we start worship strong… then fall back?">ليه بنبدأ العبادة <span style={g}>بحماس</span>…<br />وبعدين <span style={red}>ننتكس</span>؟</Title>
    <Title t={t} a={5.2} b={11.4} sub="First workout… two weeks in bed.">أول تمرين… <span style={red}>ونام أسبوعين</span></Title>
    <Title t={t} a={11.6} b={14.8} sub="Without the gradual ladder">من غير <span style={g}>السُّلَّم التدريجي</span></Title>
    <Title t={t} a={14.9} b={25.6} sub="Is worship physical effort?"><span style={grey}>مجهود بدني؟</span></Title>
    <Title t={t} a={25.7} b={27.6} size={72} sub="All worship is spiritual energy">كل العبادات <span style={g}>طاقة روحية</span></Title>
    <Title t={t} a={27.8} b={47.0} sub="An old man of eighty… standing in prayer">٨٠ سنة… <span style={g}>وهو واقف</span></Title>
    <Title t={t} a={47.0} b={56.2} sub="Tarawih in Upper Egypt: 36 rak'as">التراويح في الصعيد: <span style={g}>٣٦ ركعة</span></Title>
    <Title t={t} a={56.4} b={64.0} sub="The 20-rak'a mosque was the 'light' one">اللي بيصلي <span style={g}>٢٠</span>… كان «الخفيف»</Title>
    <Title t={t} a={64.2} b={78.4} sub="And 8? It didn't exist.">و<span style={red}>٨</span>؟ ما كانش فيه</Title>
    <Title t={t} a={78.6} b={86.0} sub="Seventy, eighty years old… still standing">٧٠… ٨٠ سنة… <span style={g}>والراجل واقف</span></Title>
    <Title t={t} a={86.1} b={93.0} size={70} sub="Worship is spiritual energy, not physical energy">العبادة <span style={g}>طاقة روحية</span><br /><span style={grey}>مش طاقة بدنية</span></Title>
    <Title t={t} a={93.2} b={104.6} sub="Man gets bored easily">الإنسان <span style={g}>ملول</span></Title>
    <Title t={t} a={104.8} b={113.0} sub="A juz' a day — suddenly?">جزء في اليوم… <span style={red}>فجأة</span>؟</Title>
    <Title t={t} a={113.0} b={116.0} sub="You are reading the words of Allah">انت بتقرأ <span style={g}>كلام الله</span> عز وجل</Title>
    <Title t={t} a={116.2} b={124.6} sub="The heart bears only what its obedience can hold">القلب يتحمّل<br /><span style={g}>بقدر الطاعة</span></Title>
    <Title t={t} a={124.8} b={132.4} sub="The vessel can't take it yet">المحلّ <span style={red}>مش قابل</span> لده</Title>
    <Title t={t} a={132.5} b={156.0} sub="Dhikr: the easiest thing of all">الأذكار… <span style={g}>أسهل شيء</span></Title>
    <Chips t={t} a={137} b={156.0} items={[[137.6, 'مش هتقوم'], [139.2, 'مش هتنقطع'], [140.4, 'مش هتعمل حاجة']]} top={TOP + 140} />
    <Title t={t} a={156.0} b={168.0} sub="Morning & evening adhkar — still hard on the soul">أذكار <span style={g}>الصباح</span> و<span style={g}>المساء</span></Title>
    <Title t={t} a={168.2} b={179.0} sub="Collected in books: 'Deeds of the Day and Night'">«عمل <span style={g}>اليوم والليلة</span>»</Title>
    <Title t={t} a={179.2} b={192.4} sub="At the very most: a third of an hour">في أقصى تقدير:<br /><span style={g}>ثلث ساعة</span></Title>
    <Card t={t} a={195.2} b={219.8}>
      <div style={{ ...ref, fontSize: 28, marginTop: 0 }}>قال رسول الله ﷺ:</div>
      <div style={quote}>«مَنْ قَالَ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، فِي يَوْمٍ مِائَةَ مَرَّةٍ… <span style={{ color: C.paper }}>وَكَانَتْ لَهُ حِرْزًا مِنَ الشَّيْطَانِ يَوْمَهُ ذَلِكَ حَتَّى يُمْسِيَ، وَلَمْ يَأْتِ أَحَدٌ بِأَفْضَلَ مِمَّا جَاءَ بِهِ إِلَّا أَحَدٌ عَمِلَ أَكْثَرَ مِنْ ذَلِكَ</span>»</div>
      <div style={ref}>متفق عليه: البخاري (٣٢٩٣) ومسلم (٢٦٩١)</div>
    </Card>
    <Title t={t} a={220.0} b={227.0} sub="Satan's whispers — a test every Ramadan">وساوس الشيطان…<br /><span style={g}>اختبار</span> كل رمضان</Title>
    <Title t={t} a={227.2} b={232.6} sub="'The devils are chained in Ramadan'">«الشياطين بتتقيّد»</Title>
    <Title t={t} a={232.8} b={244.4} sub="Adhkar: protection from whispers until evening">الأذكار <span style={g}>حِرز</span> من الوسوسة</Title>
    <Title t={t} a={244.6} b={257.0} size={76} sub="Then who is doing it? It's you — inside you.">أومال مين؟<br /><span style={g}>ده جوّاك</span></Title>
    <Card t={t} a={261.4} b={269.8}>
      <div style={{ ...quote, fontSize: 60 }}>﴿إِنَّ كَيْدَ الشَّيْطَانِ كَانَ ضَعِيفًا﴾</div>
      <div style={ref}>[النساء: ٧٦]</div>
    </Card>
    <Title t={t} a={270.0} b={286.0} sub="Who will you face then? Your own self — your natural needs.">هتقعد مع مين؟ <span style={g}>نفسك</span></Title>
    <Chips t={t} a={278} b={286.0} items={[[279.8, 'الأكل'], [280.4, 'الشرب'], [280.9, 'النوم'], [282.4, 'حب الكلام']]} top={TOP + 150} />
    <Line t={t} a={289.0} b={303.0} style={{ position: 'absolute', top: TOP, left: 0, width: 1080 }}>
      <Stamp n="١">جهد بسيط… لكن <span style={{ color: C.paper }}>مستدام</span></Stamp>
      <div style={en}>A small effort — but a lasting one</div>
      <Line t={t} a={296.4} b={303.0} out={0}><div style={{ ...ar, fontSize: 48, marginTop: 22 }}>عشان ما يحصلكش <span style={red}>شدّ عضلي روحاني</span></div></Line>
    </Line>
    <Title t={t} a={303.2} b={316.4} sub="The player back from injury who sprints at once…">اللاعب الراجع من <span style={red}>إصابة</span></Title>
    <Title t={t} a={316.6} b={329.6} sub="First three days of Ramadan: 'When is Eid?!'">أول ٣ أيام رمضان:<br /><span style={red}>«العيد امتى؟»</span></Title>
    <Title t={t} a={329.8} b={344.4} sub="Everything at once — hard on the soul">كل حاجة <span style={red}>مرة واحدة</span><br />صعبة على الروح</Title>
    <Card t={t} a={344.6} b={367.8}>
      <div style={{ ...ref, fontSize: 28, marginTop: 0 }}>قال رسول الله ﷺ:</div>
      <div style={{ ...quote, fontSize: 40 }}>«لَمَّا خَلَقَ اللَّهُ الْجَنَّةَ وَالنَّارَ أَرْسَلَ جِبْرِيلَ إِلَى الْجَنَّةِ… فَرَجَعَ إِلَيْهِ فَقَالَ: وَعِزَّتِكَ لَا يَسْمَعُ بِهَا أَحَدٌ إِلَّا دَخَلَهَا، <span style={{ color: C.paper }}>فَأَمَرَ بِهَا فَحُفَّتْ بِالْمَكَارِهِ</span>…»</div>
      <div style={ref}>رواه الترمذي (٢٥٦٠) وقال: حسن صحيح</div>
    </Card>
    <Title t={t} a={368.0} b={381.0} sub="Worship is heavy — it needs preparation">العبادات <span style={red}>تقيلة</span>… عايزة <span style={g}>استعداد</span></Title>
    <Chips t={t} a={372} b={381.0} items={[[374.4, 'قرآن'], [374.9, 'أذكار'], [375.4, 'تقليل المعاصي']]} top={TOP + 150} />
    <Title t={t} a={381.0} b={405.0} sub="Deep inside, we are little children">من جوّا… احنا <span style={g}>عيال صغيرة</span></Title>
    <Title t={t} a={405.0} b={433.4} sub="Eat… sleep… treat ourselves… chat… rest…">ناكل… ننام… نرفّه… نريّح</Title>
    <Chips t={t} a={410} b={433.4} items={[[414.0, 'ناكل'], [416.0, 'ننام'], [417.4, 'نرفّه'], [424.4, 'نكلّم زمايلنا'], [428.8, 'نريّح']]} top={TOP + 140} />
    <Title t={t} a={433.6} b={450.4} sub="Like a four-year-old who wants chocolate">زي أخوك اللي عنده <span style={g}>٤ سنين</span></Title>
    <Line t={t} a={450.6} b={463.4} out={0} style={{ position: 'absolute', top: TOP - 10, left: 60, width: 960 }}>
      <div style={{ ...ar, fontSize: 64, lineHeight: 1.35, whiteSpace: 'normal' }}>زوّد على نفسك <span style={g}>بالتدريج</span></div>
      <div style={en}>Increase step by step — and keep it.</div>
      <div style={{ ...card, marginTop: 22 }}>
        <div style={{ ...quote, fontSize: 48 }}>«أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ»</div>
        <div style={ref}>رواه مسلم (٧٨٣)</div>
      </div>
    </Line>
  </AbsoluteFill>
);

// word-by-word captions of the speaker's exact words
const Captions = ({ t }) => {
  const i = CAPS.findIndex((c) => t >= c.s - 0.15 && t < c.e);
  if (i < 0) return null;
  const c = CAPS[i];
  const k = Math.min(clamp01((t - c.s + 0.15) / 0.2), clamp01((c.e - t) / 0.15));
  return (
    <div style={{ position: 'absolute', top: 1360, left: 50, width: 980, boxSizing: 'border-box', padding: '20px 30px 18px', borderRadius: 30,
      background: 'rgba(8,24,20,.93)', border: '2px solid rgba(217,165,32,.45)', opacity: k, direction: 'rtl', textAlign: 'center' }}>
      <div style={{ fontFamily: 'Tajawal', fontWeight: 800, fontSize: 46, lineHeight: 1.45 }}>
        {c.words.map((w, j) => (
          <span key={j} style={{ display: 'inline-block', margin: '0 7px', color: t < w.s ? C.grey : t < w.e + 0.05 ? C.goldL : C.paper }}>{w.w}</span>
        ))}
      </div>
      <div style={{ fontFamily: 'Tajawal', fontWeight: 500, fontSize: 28, color: C.mint, marginTop: 8, direction: 'ltr' }}>{c.en}</div>
    </div>
  );
};

export const Video = () => {
  useFonts();
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = f / 30;
  return (
    <AbsoluteFill style={{ background: C.night0 }}>
      <style>{fontCss}</style>
      <Audio src={staticFile('voice.wav')} />
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 40, position: [0.2, 1.25, 3.7] }}>
        <color attach="background" args={[C.night1]} />
        <Scene t={t} />
        <GlReady />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(12,32,28,.82) 0%, rgba(12,32,28,.45) 30%, rgba(12,32,28,0) 46%, rgba(12,32,28,0) 66%, rgba(12,32,28,.6) 78%)' }} />
      <Texts t={t} />
      <Captions t={t} />
      <div style={{ position: 'absolute', top: 60, left: 60, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 36, color: C.goldL, opacity: 0.9, textShadow: '0 3px 0 rgba(0,0,0,.4)' }}>منارة روح</div>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.07, mixBlendMode: 'overlay' }} />
    </AbsoluteFill>
  );
};
