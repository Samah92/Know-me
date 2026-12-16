import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Scene, C } from './Scene';
import { fontCss, useFonts, GlReady } from './Video';

const sh = '0 8px 0 rgba(0,0,0,.4), 0 0 40px rgba(0,0,0,.55)';
const Base = ({ w, h, fov, t, shift = 0, children }) => (
  <AbsoluteFill style={{ background: C.night0 }}>
    <style>{fontCss}</style>
    <div style={{ position: 'absolute', left: -shift, top: 0 }}>
      <ThreeCanvas width={w} height={h} gl={{ antialias: true }} camera={{ fov, position: [2, 1, 3.6] }}>
        <color attach="background" args={[C.night1]} /><Scene t={t} /><GlReady />
      </ThreeCanvas>
    </div>
    {children}
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.08, mixBlendMode: 'overlay' }} />
  </AbsoluteFill>
);

export const Cover = () => { useFonts(); return (
  <Base w={1080} h={1920} fov={40} t={17.5}>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(12,32,28,.8) 0%, rgba(12,32,28,.4) 35%, rgba(12,32,28,0) 50%)' }} />
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: 210, direction: 'rtl', textAlign: 'center' }}>
      <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 112, color: C.paper, lineHeight: 1.25, textShadow: sh }}>كيف تصلي<br /><span style={{ color: C.goldL }}>جالساً؟</span></div>
      <div style={{ marginTop: 22, fontFamily: 'Tajawal', fontWeight: 800, fontSize: 46, color: C.cream, textShadow: sh }}>للمريض ومن لا يستطيع القيام</div>
      <div style={{ position: 'absolute', bottom: 80, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 42, color: C.goldL }}>منارة روح</div>
    </AbsoluteFill>
  </Base>
); };

export const Thumb = () => { useFonts(); return (
  <Base w={1800} h={720} fov={40} t={17.5} shift={520}>
    <AbsoluteFill style={{ background: 'linear-gradient(270deg, rgba(12,32,28,.85) 0%, rgba(12,32,28,.5) 45%, rgba(12,32,28,0) 62%)' }} />
    <AbsoluteFill style={{ justifyContent: 'center', direction: 'rtl', paddingRight: 70 }}>
      <div style={{ width: 640, textAlign: 'center' }}>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 92, color: C.paper, lineHeight: 1.2, textShadow: sh }}>كيف تصلي<br /><span style={{ color: C.goldL }}>جالساً؟</span></div>
        <div style={{ marginTop: 14, fontFamily: 'Tajawal', fontWeight: 800, fontSize: 38, color: C.cream, textShadow: sh }}>الركوع والسجود خطوة بخطوة</div>
      </div>
    </AbsoluteFill>
    <div style={{ position: 'absolute', left: 36, bottom: 26, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 30, color: C.goldL }}>منارة روح</div>
  </Base>
); };
