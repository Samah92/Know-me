// HTML/CSS layers over the 3D canvas: chips, stamps, Quran/hadith cards, roundels, captions, chapter bar, hook text
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FPS, PHR, SH, WORDS, ramp, s2f, sp } from './kit';

export const Chip: React.FC<{ t: number; at: number; until?: number; x: number; y: number; rot?: number; bg?: string; fg?: string; size?: number; children: React.ReactNode }> = ({ t, at, until = 1e9, x, y, rot = -3, bg = C.cream, fg = C.ink, size = 50, children }) => {
  const s = sp(t, at) * (1 - ramp(t, until, until + 8));
  if (s <= 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, background: bg, color: fg, fontFamily: 'El Messiri', fontWeight: 700, fontSize: size, padding: '8px 34px 16px', borderRadius: 14, direction: 'rtl', whiteSpace: 'nowrap', filter: SH }}>
      {children}
    </div>
  );
};

export const Stamp: React.FC<{ t: number; at: number; until?: number; n: string; label: string; y?: number; tag?: string }> = ({ t, at, until = 1e9, n, label, y = 300, tag }) => {
  const s = sp(t, at, 9) * (1 - ramp(t, until, until + 8)); if (s <= 0.02) return null;
  const k = 1 + (1 - Math.min(1, (t - at) / 8)) * 0.6;
  return (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) scale(${s * k}) rotate(-4deg)`, display: 'flex', alignItems: 'center', gap: 22, direction: 'rtl', filter: SH }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, background: C.gold, color: C.ink, fontFamily: 'El Messiri', fontSize: 80, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: 10 }}>{n}</div>
      <div style={{ background: C.cream, color: C.ink, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 64, padding: '6px 36px 18px', borderRadius: 14, whiteSpace: 'nowrap' }}>{label}</div>
      {tag && <div style={{ background: C.accent, color: C.paper, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 40, padding: '4px 22px 12px', borderRadius: 12, whiteSpace: 'nowrap', transform: 'rotate(6deg)' }}>{tag}</div>}
    </div>
  );
};

/** paper card for Quran (Amiri, exact text with tashkeel, ﴿﴾ and [سورة: آية]) or a sourced quote */
export const Card: React.FC<{ t: number; at: number; until?: number; y?: number; text: string; refTxt: string; label?: string; quran?: boolean; size?: number; w?: number }> = ({ t, at, until = 1e9, y = 330, text, refTxt, label, quran = true, size = 66, w = 920 }) => {
  const s = sp(t, at, 14) * (1 - ramp(t, until, until + 8)); if (s <= 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: 540, top: y, width: w, transform: `translate(-50%,-50%) scale(${s}) rotate(${(1 - s) * -4}deg)`, filter: SH }}>
      {label && (
        <div style={{ position: 'absolute', top: -30, right: 40, background: C.gold, color: C.ink, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 32, padding: '2px 22px 8px', borderRadius: 10, direction: 'rtl', whiteSpace: 'nowrap' }}>{label}</div>
      )}
      <div style={{ background: C.cream, border: `5px solid ${C.gold}`, borderRadius: 26, padding: '34px 40px 22px', textAlign: 'center', direction: 'rtl' }}>
        <div style={{ fontFamily: quran ? 'Amiri' : 'El Messiri', fontWeight: 700, fontSize: size, lineHeight: quran ? 1.75 : 1.4, color: C.ink }}>
          {quran ? <><span style={{ color: C.gold }}>﴿</span>{text}<span style={{ color: C.gold }}>﴾</span></> : text}
        </div>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 34, color: C.b1, marginTop: 6 }}>{refTxt}</div>
      </div>
    </div>
  );
};

/** a name in a gold roundel (companions are never drawn) */
export const Roundel: React.FC<{ t: number; at: number; until?: number; x: number; y: number; name: string; sub?: string }> = ({ t, at, until = 1e9, x, y, name, sub }) => {
  const s = sp(t, at, 11) * (1 - ramp(t, until, until + 8)); if (s <= 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, filter: SH, textAlign: 'center' }}>
      <div style={{ width: 300, height: 300, borderRadius: 150, background: C.cream, border: `10px solid ${C.gold}`, boxShadow: `inset 0 0 0 8px ${C.cream}, inset 0 0 0 12px ${C.b3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl' }}>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 60, color: C.ink, lineHeight: 1.2 }}>{name}</div>
      </div>
      {sub && <div style={{ marginTop: 14, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 34, color: C.b3 }}>{sub}</div>}
    </div>
  );
};

export const Scene: React.FC<{ t: number; from: number; to: number; dir: number; children: React.ReactNode }> = ({ t, from, to, dir, children }) => {
  if (t < from - 2 || t > to + 14) return null;
  const inn = sp(t, from - 2, 16), out = ramp(t, to, to + 12);
  const x = (1 - inn) * 1100 * dir - out * 1150 * dir;
  return <AbsoluteFill style={{ transform: `translateX(${x}px) rotate(${(1 - inn) * 3 * dir}deg)`, opacity: 1 - out * 0.4 }}>{children}</AbsoluteFill>;
};

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const ms = (t / FPS) * 1000;
  let pi = -1;
  for (let i = 0; i < PHR.length; i++) if (ms >= PHR[i].start * 1000 - 150 && ms <= PHR[i].end * 1000 + 350) pi = i;
  if (pi < 0) return null;
  const p = PHR[pi];
  const o = ramp(t, s2f(p.start) - 5, s2f(p.start)) * (1 - ramp(t, s2f(p.end) + 6, s2f(p.end) + 10));
  const ws = WORDS.filter((w) => w.phrase === pi);
  const long = ws.length > 9;
  return (
    <div style={{ position: 'absolute', left: 56, right: 56, top: 1300, opacity: o }}>
      <div style={{ background: 'rgba(8,24,20,.93)', border: '2px solid rgba(243,207,106,.35)', borderRadius: 26, padding: '24px 34px 20px', filter: SH, textAlign: 'center' }}>
        <div style={{ direction: 'rtl', fontFamily: 'Tajawal', fontWeight: 800, fontSize: long ? 52 : 58, lineHeight: 1.45 }}>
          {ws.map((w, i) => {
            const c = ms >= w.endMs ? C.paper : ms >= w.startMs ? C.goldL : 'rgba(154,168,163,.55)';
            return <span key={i} style={{ display: 'inline-block', color: c, margin: '0 8px' }}>{w.text}</span>;
          })}
        </div>
        <div style={{ fontFamily: 'Tajawal', fontWeight: 500, fontSize: 31, color: C.b3, marginTop: 8, direction: 'ltr', lineHeight: 1.3 }}>{p.en}</div>
      </div>
    </div>
  );
};

/** retention device: where we are in the talk */
const CH = ['الطعام', 'الماء', 'المرض', 'المعيّة', 'الصبر', 'العاريّة'];
export const ChapterBar: React.FC<{ t: number; idx: number; o: number }> = ({ t, idx, o }) => (
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 12, direction: 'rtl', opacity: o }}>
      {CH.map((c, i) => {
        const on = i === idx, done = i < idx;
        return (
          <div key={c} style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 28, padding: '2px 18px 8px', borderRadius: 30, whiteSpace: 'nowrap',
            background: on ? C.gold : done ? 'rgba(143,201,176,.22)' : 'rgba(8,24,20,.6)', color: on ? C.ink : done ? C.b3 : 'rgba(154,168,163,.8)',
            border: on ? 'none' : '1.5px solid rgba(143,201,176,.25)', transform: `scale(${on ? 1.08 + Math.max(0, Math.sin(t / 6)) * 0.02 : 1})` }}>
            {c}
          </div>
        );
      })}
    </div>
  )
);

/** hook text (frame 0 and the last frames) */
export const HookText: React.FC<{ o: number }> = ({ o }) => (
  o <= 0.001 ? null : (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: 'absolute', top: 210, width: '100%', textAlign: 'center', direction: 'rtl', filter: SH }}>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 64, color: C.goldL }}>سيقولها اللهُ لعبدٍ يوم القيامة</div>
        <div style={{ marginTop: 26 }}>
          <span style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 168, lineHeight: 1.1, color: C.accent, background: C.cream, borderRadius: 26, padding: '0 40px 26px', display: 'inline-block' }}>«مَرِضْتُ</span>
        </div>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 132, color: C.paper, lineHeight: 1.2, marginTop: 10 }}>فلم تَعُدْني»</div>
      </div>
      <div style={{ position: 'absolute', top: 1440, width: '100%', textAlign: 'center', direction: 'rtl' }}>
        <span style={{ fontFamily: 'Tajawal', fontWeight: 800, fontSize: 60, color: C.ink, background: C.gold, padding: '12px 44px 22px', borderRadius: 18, filter: SH, display: 'inline-block' }}>
          ٣ عتابات… والثالثة أعجبها
        </span>
        <div style={{ fontFamily: 'Tajawal', fontWeight: 500, fontSize: 36, color: C.b3, marginTop: 26, direction: 'ltr' }}>“I was ill, and you did not visit Me.”</div>
      </div>
    </AbsoluteFill>
  )
);
