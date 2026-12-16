import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Scene, C, lerp, clamp01 } from './Scene';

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
// every frame: draw the three.js scene now and hold the screenshot until the browser has presented it
// (without this, a few frames per render tab can be captured before WebGL has drawn them)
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
  if (k <= 0) return null;
  const e = 1 - Math.pow(1 - i, 3);
  return <div style={{ opacity: k, transform: `translateY(${(1 - e) * 30}px) scale(${lerp(0.97, 1, e)})`, ...style }}>{children}</div>;
};

const sh = '0 6px 0 rgba(0,0,0,.35), 0 0 30px rgba(0,0,0,.55)';
const ar = { fontFamily: 'El Messiri', fontWeight: 700, color: C.paper, textAlign: 'center', direction: 'rtl', textShadow: sh };
const en = { fontFamily: 'Tajawal', fontWeight: 500, color: '#cfe0d8', textAlign: 'center', fontSize: 32, marginTop: 14, textShadow: '0 3px 0 rgba(0,0,0,.45)' };
const card = {
  margin: '28px auto 0', width: 940, padding: '22px 30px', borderRadius: 28, background: 'rgba(12,32,28,.82)',
  border: `3px solid ${C.gold}`, boxShadow: '0 12px 0 rgba(0,0,0,.3)', direction: 'rtl', textAlign: 'center',
};
const quote = { fontFamily: 'Amiri', fontWeight: 700, color: C.goldL, fontSize: 48, lineHeight: 1.55 };
const ayah = { ...quote, fontSize: 64 };
const ref = { fontFamily: 'Tajawal', fontWeight: 500, color: '#cfe0d8', fontSize: 28, marginTop: 6, lineHeight: 1.4 };
const gold = { color: C.goldL };
const TOP = 170;

const Step = ({ n, title }) => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, direction: 'rtl', marginBottom: 14 }}>
    <div style={{ width: 74, height: 74, borderRadius: 37, background: C.gold, color: C.night0, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 0 rgba(0,0,0,.3)' }}>{n}</div>
    <div style={{ ...ar, fontSize: 52, color: C.goldL }}>{title}</div>
  </div>
);

// faceless pictograms: standing → sitting → on the side
const Picto = ({ kind, lit }) => {
  const f = lit ? C.goldL : C.cream;
  return (
    <svg width="210" height="210" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="48" fill="rgba(12,32,28,.85)" stroke={lit ? C.gold : '#4d7a6c'} strokeWidth="3" />
      {kind === 'stand' && <g fill={f}><circle cx="50" cy="22" r="8" /><rect x="40" y="32" width="20" height="34" rx="9" /><rect x="42" y="62" width="7" height="24" rx="3.5" /><rect x="51" y="62" width="7" height="24" rx="3.5" /></g>}
      {kind === 'sit' && <g fill={f}><circle cx="46" cy="28" r="8" /><rect x="36" y="38" width="20" height="32" rx="9" /><rect x="30" y="66" width="44" height="10" rx="5" /></g>}
      {kind === 'side' && <g fill={f}><circle cx="24" cy="54" r="8" /><rect x="33" y="46" width="34" height="18" rx="9" /><rect x="64" y="50" width="24" height="9" rx="4.5" /><rect x="16" y="66" width="70" height="4" rx="2" opacity=".5" /></g>}
    </svg>
  );
};

export const Texts = ({ t }) => (
  <AbsoluteFill style={{ alignItems: 'center' }}>
    {/* 0–3.4 hook */}
    <Line t={t} a={0.1} b={3.5} style={{ position: 'absolute', top: TOP + 90, width: 960 }}>
      <div style={{ ...ar, fontSize: 88, lineHeight: 1.3 }}>لا تستطيع الصلاة قائماً؟</div>
      <div style={{ ...ar, fontSize: 96, color: C.goldL, marginTop: 10 }}>هكذا تصلي جالساً</div>
      <div style={en}>Can't pray standing? Here is how to pray sitting.</div>
    </Line>
    {/* 3.5–9 the rule */}
    <Line t={t} a={3.6} b={9.1} style={{ position: 'absolute', top: TOP, width: 980 }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, direction: 'rtl' }}>
        {['stand', 'sit', 'side'].map((k, i) => (
          <React.Fragment key={k}>
            {i > 0 && <div style={{ ...ar, fontSize: 50, color: C.gold, opacity: clamp01((t - 4.2 - i * 0.7) / 0.4) }}>←</div>}
            <div style={{ opacity: clamp01((t - 3.8 - i * 0.7) / 0.4), transform: `scale(${lerp(0.85, 1, clamp01((t - 3.8 - i * 0.7) / 0.4))})` }}><Picto kind={k} lit={k === 'sit'} /></div>
          </React.Fragment>
        ))}
      </div>
      <div style={card}>
        <div style={{ ...ref, fontSize: 30, marginBottom: 4 }}>قال ﷺ لعمران بن حصين رضي الله عنه:</div>
        <div style={quote}>«صَلِّ قَائِمًا، فَإِنْ لَمْ تَسْتَطِعْ فَقَاعِدًا، فَإِنْ لَمْ تَسْتَطِعْ فَعَلَى جَنْبٍ»</div>
        <div style={ref}>رواه البخاري (١١١٧)</div>
      </div>
    </Line>
    {/* 9.1–15 step 1 */}
    <Line t={t} a={9.2} b={15.1} style={{ position: 'absolute', top: TOP, width: 960 }}>
      <Step n="١" title="في موضع القيام" />
      <div style={{ ...ar, fontSize: 56, lineHeight: 1.4 }}>اجلس <span style={gold}>متربعاً</span> على الأرض<br />أو على كرسي</div>
      <div style={{ ...ar, fontSize: 50, marginTop: 10 }}>ثم كبّر، واقرأ كما تقرأ قائماً</div>
      <div style={{ ...ref, fontSize: 32, marginTop: 14 }}>التربّع أفضل عند كثير من العلماء، وكيفما جلستَ صحّت صلاتك</div>
      <div style={en}>Sit cross-legged (or on a chair), say takbir and recite.</div>
    </Line>
    {/* 15.1–21 step 2 */}
    <Line t={t} a={15.2} b={21.1} style={{ position: 'absolute', top: TOP, width: 960 }}>
      <Step n="٢" title="الركوع" />
      <div style={{ ...ar, fontSize: 64, lineHeight: 1.4 }}>انحنِ بظهرك قليلاً<br />و<span style={gold}>يداك على ركبتيك</span></div>
      <div style={en}>Bow your back a little, hands on your knees.</div>
    </Line>
    {/* 21.1–29 step 3 */}
    <Line t={t} a={21.2} b={29.1} style={{ position: 'absolute', top: TOP, width: 980 }}>
      <Step n="٣" title="السجود" />
      <div style={{ ...ar, fontSize: 52, lineHeight: 1.4 }}>اسجد على الأرض إن استطعت، وإلا فأومئ<br /><span style={gold}>واجعل سجودك أخفض من ركوعك</span></div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginTop: 14, direction: 'rtl', fontFamily: 'Tajawal', fontWeight: 800, fontSize: 32, opacity: clamp01((t - 22.8) / 0.5) }}>
        <span style={{ color: C.cream }}>━ الركوع</span><span style={{ color: C.goldL }}>━ السجود (أخفض)</span>
      </div>
      <Line t={t} a={23.4} b={29.1} out={0}>
        <div style={{ ...card, padding: '16px 26px' }}>
          <div style={{ ...quote, fontSize: 40 }}>«صَلِّ عَلَى الْأَرْضِ إِنِ اسْتَطَعْتَ، وَإِلَّا فَأَوْمِ إِيمَاءً، وَاجْعَلْ سُجُودَكَ أَخْفَضَ مِنْ رُكُوعِكَ»</div>
          <div style={{ ...ref, fontSize: 25 }}>رواه البيهقي، وقال ابن حجر: بسند قوي، وصحّحه الألباني بمجموع طرقه</div>
        </div>
      </Line>
    </Line>
    {/* 29.1–34 step 4 */}
    <Line t={t} a={29.2} b={34.1} style={{ position: 'absolute', top: TOP, width: 960 }}>
      <Step n="٤" title="التشهد والتسليم" />
      <div style={{ ...ar, fontSize: 62, lineHeight: 1.4 }}>تشهّد وأنت جالس<br />ثم <span style={gold}>سلّم</span> يميناً وشمالاً</div>
      <div style={en}>Recite the tashahhud seated, then end with salam.</div>
    </Line>
    {/* 34.1–39 note */}
    <Line t={t} a={34.2} b={39.1} style={{ position: 'absolute', top: TOP, width: 960 }}>
      <div style={{ ...ar, fontSize: 46, color: C.goldL, marginBottom: 10 }}>تنبيه</div>
      <div style={{ ...ar, fontSize: 58, lineHeight: 1.4 }}>ما قدرتَ عليه من قيامٍ أو سجود<br /><span style={gold}>فأتِ به</span></div>
      <div style={en}>Whatever you can still do (standing, sujud), do it.</div>
      <div style={card}>
        <div style={ayah}>﴿فَاتَّقُوا اللَّهَ مَا اسْتَطَعْتُمْ﴾</div>
        <div style={ref}>[التغابن: ١٦]</div>
      </div>
    </Line>
    {/* 39.1–46 ending */}
    <Line t={t} a={39.2} b={46.5} style={{ position: 'absolute', top: TOP, width: 960 }}>
      <div style={{ ...ar, fontSize: 70, lineHeight: 1.35 }}>وأجرك <span style={gold}>كاملٌ</span> بإذن الله</div>
      <div style={card}>
        <div style={{ ...quote, fontSize: 46 }}>«إِذَا مَرِضَ الْعَبْدُ أَوْ سَافَرَ، كُتِبَ لَهُ مِثْلُ مَا كَانَ يَعْمَلُ مُقِيمًا صَحِيحًا»</div>
        <div style={ref}>رواه البخاري (٢٩٩٦)</div>
      </div>
      <Line t={t} a={41.5} b={46.5} out={0}>
        <div style={{ ...ar, fontSize: 44, marginTop: 26, color: C.cream }}>أرسلها لمن يحتاجها 🤍</div>
        <div style={en}>Share it with someone who needs it.</div>
      </Line>
    </Line>
    <div style={{ position: 'absolute', bottom: 70, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 38, color: C.goldL, opacity: 0.85, textShadow: '0 3px 0 rgba(0,0,0,.4)' }}>منارة روح</div>
  </AbsoluteFill>
);

export const Video = () => {
  useFonts();
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = f / 30;
  return (
    <AbsoluteFill style={{ background: C.night0 }}>
      <style>{fontCss}</style>
      <Audio src={staticFile('ambience.wav')} />
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 40, position: [2, 1, 3.6] }}>
        <color attach="background" args={[C.night1]} />
        <Scene t={t} />
        <GlReady />
      </ThreeCanvas>
      {/* soft dark band behind the text area for legibility */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(12,32,28,.78) 0%, rgba(12,32,28,.45) 38%, rgba(12,32,28,0) 55%)' }} />
      <Texts t={t} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.08, mixBlendMode: 'overlay' }} />
      <AbsoluteFill style={{ background: C.night0, opacity: 1 - clamp01(t / 0.25) }} />
    </AbsoluteFill>
  );
};
