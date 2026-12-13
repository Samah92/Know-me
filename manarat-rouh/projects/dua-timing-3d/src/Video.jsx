import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useFrame } from '@react-three/fiber';
import { Scene, C, ramp, lerp, back, clamp01 } from './Scene';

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
      document.fonts.load("700 40px 'El Messiri'", 'دعاء'), document.fonts.load("800 40px 'Tajawal'", 'دعاء'),
      document.fonts.load("500 40px 'Tajawal'", 'abc دعاء'), document.fonts.load("700 40px 'Amiri'", 'ربك'),
    ]).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

export const Sky = ({ t }) => {
  const d = ramp(t, 19.4, 24.5);
  const top = d > 0 ? `color-mix(in srgb, ${C.night0} ${100 - d * 55}%, #2b5a4c)` : C.night0;
  const bot = d > 0 ? `color-mix(in srgb, ${C.night1} ${100 - d * 85}%, #f0c46a)` : C.night1;
  return <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${C.ink} 55%, ${bot} 100%)` }} />;
};

// a text block that fades/slides in and out
const Line = ({ t, a, b, children, style, out = 0.45 }) => {
  const i = clamp01((t - a) / 0.5), o = 1 - clamp01((t - (b - out)) / out);
  const k = Math.min(i, o);
  if (k <= 0) return null;
  return <div style={{ opacity: k, transform: `translateY(${Math.pow(1 - i, 3) * 30}px) scale(${lerp(0.97, 1, 1 - Math.pow(1 - i, 3))})`, ...style }}>{children}</div>;
};

const ar = { fontFamily: 'El Messiri', fontWeight: 700, color: C.paper, textAlign: 'center', direction: 'rtl', textShadow: '0 6px 0 rgba(0,0,0,.35), 0 0 30px rgba(0,0,0,.5)' };
const en = { fontFamily: 'Tajawal', fontWeight: 500, color: '#cfe0d8', textAlign: 'center', fontSize: 34, marginTop: 18, textShadow: '0 3px 0 rgba(0,0,0,.4)' };
const card = {
  margin: '34px auto 0', width: 900, padding: '26px 34px', borderRadius: 28, background: 'rgba(12,32,28,.78)',
  border: `3px solid ${C.gold}`, boxShadow: '0 12px 0 rgba(0,0,0,.3)', direction: 'rtl', textAlign: 'center',
};
const ayah = { fontFamily: 'Amiri', fontWeight: 700, color: C.goldL, fontSize: 62, lineHeight: 1.6 };
const ref = { fontFamily: 'Tajawal', fontWeight: 500, color: '#cfe0d8', fontSize: 32, marginTop: 6 };
const gold = { color: C.goldL };

export const Texts = ({ t }) => (
  <AbsoluteFill style={{ padding: '230px 70px 0', alignItems: 'center' }}>
    {/* 0–2.5 hook */}
    <Line t={t} a={0.05} b={2.6} style={{ position: 'absolute', top: 300, width: 940 }}>
      <div style={{ ...ar, fontSize: 92, lineHeight: 1.35 }}>هل تشعر أن <span style={gold}>دعاءك</span><br />لم يُستجب؟</div>
      <div style={en}>Do you feel your du‘a hasn't been answered?</div>
    </Line>
    {/* 2.6–8.2 not forgotten */}
    <Line t={t} a={2.6} b={8.3} style={{ position: 'absolute', top: 250, width: 940 }}>
      <div style={{ ...ar, fontSize: 84 }}>لا تظن أن الله <span style={gold}>نسيك</span>.</div>
      <div style={en}>Don't think Allah has forgotten you.</div>
      <Line t={t} a={4.1} b={8.3} out={0}>
        <div style={card}>
          <div style={ayah}>﴿وَمَا كَانَ رَبُّكَ نَسِيًّا﴾</div>
          <div style={ref}>[مريم: ٦٤] · "And never is your Lord forgetful"</div>
        </div>
      </Line>
    </Line>
    {/* 8.3–13.4 timing */}
    <Line t={t} a={8.4} b={13.5} style={{ position: 'absolute', top: 220, width: 960 }}>
      <div style={{ ...ar, fontSize: 70, lineHeight: 1.4 }}>قد يؤخر الله عنك شيئاً<br />لأن <span style={gold}>الخير في توقيته</span></div>
      <div style={en}>He may delay something, because the good is in its timing.</div>
      <Line t={t} a={9.9} b={13.5} out={0}>
        <div style={card}>
          <div style={{ ...ayah, fontSize: 56 }}>﴿وَعَسَى أَنْ تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَكُمْ﴾</div>
          <div style={ref}>[البقرة: ٢١٦]</div>
        </div>
      </Line>
    </Line>
    {/* 13.5–19.2 better than you asked */}
    <Line t={t} a={13.6} b={19.3} style={{ position: 'absolute', top: 200, width: 960 }}>
      <div style={{ ...ar, fontSize: 76 }}>وقد يعطيك <span style={gold}>أفضل مما طلبت</span></div>
      <div style={en}>…and He may give you better than what you asked for.</div>
      <div style={{ ...card, width: 960, padding: '20px 26px' }}>
        <div style={{ fontFamily: 'Tajawal', fontWeight: 500, color: C.cream, fontSize: 31, lineHeight: 1.5 }}>قال ﷺ: «مَا مِنْ مُسْلِمٍ يَدْعُو بِدَعْوَةٍ… إِلَّا أَعْطَاهُ اللهُ بِهَا إِحْدَى ثَلَاثٍ:</div>
        {['إِمَّا أَنْ تُعَجَّلَ لَهُ دَعْوَتُهُ', 'وَإِمَّا أَنْ يَدَّخِرَهَا لَهُ فِي الْآخِرَةِ', 'وَإِمَّا أَنْ يَصْرِفَ عَنْهُ مِنَ السُّوءِ مِثْلَهَا»'].map((s, i) => (
          <Line key={i} t={t} a={14.6 + i * 0.9} b={19.3} out={0}>
            <div style={{ fontFamily: 'Amiri', fontWeight: 700, color: C.goldL, fontSize: 44, lineHeight: 1.5 }}>{s}</div>
          </Line>
        ))}
        <div style={{ ...ref, fontSize: 28 }}>رواه أحمد (١١١٣٣)، وصحّح إسناده الحاكم ووافقه الذهبي</div>
      </div>
    </Line>
    {/* 19.3–25 ending */}
    <Line t={t} a={19.4} b={25.6} style={{ position: 'absolute', top: 300, width: 940 }}>
      <div style={{ ...ar, fontSize: 96 }}>ثق بتدبير الله</div>
      <Line t={t} a={20.9} b={25.6} out={0}>
        <div style={{ ...ar, fontSize: 70, marginTop: 30 }}>وقل: <span style={gold}>الحمد لله</span><br />دائماً وأبداً</div>
        <div style={en}>Trust Allah's plan, and say: Alhamdulillah, always.</div>
      </Line>
    </Line>
    {/* brand */}
    <div style={{ position: 'absolute', bottom: 70, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 38, color: C.goldL, opacity: 0.85, textShadow: '0 3px 0 rgba(0,0,0,.4)' }}>منارة روح</div>
  </AbsoluteFill>
);

// hold the frame until three.js has actually drawn once (avoids a blank/striped first frame per render tab)
export const GlReady = () => {
  const [h] = useState(() => delayRender('first GL frame'));
  const done = React.useRef(false);
  useFrame(() => { if (!done.current) { done.current = true; requestAnimationFrame(() => continueRender(h)); } });
  return null;
};

export const Video = () => {
  useFonts();
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = f / 30;
  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <Audio src={staticFile('ambience.wav')} />
      <Sky t={t} />
      <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true }} camera={{ fov: 40, position: [0, 0, 12] }}>
        <Scene t={t} />
        <GlReady />
      </ThreeCanvas>
      <Texts t={t} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.08, mixBlendMode: 'overlay' }} />
      <AbsoluteFill style={{ background: C.night0, opacity: 1 - clamp01(t / 0.25) }} />
    </AbsoluteFill>
  );
};
