import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Scene, C } from './Scene';
import { fontCss, useFonts, GlReady } from './Video';

const sh = '0 8px 0 rgba(0,0,0,.4), 0 0 40px rgba(0,0,0,.55)';
const T = 87.5; // lantern fully lit, old man's stick beside it
const Base = ({ w, h, shift = 0, children }) => (
  <AbsoluteFill style={{ background: C.night0 }}>
    <style>{fontCss}</style>
    <div style={{ position: 'absolute', left: -shift, top: 0 }}>
      <ThreeCanvas width={w} height={h} gl={{ antialias: true }} camera={{ fov: 40, position: [0.2, 1.25, 3.7] }}>
        <color attach="background" args={[C.night1]} /><Scene t={T} /><GlReady />
      </ThreeCanvas>
    </div>
    {children}
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.07, mixBlendMode: 'overlay' }} />
  </AbsoluteFill>
);
export const Cover = () => { useFonts(); return (
  <Base w={1080} h={1920}>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(12,32,28,.85) 0%, rgba(12,32,28,.45) 32%, rgba(12,32,28,0) 48%)' }} />
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: 190, direction: 'rtl', textAlign: 'center' }}>
      <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 108, color: C.paper, lineHeight: 1.25, textShadow: sh }}>ليه بننتكس<br /><span style={{ color: C.goldL }}>في العبادة؟</span></div>
      <div style={{ marginTop: 24, fontFamily: 'Tajawal', fontWeight: 800, fontSize: 46, color: C.cream, textShadow: sh }}>العبادة طاقة روحية… مش بدنية</div>
      <div style={{ position: 'absolute', bottom: 80, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 42, color: C.goldL }}>منارة روح</div>
    </AbsoluteFill>
  </Base>
); };
export const Thumb = () => { useFonts(); return (
  <Base w={1800} h={720} shift={560}>
    <AbsoluteFill style={{ background: 'linear-gradient(270deg, rgba(12,32,28,.9) 0%, rgba(12,32,28,.55) 45%, rgba(12,32,28,0) 62%)' }} />
    <AbsoluteFill style={{ justifyContent: 'center', direction: 'rtl', paddingRight: 60 }}>
      <div style={{ width: 660, textAlign: 'center' }}>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 90, color: C.paper, lineHeight: 1.2, textShadow: sh }}>ليه بننتكس<br /><span style={{ color: C.goldL }}>في العبادة؟</span></div>
        <div style={{ marginTop: 14, fontFamily: 'Tajawal', fontWeight: 800, fontSize: 38, color: C.cream, textShadow: sh }}>جهد بسيط… لكن مستدام</div>
      </div>
    </AbsoluteFill>
    <div style={{ position: 'absolute', left: 36, bottom: 26, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 30, color: C.goldL }}>منارة روح</div>
  </Base>
); };
