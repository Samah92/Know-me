import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, interpolate, spring,
  staticFile, useCurrentFrame,
} from 'remotion';
import cap from '../public/captions.json';

// Manarat Rouh — «من كانت الآخرة همّه». The world is rendered in Blender (cel-shaded, painterly);
// this file is only the HTML/CSS text layer: hook, chips, word-by-word captions, brand, source.
const C = {
  night0: '#0c201c', ink: '#183b33', paper: '#fffaf0', cream: '#fbf5e6',
  accent: '#b83b32', gold: '#d9a520', goldL: '#f3cf6a', b3: '#8fc9b0', grey: '#9aa8a3', greyD: '#6f7d78',
};
const FPS = 30;
const SH = 'drop-shadow(0 9px 0 rgba(0,0,0,.28))';
const TS = '0 4px 0 rgba(0,0,0,.35), 0 0 28px rgba(0,0,0,.35)';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const sp = (t: number, at: number, damping = 13) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping, stiffness: 120 } }));
const strip = (w: string) => w.replace(/[^ء-ي]/g, '');
type W = { text: string; startMs: number; endMs: number; phrase: number };
type P = { start: number; end: number; text: string; en: string; spk: string };
const WORDS = cap.words as W[];
const PHR = cap.phrases as P[];
const wt = (word: string, nth = 1, end = false) => {
  const k = strip(word); let n = 0;
  for (const w of WORDS) if (strip(w.text).includes(k) && ++n === nth) return Math.round(((end ? w.endMs : w.startMs) / 1000) * FPS);
  throw new Error('word not found: ' + word + ' #' + nth);
};
const s2f = (s: number) => Math.round(s * FPS);
export const DUR_S = 23.4;
const LAST = Math.round(DUR_S * FPS) - 1;

const FONTS: [string, string, string][] = [
  ['El Messiri', 'el-messiri-arabic-700-normal', '700'], ['El Messiri', 'el-messiri-latin-700-normal', '700'],
  ['Tajawal', 'tajawal-arabic-800-normal', '800'], ['Tajawal', 'tajawal-arabic-500-normal', '500'],
  ['Tajawal', 'tajawal-latin-500-normal', '500'], ['Amiri', 'amiri-arabic-700-normal', '700'],
];
const fontCss = FONTS.map(([f, file, w]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(${staticFile('fonts/' + file + '.woff2')}) format('woff2');}`).join('');
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load("700 40px 'El Messiri'", 'همك'), document.fonts.load("800 40px 'Tajawal'", 'همك'),
      document.fonts.load("500 40px 'Tajawal'", 'abc'), document.fonts.load("700 40px 'Amiri'", 'قل'),
    ]).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

const Chip: React.FC<{ t: number; at: number; until?: number; y?: number; rot?: number; bg?: string; fg?: string; size?: number; children: React.ReactNode }> = ({ t, at, until = 1e9, y = 330, rot = -3, bg = C.cream, fg = C.ink, size = 64, children }) => {
  const s = sp(t, at) * (1 - ramp(t, until, until + 7));
  if (s <= 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, background: bg, color: fg, fontFamily: 'El Messiri', fontWeight: 700, fontSize: size, padding: '8px 40px 18px', borderRadius: 18, direction: 'rtl', whiteSpace: 'nowrap', filter: SH }}>
      {children}
    </div>
  );
};

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const ms = (t / FPS) * 1000;
  let pi = -1;
  for (let i = 0; i < PHR.length; i++) if (ms >= PHR[i].start * 1000 - 150 && ms <= PHR[i].end * 1000 + 350) pi = i;
  if (pi < 0) return null;
  const p = PHR[pi];
  const first = s2f(PHR[0].start), lastEnd = s2f(PHR[PHR.length - 1].end);
  const o = ramp(t, first - 5, first) * (1 - ramp(t, lastEnd + 4, lastEnd + 9));
  const ws = WORDS.filter((w) => w.phrase === pi);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1370, opacity: o }}>
      <div style={{ position: 'absolute', top: -48, right: 30, background: C.gold, color: C.ink, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 30, padding: '2px 24px 9px', borderRadius: 10, whiteSpace: 'nowrap' }}>
        حديث نبوي · رواه الترمذي
      </div>
      <div style={{ background: 'rgba(8,24,20,.88)', border: '2px solid rgba(243,207,106,.4)', borderRadius: 26, padding: '28px 36px 22px', filter: SH, textAlign: 'center' }}>
        <div style={{ direction: 'rtl', fontFamily: 'Tajawal', fontWeight: 800, fontSize: 60, lineHeight: 1.45 }}>
          {ws.map((w, i) => {
            const c = ms >= w.endMs ? C.paper : ms >= w.startMs ? C.goldL : 'rgba(154,168,163,.6)';
            return <span key={i} style={{ display: 'inline-block', color: c, margin: '0 9px' }}>{w.text}</span>;
          })}
        </div>
        <div style={{ fontFamily: 'Tajawal', fontWeight: 500, fontSize: 32, color: C.b3, marginTop: 10, direction: 'ltr' }}>{p.en}</div>
      </div>
    </div>
  );
};

const HookCard: React.FC<{ o: number }> = ({ o }) => (
  <AbsoluteFill style={{ opacity: o }}>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(12,32,28,.62) 0%, rgba(12,32,28,.25) 34%, rgba(12,32,28,0) 50%, rgba(12,32,28,0) 62%, rgba(12,32,28,.55) 100%)' }} />
    <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', direction: 'rtl', filter: SH }}>
      <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 150, color: C.paper, lineHeight: 1.2, textShadow: TS }}>
        ما <span style={{ color: C.accent, background: C.cream, borderRadius: 26, padding: '0 34px 20px', textShadow: 'none' }}>همُّك</span>؟
      </div>
      <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 96, color: C.goldL, marginTop: 34, textShadow: TS }}>الآخرة… أم الدنيا؟</div>
    </div>
    <div style={{ position: 'absolute', top: 1450, width: '100%', textAlign: 'center', direction: 'rtl' }}>
      <span style={{ fontFamily: 'Tajawal', fontWeight: 800, fontSize: 60, color: C.ink, background: C.gold, padding: '12px 46px 22px', borderRadius: 18, filter: SH, display: 'inline-block' }}>
        حديثٌ يغيّر نظرتك للرزق
      </span>
    </div>
  </AbsoluteFill>
);

export const Video: React.FC<{ bg?: boolean; audio?: boolean }> = ({ bg = true, audio = true }) => {
  useFonts();
  const t = useCurrentFrame();
  const B = {
    ghina: wt('غناه'), shaml: wt('شمله'), raghima: wt('راغمة'), dunya: wt('الدنيا', 2), faqr: wt('فقره'),
    shattat: wt('وشتت'), qudira: wt('قدر'), qudira2: wt('قدر', 2), yallah: wt('يا'),
  };
  const hook = Math.max(1 - ramp(t, 8, 22), ramp(t, LAST - 12, LAST));
  const pad = String(t).padStart(4, '0');
  return (
    <AbsoluteFill style={{ background: bg ? '#000' : 'transparent' }}>
      <style>{fontCss}</style>
      {bg ? <Img src={staticFile(`frames/f${pad}.jpg`)} style={{ width: 1080, height: 1920 }} /> : null}
      {/* soft vignettes keep the top chips and the captions readable over the painted world */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(12,32,28,.38) 0%, rgba(12,32,28,0) 22%, rgba(12,32,28,0) 66%, rgba(12,32,28,.32) 100%)' }} />

      <Chip t={t} at={B.ghina} until={B.shaml - 2} bg={C.gold} rot={-3}>الغِنى في القلب</Chip>
      <Chip t={t} at={B.shaml} until={B.raghima - 4} rot={3}>يجتمع شملُه</Chip>
      <Chip t={t} at={B.raghima - 2} until={B.dunya - 2} rot={-2}>والدنيا تأتيه راغمة</Chip>
      <Chip t={t} at={B.dunya} until={B.faqr - 2} bg={C.grey} fg={C.night0} rot={2}>همُّه الدنيا…</Chip>
      <Chip t={t} at={B.faqr} until={B.shattat - 2} rot={-3}>الفقرُ <span style={{ color: C.accent }}>بين عينيه</span></Chip>
      <Chip t={t} at={B.shattat} until={B.qudira - 8} rot={3}>ويتشتّت <span style={{ color: C.accent }}>شملُه</span></Chip>
      <Chip t={t} at={B.qudira} until={B.yallah - 6} bg={C.gold} rot={-2}>إلا ما قُدِّر له</Chip>

      <Captions t={t} />

      <div style={{ position: 'absolute', top: 70, left: 64, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 40, color: C.goldL, textShadow: TS, opacity: 0.95 * (1 - hook) }}>منارة روح</div>
      <AbsoluteFill style={{ opacity: 0.045 }}><Img src={staticFile('grain.png')} style={{ width: 1080, height: 1920, objectFit: 'cover' }} /></AbsoluteFill>
      {hook > 0.001 ? <HookCard o={hook} /> : null}
      {audio ? <Audio src={staticFile('voice.wav')} /> : null}
    </AbsoluteFill>
  );
};
