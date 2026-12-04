import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, interpolate, spring,
  staticFile, useCurrentFrame,
} from 'remotion';
import cap from '../public/captions.json';

// ───────── Manarat Rouh palette, mapped onto viral-explainer-look roles (night version) ─────────
// dark base = deep ink · off-white = paper · cool carrier = emerald blocks · accents = gold (+ red, scarce)
const C = {
  night0: '#0c201c', night1: '#132f29', ink: '#183b33', paper: '#fffaf0', cream: '#fbf5e6',
  accent: '#b83b32', gold: '#d9a520', goldL: '#f3cf6a',
  b1: '#2f8f6f', b2: '#e0b84f', b3: '#8fc9b0', b4: '#f1e2b6', b5: '#5aa58a', b6: '#c9dcc0',
  grey: '#9aa8a3', greyD: '#6f7d78', hill1: '#1d4a3f', hill2: '#25604f',
};
const FPS = 30;
const SH = 'drop-shadow(0 9px 0 rgba(0,0,0,.28))';
const SHs = 'drop-shadow(0 5px 0 rgba(0,0,0,.25))';

// ───────── helpers ─────────
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const sp = (t: number, at: number, damping = 13) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping, stiffness: 120 } }));
const rnd = (i: number) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
const mix = (a: string, b: string, k: number) => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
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
const ar = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const s2f = (s: number) => Math.round(s * FPS);

// ───────── fonts ─────────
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
      document.fonts.load("700 40px 'El Messiri'", 'غفلة'), document.fonts.load("800 40px 'Tajawal'", 'غفلة'),
      document.fonts.load("500 40px 'Tajawal'", 'abc'), document.fonts.load("700 40px 'Amiri'", 'قل'),
    ]).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ───────── reusable art (SVG) ─────────
const Glow: React.FC<{ x: number; y: number; r: number; o: number; c?: string; id: string }> = ({ x, y, r, o, c = C.goldL, id }) => (
  <g opacity={o}>
    <defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity=".75" /><stop offset=".45" stopColor={c} stopOpacity=".22" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);
const Rays: React.FC<{ x: number; y: number; r: number; o: number; t: number; n?: number }> = ({ x, y, r, o, t, n = 14 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${t * 0.25})`}>
    {Array.from({ length: n }).map((_, i) => (
      <path key={i} d={`M -9 ${-r * 0.55} L 0 ${-r} L 9 ${-r * 0.55} Z`} fill={C.goldL} transform={`rotate(${(360 / n) * i})`} />
    ))}
  </g>
);
const Sparkle: React.FC<{ x: number; y: number; s: number; o?: number; c?: string }> = ({ x, y, s, o = 1, c = C.goldL }) => (
  <path opacity={o} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -30 C4 -6 6 -4 30 0 C6 4 4 6 0 30 C-4 6 -6 4 -30 0 C-6 -4 -4 -6 0 -30Z" fill={c} />
);
const HEART = 'M0 60 C-80 0 -110 -40 -80 -80 C-55 -112 -15 -100 0 -66 C15 -100 55 -112 80 -80 C110 -40 80 0 0 60Z';
const Heart: React.FC<{ x: number; y: number; s: number; lit: number; beat?: number }> = ({ x, y, s, lit, beat = 0 }) => {
  const k = 1 + beat * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} style={{ filter: SH }}>
      <path d={HEART} fill={mix(C.greyD, C.accent, lit)} />
      <path d={HEART} fill={mix(C.grey, C.gold, lit)} transform="translate(0 -6) scale(.86)" />
      <ellipse cx={-42} cy={-62} rx={16} ry={10} fill={C.paper} opacity={0.35 + lit * 0.3} transform="rotate(-30 -42 -62)" />
    </g>
  );
};
const Beads: React.FC<{ x: number; y: number; r: number; n: number; active: number; o?: number }> = ({ x, y, r, n, active, o = 1 }) => (
  <g opacity={o} style={{ filter: SHs }}>
    <circle cx={x} cy={y} r={r} fill="none" stroke={C.b4} strokeWidth={3} opacity={0.5} />
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const on = i < active;
      return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r} r={15} fill={on ? C.gold : C.b5} />;
    })}
    <path d={`M ${x - 14} ${y + r + 10} L ${x + 14} ${y + r + 10} L ${x + 8} ${y + r + 60} L ${x - 8} ${y + r + 60} Z`} fill={C.b1} />
  </g>
);
const Sun: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: SHs }}>
    <Rays x={0} y={0} r={120} o={0.9} t={t} n={12} />
    <circle r={70} fill={C.b2} /><circle r={52} fill={C.goldL} />
  </g>
);
const Moon: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: SHs }}>
    <path d="M30 -70 A75 75 0 1 0 30 70 A58 58 0 1 1 30 -70Z" fill={C.b4} />
    <Sparkle x={70} y={-40} s={0.5} c={C.goldL} />
  </g>
);
const Dome: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: SH }}>
    <rect x={-150} y={0} width={300} height={150} fill={C.b1} />
    <path d="M-110 0 C-110 -110 110 -110 110 0Z" fill={C.b5} />
    <rect x={-4} y={-120} width={8} height={30} fill={C.gold} />
    <path d="M8 -150 A16 16 0 1 0 8 -122 A12 12 0 1 1 8 -150Z" fill={C.gold} />
    <rect x={190} y={-140} width={36} height={290} fill={C.b5} /><path d="M184 -140 L208 -190 L232 -140Z" fill={C.b1} />
    <path d="M-35 150 L-35 70 A35 35 0 0 1 35 70 L35 150Z" fill={C.ink} />
  </g>
);
const Book: React.FC<{ x: number; y: number; s: number; open: number }> = ({ x, y, s, open }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: SH }}>
    <path d={`M0 0 L${-200 * open - 20} ${-20 * open} L${-200 * open - 20} ${180 - 20 * open} L0 180Z`} fill={C.cream} />
    <path d="M0 0 L220 -20 L220 160 L0 180Z" fill={C.paper} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <rect x={30} y={20 + i * 28} width={160 - (i % 2) * 40} height={9} rx={4} fill={C.b3} />
        <rect x={-200 * open + 10} y={20 + i * 28} width={(150 - (i % 3) * 30) * open} height={9} rx={4} fill={C.b3} opacity={open} />
      </g>
    ))}
    <rect x={-4} y={-6} width={8} height={192} fill={C.b1} />
  </g>
);
const Laptop: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: SH }}>
    <rect x={-160} y={-200} width={320} height={210} rx={14} fill={C.ink} stroke={C.b5} strokeWidth={10} />
    <rect x={-130} y={-170} width={260} height={18} rx={9} fill={C.b1} />
    {[0, 1, 2].map((i) => <rect key={i} x={-130} y={-135 + i * 38} width={(200 - i * 40) * ramp(t, i * 8, i * 8 + 14)} height={14} rx={7} fill={C.goldL} opacity={0.85} />)}
    <path d="M-200 14 L200 14 L180 44 L-180 44Z" fill={C.b5} />
  </g>
);
const Gear: React.FC<{ x: number; y: number; r: number; rot: number; c: string }> = ({ x, y, r, rot, c }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} style={{ filter: SH }}>
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={-r * 0.16} y={-r * 1.22} width={r * 0.32} height={r * 0.4} rx={4} fill={c} transform={`rotate(${i * 36})`} />)}
    <circle r={r} fill={c} /><circle r={r * 0.38} fill={C.night1} />
  </g>
);
const Cloud: React.FC<{ x: number; y: number; s: number; o: number; c?: string }> = ({ x, y, s, o, c = C.cream }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: SH }}>
    <path d="M-200 60 C-260 60 -260 -20 -200 -20 C-210 -90 -110 -110 -80 -60 C-60 -130 60 -130 80 -60 C120 -110 220 -80 200 -20 C260 -20 260 60 200 60Z" fill={c} />
  </g>
);
const Breakfast: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={95} ry={38} fill={C.b6} /><ellipse cx={0} cy={-4} rx={72} ry={27} fill={C.paper} />
    <ellipse cx={-10} cy={-6} rx={40} ry={18} fill={C.paper} stroke={C.b4} strokeWidth={4} /><circle cx={-10} cy={-8} r={12} fill={C.b2} />
    <rect x={95} y={-60} width={60} height={62} rx={8} fill={C.b1} /><path d="M155 -45 C185 -45 185 -10 155 -10" fill="none" stroke={C.b1} strokeWidth={9} />
    {[0, 1].map((i) => <path key={i} d={`M${112 + i * 22} -72 C${102 + i * 22} -90 ${124 + i * 22} -98 ${114 + i * 22} -118`} fill="none" stroke={C.b4} strokeWidth={6} strokeLinecap="round" />)}
  </g>
);
const Chairs: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={-30} width={100} height={14} rx={5} fill={C.b2} /><rect x={-6} y={-16} width={12} height={60} fill={C.b2} />
    <rect x={-40} y={40} width={80} height={8} rx={4} fill={C.b2} />
    {[-1, 1].map((d) => (
      <g key={d} transform={`translate(${d * 105} 0) scale(${d} 1)`}>
        <rect x={-30} y={0} width={60} height={12} rx={4} fill={C.b1} /><rect x={-30} y={12} width={8} height={36} fill={C.b1} /><rect x={22} y={12} width={8} height={36} fill={C.b1} />
        <rect x={22} y={-70} width={10} height={72} rx={4} fill={C.b1} />
      </g>
    ))}
  </g>
);
const Knot: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t / 6) * 6})`}>
    <path d="M-80 0 C-60 -70 40 -70 30 0 C20 60 -60 50 -40 -10 C-20 -60 70 -50 80 10 C90 60 10 70 0 20 C-10 -20 60 -40 90 -30" fill="none" stroke={C.accent} strokeWidth={13} strokeLinecap="round" />
  </g>
);

// ───────── world ─────────
const World: React.FC<{ t: number; warm: number }> = ({ t, warm }) => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(C.night0, '#16302b', warm)} /><stop offset=".65" stopColor={mix(C.night1, '#2a4a3c', warm)} /><stop offset="1" stopColor={mix(C.ink, '#3a5a44', warm)} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#sky)" />
      {Array.from({ length: 46 }).map((_, i) => (
        <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 1150} r={1.5 + rnd(i + 7) * 3} fill={C.goldL} opacity={0.25 + 0.45 * Math.abs(Math.sin(t / 25 + i))} />
      ))}
      <Moon x={880} y={250} s={0.7} />
      {[0, 1].map((i) => <Cloud key={i} x={((t * (0.35 + i * 0.2) + i * 600) % 1500) - 200} y={420 + i * 230} s={0.45 - i * 0.1} o={0.10} c={C.b3} />)}
      <path d={`M0 ${1500 - Math.sin(t / 90) * 8} C 300 1380 600 1520 1080 1400 L1080 1920 L0 1920Z`} fill={C.hill1} />
      <path d={`M0 1640 C 360 1560 720 1700 1080 1600 L1080 1920 L0 1920Z`} fill={C.hill2} style={{ filter: SH }} />
    </svg>
  </AbsoluteFill>
);

// ───────── scene wrapper / chip ─────────
const Scene: React.FC<{ t: number; from: number; to: number; dir: number; children: React.ReactNode }> = ({ t, from, to, dir, children }) => {
  if (t < from - 2 || t > to + 14) return null;
  const inn = sp(t, from - 2, 16), out = ramp(t, to, to + 12);
  const x = (1 - inn) * 1100 * dir - out * 1150 * dir;
  return <AbsoluteFill style={{ transform: `translateX(${x}px) rotate(${(1 - inn) * 3 * dir}deg)`, opacity: 1 - out * 0.4 }}>{children}</AbsoluteFill>;
};
const Chip: React.FC<{ t: number; at: number; until?: number; x: number; y: number; rot?: number; bg?: string; fg?: string; size?: number; children: React.ReactNode }> = ({ t, at, until = 1e9, x, y, rot = -3, bg = C.cream, fg = C.ink, size = 50, children }) => {
  const s = sp(t, at) * (1 - ramp(t, until, until + 8));
  if (s <= 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, background: bg, color: fg, fontFamily: 'El Messiri', fontWeight: 700, fontSize: size, padding: '10px 34px 16px', borderRadius: 14, direction: 'rtl', whiteSpace: 'nowrap', filter: SH }}>
      {children}
    </div>
  );
};
const Stamp: React.FC<{ t: number; at: number; n: string; label: string; y?: number }> = ({ t, at, n, label, y = 380 }) => {
  const s = sp(t, at, 9); if (s <= 0.02) return null;
  const k = 1 + (1 - Math.min(1, (t - at) / 8)) * 0.6;
  return (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) scale(${s * k}) rotate(-4deg)`, display: 'flex', alignItems: 'center', gap: 22, direction: 'rtl', filter: SH }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, background: C.gold, color: C.ink, fontFamily: 'El Messiri', fontSize: 80, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: 10 }}>{n}</div>
      <div style={{ background: C.cream, color: C.ink, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 64, padding: '8px 36px 18px', borderRadius: 14, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

// ───────── captions ─────────
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const ms = (t / FPS) * 1000;
  let pi = -1;
  for (let i = 0; i < PHR.length; i++) if (ms >= PHR[i].start * 1000 - 150 && ms <= PHR[i].end * 1000 + 350) pi = i;
  if (pi < 0) return null;
  const p = PHR[pi];
  const o = ramp(t, s2f(p.start) - 5, s2f(p.start)) * (1 - ramp(t, s2f(p.end) + 6, s2f(p.end) + 10));
  const ws = WORDS.filter((w) => w.phrase === pi);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1290, opacity: o }}>
      <div style={{ display: 'inline-block', position: 'absolute', top: -46, right: 30, background: p.spk === 'q' ? C.b5 : C.gold, color: C.ink, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 30, padding: '2px 22px 8px', borderRadius: 10 }}>
        {p.spk === 'q' ? 'السؤال' : 'الجواب'}
      </div>
      <div style={{ background: 'rgba(8,24,20,.93)', border: `2px solid rgba(243,207,106,.35)`, borderRadius: 26, padding: '26px 36px 22px', filter: SH, textAlign: 'center' }}>
        <div style={{ direction: 'rtl', fontFamily: 'Tajawal', fontWeight: 800, fontSize: 58, lineHeight: 1.45 }}>
          {ws.map((w, i) => {
            const c = ms >= w.endMs ? C.paper : ms >= w.startMs ? C.goldL : 'rgba(154,168,163,.55)';
            return <span key={i} style={{ display: 'inline-block', color: c, margin: '0 9px' }}>{w.text}</span>;
          })}
        </div>
        <div style={{ fontFamily: 'Tajawal', fontWeight: 500, fontSize: 32, color: C.b3, marginTop: 10, direction: 'ltr' }}>{p.en}</div>
      </div>
    </div>
  );
};

// ───────── hook (frame 0 and the end) ─────────
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const endAt = s2f(72.9);
  const o = Math.max(1 - ramp(t, 6, 22), ramp(t, endAt, s2f(73.5)));
  if (o <= 0.001) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, #173a32, ${C.night0} 70%)` }} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Glow x={540} y={1020} r={330} o={0.9} id="hg" />
        <Rays x={540} y={1020} r={260} o={0.5} t={0} n={16} />
        <Heart x={540} y={1050} s={1.6} lit={0.55} />
        <Beads x={540} y={1020} r={210} n={33} active={11} o={0.95} />
      </svg>
      <div style={{ position: 'absolute', top: 330, width: '100%', textAlign: 'center', direction: 'rtl', filter: SH }}>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 150, color: C.paper, lineHeight: 1.15 }}>
          <span style={{ color: C.accent, background: C.cream, borderRadius: 24, padding: '0 30px 18px' }}>غفلة</span> القلب
        </div>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 104, color: C.goldL, marginTop: 24 }}>أثناء الذكر</div>
      </div>
      <div style={{ position: 'absolute', top: 1360, width: '100%', textAlign: 'center', direction: 'rtl' }}>
        <span style={{ fontFamily: 'Tajawal', fontWeight: 800, fontSize: 62, color: C.ink, background: C.gold, padding: '12px 44px 22px', borderRadius: 18, filter: SH, display: 'inline-block' }}>
          ٣ خطوات ليحضر قلبك مع لسانك
        </span>
      </div>
    </AbsoluteFill>
  );
};

// ───────── the video ─────────
export const Video: React.FC = () => {
  useFonts();
  const t = useCurrentFrame();

  // beats (all tied to spoken words)
  const B = {
    ghafla: wt('غفلة'), sabah: wt('الصباح'), masa: wt('والمساء'), salah: wt('الصلاة'), istihdar: wt('استحضار'),
    yaud: wt('ويعد'), azam: wt('عظم'), hayba: wt('هيبتها'), muaw: wt('المعوذتين'), aya: wt('بالآية'), dhihn: wt('ذهنه'),
    jamil: wt('جميل'), sabah2: wt('الصباح', 2), masa2: wt('والمساء', 2),
    ansah: wt('أنصح'), sharh: wt('شرحا'), net: wt('النت'), net2: wt('النت', 2), maani: wt('معاني'), wahid: wt('واحد'),
    ithnain: wt('اثنين'), tastahdir: wt('تستحضر'), qiraa: wt('قراءة'),
    thalatha: wt('ثلاثة'), murattab: wt('مرتب'), tukhalif: wt('تخالف'),
    mech: wt('الميكانيكي'), yaquluha: wt('يقولها'), haqiqi: wt('الحقيقي'), futur: wt('الفطار'),
    jalsa: wt('لجلسة'), mushkila: wt('مشكلة'), lisan: wt('لسانك'), nuss: wt('لنص'), akhir: wt('آخرها'),
    taghayyar: wt('تغير'), surAa: wt('بسرعة'), tajdhib: wt('تجذبه'), ashya: wt('الأشياء'),
  };
  const sc = {
    A: [s2f(0.4), s2f(11.9)], B: [s2f(11.9), s2f(20.62)], C: [s2f(20.62), s2f(24.3)], D: [s2f(24.3), s2f(36.1)],
    E: [s2f(36.1), s2f(41.95)], F: [s2f(41.95), s2f(48.3)], G: [s2f(48.3), s2f(55.8)], H: [s2f(55.8), s2f(66.45)], I: [s2f(66.45), s2f(80)],
  };
  // lighting by meaning: warmer when the heart is present
  const warm = Math.max(ramp(t, B.istihdar, B.istihdar + 20) * (1 - ramp(t, B.yaud, B.yaud + 15)) * 0.5,
    ramp(t, B.tastahdir, B.tastahdir + 25) * (1 - ramp(t, sc.F[1], sc.F[1] + 15)) * 0.6,
    ramp(t, B.taghayyar, B.tajdhib + 20));
  const beat = Math.max(0, Math.sin(t / 4)) * 0.5;

  return (
    <AbsoluteFill style={{ background: C.night0 }}>
      <style>{fontCss}</style>
      <World t={t} warm={warm} />

      {/* A — the question: heedless heart, morning/evening, after prayer */}
      <Scene t={t} from={sc.A[0]} to={sc.A[1]} dir={1}>
        <svg width={1080} height={1920}>
          <Glow x={540} y={760} r={320} o={ramp(t, B.istihdar, B.istihdar + 15)} id="ga" />
          <Heart x={540} y={780} s={1.5 * sp(t, sc.A[0] + 6)} lit={ramp(t, B.istihdar, B.istihdar + 15)} beat={ramp(t, B.istihdar, B.istihdar + 15) * beat} />
          {/* fog of heedlessness */}
          {[0, 1, 2].map((i) => (
            <Cloud key={i} x={380 + i * 160 + Math.sin(t / 20 + i) * 20} y={700 + (i % 2) * 120} s={0.45} c={C.grey}
              o={ramp(t, B.ghafla, B.ghafla + 12) * (1 - ramp(t, B.istihdar, B.istihdar + 12)) * 0.75} />
          ))}
          <g opacity={sp(t, B.sabah)}><Sun x={210} y={460} s={0.75 * sp(t, B.sabah)} t={t} /></g>
          <g opacity={sp(t, B.masa)}><Moon x={870} y={470} s={sp(t, B.masa)} /></g>
          <g opacity={sp(t, B.salah)}><Dome x={540} y={1060} s={0.55 * sp(t, B.salah)} /></g>
        </svg>
        <Chip t={t} at={sc.A[0] + 8} x={540} y={300} rot={-2} bg={C.b5}>سؤال</Chip>
        <Chip t={t} at={B.ghafla + 4} until={B.istihdar - 6} x={540} y={1015} rot={3} bg={C.cream} fg={C.accent}>قلبٌ غافل</Chip>
        <Chip t={t} at={B.istihdar + 6} x={540} y={1015} rot={-3} bg={C.gold}>قلبٌ حاضر</Chip>
      </Scene>

      {/* B — saying & counting without noticing; the two Mu'awwidhat */}
      <Scene t={t} from={sc.B[0]} to={sc.B[1]} dir={-1}>
        <svg width={1080} height={1920}>
          <Glow x={540} y={640} r={340} o={ramp(t, B.azam, B.azam + 12) * 0.9} id="gb" />
          <Rays x={540} y={640} r={300} o={ramp(t, B.azam, B.azam + 12) * (1 - ramp(t, B.muaw, B.muaw + 10)) * 0.6} t={t} />
          <g opacity={1 - ramp(t, B.muaw - 4, B.muaw + 6)}>
            <Beads x={540} y={640} r={220} n={33} active={Math.min(33, Math.floor(Math.max(0, t - B.yaud) / 2.2))} />
            <Heart x={540} y={660} s={0.95} lit={ramp(t, B.azam, B.azam + 14) * 0.8} />
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 540, top: 1000, transform: `translate(-50%,-50%) scale(${sp(t, B.yaud)})`, opacity: 1 - ramp(t, B.muaw - 4, B.muaw + 6), fontFamily: 'El Messiri', fontWeight: 700, fontSize: 90, color: C.goldL, filter: SH }}>
          {ar(Math.min(33, Math.floor(Math.max(0, t - B.yaud) / 2.2)))} / ٣٣
        </div>
        <Chip t={t} at={B.azam + 2} until={B.muaw - 6} x={330} y={330} rot={-5} bg={C.gold}>عِظَمها</Chip>
        <Chip t={t} at={B.hayba + 2} until={B.muaw - 6} x={760} y={380} rot={4} bg={C.cream}>هيبتها</Chip>
        {/* Quran cards */}
        {[{ v: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', r: 'الفلق: ١', y: 560, at: B.muaw + 4, rot: -2 }, { v: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', r: 'الناس: ١', y: 860, at: B.muaw + 12, rot: 2 }].map((q, i) => sp(t, q.at) < 0.02 ? null : (
          <div key={i} style={{ position: 'absolute', left: 540, top: q.y, transform: `translate(-50%,-50%) scale(${sp(t, q.at)}) rotate(${q.rot}deg)`, background: C.paper, borderRadius: 22, padding: '28px 54px 22px', textAlign: 'center', filter: SH, border: `6px solid ${C.b2}` }}>
            <div style={{ fontFamily: 'Amiri', fontWeight: 700, fontSize: 78, color: C.ink, direction: 'rtl', whiteSpace: 'nowrap' }}>﴿{q.v}﴾</div>
            <div style={{ fontFamily: 'Tajawal', fontWeight: 500, fontSize: 32, color: C.b1, direction: 'rtl' }}>[{q.r}]</div>
          </div>
        ))}
        <Chip t={t} at={B.dhihn} x={540} y={1110} rot={-2} bg={C.gold}>حاضرٌ في الذهن</Chip>
      </Scene>

      {/* C — "a beautiful question" — morning & evening adhkar */}
      <Scene t={t} from={sc.C[0]} to={sc.C[1]} dir={1}>
        <svg width={1080} height={1920}>
          {Array.from({ length: 10 }).map((_, i) => {
            const k = sp(t, B.jamil - 4 + i * 2);
            return <Sparkle key={i} x={180 + rnd(i + 3) * 720} y={420 + rnd(i + 11) * 280 - k * 60} s={0.5 + rnd(i) * 0.7} o={k * (1 - ramp(t, sc.C[1] - 20, sc.C[1]))} />;
          })}
          <path d="M140 1080 A400 400 0 0 1 940 1080" fill="none" stroke={C.b4} strokeWidth={6} strokeDasharray="4 22" strokeLinecap="round" opacity={sp(t, B.sabah2) * 0.8} />
          <g opacity={sp(t, B.sabah2)}><Sun x={260} y={820} s={sp(t, B.sabah2) * 0.9} t={t} /></g>
          <g opacity={sp(t, B.masa2)}><Moon x={820} y={820} s={sp(t, B.masa2) * 1.2} /></g>
        </svg>
        <Chip t={t} at={sc.C[0] + 4} x={540} y={440} rot={-3} bg={C.gold} size={72}>سؤالٌ جميل</Chip>
        <Chip t={t} at={B.sabah2 + 4} x={540} y={1060} rot={2} bg={C.cream}>أذكار الصباح والمساء</Chip>
      </Scene>

      {/* D — advice #1: read an explanation, understand the meanings */}
      <Scene t={t} from={sc.D[0]} to={sc.D[1]} dir={-1}>
        <svg width={1080} height={1920}>
          <Glow x={540} y={760} r={300} o={ramp(t, B.maani, B.maani + 15)} id="gd" />
          <g opacity={1 - ramp(t, B.net - 6, B.net + 4)}><Book x={540} y={680} s={1.5 * sp(t, B.sharh - 6)} open={ramp(t, B.sharh, B.sharh + 18)} /></g>
          <g opacity={ramp(t, B.net - 4, B.net + 6) * (1 - ramp(t, B.maani - 6, B.maani + 4))}><Laptop x={540} y={900} s={1.3} t={t - B.net} /></g>
          <g opacity={ramp(t, B.maani - 4, B.maani + 6)}>
            <Book x={540} y={700} s={1.4} open={1} />
            {['سبحان', 'الحمد', 'التوكل', 'الحفظ'].map((_, i) => <Sparkle key={i} x={300 + i * 160} y={620 - sp(t, B.maani + i * 5) * 120} s={0.6} o={sp(t, B.maani + i * 5)} />)}
          </g>
        </svg>
        <Chip t={t} at={B.ansah + 2} until={B.wahid - 8} x={540} y={420} rot={-3} bg={C.cream}>اقرأ شرحًا للأذكار</Chip>
        <Chip t={t} at={B.net + 6} until={B.maani - 6} x={540} y={1110} rot={3} bg={C.b5}>ولو من النت</Chip>
        {['معنى', 'معنى', 'معنى'].map((w, i) => (
          <Chip key={i} t={t} at={B.maani + 6 + i * 5} until={B.wahid - 6} x={300 + i * 240} y={1060 - (i % 2) * 40} rot={(i - 1) * 5} bg={C.gold} size={44}>{['فهم', 'تدبّر', 'معاني'][i]}</Chip>
        ))}
        <Stamp t={t} at={B.wahid} n="١" label="افهم المعاني" />
      </Scene>

      {/* E — advice #2: bring the meanings to mind while reciting */}
      <Scene t={t} from={sc.E[0]} to={sc.E[1]} dir={1}>
        <svg width={1080} height={1920}>
          <Glow x={540} y={800} r={360} o={ramp(t, B.tastahdir, B.tastahdir + 20)} id="ge" />
          <Rays x={540} y={800} r={330} o={ramp(t, B.qiraa, B.qiraa + 15) * 0.6} t={t} n={16} />
          <Heart x={540} y={830} s={1.6} lit={ramp(t, B.tastahdir, B.tastahdir + 25)} beat={ramp(t, B.tastahdir, B.tastahdir + 25) * beat} />
          {Array.from({ length: 8 }).map((_, i) => {
            const k = ramp(t, B.tastahdir + i * 4, B.tastahdir + i * 4 + 26);
            const a = (i / 8) * Math.PI * 2 + t / 40;
            const r = 380 * (1 - k);
            return <Sparkle key={i} x={540 + Math.cos(a) * r} y={800 + Math.sin(a) * r} s={0.55} o={(k > 0 ? 1 : 0) * (1 - ramp(k, 0.85, 1))} />;
          })}
        </svg>
        <Stamp t={t} at={B.ithnain} n="٢" label="استحضر المعاني" />
        <Chip t={t} at={B.qiraa + 2} x={540} y={1140} rot={-2} bg={C.cream}>أثناء القراءة</Chip>
      </Scene>

      {/* F — advice #3: change the order */}
      <Scene t={t} from={sc.F[0]} to={sc.F[1]} dir={-1}>
        {(() => {
          const names = ['آية الكرسي', 'المعوذات', 'سيد الاستغفار', 'التسبيح'];
          const order = [2, 0, 3, 1];
          const k = ramp(t, B.tukhalif, B.tukhalif + 20);
          return names.map((n, i) => {
            const y0 = 620 + i * 140, y1 = 620 + order[i] * 140;
            const y = y0 + (y1 - y0) * k;
            const x = 540 + Math.sin(k * Math.PI) * (i % 2 ? 180 : -180);
            const s = sp(t, B.murattab - 4 + i * 4);
            if (s < 0.02) return null;
            return (
              <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${Math.sin(k * Math.PI) * (i % 2 ? 8 : -8)}deg)`, width: 560, background: i === 1 ? C.b2 : C.cream, color: C.ink, borderRadius: 16, padding: '10px 24px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', direction: 'rtl', filter: SH, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 50 }}>
                <span>{n}</span><span style={{ color: C.b1, fontSize: 44 }}>{['١', '٢', '٣', '٤'][k > 0.5 ? order[i] : i]}</span>
              </div>
            );
          });
        })()}
        <Stamp t={t} at={B.thalatha} n="٣" label="غيّر الترتيب" />
      </Scene>

      {/* G — the mechanical mind says them, the real mind is elsewhere */}
      <Scene t={t} from={sc.G[0]} to={sc.G[1]} dir={1}>
        <svg width={1080} height={1920}>
          <Gear x={430} y={780} r={150} rot={t * 3} c={C.greyD} />
          <Gear x={660} y={660} r={95} rot={-t * 4.7 + 18} c={C.grey} />
          <Gear x={650} y={920} r={80} rot={-t * 5.6} c={C.b5} />
          <g opacity={ramp(t, B.yaquluha, B.yaquluha + 10)}>
            {Array.from({ length: 6 }).map((_, i) => {
              const p = ((t - B.yaquluha) * 4 + i * 60) % 360;
              return <circle key={i} cx={130 + p * 2.3} cy={1110} r={16} fill={C.b5} />;
            })}
            <rect x={110} y={1128} width={860} height={14} rx={7} fill={C.greyD} />
          </g>
          <g opacity={sp(t, B.haqiqi)}>
            <circle cx={820} cy={520} r={18} fill={C.cream} /><circle cx={860} cy={470} r={26} fill={C.cream} />
            <Cloud x={820} y={350} s={0.55 * sp(t, B.haqiqi)} o={1} />
            <text x={820} y={372} textAnchor="middle" fontFamily="El Messiri" fontWeight={700} fontSize={70} fill={C.ink}>…؟</text>
          </g>
        </svg>
        <Chip t={t} at={B.mech + 2} x={430} y={420} rot={-4} bg={C.grey}>العقل الميكانيكي</Chip>
        <Chip t={t} at={B.yaquluha + 2} x={540} y={1200} rot={2} bg={C.cream} size={42}>اللسان يقول… والقلب غائب</Chip>
      </Scene>

      {/* H — thoughts: breakfast, a sit-down, a problem; tongue reaches the middle… the end */}
      <Scene t={t} from={sc.H[0]} to={sc.H[1]} dir={-1}>
        <svg width={1080} height={1920}>
          <Cloud x={540} y={620} s={1.55} o={sp(t, sc.H[0] + 2)} c={C.cream} />
          <g opacity={sp(t, B.futur)} transform={`translate(0 ${(1 - sp(t, B.futur)) * 40})`}><Breakfast x={270} y={640} s={1.05} /></g>
          <g opacity={sp(t, B.jalsa)} transform={`translate(0 ${(1 - sp(t, B.jalsa)) * 40})`}><Chairs x={560} y={630} s={1.0} /></g>
          <g opacity={sp(t, B.mushkila)}><Knot x={840} y={620} s={0.8 * sp(t, B.mushkila)} t={t} /></g>
          <Heart x={540} y={1000} s={0.75} lit={0} />
          {[0, 1].map((i) => <Cloud key={i} x={470 + i * 140} y={990 + i * 30} s={0.25} c={C.grey} o={0.6} />)}
          {/* adhkar progress */}
          <g opacity={sp(t, B.lisan)}>
            <rect x={140} y={1150} width={800} height={46} rx={23} fill={C.night0} stroke={C.b5} strokeWidth={4} />
            <rect x={146} y={1156} width={788 * Math.max(0.05, 0.5 * ramp(t, B.lisan, B.nuss + 6) + 0.5 * ramp(t, B.akhir, B.akhir + 14))} height={34} rx={17} fill={C.b5} />
            <line x1={540} y1={1140} x2={540} y2={1206} stroke={C.b4} strokeWidth={4} opacity={sp(t, B.nuss)} />
          </g>
        </svg>
        <Chip t={t} at={B.futur + 6} x={270} y={480} rot={-6} bg={C.b2} size={40}>الفطار</Chip>
        <Chip t={t} at={B.jalsa + 6} x={560} y={470} rot={4} bg={C.b3} size={40}>جلسة</Chip>
        <Chip t={t} at={B.mushkila + 6} x={840} y={470} rot={-4} bg={C.cream} fg={C.accent} size={40}>مشكلة</Chip>
        <Chip t={t} at={B.nuss} until={B.akhir - 4} x={540} y={1100} rot={-2} bg={C.cream} size={40}>نصّ الأذكار…</Chip>
        <Chip t={t} at={B.akhir} x={540} y={1100} rot={2} bg={C.grey} size={40}>انتهت… والقلب لم يحضر</Chip>
      </Scene>

      {/* I — change the order: the mind is pulled back, the heart lights up */}
      <Scene t={t} from={sc.I[0]} to={sc.I[1]} dir={1}>
        {(() => {
          const pull = ramp(t, B.tajdhib - 10, B.tajdhib + 30);
          const lit = ramp(t, B.surAa, B.ashya + 10);
          return (
            <>
              <svg width={1080} height={1920}>
                <Glow x={540} y={860} r={420} o={lit} id="gi" />
                <Rays x={540} y={860} r={380} o={lit * 0.7} t={t} n={18} />
                {[{ x: 200, y: 420 }, { x: 540, y: 330 }, { x: 880, y: 420 }].map((p, i) => {
                  const x = p.x + (540 - p.x) * pull, y = p.y + (860 - p.y) * pull;
                  return (
                    <g key={i}>
                      <line x1={540} y1={860} x2={x} y2={y} stroke={C.goldL} strokeWidth={5} strokeDasharray="10 12" opacity={sp(t, B.surAa + i * 4) * (1 - pull)} />
                      <g opacity={sp(t, sc.I[0] + 4 + i * 3) * (1 - ramp(pull, 0.8, 1))}><Cloud x={x} y={y} s={0.4 * (1 - pull * 0.6)} c={C.grey} o={1} /></g>
                    </g>
                  );
                })}
                <Heart x={540} y={880} s={1.7} lit={lit} beat={lit * beat} />
                {Array.from({ length: 9 }).map((_, i) => {
                  const k = sp(t, B.ashya - 20 + i * 3);
                  return <Sparkle key={i} x={300 + rnd(i + 40) * 480} y={900 - k * (240 + rnd(i) * 200)} s={0.4 + rnd(i + 2) * 0.5} o={k * (1 - ramp(t, s2f(72.9), s2f(73.4)))} />;
                })}
              </svg>
              <Chip t={t} at={B.taghayyar + 2} x={540} y={300} rot={-3} bg={C.cream}>غيّر الترتيب</Chip>
              <Chip t={t} at={B.tajdhib + 4} x={540} y={1150} rot={2} bg={C.gold} size={56}>فيحضر القلب مع اللسان</Chip>
            </>
          );
        })()}
      </Scene>

      <Captions t={t} />

      {/* brand */}
      <div style={{ position: 'absolute', top: 70, left: 64, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 40, color: C.goldL, opacity: 0.9 }}>منارة روح</div>
      <AbsoluteFill style={{ opacity: 0.05 }}><Img src={staticFile('grain.png')} style={{ width: 1080, height: 1920, objectFit: 'cover' }} /></AbsoluteFill>
      <Hook t={t} />
      <Audio src={staticFile('voice.wav')} />
    </AbsoluteFill>
  );
};
