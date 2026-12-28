import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, spring, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {Desert, cl} from './Desert';
import {skyAt, Sky} from './sky';
import {CLIPS, FPS, at} from './timeline';

const FONTS: [string, string, string][] = [['El Messiri', '700', 'el-messiri-arabic-700-normal'], ['El MessiriL', '700', 'el-messiri-latin-700-normal'], ['Tajawal', '800', 'tajawal-arabic-800-normal'], ['Tajawal', '500', 'tajawal-arabic-500-normal'], ['Amiri', '700', 'amiri-arabic-700-normal']];
const useFonts = () => {const [h] = useState(() => delayRender('fonts')); useEffect(() => {Promise.all(FONTS.map(([n, w, f]) => new FontFace(n, `url(${staticFile(`fonts/${f}.woff2`)})`, {weight: w}).load().then(x => (document.fonts as any).add(x)))).then(() => continueRender(h));}, [h]);};
const MES = "'El Messiri','El MessiriL'", TAJ = "Tajawal,'El Messiri'", INK = '#12343d', PAPER = '#fffaf0', RED = '#c8344a', GOLD = '#ffd35a', TEAL = '#0f7f7c';
const sp = (f: number, s: number) => spring({frame: f - s, fps: FPS, config: {damping: 14, stiffness: 140}});
const Bg: React.FC<{K: Sky}> = ({K}) => <AbsoluteFill style={{background: `linear-gradient(180deg,${K.sky[0]} 0%,${K.sky[1]} 24%,${K.sky[2]} 44%,${K.sky[3]} 60%)`}}/>;
const Grain = () => <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.045}}><Img src={staticFile('grain.png')} style={{width: 1, height: 1, opacity: 0}}/></AbsoluteFill>;
const Brand: React.FC<{c: string; x?: number; y?: number}> = ({c, x = 130, y = 176}) => <div style={{position: 'absolute', left: x, top: y, fontFamily: MES, fontWeight: 700, fontSize: 36, color: c, whiteSpace: 'nowrap'}}>منارة روح</div>;
const SHADOW = '0 11px 0 rgba(40,20,20,.24)';

const HADITH = 'سنن الترمذي (١٩٩١) وقال: صحيح غريب';
type Line = {id: string; tag?: string; text: string; from: number; quote?: boolean; src?: string; size: number}; // from: share of the clip spoken before the shown words start
const LINES: Line[] = [
  {id: 's1', text: 'طلب رجلٌ من النبي ﷺ دابةً يركبها', from: 0, size: 51},
  {id: 's2', tag: 'فقال له ﷺ', text: '«إِنِّي حَامِلُكَ عَلَى وَلَدِ النَّاقَةِ»', from: 0.25, quote: true, src: HADITH, size: 66},
  {id: 's3', text: 'ظنّ الرجل أن المقصود جملٌ صغير!', from: 0, src: 'جمع الوسائل، ملا علي القاري ٢/ ٢٩', size: 52},
  {id: 's4', tag: 'فقال الرجل', text: '«يَا رَسُولَ اللَّهِ، مَا أَصْنَعُ بِوَلَدِ النَّاقَةِ؟»', from: 0.12, quote: true, src: HADITH, size: 56},
  {id: 's5', tag: 'فقال رسول الله ﷺ', text: '«وَهَلْ تَلِدُ الإِبِلَ إِلَّا النُّوقُ؟»', from: 0.56, quote: true, src: HADITH, size: 68},
  {id: 's6', text: 'فكل جمل، صغيرًا كان أو كبيرًا، هو ولد ناقة!', from: 0, src: 'جمع الوسائل، ملا علي القاري ٢/ ٢٩', size: 60},
  {id: 's7', tag: '«يَا رَسُولَ اللَّهِ، إِنَّكَ تُدَاعِبُنَا»', text: '«إِنِّي لَا أَقُولُ إِلَّا حَقًّا»', from: 0.62, quote: true, src: 'سنن الترمذي (١٩٩٠) وقال: حديث حسن', size: 72},
];
const Caption: React.FC<{l: Line; f: number}> = ({l, f}) => {
  const c = CLIPS.find(x => x.id === l.id)!; if (f < c.at - 5 || f >= c.end - 5) return null;
  const s = l.id === 's1' ? 1 : sp(f, c.at - 5), out = 1 - cl(f, c.end - 11, c.end - 5), words = l.text.split(' '), n = words.map(w => w.replace(/[\u064b-\u0652«»]/g, '').length + 1), sum = n.reduce((a, b) => a + b, 0);
  let acc = 0; const start = c.at + c.len * l.from, len = c.len * (1 - l.from) * 0.93;
  return <div style={{position: 'absolute', left: 90, right: 90, top: 1290, direction: 'rtl', textAlign: 'center', opacity: Math.min(1, s * 1.4) * out, transform: `translateY(${(1 - s) * 70}px)`}}>
    <div style={{background: PAPER, borderRadius: 38, boxShadow: SHADOW, padding: l.tag ? '46px 26px 20px' : '26px 26px 20px', position: 'relative', borderBottom: l.quote ? `10px solid ${GOLD}` : `10px solid ${RED}`}}>
      {l.tag && <div style={{position: 'absolute', left: 0, right: 0, top: -40}}><span style={{display: 'inline-block', background: TEAL, color: PAPER, borderRadius: 40, padding: l.id === 's7' ? '4px 34px 8px' : '12px 36px 4px', fontFamily: l.id === 's7' ? 'Amiri' : MES, fontWeight: 700, fontSize: l.id === 's7' ? 42 : 42, lineHeight: 1.45, whiteSpace: 'nowrap'}}>{l.tag}</span></div>}
      <div style={{fontFamily: l.quote ? 'Amiri' : MES, fontWeight: 700, fontSize: l.size, lineHeight: l.quote ? 1.75 : 1.5, color: INK}}>{words.map((w, i) => {const a = start + len * acc / sum; acc += n[i]; return <span key={i} style={{display: 'inline-block', marginLeft: 14, opacity: l.id === 's1' ? 1 : 0.16 + 0.84 * cl(f, a - 2, a + 4), color: /ناقة|النَّاقَةِ|النُّوقُ|حَقًّا/.test(w) ? RED : INK}}>{w}</span>;})}</div>
      {l.src && <div style={{fontFamily: TAJ, fontWeight: 500, fontSize: 32, lineHeight: 1.5, color: '#4b6a70', whiteSpace: 'nowrap'}}>{l.src}</div>}
    </div></div>;
};

const Heading: React.FC<{k?: number}> = ({k = 1}) => <div style={{direction: 'rtl', textAlign: 'center', fontFamily: MES, fontWeight: 700, transform: `scale(${k})`}}>
  <div style={{display: 'inline-block', background: PAPER, color: INK, borderRadius: 30, padding: '16px 40px 4px', fontSize: 62, lineHeight: 1.4, boxShadow: SHADOW, whiteSpace: 'nowrap'}}>طلب دابةً يركبها…</div><br/>
  <div style={{display: 'inline-block', marginTop: -4, background: RED, color: PAPER, borderRadius: 30, padding: '14px 40px 4px', fontSize: 70, lineHeight: 1.4, boxShadow: SHADOW, whiteSpace: 'nowrap'}}>فقيل له: <span style={{color: GOLD}}>ولد الناقة!</span></div></div>;

export const Story: React.FC = () => {
  useFonts(); const f = useCurrentFrame(), K = skyAt(f); const s3 = at('s3'), s4 = at('s4'), s6 = at('s6'), s8 = at('s8'), s9 = at('s9'); const grow = s6 + 48;
  const top = 1 - cl(f, s8 - 14, s8 - 6);
  return <AbsoluteFill style={{background: K.sky[0]}}><Bg K={K}/><AbsoluteFill><Desert f={f} w={1080} h={1920}/></AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 236, opacity: top}}><Heading/></div>
    {f >= s3 + 36 && f < s4 + 6 && <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: MES, fontWeight: 700, fontSize: 210, lineHeight: 1, color: RED, transform: `scale(${sp(f, s3 + 36)}) rotate(${Math.sin(f / 7) * 7}deg)`, textShadow: '0 8px 0 rgba(255,255,255,.7)', opacity: 1 - cl(f, s4, s4 + 6)}}>؟</div>}
    {f >= grow + 40 && f < at('s7') && <div style={{position: 'absolute', left: 0, right: 0, top: 510, textAlign: 'center', opacity: 1 - cl(f, at('s7') - 8, at('s7')), transform: `scale(${sp(f, grow + 40)})`}}><span style={{display: 'inline-block', direction: 'rtl', background: GOLD, color: INK, borderRadius: 60, padding: '14px 44px 4px', fontFamily: MES, fontWeight: 700, fontSize: 60, lineHeight: 1.4, boxShadow: SHADOW}}>ولد ناقة… كبير!</span></div>}
    {LINES.map(l => <Caption key={l.id} l={l} f={f}/>)}
    {f >= s8 - 4 && <div style={{position: 'absolute', left: 70, right: 70, top: 270, direction: 'rtl', textAlign: 'center', fontFamily: MES, fontWeight: 700, color: PAPER, textShadow: '0 6px 0 rgba(20,10,40,.35)', transform: `translateY(${(1 - sp(f, s8 - 4)) * 40}px)`, opacity: Math.min(1, sp(f, s8 - 4))}}>
      <div style={{fontSize: 108, lineHeight: 1.4}}>مزاحٌ لطيف</div><div style={{fontSize: 92, lineHeight: 1.4, color: GOLD, opacity: cl(f, s8 + 26, s8 + 36)}}>ليس فيه كذب</div></div>}
    {f >= s9 - 4 && <div style={{position: 'absolute', left: 110, right: 110, top: 1300, height: 220, borderRadius: 36, background: GOLD, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, direction: 'rtl', color: INK, transform: `scale(${0.8 + 0.2 * sp(f, s9 - 4)})`, opacity: Math.min(1, sp(f, s9 - 4) * 1.4)}}>
      <svg width="104" height="104" viewBox="0 0 96 96" style={{transform: `translateX(${-5 * Math.max(0, Math.sin(f / 6))}px)`}}><circle cx="48" cy="48" r="48" fill={INK}/><path d="M20 47L74 24L60 74L45 57z" fill={GOLD}/><path d="M74 24L45 57" stroke={INK} strokeWidth="4"/></svg>
      <div style={{textAlign: 'center'}}><div style={{fontFamily: MES, fontWeight: 700, fontSize: 54, lineHeight: 1.35}}>أرسله لمن تحب<br/>أن يبتسم</div><div style={{fontFamily: TAJ, fontWeight: 800, fontSize: 36}}>وتابعنا لقصة جديدة</div></div></div>}
    <Brand c={K.brand}/><Grain/>
    {!getRemotionEnvironment().isRendering && CLIPS.map(c => <Sequence key={c.id} from={c.at}><Audio src={staticFile(`voice/${c.id}.wav`)}/></Sequence>)}
  </AbsoluteFill>;
};
const Series: React.FC = () => <span style={{display: 'inline-block', background: TEAL, color: PAPER, borderRadius: 50, padding: '12px 40px 4px', fontFamily: MES, fontWeight: 700, fontSize: 48, lineHeight: 1.4, whiteSpace: 'nowrap'}}>من مزاح النبي ﷺ</span>;
export const Cover: React.FC = () => {useFonts(); const K = skyAt(0); return <AbsoluteFill><Bg K={K}/><AbsoluteFill><Desert f={0} w={1080} h={1920} mode="cover"/></AbsoluteFill><div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', direction: 'rtl'}}><Series/><div style={{height: 26}}/><Heading k={1.14}/></div><Brand c={K.brand}/><Grain/></AbsoluteFill>;};
export const Thumb: React.FC = () => {useFonts(); const K = skyAt(0); return <AbsoluteFill><Bg K={K}/><AbsoluteFill><Desert f={0} w={1280} h={720} mode="thumb"/></AbsoluteFill><div style={{position: 'absolute', right: 30, width: 690, top: 120, textAlign: 'center', direction: 'rtl'}}><Series/><div style={{height: 24}}/><Heading k={1.08}/></div><Brand x={46} y={34} c={K.brand}/><Grain/></AbsoluteFill>;};
