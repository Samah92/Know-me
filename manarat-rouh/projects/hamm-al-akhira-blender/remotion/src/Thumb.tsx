import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';

const FONTS = `@font-face{font-family:'El Messiri';font-weight:700;src:url(${staticFile('fonts/el-messiri-arabic-700-normal.woff2')}) format('woff2');}
@font-face{font-family:'Tajawal';font-weight:800;src:url(${staticFile('fonts/tajawal-arabic-800-normal.woff2')}) format('woff2');}`;
const SH = 'drop-shadow(0 8px 0 rgba(0,0,0,.28))';
const TS = '0 4px 0 rgba(0,0,0,.35), 0 0 30px rgba(12,32,28,.45)';

// YouTube thumbnail 1280x720 — Blender still (16:9 camera) + Manarat title layer
export const Thumb: React.FC = () => (
  <AbsoluteFill>
    <style>{FONTS}</style>
    <Img src={staticFile('thumb-bg.jpg')} style={{ width: 1280, height: 720 }} />
    <AbsoluteFill style={{ background: 'linear-gradient(270deg, rgba(12,32,28,.55) 0%, rgba(12,32,28,.2) 45%, rgba(12,32,28,0) 60%)' }} />
    <div style={{ position: 'absolute', right: 60, top: 120, width: 640, textAlign: 'center', direction: 'rtl', filter: SH }}>
      <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 132, color: '#fffaf0', lineHeight: 1.2, textShadow: TS, whiteSpace: 'nowrap' }}>
        ما <span style={{ color: '#b83b32', background: '#fbf5e6', borderRadius: 22, padding: '0 28px 16px', textShadow: 'none' }}>همُّك</span>؟
      </div>
      <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 76, color: '#f3cf6a', marginTop: 26, textShadow: TS, whiteSpace: 'nowrap' }}>الآخرة… أم الدنيا؟</div>
      <div style={{ marginTop: 40 }}>
        <span style={{ fontFamily: 'Tajawal', fontWeight: 800, fontSize: 40, color: '#183b33', background: '#d9a520', padding: '8px 32px 14px', borderRadius: 14, display: 'inline-block', whiteSpace: 'nowrap' }}>حديثٌ يغيّر نظرتك للرزق</span>
      </div>
    </div>
    <div style={{ position: 'absolute', top: 34, left: 44, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 34, color: '#f3cf6a', textShadow: TS }}>منارة روح</div>
  </AbsoluteFill>
);
