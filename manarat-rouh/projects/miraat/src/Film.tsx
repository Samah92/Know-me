import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {Mirrors, cl, ease} from './Mirrors';
import {toneAt, Tone} from './tone';
import {LINES, wordAt, FPS, VOICE_END} from './lines';
const FONTS: [string, string, string][] = [['El Messiri', '700', 'el-messiri-arabic-700-normal'], ['Tajawal', '500', 'tajawal-latin-500-normal'], ['TajawalA', '500', 'tajawal-arabic-500-normal'], ['Amiri', '700', 'amiri-arabic-700-normal']];
const useFonts = () => {const [h] = useState(() => delayRender('fonts')); useEffect(() => {Promise.all(FONTS.map(([n, w, f]) => new FontFace(n, `url(${staticFile(`fonts/${f}.woff2`)})`, {weight: w}).load().then(x => (document.fonts as any).add(x)))).then(() => continueRender(h));}, [h]);};
const CREAM = '#fbf3e0', GOLD = '#f4cd74';
const Bg: React.FC<{T: Tone}> = ({T}) => <AbsoluteFill style={{background: `radial-gradient(62% 36% at 50% 52%, ${T.sky[2]}, transparent 100%), linear-gradient(180deg,${T.sky[0]} 0%,${T.sky[1]} 52%,${T.sky[3]} 100%)`}}/>;
const Finish = () => <><AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 50%, transparent 55%, rgba(0,0,0,.42) 100%)'}}/><AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.04}}><Img src={staticFile('grain.png')} style={{width: 1, height: 1, opacity: 0}}/></AbsoluteFill></>;
// thin golden arch that frames the page
const Arch: React.FC = () => <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>{[0, 14].map(k => <path key={k} d={`M${52 + k} ${1868 - k} V${430} C${52 + k} ${250 + k}, ${330} ${190 + k}, 540 ${70 + k * 1.3} C750 ${190 + k}, ${1028 - k} ${250 + k}, ${1028 - k} 430 V${1868 - k} Z`} fill="none" stroke={GOLD} strokeWidth={k ? 1.5 : 3} opacity={k ? 0.35 : 0.5}/>)}</svg>;
const Brand: React.FC<{y?: number; x?: number}> = ({y = 206, x}) => <div style={{position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, textAlign: 'center', fontFamily: 'El Messiri', fontWeight: 700, fontSize: 38, color: GOLD, whiteSpace: 'nowrap'}}>منارة روح</div>;
const Rule: React.FC<{w: number}> = ({w}) => <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, height: 20}}><div style={{width: w, height: 2, background: `linear-gradient(90deg,transparent,${GOLD})`}}/><div style={{width: 11, height: 11, background: GOLD, transform: 'rotate(45deg)'}}/><div style={{width: w, height: 2, background: `linear-gradient(270deg,transparent,${GOLD})`}}/></div>;

export const Film: React.FC = () => {
  useFonts(); const f = useCurrentFrame(), s = f / FPS, T = toneAt(f), l = LINES.find(q => s >= q.t0 && s < q.t1), close = ease(cl(s, VOICE_END + 0.7, VOICE_END + 1.7));
  return <AbsoluteFill style={{background: T.sky[0]}}><Bg T={T}/><AbsoluteFill><Mirrors f={f} w={1080} h={1920}/></AbsoluteFill><Finish/><Arch/><Brand/>
    {l && (() => {const out = 1 - cl(s, l.t1 - 0.13, l.t1), first = l.t0 === 0; return <div style={{position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', opacity: out}}>
      <div style={{direction: 'rtl', fontFamily: 'Amiri', fontWeight: 700, lineHeight: '170px', height: 170, whiteSpace: 'nowrap', textShadow: '0 4px 26px rgba(0,0,0,.55)'}}>{l.w.map((w, i) => {const a = wordAt(l, i), k = first && i < 1 ? 1 : ease(cl(s, a - 0.1, a + 0.2)), g = i === l.key; return <span key={i} style={{display: 'inline-block', margin: '0 11px', fontSize: g ? 118 : 86, color: g ? GOLD : CREAM, opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: k < 1 ? `blur(${(1 - k) * 7}px)` : 'none'}}>{w}</span>;})}</div>
      <div style={{direction: 'ltr', fontFamily: 'Tajawal', fontWeight: 500, fontSize: 36, color: CREAM, opacity: 0.82 * (first ? 1 : cl(s, l.t0 + 0.1, l.t0 + 0.4)), textShadow: '0 2px 14px rgba(0,0,0,.6)', whiteSpace: 'nowrap', marginTop: 6}}>{l.en}</div></div>;})()}
    {close > 0 && <div style={{position: 'absolute', left: 90, right: 90, top: 1330, textAlign: 'center', direction: 'rtl', opacity: close, transform: `translateY(${(1 - close) * 24}px)`, textShadow: '0 3px 22px rgba(0,0,0,.75)'}}>
      <div style={{fontFamily: 'El Messiri', fontWeight: 700, fontSize: 38, color: CREAM}}>قال رسول الله ﷺ</div>
      <div style={{fontFamily: 'Amiri', fontWeight: 700, fontSize: 60, lineHeight: 1.75, color: GOLD}}>«قَدْ أَفْلَحَ مَنْ أَسْلَمَ، وَرُزِقَ كَفَافًا،<br/>وَقَنَّعَهُ اللهُ بِمَا آتَاهُ»</div><Rule w={150}/>
      <div style={{fontFamily: 'TajawalA', fontWeight: 500, fontSize: 34, color: CREAM, marginTop: 10}}>صحيح مسلم</div></div>}
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('voice.wav')}/>}
  </AbsoluteFill>;
};
const Title: React.FC<{k?: number}> = ({k = 1}) => <div style={{textAlign: 'center', direction: 'rtl', transform: `scale(${k})`, textShadow: '0 5px 30px rgba(0,0,0,.6)'}}>
  <div style={{fontFamily: 'Amiri', fontWeight: 700, fontSize: 104, lineHeight: 1.5, color: CREAM, whiteSpace: 'nowrap'}}>صغيرٌ يشتهي <span style={{color: GOLD}}>الكِبَرا</span></div>
  <div style={{fontFamily: 'Amiri', fontWeight: 700, fontSize: 104, lineHeight: 1.5, color: CREAM, whiteSpace: 'nowrap'}}>وشيخٌ ودَّ لو <span style={{color: GOLD}}>صَغُرا</span></div><Rule w={190}/></div>;
export const Cover: React.FC = () => {useFonts(); const T = toneAt(0); return <AbsoluteFill><Bg T={T}/><AbsoluteFill style={{top: 170}}><Mirrors f={0} w={1080} h={1920} mode="cover"/></AbsoluteFill><Finish/><Arch/><Brand/><div style={{position: 'absolute', left: 0, right: 0, top: 290}}><Title/></div></AbsoluteFill>;};
export const Thumb: React.FC = () => {useFonts(); const T = toneAt(0); return <AbsoluteFill><Bg T={T}/><AbsoluteFill><Mirrors f={0} w={1280} h={720} mode="thumb"/></AbsoluteFill><Finish/><Brand x={50} y={34}/><div style={{position: 'absolute', right: 20, width: 740, top: 180}}><Title k={1.02}/></div></AbsoluteFill>;};
