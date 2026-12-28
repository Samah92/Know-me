import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {World, C} from './World';
import {ROUNDS, MID, PREV_AT, SHARE, CLIPS, FPS} from './timeline';
import {themeAt, Theme, HOOK} from './theme';
import {QS, PREV, LEVEL, TITLE} from './content';

const FONTS: [string, string, string][] = [['El Messiri', '700', 'el-messiri-arabic-700-normal'], ['El MessiriL', '700', 'el-messiri-latin-700-normal'], ['Tajawal', '800', 'tajawal-arabic-800-normal'], ['Tajawal', '500', 'tajawal-arabic-500-normal'], ['Amiri', '700', 'amiri-arabic-700-normal']];
const useFonts = () => {const [h] = useState(() => delayRender('fonts')); useEffect(() => {Promise.all(FONTS.map(([n, w, f]) => new FontFace(n, `url(${staticFile(`fonts/${f}.woff2`)})`, {weight: w}).load().then(x => (document.fonts as any).add(x)))).then(() => continueRender(h));}, [h]);};
const ar = (n: number) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
const cl = (f: number, a: number, b: number, x = 0, y = 1) => interpolate(f, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const sp = (f: number, at: number) => spring({frame: f - at, fps: FPS, config: {damping: 14, stiffness: 140}});
const MES = "'El Messiri','El MessiriL'", TAJ = "Tajawal,'El Messiri'";
const Bg: React.FC<{warm?: number; T: Theme}> = ({warm = 0, T}) => <AbsoluteFill style={{background: `radial-gradient(90% 55% at 50% 40%, rgba(255,236,170,${0.08 + warm * 0.24}), transparent 70%), linear-gradient(180deg,${T.sky[0]} 0%,${T.sky[1]} 28%,${T.sky[2]} 50%,${T.sky[3]} 72%)`}}/>;
const Grain = () => <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.05}}><Img src={staticFile('grain.png')} style={{width: 1, height: 1, opacity: 0}}/></AbsoluteFill>;
const Brand: React.FC<{x?: number; y?: number; c: string}> = ({x = 130, y = 208, c}) => <div style={{position: 'absolute', left: x, top: y, fontFamily: MES, fontWeight: 700, fontSize: 36, color: c, whiteSpace: 'nowrap'}}>منارة روح</div>;

const Lamp: React.FC<{on: number}> = ({on}) => <svg width="62" height="84" viewBox="0 0 62 84" style={{filter: on > 0.05 ? `drop-shadow(0 0 ${18 * on}px rgba(243,207,106,${0.9 * on}))` : 'none'}}>
  <path d="M31 2v10M14 28L31 11l17 17z" stroke={C.gold} strokeWidth="5" fill={C.gold} strokeLinejoin="round"/>
  <path d="M15 30h32l-5 38H20z" fill={on > 0.05 ? `rgb(${86 + 169 * on},${90 + 138 * on},${120 + 18 * on})` : '#565a78'} stroke={C.gold} strokeWidth="4" strokeLinejoin="round"/>
  <path d="M31 31v36" stroke={C.gold} strokeWidth="3"/><rect x="13" y="69" width="36" height="9" rx="3" fill={C.gold}/></svg>;

const RoundUI: React.FC<{n: number}> = ({n}) => {
  const frame = useCurrentFrame(), T = themeAt(frame); const r = ROUNDS[n], q = QS[n]; const last = n === 9;
  const f = frame - r.start + (n === 0 ? 24 : 0), out = last ? 1 : cl(frame, r.end - 7, r.end, 1, 0);
  const qs = sp(f, 2); const rev = !last && frame >= r.reveal; const rv = rev ? sp(frame, r.reveal) : 0;
  const speak = r.count - r.qAt; const optAt = (i: number) => n === 0 ? 26 + i * 7 : r.qAt - r.start + Math.round(speak * 0.35) + i * 9;
  const cd = (frame - r.count) / FPS; const counting = !last && cd >= 0 && !rev;
  const left = Math.max(1, 3 - Math.floor(Math.max(0, cd)));
  const long = q.q.join('').length > 38;
  return <AbsoluteFill style={{direction: 'rtl', opacity: out}}>
    <div style={{position: 'absolute', right: 130, top: 204, fontFamily: MES, fontWeight: 700, fontSize: 40, color: T.text}}><span style={{color: T.acc}}>{ar(n + 1)}</span> / {ar(10)}</div>
    <div style={{position: 'absolute', left: 130, right: 130, top: 268, height: 10, borderRadius: 5, background: T.text + '33'}}><div style={{width: `${(n + cl(f, 0, 12)) * 10}%`, height: '100%', borderRadius: 5, background: T.acc}}/></div>
    <div style={{position: 'absolute', left: 130, right: 130, top: 300, height: 236, background: C.paper, borderRadius: 34, boxShadow: '0 12px 0 rgba(0,0,0,.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '6px 30px 0', transform: `translateY(${(1 - qs) * -60}px) scale(${0.85 + 0.15 * qs})`, opacity: Math.min(1, qs * 1.5)}}>
      <div style={{fontFamily: MES, fontWeight: 700, fontSize: q.q.join('').length > 50 ? 53 : long ? 64 : 70, lineHeight: 1.45, color: T.ink}}>{q.q[0]}<span style={{background: `linear-gradient(${T.pop},${T.pop})`, backgroundSize: `${cl(f, 14, 26, 0, 100)}% 62%`, backgroundPosition: '100% 62%', backgroundRepeat: 'no-repeat', borderRadius: 10, whiteSpace: 'nowrap'}}>{q.q[1]}</span>{q.q[2]}</div>
    </div>
    {q.o.map((o, i) => {const s = sp(f, optAt(i)); if (s < 0.02) return null; const ok = rev && i === q.a, no = rev && i !== q.a;
      return <div key={i} style={{position: 'absolute', left: 170, right: 170, top: 978 + i * 128, height: 110, borderRadius: 30, display: 'flex', alignItems: 'center', background: ok ? T.ok : no ? T.no : C.paper, border: `5px solid ${ok ? T.pop : no ? T.no : C.paper}`, boxShadow: ok ? `0 9px 0 rgba(0,0,0,.3), 0 0 ${50 * rv}px rgba(243,207,106,.75)` : '0 9px 0 rgba(0,0,0,.3)', transform: `translateX(${(1 - s) * (i % 2 ? -200 : 200)}px) scale(${(ok ? 1 + 0.05 * rv : 1) * (0.7 + 0.3 * s)})`}}>
        <div style={{width: 66, height: 66, marginRight: 18, borderRadius: 33, background: ok ? T.pop : T.ink, color: ok ? T.ink : T.pop, fontFamily: MES, fontWeight: 700, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ok ? <svg width="42" height="42" viewBox="0 0 42 42"><path d="M7 22l10 10L35 11" fill="none" stroke={T.ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="50" strokeDashoffset={50 * (1 - cl(frame, r.reveal + 2, r.reveal + 11))}/></svg> : ['أ', 'ب', 'ج'][i]}</div>
        <div style={{flex: 1, textAlign: 'center', paddingLeft: 84, fontFamily: TAJ, fontWeight: 800, fontSize: 58, color: ok ? C.paper : T.ink, whiteSpace: 'nowrap', paddingTop: 8}}>{o}</div>
      </div>;})}
    {n === 0 && frame < r.count && <div style={{position: 'absolute', left: 0, right: 0, top: 1392, textAlign: 'center', opacity: cl(frame, r.count - 7, r.count, 1, 0)}}>
      <span style={{display: 'inline-block', padding: '14px 40px 4px', borderRadius: 44, background: T.ink, color: T.pop, fontFamily: MES, fontWeight: 700, fontSize: 50, lineHeight: 1.4, whiteSpace: 'nowrap', transform: `scale(${1 + 0.02 * Math.sin(frame / 6)})`}}>{LEVEL}: كم ستجيب من ١٠؟</span>
      <div style={{marginTop: 14, fontFamily: TAJ, fontWeight: 800, fontSize: 38, color: C.paper, opacity: cl(frame, 24, 34)}}>وجواب السؤال السابق قبل النهاية</div></div>}
    {counting && <div style={{position: 'absolute', left: 0, right: 0, top: 1396, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: cl(cd, 0, 0.15)}}>
      {[0, 1, 2].map(i => <Lamp key={i} on={cl(cd, i + 0.72, i + 1, 1, 0)}/>)}
      <div style={{width: 70, textAlign: 'center', fontFamily: MES, fontWeight: 700, fontSize: 84, lineHeight: 1, color: T.low, transform: `scale(${1.25 - 0.25 * cl(cd % 1, 0, 0.25)})`}}>{ar(left)}</div></div>}
    {rev && <div style={{position: 'absolute', left: 130, right: 130, top: 1376, height: 160, borderRadius: 28, background: T.box, border: '2px solid rgba(243,207,106,.45)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: cl(frame, r.reveal + 8, r.reveal + 16), transform: `translateY(${cl(frame, r.reveal + 8, r.reveal + 18, 30, 0)}px)`}}>
      <div style={{fontFamily: q.quran ? 'Amiri' : TAJ, fontWeight: q.quran ? 700 : 800, fontSize: q.quran ? 45 : q.proof.length > 40 ? 37 : 40, lineHeight: q.quran ? '88px' : '64px', color: C.paper, whiteSpace: 'nowrap'}}>{q.proof}</div>
      <div style={{fontFamily: TAJ, fontWeight: 500, fontSize: q.src.length > 38 ? 34 : 36, lineHeight: '48px', color: T.pop, whiteSpace: 'nowrap'}}>{q.src}</div></div>}
    {last && <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 556, textAlign: 'center', fontFamily: MES, fontWeight: 700, fontSize: 160, lineHeight: 1, color: T.pop, textShadow: '0 0 40px rgba(243,207,106,.6)', opacity: cl(f, 8, 18), transform: `scale(${1 + 0.05 * Math.sin(f / 9)})`}}>؟</div>
      {frame >= r.aAt - 6 && frame < SHARE - 6 && <div style={{position: 'absolute', left: 130, right: 130, top: 1376, height: 160, borderRadius: 28, background: T.pop, boxShadow: '0 10px 0 rgba(0,0,0,.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: T.ink, transform: `scale(${0.8 + 0.2 * sp(frame, r.aAt - 6)})`}}>
        <div style={{fontFamily: MES, fontWeight: 700, fontSize: 54, lineHeight: 1.4, whiteSpace: 'nowrap'}}>اكتب إجابتك في التعليقات</div>
        <div style={{fontFamily: TAJ, fontWeight: 800, fontSize: 36, whiteSpace: 'nowrap'}}>وكم جمعت من ٩؟ الجواب غدًا</div></div>}
      {frame >= SHARE - 6 && <div style={{position: 'absolute', left: 110, right: 110, top: 1366, height: 190, borderRadius: 30, background: T.pop, boxShadow: '0 10px 0 rgba(0,0,0,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, color: T.ink, transform: `scale(${0.8 + 0.2 * sp(frame, SHARE - 6)})`}}>
        <svg width="96" height="96" viewBox="0 0 96 96" style={{transform: `translateX(${-5 * Math.max(0, Math.sin(frame / 6))}px)`}}><circle cx="48" cy="48" r="48" fill={T.ink}/><path d="M20 47L74 24L60 74L45 57z" fill={T.pop}/><path d="M74 24L45 57" stroke={T.ink} strokeWidth="4"/></svg>
        <div style={{textAlign: 'center'}}><div style={{fontFamily: MES, fontWeight: 700, fontSize: 48, lineHeight: 1.35, whiteSpace: 'nowrap'}}>أرسله لمن يظن أنه<br/>يعرف كل الإجابات</div>
          <div style={{fontFamily: TAJ, fontWeight: 800, fontSize: 34, whiteSpace: 'nowrap'}}>وتابعنا… الجواب غدًا</div></div></div>}
    </>}
  </AbsoluteFill>;
};

const Title: React.FC<{f: number; k?: number}> = ({f, k = 1}) => <div style={{direction: 'rtl', textAlign: 'center', fontFamily: MES, fontWeight: 700, transform: `scale(${k})`}}>
  <div style={{fontSize: 270, lineHeight: 1.05, color: HOOK.acc, textShadow: '0 10px 0 rgba(0,0,0,.3)'}}>١٠</div>
  <div style={{fontSize: 108, lineHeight: 1.35, color: C.paper, textShadow: '0 7px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap'}}>{TITLE}</div>
  <div><span style={{display: 'inline-block', marginTop: 6, padding: '10px 36px 2px', borderRadius: 40, background: HOOK.ink, color: HOOK.acc, fontSize: 50, lineHeight: 1.4, whiteSpace: 'nowrap'}}>{LEVEL}</span></div>
  <div style={{display: 'inline-block', marginTop: 18, padding: '14px 44px 8px', borderRadius: 30, background: C.paper, color: HOOK.ink, fontSize: 68, lineHeight: 1.4, boxShadow: '0 10px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap', transform: `scale(${1 + 0.02 * Math.sin(f / 7)})`}}>كم ستجيب منها؟</div></div>;

const Prev: React.FC = () => {
  const frame = useCurrentFrame(), f = frame - PREV_AT.start, T = themeAt(frame);
  return <AbsoluteFill style={{direction: 'rtl', opacity: cl(frame, PREV_AT.end - 7, PREV_AT.end, 1, 0), textAlign: 'center', fontFamily: MES, fontWeight: 700}}>
    <div style={{position: 'absolute', left: 130, right: 130, top: 290, transform: `scale(${sp(f, 2)})`}}>
      <div style={{display: 'inline-block', background: T.pop, color: T.ink, borderRadius: 30, padding: '12px 40px 4px', fontSize: 56, lineHeight: 1.4, whiteSpace: 'nowrap', boxShadow: '0 9px 0 rgba(0,0,0,.3)'}}>جواب السؤال السابق</div>
      <div style={{marginTop: 22, fontFamily: TAJ, fontWeight: 800, fontSize: 35, whiteSpace: 'nowrap', lineHeight: 1.4, color: C.paper}}>{PREV.q}</div></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 672, fontSize: 88, lineHeight: 1.4, color: T.pop, whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(243,207,106,.6)', opacity: cl(f, 34, 42), transform: `scale(${0.7 + 0.3 * sp(f, 34)})`}}>{PREV.a}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1010, fontFamily: TAJ, fontSize: PREV.src.length > 24 ? 34 : 44, color: C.paper, opacity: cl(f, 46, 56)}}>{PREV.src}</div>
  </AbsoluteFill>;
};

const Halftime: React.FC = () => {
  const frame = useCurrentFrame(), f = frame - MID.start, T = themeAt(frame); const s = (a: number) => sp(f, a);
  const pick = f > 44 ? 3 : -1; // sample score being tapped and typed
  return <AbsoluteFill style={{direction: 'rtl', opacity: cl(frame, MID.end - 7, MID.end, 1, 0), fontFamily: MES, fontWeight: 700, textAlign: 'center'}}>
    <div style={{position: 'absolute', left: 130, right: 130, top: 700, transform: `scale(${s(3)})`}}>
      <div style={{fontSize: 84, lineHeight: 1.35, color: T.pop, whiteSpace: 'nowrap', textShadow: '0 7px 0 rgba(0,0,0,.3)'}}>وصلت إلى النصف!</div>
      <div style={{fontSize: 66, lineHeight: 1.4, color: C.paper, whiteSpace: 'nowrap', textShadow: '0 6px 0 rgba(0,0,0,.3)'}}>كم إجابة صحيحة لديك؟</div></div>
    <div style={{position: 'absolute', left: 130, right: 130, top: 948, display: 'flex', justifyContent: 'center', gap: 18}}>
      {[0, 1, 2, 3, 4, 5].map(i => {const k = s(6 + i * 3), on = i === pick; return k < 0.02 ? <div key={i} style={{width: 116}}/> : <div key={i} style={{width: 116, height: 116, borderRadius: 58, background: on ? T.pop : C.paper, color: T.ink, fontSize: 68, lineHeight: '128px', boxShadow: on ? '0 9px 0 rgba(0,0,0,.3), 0 0 44px rgba(243,207,106,.8)' : '0 9px 0 rgba(0,0,0,.3)', transform: `scale(${k * (on ? 1 + 0.14 * sp(f, 44) : 1)})`}}>{ar(i)}</div>;})}</div>
    {f >= 18 && <div style={{position: 'absolute', left: 130, right: 130, top: 1112, transform: `scale(${0.8 + 0.2 * s(18)})`, opacity: Math.min(1, s(18))}}>
      <div style={{height: 128, borderRadius: 64, background: T.box, border: `4px solid ${T.pop}`, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 24}}>
        <svg width="64" height="60" viewBox="0 0 64 60"><path d="M10 4h44a7 7 0 017 7v27a7 7 0 01-7 7H30L16 57V45h-6a7 7 0 01-7-7V11a7 7 0 017-7z" fill={T.pop}/>{[19, 32, 45].map((x, i) => <circle key={x} cx={x} cy={25 - 4 * Math.max(0, Math.sin(f / 5 - i))} r="4.5" fill={T.ink}/>)}</svg>
        <div style={{fontSize: 52, lineHeight: 1.3, paddingTop: 8, color: pick < 0 ? T.cloud : C.paper, whiteSpace: 'nowrap'}}>{pick < 0 ? 'اكتب نتيجتك في تعليق' : 'نتيجتي ٣ من ٥'}{f % 24 < 13 && <span style={{color: T.pop, fontWeight: 400}}> |</span>}</div></div>
    </div>}
  </AbsoluteFill>;
};

export const Quiz: React.FC = () => {
  useFonts(); const f = useCurrentFrame(), T = themeAt(f); const mid = f >= MID.start && f < MID.end; const n = ROUNDS.findIndex(r => f >= r.start && f < r.end);
  const warm = n < 0 ? 1 : n === 9 ? 0.6 : cl(f, ROUNDS[n].reveal, ROUNDS[n].reveal + 10) * cl(f, ROUNDS[n].end - 7, ROUNDS[n].end, 1, 0);
  return <AbsoluteFill style={{background: T.sky[0]}}><Bg warm={warm} T={T}/><AbsoluteFill><World frame={f} w={1080} h={1920}/></AbsoluteFill>
    {f >= PREV_AT.start && f < PREV_AT.end ? <Prev/> : mid ? <Halftime/> : <RoundUI n={n}/>}
    <Brand c={T.acc}/><Grain/>
    {!getRemotionEnvironment().isRendering && CLIPS.map(c => <Sequence key={c.id} from={c.at}><Audio src={staticFile(`voice/${c.id}.wav`)}/></Sequence>)}
  </AbsoluteFill>;
};
export const Cover: React.FC = () => {useFonts(); return <AbsoluteFill style={{background: HOOK.sky[0]}}><Bg warm={1} T={HOOK}/><AbsoluteFill><World frame={0} w={1080} h={1920} mode="cover"/></AbsoluteFill><div style={{position: 'absolute', left: 0, right: 0, top: 760}}><Title f={0}/></div><Brand c={HOOK.acc}/><Grain/></AbsoluteFill>;};
export const Thumb: React.FC = () => {useFonts(); return <AbsoluteFill style={{background: HOOK.sky[0]}}><Bg warm={1} T={HOOK}/><AbsoluteFill><World frame={0} w={1280} h={720} mode="thumb"/></AbsoluteFill><div style={{position: 'absolute', right: 40, width: 660, top: 2}}><Title f={0} k={0.9}/></div><Brand x={50} y={34} c={HOOK.acc}/><Grain/></AbsoluteFill>;};
