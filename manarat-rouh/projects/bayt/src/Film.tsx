import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {World, cl, ease} from './World';
import {toneAt} from './tone';
import {LINES, VERSE, wordsAt, FPS, VOICE_END} from './lines';
const FONTS: [string, string, string][] = [['El Messiri', '700', 'el-messiri-arabic-700-normal'], ['Tajawal', '500', 'tajawal-latin-500-normal'], ['TajawalA', '500', 'tajawal-arabic-500-normal'], ['Amiri', '700', 'amiri-arabic-700-normal']];
const useFonts = () => {const [h] = useState(() => delayRender('fonts')); useEffect(() => {Promise.all(FONTS.map(([n, w, f]) => new FontFace(n, `url(${staticFile(`fonts/${f}.woff2`)})`, {weight: w}).load().then(x => (document.fonts as any).add(x)))).then(() => continueRender(h));}, [h]);};
const INK = '#452a20', KEY = '#9c4c35', SOFT = '#6f4c3d', BRAND = 'منارة الروح';
const Sky: React.FC<{s: number}> = ({s}) => {const T = toneAt(s); return <AbsoluteFill style={{background: `linear-gradient(180deg,${T.top} 0%,${T.hor} 58%,${T.hor} 100%)`}}/>;};
const Finish = () => <><AbsoluteFill style={{background: 'radial-gradient(80% 65% at 50% 48%, transparent 60%, rgba(120,66,44,.16) 100%)'}}/><AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.045}}><Img src={staticFile('grain.png')} style={{width: 1, height: 1, opacity: 0}}/></AbsoluteFill></>;
const Rule: React.FC<{w: number}> = ({w}) => <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, height: 18}}><div style={{width: w, height: 2, background: `linear-gradient(90deg,transparent,${KEY})`}}/><div style={{width: 10, height: 10, background: KEY, transform: 'rotate(45deg)'}}/><div style={{width: w, height: 2, background: `linear-gradient(270deg,transparent,${KEY})`}}/></div>;
const Brand: React.FC<{style?: React.CSSProperties}> = ({style}) => <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: 'El Messiri', fontWeight: 700, fontSize: 38, color: SOFT, whiteSpace: 'nowrap', ...style}}>{BRAND}</div>;
const Glow: React.FC<{y: number; h: number; o: number}> = ({y, h, o}) => <div style={{position: 'absolute', left: -100, right: -100, top: y, height: h, opacity: o, background: 'radial-gradient(50% 50% at 50% 50%, rgba(255,248,238,.72), transparent 100%)'}}/>;

export const Film: React.FC = () => {
  useFonts(); const f = useCurrentFrame(), s = f / FPS;
  const i = LINES.findIndex((l, k) => s >= (k ? l.s - 0.12 : 0) && s < Math.min(l.e + 0.55, LINES[k + 1] ? LINES[k + 1].s - 0.12 : VOICE_END + 0.25)), l = LINES[i], end = l && Math.min(l.e + 0.55, LINES[i + 1] ? LINES[i + 1].s - 0.12 : VOICE_END + 0.25);
  const verse = s > 20.2 && s < 23.6, vo = Math.min(cl(s, 20.2, 20.5), 1 - cl(s, 25.8, 26.1)), close = ease(cl(s, VOICE_END + 0.2, VOICE_END + 0.8)), src = Math.min(cl(s, 47.6, 48), 1 - cl(s, 49.25, 49.5));
  return <AbsoluteFill><Sky s={s}/><AbsoluteFill><World f={f} w={1080} h={1920}/></AbsoluteFill><Finish/><Glow y={190} h={480} o={verse ? 0 : 0.9}/><Brand/>
    {l && !verse && <div style={{position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center', opacity: 1 - cl(s, end - 0.13, end)}}>
      <div style={{direction: 'rtl', fontFamily: 'Amiri', fontWeight: 700, fontSize: 92, lineHeight: '142px', color: INK, textWrap: 'balance' as any}}>{wordsAt(l).map((w, j) => {const k = i === 0 ? 1 : ease(cl(s, w.at - 0.1, w.at + 0.22)), g = l.key.includes(j); return <span key={j} style={{display: 'inline-block', margin: '0 11px', color: g ? KEY : INK, opacity: 0.13 + 0.87 * k, transform: `translateY(${(1 - k) * 8}px)`}}>{w.x}</span>;})}</div>
      <div style={{fontFamily: 'Tajawal', fontWeight: 500, fontSize: 35, lineHeight: '46px', color: SOFT, marginTop: 12, opacity: i ? cl(s, l.s, l.s + 0.3) : 1}}>{l.en}</div>
      {i === 20 && <div style={{opacity: src, marginTop: 16, direction: 'rtl', fontFamily: 'TajawalA', fontWeight: 500, fontSize: 34, lineHeight: '50px', color: INK}}>رواه ابن عمر رضي الله عنهما عن النبي ﷺ<br/>صحيح الترغيب والترهيب (١١١٠)</div>}</div>}
    {vo > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 890, textAlign: 'center', direction: 'rtl', opacity: vo}}>
      {VERSE.map(([t, v], k) => {const a = ease(cl(s, t - 0.1, t + 0.5)); return <div key={k} style={{fontFamily: 'Amiri', fontWeight: 700, fontSize: 80, lineHeight: '150px', color: INK, whiteSpace: 'nowrap', opacity: a, transform: `translateY(${(1 - a) * 14}px)`}}>{k ? '' : '﴿'}{v}{k ? '﴾' : ''}</div>;})}
      <div style={{opacity: cl(s, 22.6, 23.1)}}><Rule w={130}/><div style={{fontFamily: 'TajawalA', fontWeight: 500, fontSize: 36, color: SOFT, marginTop: 14}}>[القيامة: ٢٢-٢٣]</div><div style={{fontFamily: 'Tajawal', fontWeight: 500, fontSize: 31, lineHeight: '42px', color: SOFT, marginTop: 14, direction: 'ltr'}}>Faces that Day will be radiant,<br/>looking at their Lord.</div></div></div>}
    {close > 0 && <div style={{position: 'absolute', left: 60, right: 60, top: 262, textAlign: 'center', direction: 'rtl', opacity: close, transform: `translateY(${(1 - close) * 18}px)`}}>
      <div style={{fontFamily: 'Amiri', fontWeight: 700, fontSize: 88, lineHeight: '140px', color: INK}}>اللهم ارزقنا زيارةَ<br/><span style={{color: KEY}}>بيتِك الحرام</span></div><Rule w={150}/>
      <div style={{fontFamily: 'El Messiri', fontWeight: 700, fontSize: 42, color: SOFT, marginTop: 14}}>اكتب: آمين</div></div>}
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('voice.wav')}/>}
  </AbsoluteFill>;
};
const Title: React.FC<{z: number}> = ({z}) => <div style={{textAlign: 'center', direction: 'rtl', fontFamily: 'Amiri', fontWeight: 700, fontSize: z, lineHeight: 1.42, color: INK, whiteSpace: 'nowrap'}}>ما <span style={{color: KEY}}>السرُّ</span> من وجودِ<br/><span style={{color: KEY}}>الكعبةِ</span> في الأرض؟<Rule w={z * 1.7}/></div>;
export const Cover: React.FC = () => {useFonts(); return <AbsoluteFill><Sky s={33}/><AbsoluteFill style={{top: 110}}><World f={0} w={1080} h={1920} mode="cover"/></AbsoluteFill><Finish/><Glow y={200} h={560} o={1}/><Brand style={{top: 210}}/><div style={{position: 'absolute', left: 0, right: 0, top: 290}}><Title z={124}/></div></AbsoluteFill>;};
export const Thumb: React.FC = () => {useFonts(); return <AbsoluteFill><Sky s={33}/><AbsoluteFill><World f={0} w={1280} h={720} mode="thumb"/></AbsoluteFill><Finish/><div style={{position: 'absolute', right: -60, width: 860, top: 60, height: 560, background: 'radial-gradient(50% 50% at 50% 50%, rgba(255,248,238,.92), transparent 100%)'}}/><Brand style={{left: 'auto', right: 50, top: 34, fontSize: 40}}/><div style={{position: 'absolute', right: 48, width: 640, top: 185}}><Title z={102}/></div></AbsoluteFill>;};
