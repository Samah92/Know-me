import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree, useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {FPS, at, off} from './lines';
import {toneAt} from './tone';
type V3 = [number, number, number];
export const cl = (x: number, a = 0, b = 1) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const mix = (a: number, b: number, k: number) => a + (b - a) * k, PI = Math.PI, GA = 2.39996;
const rnd = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const v3 = (p: V3) => new THREE.Vector3(...p);
let ENV: THREE.Texture | null = null;
const Env: React.FC = () => {const {gl} = useThree(); useFrame(() => {gl.state.reset(); gl.resetState();}, -1); useMemo(() => {const p = new THREE.PMREMGenerator(gl); ENV = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose();}, [gl]); return null;};
const HALO = (() => {let t: THREE.DataTexture | null = null; return () => {if (t) return t; const n = 128, a = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) {const x = (i % n) / (n - 1) * 2 - 1, y = Math.floor(i / n) / (n - 1) * 2 - 1, d = Math.max(0, 1 - Math.hypot(x, y)); a.set([255, 255, 255, Math.round(255 * d * d * (3 - 2 * d))], i * 4);} t = new THREE.DataTexture(a, n, n, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;};})();
const Halo: React.FC<{p?: V3; s: number; c: string; o: number; depth?: boolean}> = ({p, s, c, o, depth = true}) => o < 0.01 ? null : <sprite position={p} scale={[s, s, 1]}><spriteMaterial map={HALO()} color={c} transparent opacity={o} depthWrite={false} depthTest={depth} fog={false} blending={THREE.AdditiveBlending}/></sprite>;

// ---- a rose: every petal follows its own opening curve -----------------
const IVORY = new THREE.Color('#fff8ee'), BLUSH = new THREE.Color('#f6bfa9'), HONEY = new THREE.Color('#f0b57c');
const rose = (open: number, N: number, nu: number, nv: number) => {
  const pos: number[] = [], col: number[] = [], idx: number[] = [], C = new THREE.Color();
  for (let j = 0; j < N; j++) {
    const u = j / (N - 1), phi = j * GA, o = ease(cl(open * 1.55 - (1 - u) * 0.55)), S = mix(mix(0.36, 0.46, o), 0.83, u ** 0.8), wMax = mix(0.21, 0.47, u), base = pos.length / 3;
    const a0 = mix(mix(0.5, 0.85, u), mix(0.32, 1.3, u), o), a1 = mix(mix(-0.5, -0.42, u), mix(-0.42, 0.62, u ** 0.9), o), tip = o * (0.12 + u * 0.95);
    let rho = 0.015 + 0.05 * u, y = -0.02 * u, t0 = 0;
    for (let b = 0; b <= nv; b++) {
      const t = 1 - (1 - b / nv) ** 1.5, ds = S * (t - t0), al = mix(a0, a1, t ** 0.9) + tip * t ** 5 - (1 - o) * mix(0.95, 0.5, u) * t ** 4; if (b) {rho = Math.max(0.012, rho + Math.sin(al) * ds); y += Math.cos(al) * ds; t0 = t;}
      const w = wMax * (t < 0.52 ? mix(0.34, 1, Math.sin(t / 0.52 * PI / 2) ** 1.2) : Math.sqrt(Math.max(0.0004, 1 - ((t - 0.52) / 0.48) ** 2.4)));
      for (let a = 0; a <= nu; a++) {
        const k = a / nu * 2 - 1, th = phi + k * w / Math.max(rho * 0.9 + 0.05, 0.17), cup = (0.16 * (1 - o) + 0.1 * o) * k * k * t, r = Math.max(0.01, rho - cup * mix(0.3, 0.9, o)), rip = o * u * 0.035 * Math.sin(k * 5 + j * 2.1) * t ** 3;
        pos.push(Math.cos(th) * r, y + cup * 0.35 + rip - 0.05 * k * k * t ** 4, Math.sin(th) * r);
        C.copy(IVORY).lerp(BLUSH, Math.max(0, (1 - u) * 0.62 + (1 - t) * 0.34 - 0.08)).lerp(HONEY, Math.max(0, 0.3 * (1 - t) - 0.06)); col.push(C.r, C.g, C.b);
        if (b < nv && a < nu) {const q = base + b * (nu + 1) + a; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2);}
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;};
const Petals: React.FC<{g: THREE.BufferGeometry; e?: number}> = ({g, e = 0.1}) => <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.62} side={THREE.DoubleSide} emissive="#d98a6c" emissiveIntensity={e} envMap={ENV} envMapIntensity={0.16}/></mesh>;
const LEAF = '#56643f', STEM = '#62703f';
const leafGeo = (() => {let g: THREE.BufferGeometry | null = null; return () => {if (g) return g; const p = new THREE.PlaneGeometry(1, 1, 8, 12), a = p.attributes.position; for (let i = 0; i < a.count; i++) {const t = a.getY(i) + 0.5, x = a.getX(i) * 2, w = 0.3 * Math.sin(PI * t ** 0.72) ** 0.9; a.setXYZ(i, x * w, t - 0.22 * t * t * 0.6, 0.2 * Math.sin(t * PI * 0.9) + Math.abs(x) * w * 0.42);} p.computeVertexNormals(); return g = p;};})();
const Leaf: React.FC<{p: V3; r: V3; s: number; c?: string}> = ({p, r, s, c = LEAF}) => <mesh geometry={leafGeo()} position={p} rotation={r} scale={s} castShadow receiveShadow><meshStandardMaterial color={c} roughness={0.7} side={THREE.DoubleSide} envMap={ENV} envMapIntensity={0.18}/></mesh>;

// ---- the stem: bowed by the weight, then upright -------------------------
const UP: V3[] = [[0, -0.7, 0], [0.05, 0.55, 0], [-0.05, 1.15, 0.02], [0.02, 1.72, 0], [0, 2.2, 0]], DOWN: V3[] = [[0, -0.7, 0], [-0.1, 0.62, 0], [-0.02, 1.34, 0.02], [0.3, 1.74, 0.04], [0.68, 1.5, 0.1]];
const stemAt = (bow: number, t: number) => new THREE.CatmullRomCurve3(UP.map((u, i) => {const d = DOWN[i], f = (i / 4) ** 2; return new THREE.Vector3(mix(u[0], d[0], bow) + Math.sin(t * 1.15) * 0.035 * f, mix(u[1], d[1], bow) + Math.sin(t * 0.9 + 1) * 0.014 * f, mix(u[2], d[2], bow) + Math.cos(t * 0.8) * 0.03 * f);}), false, 'catmullrom', 0.5);

// ---- the worries: dark stones, later weightless, later petals ------------
const stoneGeo = (n: number) => {const q0 = new THREE.IcosahedronGeometry(1, 9); q0.deleteAttribute('normal'); q0.deleteAttribute('uv'); const g = mergeVertices(q0, 1e-4), a = g.attributes.position; for (let i = 0; i < a.count; i++) {const x = a.getX(i), y = a.getY(i), z = a.getZ(i), d = 1 + 0.15 * Math.sin(x * 2.3 + n * 2) * Math.cos(y * 2.1 + n) + 0.1 * Math.sin(z * 3.1 + n * 5) + 0.05 * Math.sin(x * 6.3 + y * 5.1 + n * 3) + 0.022 * Math.sin(y * 15 + x * 11) * Math.sin(z * 13 + n); a.setXYZ(i, x * d * 1.08, y * d * 0.84, z * d);} g.computeVertexNormals(); return g;};
const ST = [{u: 0.56, l: 0.58, s: 0.155, to: [-0.66, 2.02, 0.2] as V3}, {u: 0.73, l: 0.98, s: 0.2, to: [-0.16, 2.7, 0] as V3}, {u: 0.86, l: 0.56, s: 0.135, to: [1.08, 1.5, 0.3] as V3}];
const GO = [at('d', 5) - 0.05, at('d', 5) + 0.4, at('d', 6) + 0.1];
const petalGeo = (() => {let g: THREE.BufferGeometry | null = null; return () => {if (g) return g; const p = new THREE.CircleGeometry(1, 14), a = p.attributes.position; for (let i = 0; i < a.count; i++) {const x = a.getX(i), y = a.getY(i); a.setXYZ(i, x * 0.72 * (1 + 0.18 * y), y, 0.35 * (x * x + y * y) - 0.1 * y);} p.computeVertexNormals(); return g = p;};})();
type Pt = {p: V3; r: V3; s: number}; const D = new THREE.Object3D();
const Flock: React.FC<{items: Pt[]; c: string; e?: number}> = ({items, c, e = 0.42}) => {const m = useMemo(() => {const q = new THREE.InstancedMesh(petalGeo(), new THREE.MeshStandardMaterial({color: c, roughness: 0.7, side: THREE.DoubleSide, emissive: '#e9a58a', emissiveIntensity: e}), 400); q.frustumCulled = false; return q;}, []); items.forEach((t, i) => {D.position.set(...t.p); D.rotation.set(...t.r); D.scale.setScalar(Math.max(1e-4, t.s)); D.updateMatrix(); m.setMatrixAt(i, D.matrix);}); m.count = items.length; m.instanceMatrix.needsUpdate = true; return <primitive object={m}/>;};
const Hero: React.FC<{s: number; still?: string}> = ({s, still}) => {
  const c0 = at('c', 0), lift = ease(cl(s, at('c', 1) - 0.1, 6.3)), rise = ease(cl(s, at('c', 2) - 0.1, 10.1)), bow = still ? 0 : 1 - 0.5 * ease(cl(s, at('c', 1), 6.6)) - 0.5 * ease(cl(s, 8.4, 10.9)), cv = stemAt(bow, s), head = cv.getPoint(1), tan = cv.getTangent(0.99), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan.lerp(new THREE.Vector3(0.04, 1, 0.72), 0.04 + 0.86 * rise).normalize());
  const open = 0.1 + 0.16 * ease(cl(s, at('c', 1), 7)) + 0.74 * ease(cl(s, 8.9, 13.2)), g = useMemo(() => rose(Math.min(1, open), 34, 12, 14), [open]), stem = useMemo(() => new THREE.TubeGeometry(cv, 60, 0.034, 10), [s]), geos = useMemo(() => ST.map((_, i) => stoneGeo(i + 1)), []);
  const petals: Pt[] = [];
  const stones = ST.map((o, i) => {const a = cv.getPoint(o.u), sw = Math.sin(s * 1.3 + i * 1.7) * 0.06, hang = v3([a.x + Math.sin(sw) * o.l, a.y - o.l, a.z + 0.05]), k = ease(cl(s, at('c', 1) - 0.05 + i * 0.14, at('c', 1) + 2.4 + i * 0.2)), fl = v3([o.to[0] + Math.sin(s * 0.7 + i * 2) * 0.06, o.to[1] + Math.sin(s * 0.95 + i) * 0.07, o.to[2]]), p = hang.clone().lerp(fl, k); p.x += Math.sin(k * PI) * (i === 1 ? 0.5 : i ? 0.25 : -0.35); p.z += Math.sin(k * PI) * 0.5;
    const d = s - GO[i], gone = ease(cl(d, 0, 0.75)), thr = 1 - cl(s, at('c', 1) + 0.05 + i * 0.08, at('c', 1) + 0.6 + i * 0.1);
    if (d > 0) for (let n = 0; n < 34; n++) {const b = rnd(n + i * 50), tt = Math.max(0, d - b * 0.5), L = 3.2 + rnd(n + 9 + i * 31) * 1.8, k2 = tt / L; if (k2 >= 1) continue; const th = n * GA, sp = o.s * 1.05 + 0.25 * (1 - Math.exp(-tt * 2)); petals.push({p: [p.x + Math.cos(th) * sp * (0.5 + b) + tt * (0.42 + 0.3 * rnd(n + 4)) + 0.25 * Math.sin(tt * 1.5 + n), p.y + Math.sin(th * 1.7) * sp + tt * (0.1 + 0.26 * rnd(n + 70)) + 0.1 * Math.sin(tt * 2.2 + n), p.z + Math.sin(th) * sp - tt * 0.1], r: [tt * 1.3 + n, tt * 0.9 + n * 2, tt * 0.7 + n * 3], s: (0.045 + 0.04 * rnd(n + 33)) * Math.min(1, tt * 4 + 0.001) * (1 - k2 ** 3) * (1 - cl(p.y + Math.sin(th * 1.7) * sp + tt * (0.1 + 0.26 * rnd(n + 70)), 2.95, 3.35))});}
    return <group key={i}>{gone < 0.999 && <mesh geometry={geos[i]} position={p} scale={o.s * (1 - gone)} rotation={[s * 0.16 * k + i, s * 0.22 * k + i * 2, 0]} castShadow><meshStandardMaterial color={'#' + new THREE.Color('#3b2a33').lerp(new THREE.Color('#e8a777'), cl(d, -0.25, 0.5)).getHexString()} roughness={0.72} metalness={0} emissive="#ff9c5a" emissiveIntensity={0.9 * cl(d, -0.3, 0.45)} envMap={ENV} envMapIntensity={0.2}/></mesh>}
      {thr > 0.01 && <mesh geometry={new THREE.TubeGeometry(new THREE.LineCurve3(a, p), 1, 0.007 * thr, 6)}><meshStandardMaterial color="#d9a67a" emissive="#ffb870" emissiveIntensity={0.25 + 1.6 * cl(s, c0 - 0.2, at('c', 1) + 0.1)} roughness={0.5}/></mesh>}
      <Halo p={[p.x, p.y, p.z]} s={o.s * 7} c="#ffb77d" o={0.55 * cl(d, -0.3, 0.3) * (1 - cl(d, 0.5, 1.5))}/></group>;});
  return <group>
    <mesh geometry={stem} castShadow receiveShadow><meshStandardMaterial color={STEM} roughness={0.7} envMap={ENV} envMapIntensity={0.15}/></mesh>
    {([[0.3, 0.5, 2.0, 0.62], [0.47, -0.6, -1.2, 0.58], [0.62, 0.55, 0.9, 0.46]] as number[][]).map(([u, ry, rz, sc], i) => {const p = cv.getPoint(u); return <Leaf key={i} p={[p.x, p.y, p.z]} r={[0.25, ry, i % 2 ? 1.05 : -1.05]} s={sc + Math.sin(s + i) * 0.006} c={i % 2 ? '#647248' : LEAF}/>;})}
    <group position={head} quaternion={q}><Petals g={g} e={0.16 + 0.12 * cl(s, 10, 13)}/>{[0, 1, 2, 3, 4].map(i => <group key={i} rotation={[0, i * 1.2566, 0]}><Leaf p={[0, -0.03, 0.03]} r={[mix(0.5, 1.9, Math.min(1, open)), 0, 0]} s={0.4} c="#5e6c41"/></group>)}</group>
    {stones}<Flock items={petals} c="#ffe3d0"/>
    <Halo p={[head.x, head.y + 0.35, head.z - 0.5]} s={4.4} c="#ff9d72" o={0.1 + 0.26 * ease(cl(s, 8.8, 12)) * (1 - 0.55 * cl(s, 13, 16))}/>
  </group>;};

// ---- a strand of golden pearls: every blessing adds one ------------------
const Pearls: React.FC<{s: number; still?: string}> = ({s, still}) => {const N = 33, out = ease(cl(s, 12.9, 15.4)); const m = useMemo(() => {const q = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({color: '#f3c77a', metalness: 0.75, roughness: 0.24, emissive: '#c9842f', emissiveIntensity: 0.35}), N); q.frustumCulled = false; return q;}, []); (m.material as THREE.MeshStandardMaterial).envMap = ENV;
  const pts = Array.from({length: N}, (_, i) => {const born = i < 4 ? -1 : 0.3 + (i - 4) * 0.215, k = still ? 1 : ease(cl(s, born, born + 0.7)), a = i / N * PI * 2 - s * 0.32 + 0.4, R = mix(1.32, 1.5, cl(s, 9, 12)) + out * 3.5, cy = mix(1.3, 2.05, ease(cl(s, 5, 10.5))) + out * 0.6; return {p: [Math.cos(a) * R + 0.28 * (1 - ease(cl(s, 5, 10))), cy + Math.sin(a) * 0.3 + Math.sin(a * 3 + s) * 0.03 + (1 - k) * 0.5, Math.sin(a) * R * 0.92] as V3, k: k * (1 - out)};});
  pts.forEach((q, i) => {D.position.set(...q.p); D.rotation.set(0, 0, 0); D.scale.setScalar(Math.max(1e-4, 0.038 * q.k * (i % 11 === 0 ? 1.45 : 1))); D.updateMatrix(); m.setMatrixAt(i, D.matrix);}); m.instanceMatrix.needsUpdate = true;
  return <group><primitive object={m}/>{pts.map((q, i) => <Halo key={i} p={q.p} s={0.26} c="#ffc873" o={0.2 * q.k * (0.75 + 0.25 * Math.sin(s * 2 + i))}/>)}</group>;};

// ---- the garden: one rose after another ----------------------------------
const NL = 10, STG = 16, hill = (x: number, z: number) => -0.28 + 0.2 * Math.sin(x * 0.32 + z * 0.2) + 0.16 * Math.sin(z * 0.42 + 1) - Math.max(0, -z - 16) * 0.02;
const SPOTS = (() => {const a: {x: number; z: number; s: number; h: number; d: number; r: number}[] = []; let i = 0; for (let n = 0; n < 1500 && a.length < 520; n++) {const z = 1.9 - 30 * rnd(n * 3 + 1) ** 0.82, W = 2.0 + Math.abs(z - 8) * 0.33, x = (rnd(n * 3 + 2) * 2 - 1) * W, d = Math.hypot(x, z * 0.8); if (d < 1.0 || (z > 0.3 && Math.abs(x) < 0.85)) continue; if (a.some(q => (q.x - x) ** 2 + (q.z - z) ** 2 < 0.19 + Math.abs(z) * 0.006)) continue; a.push({x, z, s: 0.36 + 0.2 * rnd(++i), h: 0.55 + 0.42 * rnd(i + 800), d, r: rnd(i + 300) * 6});} return a;})();
const Garden: React.FC<{s: number; show: number; gnd: string}> = ({s, show, gnd}) => {
  const set = useMemo(() => {const near = Array.from({length: STG}, (_, k) => rose(0.1 + 0.8 * k / (STG - 1), 17, 5, 5)), mat = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.65, side: THREE.DoubleSide, emissive: '#d98a6c', emissiveIntensity: 0.2}), ms = near.map(g => {const m = new THREE.InstancedMesh(g, mat, SPOTS.length); m.frustumCulled = false; m.receiveShadow = true; return m;});
    const lg = new THREE.PlaneGeometry(1, 1, 4, 6), la = lg.attributes.position; for (let i = 0; i < la.count; i++) {const t = la.getY(i) + 0.5, x = la.getX(i) * 2, w = 0.24 * Math.sin(PI * t ** 0.72) ** 0.9; la.setXYZ(i, x * w, t - 0.1 * t * t, 0.3 * Math.sin(t * PI * 0.8) * t + Math.abs(x) * w * 0.4);} lg.computeVertexNormals(); const lm = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.78, side: THREE.DoubleSide}), SPOTS.length * NL); lm.frustumCulled = false; lm.receiveShadow = true; const C = new THREE.Color(); let n = 0;
    SPOTS.forEach((q, i) => {for (let k = 0; k < NL; k++) {const a = k * GA + q.r, hk = k / NL, y = hill(q.x, q.z) + q.h * (0.02 + 0.74 * hk); D.position.set(q.x, y, q.z); D.rotation.set(0, a, 0); D.rotateX(0.55 + rnd(i + k) * 0.5); D.scale.setScalar((0.44 - 0.2 * hk) * (0.8 + 0.4 * rnd(i * 7 + k))); D.updateMatrix(); lm.setMatrixAt(n, D.matrix); lm.setColorAt(n, C.set('#1f2719').lerp(new THREE.Color('#69784a'), cl(0.1 + 0.75 * hk + 0.25 * rnd(i * 3 + k)))); n++;}}); return {ms, lm};}, []);
  const land = useMemo(() => {const g = new THREE.PlaneGeometry(90, 70, 70, 50); g.rotateX(-PI / 2); g.translate(0, 0, -26); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, hill(a.getX(i), a.getZ(i)) - 0.03); g.computeVertexNormals(); return g;}, []);
  const cnt = new Array(STG).fill(0); SPOTS.forEach((q, i) => {const t0 = at('f', 2) - 0.25 + q.d * 0.085 + rnd(i) * 0.35, k = show > 1 ? 1 : ease(cl(s, t0, t0 + 1.9)), st = Math.min(STG - 1, Math.round(k * (STG - 1) * (0.72 + 0.28 * rnd(i + 90)))), sc = q.s * (0.55 + 0.45 * k), sw = Math.sin(s * 1.1 + q.x + q.z) * 0.03; D.position.set(q.x + sw, hill(q.x, q.z) + q.h * (0.8 + 0.2 * k), q.z); D.rotation.set(0.42 + sw, q.r * 0.25 - 0.7, 0.22 * Math.sin(q.r * 3)); D.scale.setScalar(sc); D.updateMatrix(); set.ms[st].setMatrixAt(cnt[st]++, D.matrix);}); set.ms.forEach((m, k) => {m.count = cnt[k]; m.instanceMatrix.needsUpdate = true;});
  return <group><mesh geometry={land} receiveShadow><meshStandardMaterial color={gnd} roughness={1}/></mesh><primitive object={set.lm}/>{set.ms.map((m, k) => <primitive key={k} object={m}/>)}</group>;};

// ---- a quiet mosque on the horizon ----------------------------------------
const domeGeo = (r: number, h: number) => {const p: THREE.Vector2[] = []; for (let i = 0; i <= 26; i++) {const t = i / 26, a = t * PI / 2; p.push(new THREE.Vector2(r * Math.cos(a) ** 0.78 * (1 + 0.09 * Math.sin(t * PI)), h * (Math.sin(a) * 0.8 + 0.2 * t ** 3)));} return new THREE.LatheGeometry(p, 40);};
const Mosque: React.FC<{c: string; c2: string}> = ({c, c2}) => {const g = useMemo(() => [domeGeo(3.1, 3.9), domeGeo(1.35, 1.75), domeGeo(0.62, 1.25)], []); const B: React.FC<{s: V3; p: V3; k?: string}> = ({s, p, k = c}) => <mesh position={p}><boxGeometry args={s}/><meshStandardMaterial color={k} roughness={0.9} fog={false}/></mesh>, Y: React.FC<{a: number; b: number; h: number; p: V3}> = ({a, b, h, p}) => <mesh position={p}><cylinderGeometry args={[a, b, h, 24]}/><meshStandardMaterial color={c} roughness={0.9} fog={false}/></mesh>, Dm: React.FC<{i: number; p: V3}> = ({i, p}) => <group position={p}><mesh geometry={g[i]}><meshStandardMaterial color={c2} roughness={0.7} side={THREE.DoubleSide} fog={false}/></mesh><Y a={0.03} b={0.05} h={0.9} p={[0, [4.2, 2.1, 1.6][i], 0]}/></group>;
  return <group><B s={[13, 3, 6]} p={[0, 1.5, 0]}/><B s={[7.2, 1.2, 6.2]} p={[0, 3.5, 0]}/><Y a={3.05} b={3.05} h={1.1} p={[0, 4.6, 0]}/><Dm i={0} p={[0, 5.1, 0]}/>{[-4.9, 4.9].map(x => <Dm key={x} i={1} p={[x, 3.0, 0.6]}/>)}{[-8.2, 8.2].map(x => <group key={x} position={[x, 0, 0]}><Y a={0.6} b={0.72} h={10} p={[0, 5, 0]}/><Y a={0.95} b={0.72} h={0.45} p={[0, 8.4, 0]}/><Y a={0.5} b={0.55} h={2} p={[0, 11, 0]}/><Y a={0.8} b={0.55} h={0.35} p={[0, 11.9, 0]}/><Dm i={2} p={[0, 12.1, 0]}/></group>)}</group>;};

// ---- camera: one long, slow breath ------------------------------------------
type Key = [number, V3, V3];
const CAM: Key[] = [[0, [0.45, 1.75, 7.9], [0.28, 2.0, 0]], [3.2, [0.25, 1.75, 7.4], [0.28, 2.02, 0]], [6.6, [-0.3, 1.9, 7.2], [0.2, 2.3, 0]], [10.2, [-0.25, 2.5, 6.9], [0.1, 2.82, 0]], [12.5, [0, 2.95, 6.0], [0, 2.95, 0]], [15.9, [0, 3.3, 8.9], [0, 3.05, -4.5]], [21, [0, 3.4, 9.5], [0, 3.12, -5]]];
const camAt = (s: number) => {let i = 0; while (i < CAM.length - 2 && s > CAM[i + 1][0]) i++; const P = (k: number) => CAM[Math.min(CAM.length - 1, Math.max(0, k))], u = cl(s, P(i)[0], P(i + 1)[0]); const h = (j: 1 | 2, a: number) => {const p0 = P(i)[j][a], p1 = P(i + 1)[j][a], dt = P(i + 1)[0] - P(i)[0], m = (k: number) => k <= 0 || k >= CAM.length - 1 ? 0 : (P(k + 1)[j][a] - P(k - 1)[j][a]) / (P(k + 1)[0] - P(k - 1)[0]) * dt, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m(i) + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m(i + 1);}; return {p: [0, 1, 2].map(a => h(1, a)) as V3, l: [0, 1, 2].map(a => h(2, a)) as V3};};
const Cam: React.FC<{p: V3; look: V3; fov: number}> = ({p, look, fov}) => {const {camera} = useThree(); const c = camera as THREE.PerspectiveCamera; c.position.set(...p); c.fov = fov; c.lookAt(...look); c.updateProjectionMatrix(); c.updateMatrixWorld(); return null;};
export const World: React.FC<{f: number; w: number; h: number; mode?: 'main' | 'cover' | 'thumb'}> = ({f, w, h, mode = 'main'}) => {
  const still = mode === 'main' ? undefined : mode, s = f / FPS, T = toneAt(s); let {p, l} = camAt(s); if (mode === 'cover') {p = [0, 3.15, 7.4]; l = [0, 3.24, 0];} if (mode === 'thumb') {p = [0.1, 3.0, 4.7]; l = [0.85, 2.5, 0];}
  const wide = cl(s, 11.6, 14.6), amb: Pt[] = Array.from({length: 46}, (_, i) => {const L = 7 + rnd(i) * 5, u = ((s + rnd(i + 11) * L) / L) % 1, z = mix(1.0, -7, rnd(i + 21)), y = 0.7 + rnd(i + 41) * 2.5 + Math.sin(u * 7 + i) * 0.25 - u * 0.4; return {p: [mix(-4.2, 4.6, u) + rnd(i + 31) * 1.5 - 0.7, y, z], r: [s * 0.8 + i, s * 0.6 + i * 2, s * 0.5 + i], s: (0.035 + 0.03 * rnd(i + 51)) * Math.sin(u * PI) * cl(s, 10.4, 12.4) * (1 - cl(y, still ? 2.2 : 2.9, still ? 2.5 : 3.25))};});
  return <ThreeCanvas width={w} height={h} shadows camera={{fov: 32, position: p, near: 0.1, far: 140}} gl={{antialias: true, alpha: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
    <Env/><Cam p={p} look={l} fov={32}/><fog attach="fog" args={[T.low, T.near, T.far]}/><hemisphereLight args={['#fff1e4', '#a8635a', T.hemi]}/>
    <directionalLight position={[-3.6, 6.4, 4.6]} target-position={[0, 1, 0]} intensity={T.pow} color={T.sun} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-4} shadow-camera-far={20} shadow-bias={-0.0006} shadow-normalBias={0.025} shadow-radius={5}/>
    <directionalLight position={[1.5, 2.5, 8]} intensity={0.55} color="#ffd8c2"/><directionalLight position={[2.5, 3.2, -5]} intensity={1.5 + wide * 0.9} color="#ffb488"/>
    <Garden s={s} show={0} gnd={T.gnd}/>
    {wide > 0 && <group position={[0, -0.9, -60]} scale={0.5}><Mosque c={new THREE.Color(T.low).lerp(new THREE.Color('#a8544f'), 0.5 * wide).getStyle()} c2={new THREE.Color(T.low).lerp(new THREE.Color('#bd6f5a'), 0.5 * wide).getStyle()}/></group>}
    {wide > 0 && <Halo p={[0, 4, -66]} s={34} c="#ffb98a" o={0.16 * wide}/>}
    <Hero s={s} still={still}/><Pearls s={s} still={still}/><Flock items={amb} c="#ffe9da"/>
  </ThreeCanvas>;};
