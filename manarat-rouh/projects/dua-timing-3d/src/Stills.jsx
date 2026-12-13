import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Scene, C } from './Scene';
import { Sky, fontCss, useFonts } from './Video';

const T = 18.2;
const sh = '0 8px 0 rgba(0,0,0,.4), 0 0 40px rgba(0,0,0,.55)';
const Base = ({ w, h, fov, children, shift = 0 }) => (
  <AbsoluteFill>
    <style>{fontCss}</style>
    <Sky t={T} />
    <div style={{ position: 'absolute', left: -shift, top: 0 }}><ThreeCanvas width={w} height={h} gl={{ alpha: true, antialias: true }} camera={{ fov, position: [0, 0, 12] }}><Scene t={T} /></ThreeCanvas></div>
    {children}
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.08, mixBlendMode: 'overlay' }} />
  </AbsoluteFill>
);

export const Cover = () => { useFonts(); return (
  <Base w={1080} h={1920} fov={40}>
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: 260, direction: 'rtl', textAlign: 'center' }}>
      <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 120, color: C.paper, lineHeight: 1.3, textShadow: sh }}>دعاؤك<br /><span style={{ color: C.goldL }}>لم يُنسَ</span></div>
      <div style={{ marginTop: 30, fontFamily: 'Amiri', fontWeight: 700, fontSize: 60, color: C.goldL, textShadow: sh }}>﴿وَمَا كَانَ رَبُّكَ نَسِيًّا﴾</div>
      <div style={{ fontFamily: 'Tajawal', fontWeight: 500, fontSize: 34, color: '#cfe0d8' }}>[مريم: ٦٤]</div>
      <div style={{ position: 'absolute', bottom: 80, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 42, color: C.goldL }}>منارة روح</div>
    </AbsoluteFill>
  </Base>
); };

export const Thumb = () => { useFonts(); return (
  <Base w={1880} h={720} fov={27} shift={520}>
    <AbsoluteFill style={{ justifyContent: 'center', direction: 'rtl', paddingRight: 60 }}>
      <div style={{ width: 640, textAlign: 'center' }}>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 96, color: C.paper, lineHeight: 1.25, textShadow: sh }}>دعاؤك<br /><span style={{ color: C.goldL }}>لم يُنسَ</span></div>
        <div style={{ marginTop: 14, fontFamily: 'Tajawal', fontWeight: 800, fontSize: 38, color: C.cream, textShadow: sh }}>لماذا يتأخر الجواب؟</div>
      </div>
    </AbsoluteFill>
    <div style={{ position: 'absolute', left: 36, bottom: 26, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 30, color: C.goldL }}>منارة روح</div>
  </Base>
); };
