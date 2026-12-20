import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

// Manarat night palette
export const C = {
  night0: '#0c201c', night1: '#132f29', ink: '#183b33', paper: '#fffaf0', cream: '#fbf5e6',
  gold: '#d9a520', goldL: '#f3cf6a', hill1: '#1d4a3f', hill2: '#25604f', em: '#2f8f6f', em2: '#5aa58a',
  mint: '#8fc9b0', grey: '#9aa8a3', greyD: '#6f7d78', red: '#b83b32', wood: '#8a5a3b', woodL: '#b07a4f', choc: '#5a3322',
};

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const ramp = (t, a, b) => ease((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const rnd = (i) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
const D = Math.PI / 180;
// springy pop 0→1 with a small overshoot
const pop = (x) => { x = clamp01(x); return 1 - Math.pow(1 - x, 3) + Math.sin(x * Math.PI) * 0.12; };
// visibility of a window [a,b] with in/out transitions
export const win = (t, a, b, fi = 0.7, fo = 0.55) => Math.min(pop((t - a) / fi), 1 - ease((t - (b - fo)) / fo));

export const kf = (t, keys) => {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (t > keys[i + 1][0]) i++;
  const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
  return lerp(v0, v1, ease((t - t0) / (t1 - t0)));
};

const useGlowTex = () => useMemo(() => {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.25, 'rgba(243,207,106,.5)');
  gr.addColorStop(0.6, 'rgba(217,165,32,.1)'); gr.addColorStop(1, 'rgba(217,165,32,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}, []);
const Glow = ({ tex, scale, opacity = 1, position }) => opacity <= 0.005 ? null : (
  <sprite position={position} scale={[scale, scale, 1]}>
    <spriteMaterial map={tex} transparent opacity={Math.min(1, opacity)} depthWrite={false} blending={THREE.AdditiveBlending} />
  </sprite>
);
const M = ({ c, r = 0.8, e, ei = 0, o }) => (
  <meshStandardMaterial color={c} roughness={r} flatShading emissive={e || '#000000'} emissiveIntensity={ei}
    transparent={o !== undefined} opacity={o === undefined ? 1 : o} />
);
const B = ({ p, s, c, r, e, ei, rot }) => <mesh position={p} rotation={rot}><boxGeometry args={s} /><M c={c} r={r} e={e} ei={ei} /></mesh>;
const Cyl = ({ p, a, c, rot, e, ei, o }) => <mesh position={p} rotation={rot}><cylinderGeometry args={a} /><M c={c} e={e} ei={ei} o={o} /></mesh>;
const Sph = ({ p, r, c, sc, e, ei, seg = 16 }) => <mesh position={p} scale={sc}><sphereGeometry args={[r, seg, seg * 0.75]} /><M c={c} e={e} ei={ei} /></mesh>;

// a prop pops in at its window, sits on the floor, turns slowly
const Prop = ({ t, a, b, children, x = 0, z = 0, s = 1, spin = 0.12, y = 0 }) => {
  const k = win(t, a, b);
  if (k <= 0.01) return null;
  return (
    <group position={[x, y + (1 - k) * -0.25, z]} scale={s * Math.max(0.001, k)} rotation={[0, Math.sin((t - a) * spin) * 0.35, 0]}>
      {children}
    </group>
  );
};

// ───────────────────────── props
const STEP_N = 6, STEP_W = 0.3, STEP_H = 0.15;
const stepTop = (i) => [-0.75 + i * STEP_W, (i + 1) * STEP_H];
const Stairs = ({ t, mode }) => {
  // ball path: 'jump' (tries to leap to the top, falls back) / 'climb' (one step at a time)
  let bx = -1.08, by = 0.09;
  if (mode === 'intro') {
    const j = clamp01((t - 5.2) / 1.8);
    if (t < 11.6) {
      if (j < 0.55) { const q = j / 0.55; bx = lerp(-1.08, 0.5, q); by = 0.09 + Math.sin(q * Math.PI * 0.82) * 1.25; }
      else { const q = (j - 0.55) / 0.45; bx = lerp(0.5, -1.0, q); by = lerp(Math.sin(0.82 * Math.PI) * 1.25 + 0.09, 0.09, q * q) + Math.abs(Math.sin(q * Math.PI * 2)) * 0.18 * (1 - q); }
    } else {
      const c = clamp01((t - 11.6) / 3.2) * STEP_N;
      const i = Math.floor(c), f = c - i;
      const from = i === 0 ? [-1.08, 0] : stepTop(i - 1), to = stepTop(Math.min(i, STEP_N - 1));
      bx = lerp(from[0], to[0], f); by = lerp(from[1], to[1], f) + 0.09 + Math.sin(f * Math.PI) * 0.12;
    }
  } else {
    const c = clamp01((t - 451) / 9) * STEP_N;
    const i = Math.floor(c), f = c - i;
    const from = i === 0 ? [-1.08, 0] : stepTop(i - 1), to = stepTop(Math.min(i, STEP_N - 1));
    bx = lerp(from[0], to[0], f); by = lerp(from[1], to[1], f) + 0.09 + Math.sin(f * Math.PI) * 0.12;
  }
  const lit = mode === 'intro' ? clamp01((t - 11.6) / 3.2) * STEP_N : clamp01((t - 451) / 9) * STEP_N;
  return (
    <group>
      {Array.from({ length: STEP_N }, (_, i) => {
        const [x, top] = stepTop(i);
        const on = lit > i + 0.5;
        return (
          <group key={i}>
            <B p={[x, top / 2, 0]} s={[STEP_W, top, 0.7]} c={on ? C.em2 : C.hill2} />
            <B p={[x, top + 0.008, 0]} s={[STEP_W, 0.016, 0.7]} c={on ? C.goldL : C.gold} e={C.gold} ei={on ? 0.6 : 0.05} />
          </group>
        );
      })}
      <Sph p={[bx, by, 0]} r={0.09} c={C.cream} e={C.goldL} ei={0.15} />
    </group>
  );
};

const Dumbbell = ({ dim = 0 }) => {
  const c = dim > 0.5 ? C.greyD : C.grey;
  return (
    <group position={[0, 0.16, 0]} rotation={[0, 0.5, 0]}>
      <Cyl a={[0.035, 0.035, 0.9, 12]} rot={[0, 0, Math.PI / 2]} c={c} />
      {[-1, 1].map((s) => <group key={s}>
        <Cyl p={[0.33 * s, 0, 0]} a={[0.16, 0.16, 0.07, 20]} rot={[0, 0, Math.PI / 2]} c={c} />
        <Cyl p={[0.41 * s, 0, 0]} a={[0.13, 0.13, 0.07, 20]} rot={[0, 0, Math.PI / 2]} c={c} />
      </group>)}
    </group>
  );
};

const Lantern = ({ tex, glow = 1, t }) => (
  <group>
    <Cyl p={[0, 0.06, 0]} a={[0.2, 0.24, 0.12, 6]} c={C.gold} />
    <Cyl p={[0, 0.42, 0]} a={[0.2, 0.17, 0.6, 6]} c={C.goldL} e={C.gold} ei={0.4 + glow * 1.4} o={0.92} />
    {[0, 1, 2, 3, 4, 5].map((i) => <B key={i} p={[Math.cos(i * 60 * D + 30 * D) * 0.19, 0.42, Math.sin(i * 60 * D + 30 * D) * 0.19]} s={[0.025, 0.62, 0.025]} c={C.gold} rot={[0, -i * 60 * D - 30 * D, 0]} />)}
    <mesh position={[0, 0.84, 0]}><coneGeometry args={[0.24, 0.26, 6]} /><M c={C.gold} /></mesh>
    <Sph p={[0, 1.0, 0]} r={0.045} c={C.gold} />
    <mesh position={[0, 1.07, 0]}><torusGeometry args={[0.05, 0.012, 8, 20]} /><M c={C.gold} /></mesh>
    <Glow tex={tex} position={[0, 0.42, 0]} scale={1.2 + glow * 1.6 + Math.sin((t || 0) * 3) * 0.05} opacity={0.35 + glow * 0.6} />
  </group>
);

// a walking stick standing upright on its own
const Cane = () => (
  <group position={[0, 0, 0]}>
    <Cyl p={[0, 0.55, 0]} a={[0.03, 0.035, 1.1, 10]} c={C.woodL} />
    <mesh position={[0.1, 1.1, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.1, 0.03, 10, 20, Math.PI]} /><M c={C.woodL} /></mesh>
    <Cyl p={[0, 0.02, 0]} a={[0.04, 0.04, 0.04, 10]} c={C.choc} />
  </group>
);
const Rug = ({ w = 0.9, d = 1.4, lit = 1 }) => (
  <group position={[0, 0.045, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[w, d]} /><M c={lit > 0.5 ? C.gold : C.greyD} e={C.gold} ei={lit > 0.5 ? 0.25 : 0} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}><planeGeometry args={[w * 0.86, d * 0.9]} /><M c={lit > 0.5 ? C.em : C.hill1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -d * 0.3]}><circleGeometry args={[w * 0.2, 20, 0, Math.PI]} /><M c={lit > 0.5 ? C.goldL : C.hill2} /></mesh>
  </group>
);
// 36 small rugs; `n` are lit
const RugGrid = ({ n }) => (
  <group>
    {Array.from({ length: 36 }, (_, i) => {
      const r = Math.floor(i / 6), c = i % 6;
      return <group key={i} position={[(c - 2.5) * 0.34, 0, (r - 2.5) * 0.4]}><Rug w={0.27} d={0.34} lit={n > i ? 1 : 0} /></group>;
    })}
  </group>
);
const Dome = () => (
  <group>
    <B p={[0, 0.35, 0]} s={[1.1, 0.7, 0.8]} c={C.cream} />
    <mesh position={[0, 0.7, 0]}><sphereGeometry args={[0.38, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={C.goldL} e={C.gold} ei={0.2} /></mesh>
    <Cyl p={[0, 1.12, 0]} a={[0.012, 0.012, 0.12, 6]} c={C.gold} />
    <Cyl p={[0.75, 0.75, 0]} a={[0.08, 0.1, 1.5, 8]} c={C.cream} />
    <mesh position={[0.75, 1.6, 0]}><coneGeometry args={[0.1, 0.22, 8]} /><M c={C.goldL} /></mesh>
    <mesh position={[0, 0.3, 0.401]}><planeGeometry args={[0.2, 0.36]} /><M c={C.goldL} e={C.gold} ei={0.6} /></mesh>
  </group>
);

// closed mushaf resting on a wooden stand (kursi)
const Mushaf = () => (
  <group>
    <B p={[0, 0.22, 0.13]} s={[0.7, 0.04, 0.5]} c={C.wood} rot={[-0.55, 0, 0]} />
    <B p={[0, 0.22, -0.13]} s={[0.7, 0.04, 0.5]} c={C.wood} rot={[0.55, 0, 0]} />
    <group position={[0, 0.42, 0.04]} rotation={[-0.55, 0, 0]}>
      <B p={[0, 0.03, 0]} s={[0.58, 0.07, 0.42]} c={C.em} />
      <B p={[0, 0.067, 0]} s={[0.4, 0.004, 0.28]} c={C.gold} e={C.gold} ei={0.4} />
      <B p={[0, 0.03, 0.212]} s={[0.56, 0.06, 0.006]} c={C.cream} />
    </group>
  </group>
);
const Stopwatch = ({ t, a }) => (
  <group rotation={[0.2, 0, 0]}>
    <Cyl p={[0, 0.4, 0]} a={[0.32, 0.32, 0.08, 32]} rot={[Math.PI / 2, 0, 0]} c={C.grey} />
    <Cyl p={[0, 0.4, 0.042]} a={[0.28, 0.28, 0.01, 32]} rot={[Math.PI / 2, 0, 0]} c={C.cream} />
    <B p={[0, 0.76, 0]} s={[0.08, 0.08, 0.06]} c={C.grey} />
    <group position={[0, 0.4, 0.05]} rotation={[0, 0, -(t - a) * 2.4]}><B p={[0, 0.11, 0]} s={[0.018, 0.22, 0.01]} c={C.red} /></group>
    {Array.from({ length: 12 }, (_, i) => <B key={i} p={[Math.sin(i * 30 * D) * 0.24, 0.4 + Math.cos(i * 30 * D) * 0.24, 0.05]} s={[0.012, 0.04, 0.005]} c={C.greyD} rot={[0, 0, -i * 30 * D]} />)}
  </group>
);

// glass vessel (the heart's capacity) being filled; overflows when too much is poured
const Vessel = ({ t }) => {
  const prof = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.22, 0], [0.26, 0.05], [0.28, 0.5], [0.3, 0.62], [0.29, 0.62], [0.27, 0.5], [0.25, 0.06], [0, 0.03]].map(([x, y]) => new THREE.Vector2(x, y)), 28), []);
  const lvl = kf(t, [[117, 0.05], [120, 0.32], [124.5, 0.58], [125, 0.6]]);
  const over = clamp01((t - 124.6) / 0.5) * (1 - clamp01((t - 131.5) / 0.8));
  const pour = t > 116.5 && t < 131;
  return (
    <group>
      <mesh geometry={prof}><meshStandardMaterial color={C.mint} transparent opacity={0.32} roughness={0.15} side={THREE.DoubleSide} /></mesh>
      <Cyl p={[0, lvl / 2 + 0.02, 0]} a={[0.25, 0.23, lvl, 28]} c={C.goldL} e={C.gold} ei={0.5} o={0.85} />
      {pour && <Cyl p={[0, 1.1, 0]} a={[0.025, 0.025, 1.0, 8]} c={C.goldL} e={C.gold} ei={0.6} o={0.8} />}
      {over > 0 && Array.from({ length: 10 }, (_, i) => {
        const ph = ((t * 0.9 + rnd(i)) % 1), ang = rnd(i + 7) * Math.PI * 2;
        return <Sph key={i} p={[Math.cos(ang) * (0.3 + ph * 0.12), 0.62 - ph * 0.6, Math.sin(ang) * (0.3 + ph * 0.12)]} r={0.03 * over} c={C.goldL} e={C.gold} ei={0.5} />;
      })}
      {over > 0 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}><circleGeometry args={[0.3 + over * 0.35, 32]} /><M c={C.gold} o={0.55 * over} /></mesh>}
    </group>
  );
};

// ring of prayer beads; `lit` of them glow gold
const Beads = ({ n = 33, lit, R = 0.55, r = 0.05 }) => (
  <group rotation={[Math.PI / 2 - 0.35, 0, 0]} position={[0, 0.7, 0]}>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const on = lit > i;
      return <Sph key={i} p={[Math.cos(a) * R, Math.sin(a) * R, 0]} r={r} c={on ? C.goldL : C.em2} e={C.gold} ei={on ? 0.5 : 0} seg={10} />;
    })}
    {n <= 40 && <group position={[0, -R - 0.12, 0]}>
      <Sph r={0.07} c={C.gold} />
      <Cyl p={[0, -0.14, 0]} a={[0.03, 0.07, 0.2, 8]} c={C.gold} />
    </group>}
  </group>
);
const SunMoon = ({ t, a }) => {
  const k = clamp01((t - a) / 12);
  const ang = lerp(160, 20, k) * D;
  return (
    <group position={[0, 0.2, -0.4]}>
      <group position={[Math.cos(ang) * 1.1, Math.sin(ang) * 0.9 + 0.4, 0]} rotation={[0, 0, t * 0.4]}>
        <Sph r={0.14} c={C.goldL} e={C.gold} ei={0.9} />
        {Array.from({ length: 8 }, (_, i) => <B key={i} p={[Math.cos(i * 45 * D) * 0.22, Math.sin(i * 45 * D) * 0.22, 0]} s={[0.07, 0.025, 0.02]} rot={[0, 0, i * 45 * D]} c={C.goldL} e={C.gold} ei={0.8} />)}
      </group>
      <group position={[-Math.cos(ang) * 1.1, Math.sin(ang) * 0.9 + 0.4, 0]}>
        <Cyl a={[0.13, 0.13, 0.04, 30]} rot={[Math.PI / 2, 0, 0]} c={C.cream} />
        <Cyl p={[0.06, 0.04, 0.02]} a={[0.12, 0.12, 0.05, 30]} rot={[Math.PI / 2, 0, 0]} c={C.night1} />
      </group>
    </group>
  );
};
const BookStack = ({ t }) => (
  <group>
    {[C.em, C.wood, C.hill2, C.em2].map((c, i) => (
      <group key={i} position={[Math.sin(i * 1.7) * 0.04, 0.06 + i * 0.12, 0]} rotation={[0, i * 0.18 - 0.2, 0]}>
        <B s={[0.8 - i * 0.05, 0.11, 0.55]} c={c} />
        <B p={[0, 0, 0.276]} s={[0.76 - i * 0.05, 0.08, 0.005]} c={C.cream} />
        <B p={[0, 0.056, 0]} s={[0.3, 0.003, 0.2]} c={C.gold} e={C.gold} ei={0.3} />
      </group>
    ))}
  </group>
);
const Clock = ({ frac }) => (
  <group position={[0, 0.65, 0]} rotation={[0.1, 0, 0]}>
    <Cyl a={[0.55, 0.55, 0.08, 48]} rot={[Math.PI / 2, 0, 0]} c={C.hill2} />
    <Cyl p={[0, 0, 0.041]} a={[0.5, 0.5, 0.01, 48]} rot={[Math.PI / 2, 0, 0]} c={C.cream} />
    <mesh position={[0, 0, 0.05]} rotation={[0, 0, Math.PI / 2]} scale={[1, -1, 1]}><circleGeometry args={[0.48, 48, 0, Math.max(0.001, frac * Math.PI * 2)]} /><M c={C.goldL} e={C.gold} ei={0.4} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <B key={i} p={[Math.sin(i * 30 * D) * 0.44, Math.cos(i * 30 * D) * 0.44, 0.056]} s={[0.018, 0.06, 0.005]} c={C.night1} rot={[0, 0, -i * 30 * D]} />)}
    <group position={[0, 0, 0.06]} rotation={[0, 0, -frac * Math.PI * 2]}><B p={[0, 0.2, 0]} s={[0.025, 0.4, 0.01]} c={C.night0} /></group>
    <Sph p={[0, 0, 0.065]} r={0.03} c={C.night0} />
  </group>
);
const Chain = ({ t, broken = 0 }) => (
  <group position={[0, 0.06, 0.2]}>
    {Array.from({ length: 9 }, (_, i) => {
      const gap = i >= 4 ? broken * 0.25 : -broken * 0.25 * 0;
      return <mesh key={i} position={[(i - 4) * 0.15 + (i >= 5 ? broken * 0.3 : i <= 3 ? -broken * 0.3 : 0), 0, 0]} rotation={[i % 2 ? Math.PI / 2 : 0, 0, 0]}>
        <torusGeometry args={[0.07, 0.018, 8, 16]} /><M c={C.grey} r={0.4} />
      </mesh>;
    })}
  </group>
);
const Mirror = ({ tex, glow }) => (
  <group position={[0, 0.75, 0]}>
    <mesh scale={[0.75, 1, 1]}><torusGeometry args={[0.55, 0.05, 10, 48]} /><M c={C.gold} /></mesh>
    <mesh scale={[0.75, 1, 1]} position={[0, 0, -0.01]}><circleGeometry args={[0.54, 48]} /><meshStandardMaterial color={'#9fc7b8'} roughness={0.1} metalness={0.6} emissive={C.mint} emissiveIntensity={0.15 + glow * 0.35} /></mesh>
    <B p={[0, -0.65, -0.1]} s={[0.05, 0.5, 0.05]} c={C.gold} rot={[0.3, 0, 0]} />
    <Glow tex={tex} position={[0, 0, 0.05]} scale={1.6} opacity={glow * 0.6} />
  </group>
);
// the self's needs: plate, cup, pillow, speech bubble — orbiting
const Needs = ({ t, a }) => (
  <group position={[0, 0.5, 0]} rotation={[0, Math.PI / 4 + Math.sin((t - a) * 0.3) * 0.35, 0]}>
    <group position={[0.75, 0, 0]}>{/* plate with bread */}
      <Cyl a={[0.24, 0.18, 0.04, 28]} c={C.cream} /><Sph p={[0, 0.06, 0]} r={0.12} sc={[1.3, 0.5, 0.8]} c={C.woodL} />
    </group>
    <group position={[0, 0, 0.75]}>{/* cup */}
      <Cyl p={[0, 0.1, 0]} a={[0.11, 0.09, 0.22, 20]} c={C.em2} /><mesh position={[0.13, 0.1, 0]}><torusGeometry args={[0.06, 0.018, 8, 16]} /><M c={C.em2} /></mesh>
    </group>
    <group position={[-0.75, 0, 0]}>{/* pillow */}
      <Sph p={[0, 0.06, 0]} r={0.22} sc={[1.3, 0.45, 0.9]} c={C.mint} />
    </group>
    <group position={[0, 0.05, -0.75]}>{/* speech bubble */}
      <B p={[0, 0.16, 0]} s={[0.46, 0.26, 0.06]} c={C.cream} />
      <mesh position={[-0.12, 0.02, 0]} rotation={[0, 0, 0.5]}><coneGeometry args={[0.05, 0.12, 4]} /><M c={C.cream} /></mesh>
      {[-0.12, 0, 0.12].map((x) => <Sph key={x} p={[x, 0.16, 0.035]} r={0.028} c={C.gold} seg={8} />)}
    </group>
  </group>
);
// a small steady candle vs a big one that flares and burns out
const Candles = ({ t, tex, a }) => {
  const burn = clamp01((t - a - 2) / 9);
  const bigH = lerp(0.9, 0.12, burn), bigOn = burn < 0.98;
  const flare = 1 + Math.sin(burn * Math.PI) * 1.1;
  return (
    <group>
      <group position={[-0.45, 0, 0]}>
        <Cyl p={[0, 0.17, 0]} a={[0.07, 0.07, 0.34, 18]} c={C.cream} />
        <Sph p={[0, 0.4, 0]} r={0.035} sc={[1, 1.8 + Math.sin(t * 9) * 0.1, 1]} c={C.goldL} e={C.gold} ei={1.5} seg={10} />
        <Glow tex={tex} position={[0, 0.42, 0]} scale={0.9} opacity={0.85} />
      </group>
      <group position={[0.45, 0, 0]}>
        <Cyl p={[0, bigH / 2, 0]} a={[0.16, 0.17, bigH, 22]} c={C.cream} />
        {burn > 0.1 && <Sph p={[0.1, bigH * 0.6, 0.13]} r={0.04} sc={[1, 2.2, 1]} c={C.cream} seg={8} />}
        {bigOn && <Sph p={[0, bigH + 0.08 * flare, 0]} r={0.05} sc={[flare, 1.8 * flare, flare]} c={C.goldL} e={C.gold} ei={1.6} seg={10} />}
        {bigOn ? <Glow tex={tex} position={[0, bigH + 0.1, 0]} scale={0.8 * flare} opacity={0.8} />
          : Array.from({ length: 5 }, (_, i) => { const ph = ((t * 0.5 + rnd(i)) % 1); return <Sph key={i} p={[Math.sin(ph * 6 + i) * 0.05, bigH + 0.05 + ph * 0.5, 0]} r={0.03 * (1 - ph)} c={C.grey} seg={8} />; })}
      </group>
    </group>
  );
};
const Football = ({ t, a }) => {
  const hop = Math.abs(Math.sin((t - a) * 2.2)) * 0.35 * (1 - clamp01((t - a - 4) / 1));
  return (
    <group position={[0, 0.25 + hop, 0]} rotation={[0, (t - a) * 0.6, (t - a) * -0.8 * (1 - clamp01((t - a - 4) / 1))]}>
      <mesh><icosahedronGeometry args={[0.25, 1]} /><M c={C.paper} r={0.6} /></mesh>
      {Array.from({ length: 12 }, (_, i) => { const v = new THREE.Vector3(rnd(i) - 0.5, rnd(i + 3) - 0.5, rnd(i + 6) - 0.5).normalize().multiplyScalar(0.235); return <mesh key={i} position={v} scale={0.9}><sphereGeometry args={[0.055, 5, 3]} /><M c={C.night1} /></mesh>; })}
      {/* bandage cross */}
      <group position={[0.12, 0.17, 0.12]} rotation={[0.6, 0.7, 0]}>
        <B s={[0.22, 0.06, 0.01]} c={C.cream} rot={[0, 0, 0.7]} /><B s={[0.22, 0.06, 0.01]} c={C.cream} rot={[0, 0, -0.7]} />
      </group>
    </group>
  );
};
const Fanous = ({ tex, t }) => (<group scale={0.85}><Lantern tex={tex} glow={0.8} t={t} /></group>);
const Crescent = () => (
  <group position={[0, 1.55, -0.2]}>
    <Cyl a={[0.2, 0.2, 0.04, 36]} rot={[Math.PI / 2, 0, 0]} c={C.goldL} e={C.gold} ei={0.6} />
    <Cyl p={[0.09, 0.05, 0.02]} a={[0.18, 0.18, 0.06, 36]} rot={[Math.PI / 2, 0, 0]} c={C.night1} />
  </group>
);
const DatesPlate = () => (
  <group>
    <Cyl p={[0, 0.02, 0]} a={[0.32, 0.26, 0.04, 30]} c={C.cream} />
    {[0, 1, 2].map((i) => <Sph key={i} p={[(i - 1) * 0.13, 0.08, Math.sin(i) * 0.05]} r={0.06} sc={[1, 0.8, 1.9]} c={C.choc} seg={10} />)}
  </group>
);
const Hurdles = ({ t, tex }) => (
  <group>
    <B p={[0, 0.01, 0]} s={[0.5, 0.02, 2.4]} c={C.hill2} />
    {[-0.7, 0, 0.7].map((z, i) => (
      <group key={i} position={[0, 0, z]}>
        <B p={[-0.22, 0.17, 0]} s={[0.03, 0.34, 0.03]} c={C.cream} />
        <B p={[0.22, 0.17, 0]} s={[0.03, 0.34, 0.03]} c={C.cream} />
        <B p={[0, 0.3, 0]} s={[0.5, 0.05, 0.03]} c={i === 1 ? C.red : C.cream} />
        {[-0.38, 0.38].map((x) => Array.from({ length: 3 }, (_, k) => <mesh key={x + '' + k} position={[x + (rnd(i * 9 + k) - 0.5) * 0.12, 0.09, (k - 1) * 0.1]} rotation={[0, 0, (rnd(k + i) - 0.5) * 0.5]}><coneGeometry args={[0.035, 0.2, 5]} /><M c={C.em} /></mesh>))}
      </group>
    ))}
  </group>
);
const Baby = ({ t, a }) => (
  <group>
    <group position={[-0.55, 0, 0.1]} rotation={[0, 0, Math.sin((t - a) * 2) * 0.08]}>{/* bottle */}
      <Cyl p={[0, 0.22, 0]} a={[0.09, 0.09, 0.4, 18]} c={C.paper} o={0.9} />
      <Cyl p={[0, 0.17, 0]} a={[0.082, 0.082, 0.28, 18]} c={C.cream} />
      <Cyl p={[0, 0.44, 0]} a={[0.095, 0.095, 0.05, 18]} c={C.mint} />
      <Sph p={[0, 0.5, 0]} r={0.045} sc={[1, 1.4, 1]} c={C.goldL} seg={10} />
    </group>
    <group position={[0.55, 0.05, 0.1]} rotation={[0, 0, 0.5 + Math.sin((t - a) * 5) * 0.25]}>{/* rattle */}
      <Cyl p={[0, 0.15, 0]} a={[0.02, 0.02, 0.3, 8]} c={C.gold} />
      <Sph p={[0, 0.36, 0]} r={0.1} c={C.mint} /><mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.015, 8, 20]} /><M c={C.goldL} /></mesh>
    </group>
    <group position={[0, 0, -0.35]}>{/* crib */}
      <B p={[0, 0.1, 0]} s={[0.8, 0.05, 0.45]} c={C.cream} />
      {Array.from({ length: 9 }, (_, i) => <B key={i} p={[(i - 4) * 0.095, 0.27, 0.22]} s={[0.02, 0.3, 0.02]} c={C.cream} />)}
      {Array.from({ length: 9 }, (_, i) => <B key={'b' + i} p={[(i - 4) * 0.095, 0.27, -0.22]} s={[0.02, 0.3, 0.02]} c={C.cream} />)}
      <B p={[0, 0.42, 0.22]} s={[0.82, 0.03, 0.03]} c={C.goldL} /><B p={[0, 0.42, -0.22]} s={[0.82, 0.03, 0.03]} c={C.goldL} />
      {[-1, 1].map((s) => <B key={s} p={[0.41 * s, 0.2, 0]} s={[0.04, 0.42, 0.47]} c={C.cream} />)}
      <Sph p={[0, 0.16, 0]} r={0.18} sc={[1.8, 0.3, 1]} c={C.mint} />
    </group>
  </group>
);
const Chocolate = ({ t, a }) => {
  const open = clamp01((t - a - 12.3) / 1.2);
  return (
    <group position={[0, 0.06, 0]} rotation={[0, 0, 0]}>
      {Array.from({ length: 8 }, (_, i) => <B key={i} p={[((i % 4) - 1.5) * 0.17, 0.05, (Math.floor(i / 4) - 0.5) * 0.17]} s={[0.15, 0.06, 0.15]} c={C.choc} r={0.5} />)}
      <B p={[0, 0.01, 0]} s={[0.7, 0.03, 0.36]} c={C.choc} />
      <group position={[0.36, 0.06, 0]} rotation={[0, 0, open * 2.3]}><B p={[-0.18 + open * 0, 0, 0]} s={[0.36, 0.1, 0.38]} c={C.gold} r={0.35} e={C.gold} ei={0.2} /></group>
      <B p={[-0.18 - open * 0.25, 0.06 - open * 0.03, 0]} s={[0.36, 0.1, 0.38]} c={C.goldL} r={0.35} />
    </group>
  );
};

// ───────────────────────── the room (persistent)
const Room = ({ t, tex, warm }) => {
  const stars = useMemo(() => Array.from({ length: 30 }, (_, i) => [lerp(-0.62, 0.62, rnd(i)), lerp(1.2, 2.45, rnd(i + 40))]), []);
  const arch = useMemo(() => {
    const s = new THREE.Shape(), w = 0.7, h = 1.2;
    s.moveTo(-w, 0.9); s.lineTo(-w, 0.9 + h); s.absarc(0, 0.9 + h, w, Math.PI, 0, true); s.lineTo(w, 0.9); s.closePath();
    return new THREE.ShapeGeometry(s, 32);
  }, []);
  const frame = useMemo(() => {
    const s = new THREE.Shape(), w = 0.8, h = 1.2;
    s.moveTo(-w, 0.82); s.lineTo(-w, 0.9 + h); s.absarc(0, 0.9 + h, w, Math.PI, 0, true); s.lineTo(w, 0.82); s.closePath();
    return new THREE.ShapeGeometry(s, 32);
  }, []);
  const sky = '#' + new THREE.Color(C.night0).lerp(new THREE.Color('#2f5f50'), warm).getHexString();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[16, 16]} /><meshStandardMaterial color={C.ink} roughness={1} /></mesh>
      <mesh position={[0, 3, -1.8]}><planeGeometry args={[16, 7]} /><meshStandardMaterial color={C.night1} roughness={1} /></mesh>
      {/* round pedestal the props sit on */}
      <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[1.45, 1.55, 0.1, 64]} /><meshStandardMaterial color={C.hill1} roughness={0.95} /></mesh>
      <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.38, 1.45, 64]} /><meshStandardMaterial color={C.gold} emissive={C.gold} emissiveIntensity={0.15 + warm * 0.4} /></mesh>
      <group position={[-1.35, 0, -1.78]}>
        <mesh geometry={frame}><meshStandardMaterial color={C.hill2} roughness={0.9} /></mesh>
        <mesh geometry={arch} position={[0, 0, 0.005]}><meshBasicMaterial color={sky} /></mesh>
        {stars.map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.01]}><circleGeometry args={[0.008 + rnd(i + 9) * 0.008, 6]} /><meshBasicMaterial color={C.goldL} transparent opacity={0.45 + 0.4 * Math.sin(t * 1.7 + i)} /></mesh>
        ))}
        <group position={[0.3, 2.15, 0.012]}>
          <mesh><circleGeometry args={[0.16, 40]} /><meshBasicMaterial color={C.cream} /></mesh>
          <mesh position={[0.07, 0.04, 0.001]}><circleGeometry args={[0.145, 40]} /><meshBasicMaterial color={sky} /></mesh>
        </group>
      </group>
      <group position={[1.5, 1.6, -1.2]}>
        <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.004, 0.004, 1.2, 4]} /><meshBasicMaterial color={C.gold} /></mesh>
        <mesh><cylinderGeometry args={[0.07, 0.09, 0.2, 6]} /><meshStandardMaterial color={C.goldL} emissive={C.gold} emissiveIntensity={1.2} flatShading /></mesh>
        <Glow tex={tex} scale={1.3 + warm * 0.9} opacity={0.7} />
      </group>
      {/* faint drifting motes */}
      {Array.from({ length: 12 }, (_, i) => {
        const p = ((t * 0.04 + rnd(i + 3)) % 1);
        return <Glow key={i} tex={tex} position={[lerp(-2, 2, rnd(i + 20)), lerp(0.2, 2.6, p), lerp(-1.5, 0.6, rnd(i + 50))]} scale={0.12} opacity={Math.sin(p * Math.PI) * (0.35 + warm * 0.5)} />;
      })}
    </group>
  );
};

// warmth of the light by meaning (spiritual energy, lantern, remembering) — 0 night, 1 warm
const WARM = [[0, 0.1], [14, 0.1], [25, 0.7], [27.5, 0.3], [80, 0.3], [86, 0.95], [93, 0.4], [113, 0.6], [124, 0.2], [132, 0.25], [140, 0.6], [192, 0.6], [200, 0.9], [220, 0.4],
  [228, 0.2], [251, 0.5], [266, 0.25], [286, 0.3], [292, 0.7], [303, 0.3], [338, 0.3], [345, 0.6], [372, 0.5], [381, 0.25], [433, 0.25], [451, 0.5], [460, 0.95], [464, 0.95]];

export const Scene = ({ t }) => {
  const tex = useGlowTex();
  const { camera } = useThree();
  // slow drifting three-quarter camera; leans in on each new prop
  const sway = Math.sin(t * 0.09) * 0.55;
  camera.position.set(sway + 0.2, 1.75 + Math.sin(t * 0.13) * 0.06, 4.45 + Math.cos(t * 0.07) * 0.12);
  camera.lookAt(0, 0.5, 0);
  const warm = kf(t, WARM);
  return (
    <>
      <ambientLight intensity={0.6 + warm * 0.25} color={'#d6e6de'} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.15} color={'#fff1d6'} />
      <pointLight position={[0, 1.6, 1.2]} intensity={0.8 + warm * 2.2} distance={6} color={C.goldL} />
      <Room t={t} tex={tex} warm={warm} />

      <Prop t={t} a={-1} b={14.9}><Stairs t={t} mode="intro" /></Prop>
      <Prop t={t} a={14.9} b={27.6} x={-0.55}><Dumbbell dim={ramp(t, 25.5, 26.5)} /></Prop>
      <Prop t={t} a={16.0} b={27.6} x={0.6}><Lantern tex={tex} t={t} glow={0.2 + ramp(t, 25.6, 26.6) * 0.8} /></Prop>
      <Prop t={t} a={27.6} b={47.0}><Rug /><group position={[0.05, 0, -0.1]}><Cane /></group></Prop>
      <Prop t={t} a={47.0} b={78.5} z={0.15} s={0.62} spin={0.05}><RugGrid n={kf(t, [[47.2, 0], [49.5, 36], [57.6, 36], [59.5, 20], [63.8, 20], [64.8, 8], [66.4, 8], [67.6, 36]])} /></Prop>
      <Prop t={t} a={47.0} b={78.5} z={-1.35} x={0.55} s={0.55} spin={0}><Dome /></Prop>
      <Prop t={t} a={78.5} b={93.0} x={0.55}><Lantern tex={tex} t={t} glow={ramp(t, 85.8, 86.8)} /></Prop>
      <Prop t={t} a={78.5} b={93.0} x={-0.5}><Rug w={0.7} d={1.0} /><Cane /></Prop>
      <Prop t={t} a={93.0} b={116.0} x={kf(t, [[110, 0], [111, -0.45]])}><Mushaf /></Prop>
      <Prop t={t} a={110.8} b={116.0} x={0.5}><Stopwatch t={t} a={110.8} /></Prop>
      <Prop t={t} a={116.0} b={132.5} spin={0.05}><Vessel t={t} /></Prop>
      <Prop t={t} a={132.5} b={168.0} spin={0.2}><Beads lit={kf(t, [[136, 0], [166, 33]])} /></Prop>
      <Prop t={t} a={156.0} b={168.0} spin={0}><SunMoon t={t} a={156} /></Prop>
      <Prop t={t} a={168.0} b={179.2}><BookStack t={t} /></Prop>
      <Prop t={t} a={179.2} b={192.6} spin={0}><Clock frac={kf(t, [[180.8, 0], [184.6, 1 / 3]])} /></Prop>
      <Prop t={t} a={192.6} b={220.0} spin={0.08}><Beads n={100} R={0.62} r={0.024} lit={kf(t, [[198.8, 0], [202.6, 100]])} /></Prop>
      <Prop t={t} a={220.0} b={244.5} x={0.5}><Fanous tex={tex} t={t} /></Prop>
      <Prop t={t} a={227.2} b={244.5} x={-0.45}><Chain t={t} broken={ramp(t, 230.2, 231.2)} /></Prop>
      <Prop t={t} a={244.5} b={257.0} spin={0.05}><Mirror tex={tex} glow={ramp(t, 250.8, 251.8)} /></Prop>
      <Prop t={t} a={257.0} b={270.0} x={0}><Chain t={t} broken={ramp(t, 265.2, 266.2)} /></Prop>
      <Prop t={t} a={270.0} b={286.0} spin={0}><Needs t={t} a={270} /></Prop>
      <Prop t={t} a={286.0} b={303.0} spin={0.05}><Candles t={t} tex={tex} a={289} /></Prop>
      <Prop t={t} a={303.0} b={316.5}><Football t={t} a={303} /></Prop>
      <Prop t={t} a={316.5} b={338.0} x={0.5}><Fanous tex={tex} t={t} /></Prop>
      <Prop t={t} a={316.5} b={338.0} x={-0.5} spin={0}><DatesPlate /></Prop>
      {t > 316 && t < 338.5 && <group scale={win(t, 316.5, 338)}><Crescent /></group>}
      <Prop t={t} a={338.0} b={381.0} spin={0.06}><Hurdles t={t} tex={tex} /></Prop>
      <Prop t={t} a={381.0} b={433.5}><Baby t={t} a={381} /></Prop>
      <Prop t={t} a={433.5} b={450.5} spin={0.1}><Chocolate t={t} a={433.5} /></Prop>
      <Prop t={t} a={450.5} b={470}><Stairs t={t} mode="end" /></Prop>
    </>
  );
};
