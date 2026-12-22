// Manarat Rouh — night look, three.js paper-diorama kit (shared by the video and the thumbnail)
import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { Easing, continueRender, delayRender, interpolate, spring, staticFile } from 'remotion';
import cap from '../public/captions.json';

// ───────── palette (viral-explainer-look roles → Manarat colours) ─────────
export const C = {
  night0: '#0c201c', night1: '#132f29', ink: '#183b33', paper: '#fffaf0', cream: '#fbf5e6',
  accent: '#b83b32', gold: '#d9a520', goldL: '#f3cf6a',
  b1: '#2f8f6f', b2: '#e0b84f', b3: '#8fc9b0', b4: '#f1e2b6', b5: '#5aa58a', b6: '#c9dcc0',
  grey: '#9aa8a3', greyD: '#6f7d78', hill1: '#1d4a3f', hill2: '#25604f', crust: '#c4952f',
};
export const FPS = 30;
export const DUR = 219.55; // voice.wav: 0.6 s lead + speech + 0.6 s tail
export const TOTAL = Math.ceil(DUR * FPS);
export const SH = 'drop-shadow(0 9px 0 rgba(0,0,0,.28))';

// ───────── helpers ─────────
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const sp = (t: number, at: number, damping = 13) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping, stiffness: 120 } }));
export const rnd = (i: number) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
export const mix = (a: string, b: string, k: number) => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = p(a), B = p(b); k = Math.max(0, Math.min(1, k));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
export const s2f = (s: number) => Math.round(s * FPS);
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const strip = (w: string) => w.replace(/[^ء-ي]/g, '');
export type W = { text: string; startMs: number; endMs: number; phrase: number };
export type P = { start: number; end: number; text: string; en: string; spk: string };
export const WORDS = cap.words as W[];
export const PHR = cap.phrases as P[];
/** frame of the nth spoken word whose letters equal `word` exactly (tashkeel ignored) */
export const wt = (word: string, nth = 1, end = false) => {
  const k = strip(word); let n = 0;
  for (const w of WORDS) if (strip(w.text) === k && ++n === nth) return Math.round(((end ? w.endMs : w.startMs) / 1000) * FPS);
  throw new Error('word not found: ' + word + ' #' + nth);
};
/** loop phase 0..2π over the whole video, so ambient motion on the last frame equals frame 0 */
export const phase = (t: number) => (t / TOTAL) * Math.PI * 2;

// ───────── fonts ─────────
const FONTS: [string, string, string][] = [
  ['El Messiri', 'el-messiri-arabic-700-normal', '700'], ['El Messiri', 'el-messiri-latin-700-normal', '700'],
  ['Tajawal', 'tajawal-arabic-800-normal', '800'], ['Tajawal', 'tajawal-arabic-500-normal', '500'],
  ['Tajawal', 'tajawal-latin-500-normal', '500'], ['Amiri', 'amiri-arabic-700-normal', '700'],
];
export const fontCss = FONTS.map(([f, file, w]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(${staticFile('fonts/' + file + '.woff2')}) format('woff2');}`).join('');
export const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load("700 40px 'El Messiri'", 'مرض'), document.fonts.load("800 40px 'Tajawal'", 'مرض'),
      document.fonts.load("500 40px 'Tajawal'", 'abc'), document.fonts.load("700 40px 'Amiri'", 'قل'),
    ]).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ───────── geometry: SVG path → extruded paper, profiles → lathe ─────────
const geoCache = new Map<string, THREE.BufferGeometry>();
const flip = (pts: THREE.Vector2[]) => pts.map((p) => new THREE.Vector2(p.x, -p.y));
export const extrude = (d: string, depth: number, bevel = 2.5) => {
  const key = `e|${d}|${depth}|${bevel}`;
  let g = geoCache.get(key);
  if (!g) {
    const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
    const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p)).map((s) => {
      const n = new THREE.Shape(flip(s.getPoints(28)));
      n.holes = s.holes.map((h) => new THREE.Path(flip(h.getPoints(28))));
      return n;
    });
    g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 2 });
    g.translate(0, 0, -depth / 2);
    g.computeVertexNormals();
    geoCache.set(key, g);
  }
  return g;
};
export const lathe = (prof: [number, number][], segs = 48) => {
  const key = `l|${JSON.stringify(prof)}|${segs}`;
  let g = geoCache.get(key);
  if (!g) { g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), segs); geoCache.set(key, g); }
  return g;
};
export const tube = (pts: [number, number][], r: number) => {
  const key = `t|${JSON.stringify(pts)}|${r}`;
  let g = geoCache.get(key);
  if (!g) {
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(pts[i][0], pts[i][1], 0), new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], 0)));
    g = new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, pts.length * 12, r, 10, false);
    geoCache.set(key, g);
  }
  return g;
};
let glowTex: THREE.Texture | null = null;
const getGlow = () => {
  if (!glowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d')!; const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.4, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); glowTex = new THREE.CanvasTexture(c);
  }
  return glowTex;
};

// ───────── 3D primitives ─────────
type V3 = [number, number, number];
/** group placed in screen px (x right, y down, z toward camera); children use y-up px units */
export const G: React.FC<{ x?: number; y?: number; z?: number; s?: number; rx?: number; ry?: number; rz?: number; children?: React.ReactNode; visible?: boolean }> = ({ x = 540, y = 960, z = 0, s = 1, rx = 0, ry = 0, rz = 0, children, visible = true }) => (
  <group position={[x - 540, 960 - y, z]} scale={[s, s, s]} rotation={[rx, ry, rz]} visible={visible && s > 0.001}>{children}</group>
);
export const M: React.FC<{ c: string; e?: string; ei?: number; o?: number; rough?: number; metal?: number; side?: THREE.Side }> = ({ c, e, ei = 0, o = 1, rough = 0.88, metal = 0, side }) => (
  <meshStandardMaterial color={c} emissive={e ?? '#000000'} emissiveIntensity={ei} roughness={rough} metalness={metal} transparent={o < 1} opacity={o} side={side ?? THREE.FrontSide} />
);
export const Paper: React.FC<{ d: string; depth?: number; c: string; e?: string; ei?: number; o?: number; pos?: V3; rot?: V3; sc?: number | V3; bevel?: number; cast?: boolean }> = ({ d, depth = 14, c, e, ei, o, pos = [0, 0, 0], rot = [0, 0, 0], sc = 1, bevel = 2.5, cast = true }) => (
  <mesh geometry={extrude(d, depth, bevel)} position={pos} rotation={rot} scale={typeof sc === 'number' ? [sc, sc, sc] : sc} castShadow={cast} receiveShadow>
    <M c={c} e={e} ei={ei} o={o} />
  </mesh>
);
export const Lathe: React.FC<{ p: [number, number][]; c: string; e?: string; ei?: number; o?: number; pos?: V3; rot?: V3; sc?: number | V3; double?: boolean }> = ({ p, c, e, ei, o, pos = [0, 0, 0], rot = [0, 0, 0], sc = 1, double }) => (
  <mesh geometry={lathe(p)} position={pos} rotation={rot} scale={typeof sc === 'number' ? [sc, sc, sc] : sc} castShadow receiveShadow>
    <M c={c} e={e} ei={ei} o={o} side={double ? THREE.DoubleSide : undefined} />
  </mesh>
);
export const Box: React.FC<{ w: number; h: number; d: number; c: string; pos?: V3; rot?: V3; e?: string; ei?: number; o?: number }> = ({ w, h, d, c, pos = [0, 0, 0], rot = [0, 0, 0], e, ei, o }) => (
  <mesh position={pos} rotation={rot} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
export const Glow: React.FC<{ r: number; o: number; c?: string; pos?: V3 }> = ({ r, o, c = C.goldL, pos = [0, 0, 0] }) => (
  o <= 0.005 ? null : (
    <sprite position={pos} scale={[r * 2, r * 2, 1]} renderOrder={5}>
      <spriteMaterial map={getGlow()} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  )
);
export const SPARK = 'M0 -30 C4 -6 6 -4 30 0 C6 4 4 6 0 30 C-4 6 -6 4 -30 0 C-6 -4 -4 -6 0 -30Z';
export const Spark: React.FC<{ pos: V3; s: number; o?: number; c?: string }> = ({ pos, s, o = 1, c = C.goldL }) => (
  s <= 0.01 || o <= 0.01 ? null : <Paper d={SPARK} depth={3} bevel={1} c={c} e={c} ei={0.9} o={o} pos={pos} sc={s} cast={false} />
);
export const Rays: React.FC<{ r: number; o: number; rot: number; n?: number; pos?: V3 }> = ({ r, o, rot, n = 14, pos = [0, 0, -30] }) => (
  o <= 0.01 ? null : (
    <group position={pos} rotation={[0, 0, rot]}>
      {Array.from({ length: n }).map((_, i) => (
        <group key={i} rotation={[0, 0, (Math.PI * 2 * i) / n]}>
          <Paper d={`M -10 ${-r * 0.55} L 0 ${-r} L 10 ${-r * 0.55} Z`} depth={3} bevel={0} c={C.goldL} e={C.goldL} ei={0.8} o={o} cast={false} />
        </group>
      ))}
    </group>
  )
);

// ───────── art kit (all paper / turned shapes, no people) ─────────
export const HEART = 'M0 60 C-80 0 -110 -40 -80 -80 C-55 -112 -15 -100 0 -66 C15 -100 55 -112 80 -80 C110 -40 80 0 0 60Z';
const ZZ = 'L-12 -40 L10 -10 L-10 20 L4 40 L0 60';
const HEART_L = `M0 -66 ${ZZ} C-80 0 -110 -40 -80 -80 C-55 -112 -15 -100 0 -66Z`;
const HEART_R = `M0 -66 ${ZZ} C80 0 110 -40 80 -80 C55 -112 15 -100 0 -66Z`;
const SEAM: [number, number][] = [[0, 66], [-12, 40], [10, 10], [-10, -20], [4, -40], [0, -60]];
/** heart: lit 0 grey → 1 gold; crack 0..1 splits it; seam 0..1 draws the gold (kintsugi) repair */
export const Heart3D: React.FC<{ lit: number; beat?: number; crack?: number; seam?: number }> = ({ lit, beat = 0, crack = 0, seam = 0 }) => {
  const k = 1 + beat * 0.06;
  const body = mix(C.grey, C.gold, lit), back = mix(C.greyD, C.accent, lit);
  const emi = lit * 0.25;
  const split = crack > 0.001 || seam > 0.001;
  return (
    <group scale={[k, k, k]}>
      {split ? (
        <>
          <group position={[-crack * 46, -crack * 8, 0]} rotation={[0, crack * 0.25, crack * 0.16]}>
            <Paper d={HEART_L} depth={46} c={body} e={C.gold} ei={emi} />
          </group>
          <group position={[crack * 46, crack * 6, 0]} rotation={[0, -crack * 0.25, -crack * 0.16]}>
            <Paper d={HEART_R} depth={46} c={body} e={C.gold} ei={emi} />
          </group>
          {seam > 0.01 && (
            <mesh geometry={tube(SEAM, 5.5)} position={[0, 0, 24]} scale={[1, 1, seam]} castShadow>
              <M c={C.goldL} e={C.gold} ei={1.1 * seam} rough={0.35} metal={0.4} />
            </mesh>
          )}
        </>
      ) : (
        <Paper d={HEART} depth={46} c={body} e={C.gold} ei={emi} />
      )}
      <Paper d={HEART} depth={20} c={back} pos={[0, -8, -26]} sc={1.08} />
      <Paper d="M-58 -72 a16 10 -30 1 0 0.1 0Z" depth={4} bevel={1} c={C.paper} o={0.35 + lit * 0.3} pos={[-2, 0, 26]} cast={false} />
    </group>
  );
};
/** the Manarat lantern (منارة): its light means presence / closeness */
export const Lantern: React.FC<{ lit: number }> = ({ lit }) => (
  <group>
    <Lathe p={[[0, 0], [70, 0], [70, 16], [56, 22], [56, 30], [0, 30]]} c={C.b1} />
    <mesh position={[0, 95, 0]}><cylinderGeometry args={[50, 50, 130, 40]} /><M c={mix(C.ink, C.goldL, lit)} e={C.goldL} ei={lit * 1.3} o={0.92} /></mesh>
    {[0, 1, 2, 3].map((i) => <Box key={i} w={10} h={140} d={10} c={C.b1} pos={[Math.cos(i * Math.PI / 2 + 0.78) * 54, 95, Math.sin(i * Math.PI / 2 + 0.78) * 54]} />)}
    <Lathe p={[[0, 0], [66, 0], [66, 8], [30, 60], [12, 70], [0, 74]]} c={C.b1} pos={[0, 160, 0]} />
    <mesh position={[0, 244, 0]} castShadow><sphereGeometry args={[12, 20, 16]} /><M c={C.gold} e={C.gold} ei={0.3} /></mesh>
    <mesh position={[0, 268, 0]} castShadow><torusGeometry args={[18, 5, 10, 30]} /><M c={C.gold} /></mesh>
    {lit > 0.01 && <pointLight position={[0, 95, 60]} intensity={lit * 2.2} color={C.goldL} distance={1100} decay={0} />}
    <Glow r={170 + 140 * lit} o={lit * 0.85} pos={[0, 95, 70]} />
  </group>
);
export const Book: React.FC<{ open: number }> = ({ open }) => (
  <group>
    <Box w={480} h={14} d={330} c={C.b1} pos={[0, -8, 0]} />
    {[-1, 1].map((sgn) => (
      <group key={sgn} rotation={[0, 0, sgn * (1 - open) * 1.35 + sgn * -0.08]}>
        <Box w={225} h={10} d={300} c={sgn < 0 ? C.cream : C.paper} pos={[sgn * 115, 4, 0]} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Box key={i} w={(170 - (i % 3) * 36) * open} h={2} d={10} c={C.b3} pos={[sgn * 115, 10, -105 + i * 40]} />
        ))}
      </group>
    ))}
  </group>
);
export const Plate: React.FC = () => <Lathe p={[[0, 0], [110, 0], [132, 16], [128, 20], [100, 7], [0, 7]]} c={C.cream} double />;
export const Bread: React.FC = () => (
  <group>
    <mesh position={[0, 52, 0]} scale={[128, 58, 72]} castShadow receiveShadow><sphereGeometry args={[1, 40, 24]} /><M c={C.b2} /></mesh>
    {[-55, 0, 55].map((x, i) => (
      <Box key={i} w={14} h={8} d={66} c={C.crust} pos={[x, 52 + 58 * Math.sqrt(1 - (x / 128) ** 2) - 3, 0]} rot={[0, 0.55, 0]} />
    ))}
  </group>
);
export const Bowl: React.FC<{ c?: string }> = ({ c = C.b5 }) => <Lathe p={[[0, 0], [52, 0], [104, 72], [96, 74], [46, 9], [0, 9]]} c={c} double />;
export const Cup: React.FC<{ fill: number }> = ({ fill }) => (
  <group>
    <Lathe p={[[0, 0], [48, 0], [58, 160], [52, 160], [42, 8], [0, 8]]} c={C.b6} o={0.78} double />
    {fill > 0.01 && (
      <mesh position={[0, 8 + 70 * fill, 0]}><cylinderGeometry args={[42 + 10 * fill, 42, 140 * fill, 40]} /><M c={C.b3} e={C.b3} ei={0.25} o={0.9} /></mesh>
    )}
  </group>
);
export const Jug: React.FC = () => (
  <group>
    <Lathe p={[[0, 0], [62, 0], [80, 60], [72, 140], [46, 190], [54, 216], [47, 219], [38, 194], [0, 194]]} c={C.b1} double />
    <mesh position={[78, 120, 0]} rotation={[0, 0, -0.2]} castShadow><torusGeometry args={[42, 11, 12, 30, Math.PI * 1.15]} /><M c={C.b1} /></mesh>
  </group>
);
export const Drop: React.FC = () => <Lathe p={[[0, 0], [20, 6], [28, 24], [22, 44], [10, 62], [0, 82]]} c={C.b3} e={C.b3} ei={0.35} />;
export const Bed: React.FC = () => (
  <group>
    <Box w={440} h={40} d={230} c={C.b5} pos={[0, 60, 0]} />
    {[[-200, -95], [200, -95], [-200, 95], [200, 95]].map(([x, z], i) => <Box key={i} w={20} h={60} d={20} c={C.b1} pos={[x, 30, z]} />)}
    <Box w={420} h={50} d={210} c={C.cream} pos={[0, 105, 0]} />
    <mesh position={[-150, 148, 0]} scale={[64, 24, 84]} castShadow receiveShadow><sphereGeometry args={[1, 32, 20]} /><M c={C.paper} /></mesh>
    <Box w={270} h={22} d={220} c={C.b3} pos={[66, 138, 0]} />
    <Paper d="M-115 0 L-115 -150 C-115 -225 115 -225 115 -150 L115 0Z" depth={30} c={C.b1} pos={[-226, 40, 0]} rot={[0, Math.PI / 2, 0]} />
  </group>
);
export const Bottle: React.FC = () => (
  <group>
    <Lathe p={[[0, 0], [34, 0], [36, 70], [22, 82], [22, 96], [0, 96]]} c={C.b6} />
    <mesh position={[0, 106, 0]} castShadow><cylinderGeometry args={[25, 25, 22, 30]} /><M c={C.b1} /></mesh>
    <Box w={52} h={34} d={4} c={C.paper} pos={[0, 40, 35]} />
  </group>
);
export const Table: React.FC = () => (
  <group>
    <Box w={200} h={14} d={130} c={C.b5} pos={[0, 120, 0]} />
    {[[-85, -50], [85, -50], [-85, 50], [85, 50]].map(([x, z], i) => <Box key={i} w={12} h={120} d={12} c={C.b1} pos={[x, 60, z]} />)}
  </group>
);
export const Stone: React.FC<{ r: number; c?: string }> = ({ r, c = C.greyD }) => (
  <mesh castShadow receiveShadow><dodecahedronGeometry args={[r, 0]} /><meshStandardMaterial color={c} roughness={0.95} flatShading /></mesh>
);
export const Gift: React.FC = () => (
  <group>
    <Box w={200} h={150} d={200} c={C.b5} pos={[0, 75, 0]} />
    <Box w={222} h={40} d={222} c={C.b1} pos={[0, 168, 0]} />
    <Box w={30} h={192} d={204} c={C.gold} pos={[0, 96, 0]} e={C.gold} ei={0.2} />
    <Box w={204} h={192} d={30} c={C.gold} pos={[0, 96, 0]} e={C.gold} ei={0.2} />
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 34, 204, 0]} rotation={[0, 0, s * 0.5]} castShadow><torusGeometry args={[32, 10, 10, 26]} /><M c={C.gold} e={C.gold} ei={0.25} /></mesh>
    ))}
  </group>
);
export const Coins: React.FC<{ n?: number }> = ({ n = 6 }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => (
      <mesh key={i} position={[(rnd(i) - 0.5) * 8, 7 + i * 13, (rnd(i + 3) - 0.5) * 8]} castShadow receiveShadow><cylinderGeometry args={[44, 44, 12, 40]} /><M c={C.gold} e={C.gold} ei={0.15} rough={0.5} metal={0.3} /></mesh>
    ))}
    <mesh position={[78, 46, 10]} rotation={[Math.PI / 2, 0, 0.2]} castShadow><cylinderGeometry args={[44, 44, 12, 40]} /><M c={C.goldL} e={C.gold} ei={0.15} rough={0.5} metal={0.3} /></mesh>
  </group>
);
export const Medal: React.FC = () => (
  <group>
    <Paper d="M-48 -230 L-8 -230 L22 -60 L-18 -60Z" depth={8} c={C.b1} />
    <Paper d="M48 -230 L8 -230 L-22 -60 L18 -60Z" depth={8} c={C.b5} pos={[0, 0, 6]} />
    <mesh position={[0, 0, 4]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[70, 70, 16, 48]} /><M c={C.gold} e={C.gold} ei={0.15} rough={0.45} metal={0.35} /></mesh>
    <Paper d={SPARK} depth={6} c={C.goldL} pos={[0, 0, 16]} sc={1.5} />
  </group>
);
const SHOE = 'M-70 0 L-70 -42 C-70 -64 -40 -70 -18 -64 L4 -34 C40 -30 76 -22 78 0Z';
export const Shoes: React.FC = () => (
  <group>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 14, 0, s * 46]}>
        <Paper d={SHOE} depth={46} c={s < 0 ? C.b3 : C.b5} pos={[0, 8, 0]} />
        <Paper d="M-72 0 L80 0 L80 -10 L-72 -10Z" depth={50} c={C.paper} />
      </group>
    ))}
  </group>
);
export const Pulse: React.FC<{ k: number }> = ({ k }) => (
  <mesh geometry={tube([[-150, 0], [-60, 0], [-36, 46], [-10, -60], [16, 30], [34, 0], [150, 0]], 6)} scale={[1, k, 1]} position={[0, 0, 40]}>
    <M c={C.goldL} e={C.gold} ei={0.9} />
  </mesh>
);

// ───────── world (night diorama) ─────────
const SKY = new THREE.PlaneGeometry(1700, 2700, 1, 12);
export const World3D: React.FC<{ t: number; warm: number }> = ({ t, warm }) => {
  const ph = phase(t);
  const colors = useMemo(() => new Float32Array(SKY.attributes.position.count * 3), []);
  const top = new THREE.Color(mix(C.night0, '#1d3a31', warm)), mid = new THREE.Color(mix(C.night1, '#2e5040', warm)), bot = new THREE.Color(mix(C.ink, '#4a6a4c', warm));
  const pos = SKY.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = (pos.getY(i) + 1350) / 2700; // 0 bottom → 1 top
    const c = v > 0.45 ? mid.clone().lerp(top, (v - 0.45) / 0.55) : bot.clone().lerp(mid, v / 0.45);
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  SKY.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return (
    <group>
      <mesh geometry={SKY} position={[0, 0, -700]}><meshBasicMaterial vertexColors /></mesh>
      {Array.from({ length: 48 }).map((_, i) => (
        <Spark key={i} pos={[(rnd(i) - 0.5) * 1250, 960 - rnd(i + 99) * 1150 + 60, -500 + rnd(i + 5) * 80]} s={0.12 + rnd(i + 7) * 0.16} o={0.3 + 0.55 * Math.abs(Math.sin(ph * 37 + i))} />
      ))}
      <G x={880} y={250} z={-420}><group rotation={[0, Math.sin(ph * 2) * 0.25, 0]}><Paper d="M30 -70 A75 75 0 1 0 30 70 A58 58 0 1 1 30 -70Z" depth={18} c={C.b4} e={C.b4} ei={0.35} /></group></G>
      {[0, 1].map((i) => {
        const x = (((ph / (Math.PI * 2)) * (2 + i) * 1600 + i * 700) % 1600) - 260;
        return (
          <G key={i} x={x} y={430 + i * 240} z={-460} s={0.5 - i * 0.12}>
            <Paper d="M-200 60 C-260 60 -260 -20 -200 -20 C-210 -90 -110 -110 -80 -60 C-60 -130 60 -130 80 -60 C120 -110 220 -80 200 -20 C260 -20 260 60 200 60Z" depth={10} c={C.b3} o={0.14} cast={false} />
          </G>
        );
      })}
      <G x={0} y={0} z={-330}><Paper d="M-220 1470 C 200 1330 640 1520 1320 1360 L1320 2200 L-220 2200Z" depth={40} c={C.hill1} /></G>
      <G x={0} y={0} z={-120}><Paper d="M-160 1650 C 300 1560 760 1720 1260 1590 L1260 2150 L-160 2150Z" depth={40} c={C.hill2} /></G>
    </group>
  );
};
