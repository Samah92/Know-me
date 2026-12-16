import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

// Manarat night palette
export const C = {
  night0: '#0c201c', night1: '#132f29', ink: '#183b33', paper: '#fffaf0', cream: '#fbf5e6',
  gold: '#d9a520', goldL: '#f3cf6a', hill1: '#1d4a3f', hill2: '#25604f', em: '#2f8f6f',
  robe: '#efe6d2', skin: '#e2cfae', cap: '#fbf8f0',
};

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const ramp = (t, a, b) => ease((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (i) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
const D = Math.PI / 180;

// keyframes joined by a monotone cubic (continuous velocity, no overshoot)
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

// ───────── poses. Figure faces +x. bend<0 leans forward (deg). Arms either aim the hand at a target
// point (world x,y, solved by 2-link IK so hands really rest on thighs/knees) or use direct angles.
const HIP = [0, 0.16], SH_H = 0.44, L1 = 0.29, L2 = 0.29;
const ik = (bend, [hx, hy]) => {
  const b = bend * D, c = Math.cos(-b), s_ = Math.sin(-b);
  const x = hx - HIP[0], y = hy - HIP[1];
  const lx = x * c - y * s_, ly = x * s_ + y * c;            // target in the torso frame
  const dx = lx, dy = ly - SH_H;
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 1e-3);
  const base = Math.atan2(dx, -dy);
  const a1 = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const a2 = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
  return { sh: (base - a1) / D, el: (Math.PI - a2) / D };
};
const mk = (bend, head, hand, inw, turn = 0, ang = null, yaw = 0) => ({ bend, head, inw, turn, yaw, ...(ang || ik(bend, hand)) });
const P = {
  rest:   mk(0, 0, [0.27, 0.2], 0.12),
  takbir: mk(0, 0, null, 0.06, 0, { sh: 14, el: 148 }),
  chest:  mk(0, -6, null, 0.05, 0, { sh: 8, el: 118 }, 62),
  ruku:   mk(-24, -10, [0.31, 0.19], 0.12),
  sujud:  mk(-46, -16, [0.33, 0.18], 0.12),
  salR:   mk(0, 0, [0.27, 0.2], 0.12, 62),
  salL:   mk(0, 0, [0.27, 0.2], 0.12, -62),
};
// [time, pose]: the move into each key takes `mv` seconds and ends at its time
const SEQ = [
  [0, 'rest'], [9.9, 'takbir'], [11.5, 'chest'], [15.9, 'ruku'], [19.9, 'rest'],
  [22.2, 'sujud'], [24.9, 'rest'], [26.3, 'sujud'], [28.4, 'rest'], [31.6, 'salR'], [32.9, 'salL'], [34.0, 'rest'],
];
export const poseAt = (t) => {
  const mv = 0.75;
  const keys = {};
  for (const k of Object.keys(P.rest)) {
    const arr = [];
    SEQ.forEach(([ts, name], i) => {
      const v = P[name][k];
      if (i === 0) arr.push([ts, v]);
      else { arr.push([ts - mv, P[SEQ[i - 1][1]][k]]); arr.push([ts, v]); }
    });
    keys[k] = kf(t, arr);
  }
  return keys;
};

const useGlowTex = () => useMemo(() => {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.25, 'rgba(243,207,106,.5)');
  gr.addColorStop(0.6, 'rgba(217,165,32,.1)'); gr.addColorStop(1, 'rgba(217,165,32,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}, []);
const Glow = ({ tex, scale, opacity = 1, position }) => (
  <sprite position={position} scale={[scale, scale, 1]}>
    <spriteMaterial map={tex} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
  </sprite>
);

const Mat = ({ c, r = 0.85 }) => <meshStandardMaterial color={c} roughness={r} flatShading />;

// a limb segment hanging along -y from its pivot
const Seg = ({ len, r0, r1, c }) => (
  <mesh position={[0, -len / 2, 0]}><cylinderGeometry args={[r0, r1, len, 10]} /><Mat c={c} /></mesh>
);
const Arm = ({ side, sh, el, inw, yaw }) => (
  <group position={[0, SH_H, 0.2 * side]} rotation={[inw * side, yaw * side * D, sh * D]}>
    <mesh><sphereGeometry args={[0.055, 12, 10]} /><Mat c={C.robe} /></mesh>
    <Seg len={L1} r0={0.058} r1={0.05} c={C.robe} />
    <group position={[0, -L1, 0]} rotation={[0, 0, el * D]}>
      <mesh><sphereGeometry args={[0.048, 12, 10]} /><Mat c={C.robe} /></mesh>
      <Seg len={L2 - 0.05} r0={0.05} r1={0.042} c={C.robe} />
      <mesh position={[0, -L2 + 0.02, 0]} scale={[0.75, 1.1, 0.5]}><sphereGeometry args={[0.045, 10, 8]} /><Mat c={C.skin} /></mesh>
    </group>
  </group>
);

// faceless worshipper sitting cross-legged (no facial features by design)
const Figure = ({ pose }) => {
  const torso = useMemo(() => new THREE.LatheGeometry(
    [[0, -0.02], [0.24, -0.02], [0.22, 0.12], [0.19, 0.24], [0.2, 0.36], [0.19, 0.43], [0.12, 0.48], [0.06, 0.5], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 18), []);
  const legs = useMemo(() => {
    const mk = (a, b, r) => {
      const v = new THREE.Vector3().subVectors(b, a), len = v.length();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
      return { pos: a.clone().add(b).multiplyScalar(0.5), q, len, r };
    };
    const hipL = new THREE.Vector3(0.02, 0.05, 0.12), hipR = new THREE.Vector3(0.02, 0.05, -0.12);
    const kneeL = new THREE.Vector3(0.3, 0.06, 0.34), kneeR = new THREE.Vector3(0.3, 0.06, -0.34);
    const footL = new THREE.Vector3(0.3, 0.03, -0.12), footR = new THREE.Vector3(0.36, 0.05, 0.1);
    return [mk(hipL, kneeL, 0.085), mk(kneeL, footL, 0.065), mk(hipR, kneeR, 0.085), mk(kneeR, footR, 0.065), kneeL, kneeR];
  }, []);
  return (
    <group position={[0, 0.06, 0]}>
      {legs.slice(0, 4).map((l, i) => (
        <mesh key={i} position={l.pos} quaternion={l.q}><capsuleGeometry args={[l.r, l.len, 4, 10]} /><Mat c={C.robe} /></mesh>
      ))}
      {/* skirt of the robe */}
      <mesh position={[0.06, 0.07, 0]} scale={[1.25, 0.5, 1.15]}><sphereGeometry args={[0.26, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c={C.robe} /></mesh>
      {/* torso bends at the hip */}
      <group position={[HIP[0], HIP[1] - 0.06, 0]} rotation={[0, 0, pose.bend * D]}>
        <mesh geometry={torso} scale={[0.85, 1, 1.12]}><Mat c={C.robe} /></mesh>
        <group position={[0, SH_H + 0.04, 0]} rotation={[0, pose.turn * D, pose.head * D]}>
          <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.05, 0.06, 0.08, 10]} /><Mat c={C.skin} /></mesh>
          <mesh position={[0, 0.17, 0]} scale={[1, 1.12, 0.95]}><sphereGeometry args={[0.11, 20, 16]} /><Mat c={C.skin} r={0.7} /></mesh>
          {/* kufi cap */}
          <mesh position={[0, 0.2, 0]} scale={[1.03, 0.9, 1.0]}><sphereGeometry args={[0.112, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.3]} /><Mat c={C.cap} /></mesh>
        </group>
        <Arm side={1} sh={pose.sh} el={pose.el} inw={pose.inw} yaw={pose.yaw} />
        <Arm side={-1} sh={pose.sh} el={pose.el} inw={pose.inw} yaw={pose.yaw} />
      </group>
    </group>
  );
};

// thin flat ray from the hip showing a bend angle
const AngleRay = ({ deg, color, o, len = 0.78 }) => (
  <group position={[HIP[0], HIP[1], 0.32]} rotation={[0, 0, deg * D]}>
    <mesh position={[0, len / 2, 0]}><boxGeometry args={[0.014, len, 0.002]} /><meshBasicMaterial color={color} transparent opacity={o} depthTest={false} /></mesh>
    <mesh position={[0, len, 0]}><circleGeometry args={[0.03, 16]} /><meshBasicMaterial color={color} transparent opacity={o} depthTest={false} /></mesh>
  </group>
);

const Room = ({ t, tex, warm }) => {
  const stars = useMemo(() => Array.from({ length: 26 }, (_, i) => [lerp(-0.62, 0.62, rnd(i)), lerp(1.2, 2.45, rnd(i + 40))]), []);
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
  return (
    <group>
      {/* floor + back wall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial color={C.ink} roughness={1} /></mesh>
      <mesh position={[0, 3, -1.6]}><planeGeometry args={[14, 7]} /><meshStandardMaterial color={C.night1} roughness={1} /></mesh>
      {/* arched window with night sky (moon, stars) */}
      <group position={[0.15, 0, -1.58]}>
        <mesh geometry={frame}><meshStandardMaterial color={C.hill2} roughness={0.9} /></mesh>
        <mesh geometry={arch} position={[0, 0, 0.005]}><meshBasicMaterial color={warm > 0 ? `#${new THREE.Color(C.night0).lerp(new THREE.Color('#3a6e5c'), warm).getHexString()}` : C.night0} /></mesh>
        {stars.map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.01]}><circleGeometry args={[0.008 + rnd(i + 9) * 0.008, 6]} /><meshBasicMaterial color={C.goldL} transparent opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} /></mesh>
        ))}
        <group position={[0.3, 2.15, 0.012]}>
          <mesh><circleGeometry args={[0.16, 40]} /><meshBasicMaterial color={C.cream} /></mesh>
          <mesh position={[0.07, 0.04, 0.001]}><circleGeometry args={[0.145, 40]} /><meshBasicMaterial color={C.night0} /></mesh>
        </group>
      </group>
      {/* prayer rug (plain, emerald with a gold border) */}
      <group position={[0.25, 0.006, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.5, 0.95]} /><meshStandardMaterial color={C.gold} roughness={0.9} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}><planeGeometry args={[1.38, 0.83]} /><meshStandardMaterial color={C.em} roughness={0.95} /></mesh>
      </group>
      {/* hanging lantern glow */}
      <group position={[-0.9, 1.25, -0.9]}>
        <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.004, 0.004, 1.1, 4]} /><meshBasicMaterial color={C.gold} /></mesh>
        <mesh><cylinderGeometry args={[0.07, 0.09, 0.2, 6]} /><meshStandardMaterial color={C.goldL} emissive={C.gold} emissiveIntensity={1.2} flatShading /></mesh>
        <Glow tex={tex} scale={1.4 + warm * 0.8} opacity={0.75} />
      </group>
    </group>
  );
};

export const Scene = ({ t }) => {
  const tex = useGlowTex();
  const { camera } = useThree();
  const pose = poseAt(t);
  // camera: wide three-quarter view, closer for ruku/sujud, wide again for the ending
  const cx = kf(t, [[0, 1.3], [3.5, 1.1], [9, 1.0], [15, 0.8], [21, 0.7], [29, 0.9], [34, 1.1], [39, 1.2], [46, 1.3]]);
  const cy = kf(t, [[0, 0.95], [3.5, 1.0], [9, 0.95], [15, 0.9], [21, 0.92], [29, 0.95], [34, 1.0], [39, 1.05], [46, 1.1]]);
  const cz = kf(t, [[0, 3.9], [3.5, 4.2], [9, 3.8], [15, 3.5], [21, 3.7], [29, 3.8], [34, 4.0], [39, 4.2], [46, 4.5]]);
  const ly = kf(t, [[0, 0.98], [3.5, 1.05], [9, 0.98], [15, 0.9], [21, 0.95], [29, 0.98], [34, 1.02], [39, 1.1], [46, 1.15]]);
  camera.position.set(cx, cy, cz);
  camera.lookAt(0.15, ly, 0);

  const guide = ramp(t, 22.6, 23.3) * (1 - ramp(t, 28.4, 28.9));
  const warm = ramp(t, 39, 44);
  return (
    <>
      <ambientLight intensity={0.55 + warm * 0.25} color={'#d6e6de'} />
      <directionalLight position={[2.5, 3.5, 3]} intensity={1.1} color={'#fff1d6'} />
      <pointLight position={[-0.9, 1.2, -0.6]} intensity={2.2 + warm * 2} distance={5} color={C.goldL} />
      <Room t={t} tex={tex} warm={warm} />
      <Figure pose={pose} />
      {/* ruku line (faint) vs sujud line (gold): sujud is lower than ruku */}
      {guide > 0 && <>
        <AngleRay deg={P.ruku.bend} color={C.cream} o={0.55 * guide} />
        <AngleRay deg={P.sujud.bend} color={C.goldL} o={0.95 * guide} />
      </>}
      {/* gentle motes for the ending */}
      {t > 39 && Array.from({ length: 14 }, (_, i) => {
        const p = ((t - 39) * 0.12 + rnd(i + 3)) % 1;
        return <Glow key={i} tex={tex} position={[lerp(-1, 1.4, rnd(i + 20)), lerp(0.3, 2.3, p), lerp(-1, 0.8, rnd(i + 50))]} scale={0.18} opacity={Math.sin(p * Math.PI) * 0.8 * ramp(t, 39, 40.5)} />;
      })}
    </>
  );
};
