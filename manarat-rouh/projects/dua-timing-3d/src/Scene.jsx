import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

// Manarat night palette (dark emerald-ink base, cream paper, gold accents)
export const C = {
  night0: '#0c201c', night1: '#132f29', ink: '#183b33', paper: '#fffaf0', cream: '#fbf5e6',
  gold: '#d9a520', goldL: '#f3cf6a', hill1: '#1d4a3f', hill2: '#25604f', hill3: '#2f8f6f',
  leaf: '#5aa58a', leafL: '#8fc9b0', bark: '#e8dcc0',
};

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const ramp = (t, a, b) => ease((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const back = (x) => { x = clamp01(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const rnd = (i) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
// keyframes [[t, value], ...] joined by a monotone cubic: velocity stays continuous through each key
// (no stop-and-go between moves) and never overshoots; holds still at the first and last key.
export const kf = (t, keys) => {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  const m = keys.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  let i = 0; while (t > keys[i + 1][0]) i++;
  const [t0, v0] = keys[i], [t1, v1] = keys[i + 1], h = t1 - t0, s = (t - t0) / h;
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * v0 + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * v1 + (s3 - s2) * h * m[i + 1];
};

const useGlowTex = () => useMemo(() => {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.25, 'rgba(243,207,106,.55)');
  gr.addColorStop(0.6, 'rgba(217,165,32,.12)'); gr.addColorStop(1, 'rgba(217,165,32,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}, []);

const Glow = ({ tex, scale, opacity = 1, position }) => (
  <sprite position={position} scale={[scale, scale, 1]}>
    <spriteMaterial map={tex} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
  </sprite>
);

// one light-orb = a dua
const Orb = ({ tex, position, s = 1, o = 1 }) => (
  <group position={position}>
    <mesh scale={0.12 * s}><sphereGeometry args={[1, 24, 24]} /><meshBasicMaterial color={C.paper} transparent opacity={o} /></mesh>
    <Glow tex={tex} scale={1.4 * s} opacity={0.9 * o} />
  </group>
);

// paper-cut hill layer
const Hill = ({ y, z, color, seed, amp = 0.35, w = 16 }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, -6);
    for (let i = 0; i <= 40; i++) {
      const x = -w / 2 + (w * i) / 40;
      sh.lineTo(x, Math.sin(x * 0.7 + seed) * amp + Math.sin(x * 1.9 + seed * 2) * amp * 0.35);
    }
    sh.lineTo(w / 2, -6); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 });
  }, [seed, amp, w]);
  return <mesh geometry={geo} position={[0, y, z]}><meshStandardMaterial color={color} flatShading roughness={0.9} /></mesh>;
};

const Stars = ({ t }) => {
  const geo = useMemo(() => {
    const n = 260, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (rnd(i) - 0.5) * 22; p[i * 3 + 1] = rnd(i + 500) * 16 - 2; p[i * 3 + 2] = -8 - rnd(i + 900) * 4; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g;
  }, []);
  const dawn = ramp(t, 19.5, 24);
  return (
    <points geometry={geo}>
      <pointsMaterial color={C.goldL} size={0.06} transparent opacity={(0.55 + 0.25 * Math.sin(t * 3)) * (1 - dawn * 0.8)} depthWrite={false} />
    </points>
  );
};

// crescent: a lit disc with a dark disc offset in front
const Crescent = ({ position, o }) => (
  <group position={position}>
    <mesh><circleGeometry args={[0.32, 48]} /><meshBasicMaterial color={C.cream} transparent opacity={o} /></mesh>
    <mesh position={[0.14, 0.09, 0.01]}><circleGeometry args={[0.3, 48]} /><meshBasicMaterial color={C.night1} transparent opacity={o} /></mesh>
  </group>
);

const Leaf = ({ position, rot, s, color }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    sh.quadraticCurveTo(0.28, 0.3, 0, 0.8); sh.quadraticCurveTo(-0.28, 0.3, 0, 0);
    return new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false });
  }, []);
  return <mesh geometry={geo} position={position} rotation={[0, 0, rot]} scale={s}><meshStandardMaterial color={color} flatShading side={THREE.DoubleSide} /></mesh>;
};

// seed -> sprout -> tree, g in [0, 2]
const Tree = ({ t, tex }) => {
  const g = kf(t, [[8.6, 0], [12.4, 1], [14.2, 1.15], [17.2, 2]]);
  const sprout = clamp01(g), tree = clamp01(g - 1);
  const h = 0.9 * sprout + 1.4 * tree, r = 0.05 + 0.13 * tree;
  const blossoms = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = rnd(i + 30) * Math.PI * 2, rr = 0.35 + rnd(i + 60) * 1.0;
    return [Math.cos(a) * rr * 1.15, 0.35 + Math.sin(a) * rr * 0.65, (rnd(i + 90) - 0.5) * 0.6];
  }), []);
  const branches = [[-0.75, 0.55, 0.8], [0.7, 0.7, -0.8], [-0.35, 0.95, 0.35], [0.4, 1.05, -0.4]];
  return (
    <group position={[0, -2.75, 1.4]}>
      {/* mound */}
      <mesh scale={[1.3, 0.38, 0.9]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={C.hill2} flatShading /></mesh>
      {/* seed (visible before it sprouts) */}
      <mesh position={[0, 0.36, 0.2]} scale={0.11 * (1 - sprout)}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color={C.gold} emissive={C.gold} emissiveIntensity={0.4} /></mesh>
      {sprout > 0.01 && (
        <group position={[0, 0.3, 0]}>
          <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r * 0.6, r, h, 10]} /><meshStandardMaterial color={tree > 0.1 ? C.bark : C.leafL} flatShading /></mesh>
          {/* sprout leaves at the tip, fade into canopy */}
          <Leaf position={[0, h, 0.02]} rot={-0.9} s={0.6 * back(ramp(t, 10, 11.5)) * (1 - tree * 0.6)} color={C.leaf} />
          <Leaf position={[0, h, 0.02]} rot={0.9} s={0.6 * back(ramp(t, 10.6, 12)) * (1 - tree * 0.6)} color={C.leafL} />
          {branches.map(([x, y, rz], i) => {
            const k = ramp(tree, 0.15 + i * 0.1, 0.6 + i * 0.1);
            return k > 0.01 && (
              <mesh key={i} position={[x * 0.5 * k, 0.75 * h * y + 0.4 * k * 0.5, 0]} rotation={[0, 0, rz]}>
                <cylinderGeometry args={[0.04, 0.07, 1.1 * k, 8]} /><meshStandardMaterial color={C.bark} flatShading />
              </mesh>
            );
          })}
          {/* canopy of paper leaves */}
          {tree > 0.2 && blossoms.map((p, i) => (
            <Leaf key={'l' + i} position={[p[0] * 1.1, h * 0.72 + p[1] * 0.9, p[2] - 0.15]} rot={rnd(i + 7) * 6.28}
              s={0.75 * back(ramp(tree, 0.3 + (i % 8) * 0.04, 0.7 + (i % 8) * 0.04))} color={i % 2 ? C.leaf : C.hill3} />
          ))}
          {/* golden blossoms = better than you asked */}
          {blossoms.map((p, i) => {
            const k = back(ramp(t, 15.2 + i * 0.16, 15.9 + i * 0.16));
            return k > 0.01 && (
              <group key={'b' + i} position={[p[0], h * 0.75 + p[1], p[2] + 0.25]}>
                <mesh scale={0.09 * k}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color={C.goldL} emissive={C.gold} emissiveIntensity={0.9} flatShading /></mesh>
                <Glow tex={tex} scale={0.7 * k} opacity={0.65} />
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
};

export const Scene = ({ t }) => {
  const tex = useGlowTex();
  const { camera } = useThree();
  // camera path
  const cy = kf(t, [[0, -1.2], [2.4, -1.0], [7.6, 1.6], [9.2, -1.4], [13, -1.3], [17.5, 0.2], [25, 0.7]]);
  const cz = kf(t, [[0, 12], [2.4, 11.4], [7.6, 12.5], [9.2, 7.5], [13, 7.2], [17.5, 12.5], [25, 13.2]]);
  const ly = kf(t, [[0, -1.2], [2.4, -0.9], [7.6, 2.4], [9.2, -1.9], [13, -1.7], [17.5, 0.5], [25, 1.1]]);
  camera.position.set(Math.sin(t * 0.2) * 0.3, cy, cz);
  camera.lookAt(0, ly, 0);

  // main dua orb: rises, hesitates (hook), then ascends to the sky
  const oy = kf(t, [[0, -2.35], [1.9, -0.75], [2.9, -0.5], [7.4, 5.2]]);
  const others = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    x: (rnd(i + 3) - 0.5) * 7, d: 3.0 + rnd(i + 11) * 2.6, z: -1 - rnd(i + 17) * 3, s: 0.45 + rnd(i + 23) * 0.5,
  })), []);
  const dawn = ramp(t, 19.4, 24.5);
  const sunY = lerp(-4.6, -1.2, dawn);
  return (
    <>
      <ambientLight intensity={0.55 + dawn * 0.4} color={'#cfe3da'} />
      <directionalLight position={[3, 5, 6]} intensity={0.9 + dawn * 0.8} color={dawn > 0.3 ? '#ffe2a8' : '#e9f1ea'} />
      <pointLight position={[0, -1.2, 3]} intensity={ramp(t, 14.5, 17) * 6} distance={8} color={C.goldL} />
      <Stars t={t} />
      {/* days passing over the growing seed */}
      {[0, 1].map((i) => {
        const p = clamp01((t - 8.6 - i * 2.2) / 2.4);
        return p > 0 && p < 1 && <Crescent key={i} position={[lerp(-3.2, 3.2, p), -1.5 + Math.sin(p * Math.PI) * 0.55, -6]} o={Math.sin(p * Math.PI)} />;
      })}
      {/* dawn sun behind the hills */}
      <group position={[0, sunY, -5.5]}>
        <mesh><circleGeometry args={[1.2, 64]} /><meshBasicMaterial color={'#ffe3a0'} transparent opacity={dawn} /></mesh>
        <Glow tex={tex} scale={9 * (0.5 + dawn)} opacity={dawn} />
      </group>
      <Hill y={-2.3} z={-4} color={C.ink} seed={1.3} amp={0.5} w={24} />
      <Hill y={-2.7} z={-2.2} color={C.hill1} seed={2.9} amp={0.4} w={20} />
      <Hill y={-3.0} z={-0.4} color={C.hill2} seed={4.4} amp={0.3} />
      {/* the dua */}
      <Orb tex={tex} position={[lerp(0, 0.5, ramp(t, 2.6, 7.4)), oy, lerp(1.6, -2, ramp(t, 2.4, 7.4))]} s={lerp(1.1, 0.7, ramp(t, 2.6, 7.4))} o={Math.min(clamp01(t / 0.5), 1 - ramp(t, 8.6, 9.6))} />
      {/* other duas, all heard */}
      {others.map((o, i) => {
        const p = ramp(t, 3.4 + i * 0.12, 3.4 + i * 0.12 + o.d);
        return p > 0 && <Orb key={i} tex={tex} position={[o.x, lerp(-2.6, 3 + rnd(i + 41) * 3, p), o.z]} s={o.s} o={(1 - ramp(t, 8.4, 9.4)) * Math.min(1, p * 4)} />;
      })}
      <Tree t={t} tex={tex} />
      {/* gentle gold motes over the tree */}
      {t > 14.5 && others.map((o, i) => {
        const p = ((t - 14.5) * 0.18 + rnd(i + 70)) % 1;
        return <Glow key={'m' + i} tex={tex} position={[o.x * 0.5, lerp(1.2, -2.4, p), 1.6]} scale={0.35} opacity={Math.sin(p * Math.PI) * 0.8 * ramp(t, 14.5, 15.5)} />;
      })}
    </>
  );
};
