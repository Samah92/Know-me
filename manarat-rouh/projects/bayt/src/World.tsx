import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree, useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {FPS} from './lines';
import {toneAt} from './tone';
type V3 = [number, number, number];
export const cl = (x: number, a = 0, b = 1) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const back = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const C = {cream: '#fbf3e7', ivory: '#f3e4d0', sand: '#e3c8a9', blush: '#e2b09c', rose: '#cf8d78', clay: '#b5694f', deep: '#8a4a37', taupe: '#8f7060', esp: '#4a3026', gold: '#c99a4b', kiswa: '#2b211d'};
let ENV: THREE.Texture | null = null;
// the GL state is reset before each frame, otherwise long renders lose the depth test after a scene change
const Env: React.FC = () => {const {gl} = useThree(); useFrame(() => {gl.state.reset(); gl.resetState();}, -1); useMemo(() => {const p = new THREE.PMREMGenerator(gl); ENV = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose();}, [gl]); return null;};
const M: React.FC<{c: string; m?: number; r?: number; e?: number; ec?: string; ds?: boolean; flat?: boolean}> = ({c, m = 0, r = 0.85, e = 0, ec, ds, flat}) => <meshStandardMaterial color={c} metalness={m} roughness={r} emissive={ec ?? c} emissiveIntensity={e} side={ds ? THREE.DoubleSide : THREE.FrontSide} flatShading={!!flat} envMap={ENV} envMapIntensity={m > 0.4 ? 0.9 : 0.12}/>;
type P = {p?: V3; r?: V3; c: string; m?: number; ro?: number; e?: number};
const Box: React.FC<P & {s: V3}> = ({s, p, r, c, m, ro, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><M c={c} m={m} r={ro} e={e}/></mesh>;
const Ball: React.FC<P & {s: number | V3}> = ({s, p, r, c, m, ro, e}) => <mesh position={p} scale={s} rotation={r} castShadow receiveShadow><sphereGeometry args={[1, 32, 24]}/><M c={c} m={m} r={ro} e={e}/></mesh>;
const Cyl: React.FC<P & {a: number; b: number; h: number; n?: number}> = ({a, b, h, n = 40, p, r, c, m, ro, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[a, b, h, n]}/><M c={c} m={m} r={ro} e={e}/></mesh>;
const Tube: React.FC<{k: string; pts: V3[]; r: number; c: string; m?: number; e?: number}> = ({k, pts, r, c, m, e}) => {const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), false, 'catmullrom', 0.2), 60, r, 10), [k]); return <mesh geometry={g} castShadow><M c={c} m={m} e={e}/></mesh>;};

// ---- heart -------------------------------------------------------------
const heartPts = (n = 90) => Array.from({length: n}, (_, i) => {const t = i / n * Math.PI * 2; return new THREE.Vector2(16 * Math.sin(t) ** 3 / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 + 0.12);});
const EX = {depth: 0.3, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.16, bevelSegments: 9, curveSegments: 40};
const heartGeo = (() => {let g: THREE.BufferGeometry | null = null; return () => g ??= (() => {const q = new THREE.ExtrudeGeometry(new THREE.Shape(heartPts()), EX); q.translate(0, 0, -0.15); return q;})();})();
const Heart: React.FC<{s?: number; p?: V3; r?: V3; c?: string; e?: number}> = ({s = 1, p, r, c = C.rose, e = 0}) => <mesh geometry={heartGeo()} position={p} rotation={r} scale={s} castShadow receiveShadow><M c={c} r={0.5} e={e} ec="#d08a6e"/></mesh>;
const ZIG: [number, number][] = [[0.0, 0.41], [0.15, 0.22], [-0.13, 0.02], [0.14, -0.2], [-0.1, -0.42], [0.08, -0.64], [0.0, -0.88]];
const Mending: React.FC<{sec: number}> = ({sec}) => { // two halves come together, the crack fills with gold
  const g = useMemo(() => {const h = heartPts(120), mk = (side: 1 | -1) => {const o = h.filter(q => q.x * side > 0.03), z = ZIG.map(q => new THREE.Vector2(...q)); const pts = side > 0 ? [...o, ...z.slice().reverse()] : [...o, ...z]; const x = new THREE.ExtrudeGeometry(new THREE.Shape(pts), {...EX, bevelSize: 0.05, bevelThickness: 0.1, bevelSegments: 5}); x.translate(0, 0, -0.15); return x;}; return [mk(1), mk(-1)];}, []);
  const k = ease(cl(sec, 26.7, 28.1)), gold = ease(cl(sec, 27.7, 28.9)), beat = 1 + 0.035 * Math.max(0, Math.sin((sec - 28.6) * 5)) * cl(sec, 28.6, 29);
  return <group position={[0, 1.95 + Math.sin(sec * 1.5) * 0.05, 0]} scale={1.15 * beat} rotation={[0, Math.sin(sec * 0.8) * 0.22, 0]}>
    {g.map((x, i) => {const d = i ? -1 : 1; return <mesh key={i} geometry={x} position={[d * (1 - k) * 0.42 + d * 0.035, -(1 - k) * (i ? 0.16 : 0.02), 0]} rotation={[0, 0, -d * (1 - k) * 0.2]} castShadow receiveShadow><M c={C.rose} r={0.5} e={gold * 0.13} ec="#d08a6e"/></mesh>;})}
    {gold > 0.01 && [0.27, -0.27].map(z => <group key={z} position={[0, 0, z]} scale={[gold, gold, 1]}><Tube k={'z' + z} r={0.042} c="#e0ae55" m={0.7} e={0.3} pts={ZIG.map(q => [q[0], q[1] - 0.02, 0] as V3)}/>
      <Tube k={'z1' + z} r={0.026} c="#e0ae55" m={0.7} e={0.3} pts={[[0.14, -0.2, 0], [0.33, -0.13, 0], [0.46, -0.27, 0]]}/><Tube k={'z2' + z} r={0.026} c="#e0ae55" m={0.7} e={0.3} pts={[[-0.13, 0.02, 0], [-0.27, 0.2, 0], [-0.5, 0.17, 0], [-0.62, 0.32, 0]]}/></group>)}
  </group>;
};

// ---- places ------------------------------------------------------------
const archShape = (w: number, h: number, inner?: [number, number]) => {const f = (s: THREE.Path, W: number, H: number) => {const y = H - W * 0.72; s.moveTo(-W / 2, 0); s.lineTo(-W / 2, y); s.quadraticCurveTo(-W / 2, y + W * 0.45, 0, H); s.quadraticCurveTo(W / 2, y + W * 0.45, W / 2, y); s.lineTo(W / 2, 0); s.closePath();}; const s = new THREE.Shape(); f(s, w, h); if (inner) {const q = new THREE.Path(); f(q, inner[0], inner[1]); s.holes.push(q);} return s;};
const Arch: React.FC<{w: number; h: number; t?: number; d?: number; c: string; p?: V3; r?: V3; fill?: boolean}> = ({w, h, t = 0.2, d = 0.3, c, p, r, fill}) => {const g = useMemo(() => new THREE.ExtrudeGeometry(archShape(w, h, fill ? undefined : [w - t * 2, h - t * 1.1]), {depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 18}), [w, h, t, d, fill]); return <mesh geometry={g} position={p} rotation={r} castShadow receiveShadow><M c={c}/></mesh>;};
const Palm: React.FC<{p: V3; s: number; t: number}> = ({p, s, t}) => <group position={p} scale={s}><Tube k="palm" r={0.085} c="#a98467" pts={[[0, 0, 0], [0.12, 0.9, 0], [0.06, 1.8, 0], [0.22, 2.6, 0]]}/>{Array.from({length: 9}, (_, i) => <group key={i} position={[0.22, 2.6, 0]} rotation={[0, i * 0.698, Math.sin(t * 1.1 + i) * 0.03]}><Tube k="frond" r={0.05} c={i % 2 ? '#a3a07c' : '#b6ad88'} pts={[[0, 0, 0], [0.45, 0.24, 0], [0.9, 0.06, 0], [1.15, -0.42, 0]]}/></group>)}</group>;
const House: React.FC<{sec: number}> = ({sec}) => {const o = ease(cl(sec, 6.2, 7.0)), w = 0.35 + 0.65 * cl(sec, 4.8, 5.8); return <group rotation={[0, -0.3, 0]}>
  <Box s={[2.3, 1.7, 1.9]} p={[0, 0.85, 0]} c={C.ivory}/><Box s={[2.46, 0.14, 2.06]} p={[0, 1.74, 0]} c={C.blush}/><Box s={[1.1, 1.0, 1.3]} p={[1.55, 0.5, -0.1]} c={C.sand}/><Box s={[1.2, 0.1, 1.42]} p={[1.55, 1.03, -0.1]} c={C.rose}/>
  <mesh position={[0, 1.8, 0]} castShadow receiveShadow><sphereGeometry args={[0.78, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]}/><M c={C.rose}/></mesh><Ball p={[0, 2.62, 0]} s={0.07} c={C.gold} m={0.7} ro={0.35}/>
  <Arch w={0.86} h={1.28} d={0.1} c={C.clay} p={[-0.4, 0, 0.93]} t={0.09}/><mesh position={[-0.4, 0, 0.957]}><shapeGeometry args={[archShape(0.7, 1.18)]}/><meshBasicMaterial color={new THREE.Color('#c98f68').lerp(new THREE.Color('#ffdca6'), w)}/></mesh>
  <group position={[-0.75, 0, 1.03]} rotation={[0, -o * 1.9, 0]}><Arch fill w={0.68} h={1.16} d={0.05} c={C.deep} p={[0.35, 0, 0]}/><Ball p={[0.58, 0.55, 0.08]} s={0.035} c={C.gold} m={0.8}/></group>
  {[0.55].map(x => <group key={x}><Arch w={0.5} h={0.66} d={0.06} t={0.06} c={C.clay} p={[x, 0.68, 0.94]}/><mesh position={[x, 0.7, 0.958]}><shapeGeometry args={[archShape(0.4, 0.6)]}/><meshBasicMaterial color={new THREE.Color('#c98f68').lerp(new THREE.Color('#ffe0ad'), w)}/></mesh></group>)}
  {[[-1.12, 1.25, 0.2], [0.3, 1.2, 0.17]].map(([x, z, s], i) => <group key={i} position={[x, 0, z]}><Cyl a={s} b={s * 0.7} h={s * 1.5} p={[0, s * 0.75, 0]} c={C.clay}/>{[0, 1, 2, 3, 4].map(j => <Ball key={j} p={[Math.cos(j * 1.3) * s * 0.6, s * 1.9 + (j % 2) * s * 0.5, Math.sin(j * 1.3) * s * 0.5]} s={s * 0.55} c={j % 2 ? '#a9a27d' : '#bcb38f'}/>)}</group>)}
</group>;};
const Garden: React.FC<{sec: number}> = ({sec}) => {const L = useMemo(() => Array.from({length: 25}, (_, i) => {const row = Math.floor(i / 5), x = (i % 5 - 2) * 0.92 + (row % 2 ? 0.46 : 0) + (rnd(i) - 0.5) * 0.22; return {x, z: 1.5 - row * 0.85 + (rnd(i + 9) - 0.5) * 0.2, h: 0.75 + row * 0.42 + rnd(i + 20) * 0.35, s: 0.23 + rnd(i + 40) * 0.06, a: 8.7 + rnd(i + 60) * 2.6};}), []);
  return <group>{L.map((q, i) => {const g = back(cl(sec, 7.3 + i * 0.03, 8.1 + i * 0.03)), k = ease(cl(sec, q.a, q.a + 0.7)), b = 1 + k * 0.07 * Math.sin(sec * 4 + i); return g > 0.02 && <group key={i} position={[q.x, 0, q.z]} rotation={[0, 0, Math.sin(sec * 1.2 + i * 1.7) * 0.05]}><group scale={[1, g, 1]}><Cyl a={0.018} b={0.026} h={q.h} n={10} p={[0, q.h / 2, 0]} c="#a88d6f"/></group><Heart p={[0, q.h * g + q.s * 0.8, 0]} s={q.s * g * b} r={[0, Math.sin(sec * 0.7 + i) * 0.4, 0]} c={'#' + new THREE.Color('#e8d2bf').lerp(new THREE.Color(i % 3 ? '#c98f7a' : '#ac6a55'), k).getHexString()} e={k * 0.16}/></group>;})}</group>;};
const VerseArches: React.FC = () => <group>{[[5.6, 7.0, -0.9, '#e9d2b8'], [4.7, 6.2, -0.45, '#e2bfa6'], [3.95, 5.45, 0, '#d3a088']].map(([w, h, z, c], i) => <Arch key={i} w={w as number} h={h as number} t={0.32} d={0.42} c={c as string} p={[0, 0, z as number]}/>)}<Arch fill w={5.0} h={6.6} d={0.1} c="#fcf5ea" p={[0, 0, -1.2]}/>
  {[-2.35, 2.35].map(x => <group key={x} position={[x, 0, 0.9]}><Cyl a={0.27} b={0.32} h={0.16} p={[0, 0.08, 0]} c={C.clay}/><Cyl a={0.2} b={0.2} h={0.46} n={6} p={[0, 0.4, 0]} c="#ffe2b4" e={0.5}/><Cyl a={0.05} b={0.27} h={0.24} n={6} p={[0, 0.75, 0]} c={C.clay}/></group>)}</group>;

// The Kaaba: door side to the viewer, Black Stone corner on its left, Hijr on its right. The band is a plain pattern, no invented script.
const Kaaba: React.FC = () => {const dia = useMemo(() => Array.from({length: 11}, (_, i) => i), []); return <group>
  <Box s={[2.62, 0.16, 2.42]} p={[0, 0.08, 0]} c="#e9ddcc" ro={0.5}/><Box s={[2.3, 2.6, 2.1]} p={[0, 1.42, 0]} c={C.kiswa} ro={0.92}/><Box s={[2.2, 0.06, 2.0]} p={[0, 2.74, 0]} c="#e6d8c4"/>
  {[[0, 1.056, 0, 2.3], [0, -1.056, Math.PI, 2.3], [1.156, 0, Math.PI / 2, 2.1], [-1.156, 0, -Math.PI / 2, 2.1]].map(([x, z, a, w], k) => <group key={k} position={[x, 0, z]} rotation={[0, a, 0]}><Box s={[w + 0.02, 0.3, 0.02]} p={[0, 2.08, 0]} c={C.gold} m={0.6} ro={0.38}/>{[2.27, 1.89].map(y => <Box key={y} s={[w + 0.02, 0.025, 0.022]} p={[0, y, 0]} c={C.gold} m={0.6} ro={0.38}/>)}
    {dia.map(i => <Box key={i} s={[0.12, 0.12, 0.012]} r={[0, 0, Math.PI / 4]} p={[(i - 5) * w / 11.2, 2.08, 0.012]} c="#6d4a26"/>)}{[-0.36, 0, 0.36].map(q => <Box key={q} s={[0.008, 2.55, 0.006]} p={[q * w, 1.42, 0.002]} c="#3a2d27"/>)}</group>)}
  <Box s={[0.5, 0.98, 0.04]} p={[-0.52, 1.12, 1.07]} c="#d8aa58" m={0.65} ro={0.32}/><Box s={[0.4, 0.86, 0.05]} p={[-0.52, 1.12, 1.075]} c={C.gold} m={0.7} ro={0.36}/><Box s={[0.012, 0.86, 0.056]} p={[-0.52, 1.12, 1.078]} c="#7d5a2a"/>{[0.9, 1.35].map(y => <Box key={y} s={[0.4, 0.012, 0.056]} p={[-0.52, y, 1.078]} c="#7d5a2a"/>)}
  <group position={[-1.13, 0.66, 1.03]} rotation={[0, -Math.PI / 4, 0]}><Ball p={[0, 0, 0]} s={[0.082, 0.105, 0.04]} c="#8d8072" m={0.4} ro={0.5}/><Ball p={[0, 0, 0.012]} s={[0.07, 0.092, 0.036]} c="#2a1e19" ro={0.7}/></group>
  <Box s={[0.34, 0.06, 0.12]} p={[1.28, 2.66, 0]} c={C.gold} m={0.7} ro={0.3}/>
  <mesh position={[1.75, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow><extrudeGeometry args={[(() => {const s = new THREE.Shape(); s.absarc(0, 0, 1.0, -Math.PI / 2, Math.PI / 2, false); s.absarc(0, 0, 0.84, Math.PI / 2, -Math.PI / 2, true); return s;})(), {depth: 0.34, bevelEnabled: false, curveSegments: 30}]}/><M c="#f4eadb" r={0.5}/></mesh>
</group>;};
const Haram: React.FC<{towers?: boolean}> = ({towers = true}) => {const n = 19; return <group>
  <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[7.4, 96]}/><M c="#f7eddf" r={0.6}/></mesh>
  {[3.0, 3.9, 4.8, 5.7, 6.6].map((r, i) => <mesh key={r} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[r, r + (i === 4 ? 0.12 : 0.035), 96]}/><M c={i === 4 ? C.blush : '#e2c9ae'}/></mesh>)}
  {Array.from({length: n}, (_, i) => {const a = Math.PI * (0.02 + 0.96 * i / (n - 1)), R = 7.7; return <group key={i} position={[Math.cos(a) * R, 0, -Math.sin(a) * R]} rotation={[0, a - Math.PI / 2, 0]}><Arch w={1.27} h={1.75} t={0.15} d={0.3} c={i % 2 ? '#f0dcc4' : '#ecd2b9'}/><Arch fill w={1.0} h={1.55} d={0.02} c="#d9b094" p={[0, 0, -0.06]}/><Box s={[1.32, 0.2, 0.46]} p={[0, 1.83, 0.15]} c={C.blush}/><Ball p={[0, 1.95, 0.15]} s={[0.36, 0.3, 0.24]} c="#f3e2cd"/></group>;})}
  {towers && [0.27, 0.73].map((u, i) => {const a = Math.PI * u, R = 8.6; return <group key={i} position={[Math.cos(a) * R, 0, -Math.sin(a) * R]}><Box s={[0.8, 2.6, 0.8]} p={[0, 1.3, 0]} c="#f0dcc4"/><Cyl a={0.27} b={0.32} h={2.4} p={[0, 3.7, 0]} c="#f5e6d3"/><Cyl a={0.46} b={0.34} h={0.2} p={[0, 3.3, 0]} c={C.blush}/><Cyl a={0.42} b={0.3} h={0.2} p={[0, 4.85, 0]} c={C.blush}/><Cyl a={0.17} b={0.21} h={1.0} p={[0, 5.4, 0]} c="#f5e6d3"/><mesh position={[0, 6.25, 0]} castShadow><coneGeometry args={[0.24, 0.75, 32]}/><M c={C.rose}/></mesh><mesh position={[0, 6.8, 0]} rotation={[0, 0, 2.2]}><torusGeometry args={[0.1, 0.022, 8, 24, 4.6]}/><M c={C.gold} m={0.7}/></mesh></group>;})}
</group>;};
// visitors as beads of light, circling with the Kaaba on their left
const Tawaf: React.FC<{sec: number; k: number}> = ({sec, k}) => {const m = useMemo(() => {const g = new THREE.SphereGeometry(0.075, 14, 10), o = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({color: '#fffaf0', emissive: '#ffd79a', emissiveIntensity: 0.35, roughness: 0.6}), 190); o.castShadow = true; o.frustumCulled = false; return o;}, []);
  const q = new THREE.Matrix4(); let i = 0; [[2.95, 26], [3.4, 32], [3.85, 38], [4.35, 44], [4.9, 50]].forEach(([R, n], j) => {for (let b = 0; b < n; b++) {const a = (b + rnd(i) * 0.6) / n * Math.PI * 2 + sec * (0.3 - j * 0.028), s = back(cl(k * 1.6 - rnd(i + 300) * 0.6)) * (0.85 + rnd(i + 80) * 0.35), r = R + (rnd(i + 500) - 0.5) * 0.26; q.makeScale(s, s, s).setPosition(Math.cos(a) * r, 0.1 + Math.abs(Math.sin(sec * 4 + i)) * 0.02, -Math.sin(a) * r); m.setMatrixAt(i++, q);}}); m.instanceMatrix.needsUpdate = true; return <primitive object={m}/>;};
const Rug: React.FC<{p: V3; r: number; k: number; c?: string}> = ({p, r, k, c = C.clay}) => k < 0.02 ? null : <group position={p} rotation={[0, r, 0]} scale={k}><Box s={[0.95, 0.04, 1.5]} p={[0, 0.03, 0]} c={c}/><Box s={[0.8, 0.045, 1.34]} p={[0, 0.032, 0]} c="#ecd3bb"/><mesh position={[0, 0.058, 0.55]} rotation={[-Math.PI / 2, 0, 0]}><shapeGeometry args={[archShape(0.6, 1.12)]}/><M c={C.rose}/></mesh>{[-0.76, 0.76].map(z => Array.from({length: 9}, (_, i) => <Box key={z + '' + i} s={[0.02, 0.012, 0.1]} p={[(i - 4) * 0.108, 0.025, z + Math.sign(z) * 0.03]} c="#f7ead8"/>))}</group>;
const Lamp: React.FC<{p: V3; k: number; s?: number}> = ({p, k, s = 1}) => k < 0.02 ? null : <group position={p} scale={k * s}><Cyl a={0.13} b={0.16} h={0.07} p={[0, 0.035, 0]} c={C.gold} m={0.6}/><Cyl a={0.1} b={0.1} h={0.24} n={6} p={[0, 0.18, 0]} c="#ffe0a8" e={0.75}/><Cyl a={0.02} b={0.14} h={0.13} n={6} p={[0, 0.36, 0]} c={C.gold} m={0.6}/></group>;
const Luggage: React.FC<{k: number}> = ({k}) => <group scale={Math.max(0.001, k)}><Box s={[0.95, 0.68, 0.32]} p={[0, 0.42, 0]} c={C.clay}/>{[-0.28, 0.28].map(x => <Box key={x} s={[0.08, 0.7, 0.34]} p={[x, 0.42, 0]} c={C.deep}/>)}<mesh position={[0, 0.78, 0]}><torusGeometry args={[0.13, 0.028, 10, 24, Math.PI]}/><M c={C.deep}/></mesh>
  <group position={[0.98, 0, 0.25]}>{[0, 1, 2].map(i => <Box key={i} s={[0.72 - i * 0.03, 0.13, 0.5]} p={[0, 0.08 + i * 0.135, 0]} r={[0, i * 0.06, 0]} c={i % 2 ? '#f6efe4' : '#fffaf2'}/>)}</group></group>;
const Plane: React.FC<{p: V3}> = ({p}) => <group position={p} rotation={[0, Math.PI, 0.12]} scale={0.5}><mesh rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.26, 1.9, 12, 24]}/><M c={C.cream}/></mesh><Box s={[0.6, 0.06, 2.9]} p={[0, -0.02, 0]} c={C.blush}/><Box s={[0.34, 0.05, 1.0]} p={[1.05, 0.12, 0]} c={C.blush}/><Box s={[0.36, 0.55, 0.06]} p={[1.08, 0.4, 0]} r={[0, 0, -0.3]} c={C.rose}/></group>;
const Dove: React.FC<{p: V3; t: number; s?: number; dir?: number}> = ({p, t, s = 1, dir = -1}) => {const f = Math.sin(t * 9) * 0.65; return <group position={p} scale={[s * -dir, s, s]}><Ball s={[0.26, 0.12, 0.12]} c="#fffaf2"/><Ball p={[-0.25, 0.09, 0]} s={0.085} c="#fffaf2"/><mesh position={[-0.35, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.025, 0.08, 10]}/><M c={C.clay}/></mesh><Ball p={[0.3, 0.02, 0]} s={[0.16, 0.025, 0.09]} c="#f0e3d2"/>{[1, -1].map(q => <group key={q} rotation={[q * f, 0, 0]}><Ball p={[0.03, 0.03, q * 0.26]} s={[0.13, 0.022, 0.27]} c="#f6ebdc"/></group>)}</group>;};

// ---- land --------------------------------------------------------------
const X = {house: 0, garden: -9, dunes: -18, verse: -27, mend: -35, kaaba: -47, opener: 13};
const sm = (a: number, b: number, x: number) => {const k = cl(x, a, b); return k * k * (3 - 2 * k);};
const far0 = (x: number) => Math.max(sm(12, 8, Math.abs(x - X.kaaba)), sm(12, 8, Math.abs(x - X.opener)));
const land = (x: number, z: number) => {const s = far0(x) * 7.5, b = sm(-3.2 - s, -13 - s, z), d = sm(5, 0, Math.abs(x - X.dunes)) ; return b * (1.5 + 1.25 * Math.sin(x * 0.33 + z * 0.22) + 0.8 * Math.sin(x * 0.71 - z * 0.13 + 2) + 0.35 * Math.sin(x * 1.5 + z * 0.5)) + b * d * 1.6 + 0.03 * Math.sin(x * 2.1 + z * 1.2) * (1 - far0(x)) - 0.02;};
const pathZ = (x: number) => 2.5 + Math.sin(x * 0.42) * 0.55;
const Land: React.FC<{c: string}> = ({c}) => {
  const g = useMemo(() => {const q = new THREE.PlaneGeometry(110, 46, 440, 150); q.rotateX(-Math.PI / 2); q.translate(-17, 0, -11); const a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, land(a.getX(i), a.getZ(i))); q.computeVertexNormals(); return q;}, []);
  const p = useMemo(() => {const v: number[] = [], id: number[] = [], N = 420, x0 = 6, x1 = X.kaaba + 7.1; for (let i = 0; i <= N; i++) {const x = mix(x0, x1, i / N), z = pathZ(x), w = 0.36 + 0.05 * Math.sin(x * 3); for (const s of [-1, 1]) v.push(x, land(x, z + s * w) + 0.035, z + s * w); if (i < N) {const k = i * 2; id.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);}} const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.setIndex(id); q.computeVertexNormals(); return q;}, []);
  return <><mesh geometry={g} receiveShadow><M c={c} r={1}/></mesh><mesh geometry={p} receiveShadow><M c="#f8ecdb" r={1} ds/></mesh></>;
};
const Rocks: React.FC<{cx: number}> = ({cx}) => <>{Array.from({length: 90}, (_, i) => {const x = 8 - i * 0.62 + rnd(i) * 0.5; if (Math.abs(x - cx) > 9 || far0(x) > 0.1) return null; const z = pathZ(x) + (i % 2 ? 1 : -1) * (0.6 + rnd(i + 7) * 0.5), s = 0.05 + rnd(i + 3) * 0.09; return <mesh key={i} position={[x, land(x, z) + s * 0.4, z]} scale={[s * 1.3, s * 0.8, s]} rotation={[0, i, 0]} castShadow receiveShadow><sphereGeometry args={[1, 14, 10]}/><M c={['#e9cfb6', '#c99a82', '#f2e2ce', '#b98570'][i % 4]}/></mesh>;})}</>;

// ---- camera: [time, look x, y, z, distance, height angle, side angle] ----
const K: number[][] = [
  [0, X.opener, 2.15, 0, 12.6, 9, -24], [2.35, X.opener, 2.0, 0, 11.4, 9, -15], [3.3, X.house, 1.75, 0, 11.4, 8, 6], [7.35, X.house - 0.2, 1.65, 0, 9.9, 8, -6],
  [8.15, X.garden, 2.05, 0, 11.6, 9, 9], [12.3, X.garden, 2.0, 0, 10.4, 11, -7], [13.2, X.dunes, 2.3, 0, 11, 6, 0], [18.3, X.dunes, 3.7, -1, 18, 5, -4],
  [19.3, X.verse, 3.35, 0, 13.8, 2, 0], [26.0, X.verse, 3.25, 0, 13.0, 2, 0], [26.8, X.mend, 2.5, 0, 10.6, 6, 10], [30.0, X.mend, 2.45, 0, 9.4, 6, -7],
  [31.3, X.kaaba, 2.6, 0, 17, 11, 20], [33.0, X.kaaba, 2.5, 0, 15.6, 12, 10], [36.1, X.kaaba, 1.9, 0, 18.5, 30, -6], [38.6, X.kaaba, 1.9, 0, 18, 34, -8],
  [39.8, X.kaaba, 2.75, 0.6, 12.2, 8, 7], [43.3, X.kaaba, 2.7, 0.6, 11.2, 8, -5], [45.6, X.kaaba, 2.6, 0, 12.6, 11, 8], [49.3, X.kaaba, 2.5, 0, 11.4, 12, 20],
  [52.6, X.kaaba, 2.7, 1, 16, 15, 8], [55.2, X.kaaba, 2.4, 2.4, 20.5, 20, -4], [59.8, X.kaaba, 2.5, 2.4, 21.5, 20, -7]];
const camAt = (s: number) => {let i = 0; while (i < K.length - 2 && s >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = cl(s, a[0], b[0]), k = b[0] - a[0] < 1.6 ? ease(u) : u * u * (3 - 2 * u) * 0.6 + u * 0.4; return a.map((q, j) => mix(q, b[j], k));};
const Cam: React.FC<{p: V3; look: V3}> = ({p, look}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(...look); camera.updateProjectionMatrix(); return null;};
// the travelling heart: [time, x, z, height]
const H: number[][] = [[2.4, 3.4, 2.6, 0.5], [3.4, 1.35, 2.4, 0.5], [5.2, 1.05, 2.4, 0.55], [6.3, 0.7, 2.3, 0.55], [7.3, -0.25, 1.8, 0.5], [8.2, X.garden + 1.2, 2.7, 0.5], [12.2, X.garden - 0.6, 3.0, 0.65], [13.3, X.dunes + 0.4, 2.6, 0.55], [18.3, X.dunes - 0.4, 2.6, 0.55], [19.3, X.verse + 0.9, 2.6, 0.5], [26, X.verse + 0.5, 2.6, 0.5], [27, X.mend + 0.95, 1.6, 0.45], [30, X.mend + 0.95, 1.6, 0.45], [31.6, X.kaaba + 2.0, 5.2, 0.5], [35, X.kaaba + 1.3, 5.2, 0.5], [39.6, X.kaaba + 0.5, 3.4, 0.45], [60, X.kaaba + 0.35, 3.4, 0.45]];
const heartAt = (s: number) => {let i = 0; while (i < H.length - 2 && s >= H[i + 1][0]) i++; const k = ease(cl(s, H[i][0], H[i + 1][0])); return H[i].map((q, j) => mix(q, H[i + 1][j], k));};

export const World: React.FC<{f: number; w: number; h: number; mode?: 'main' | 'cover' | 'thumb'}> = ({f, w, h, mode = 'main'}) => {
  const still = mode !== 'main', sec = still ? 40.2 : f / FPS, T = toneAt(still ? 33 : sec);
  let [, lx, ly, lz, D, el, az] = camAt(sec);
  if (mode === 'cover') [lx, ly, lz, D, el, az] = [X.kaaba, 2.75, 0, 13.4, 10, -16]; if (mode === 'thumb') [lx, ly, lz, D, el, az] = [X.kaaba + 2.75, 1.5, 0, 9.9, 9, -10];
  const e = el * Math.PI / 180, a = az * Math.PI / 180, cam: V3 = [lx + Math.sin(a) * Math.cos(e) * D, ly + Math.sin(e) * D, lz + Math.cos(a) * Math.cos(e) * D];
  const near = (x: number, r = 9) => Math.abs(lx - x) < r, hp = heartAt(sec), glow = still ? 1 : Math.max(cl(sec, 38.9, 40.5), cl(sec, 5.1, 5.6) * (1 - cl(sec, 7.6, 8.2)) * 0.6);
  const beat = 1 + (0.05 + glow * 0.07) * Math.sin(sec * 5.2), tawaf = still ? 1 : cl(sec, 35.7, 37.4), kx = X.kaaba, every = (i: number) => back(cl(sec, 53.7 + i * 0.1, 54.3 + i * 0.1)), rise = still ? 1 : ease(cl(sec, 30.2, 31.6));
  const fogN = D + (still ? 9 : 7), dusk = still ? 0 : ease(cl(sec, 49.5, 52));
  return <ThreeCanvas width={w} height={h} shadows camera={{fov: 35, position: cam, near: 0.1, far: 120}} gl={{antialias: true, alpha: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
    <Env/><Cam p={cam} look={[lx, ly, lz]}/><fog attach="fog" args={[T.hor, fogN, fogN + 24]}/>
    <hemisphereLight args={['#fff6ea', T.gnd, 1.75]}/>
    <directionalLight position={[lx + 6, 11, 8]} target-position={[lx, 0, 0]} intensity={1.9} color="#ffeedb" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-11} shadow-camera-right={11} shadow-camera-top={11} shadow-camera-bottom={-11} shadow-camera-far={40} shadow-bias={-0.0008} shadow-normalBias={0.03} shadow-radius={5}/>
    <directionalLight position={[lx - 6, 3, 4]} intensity={0.35} color="#ffd9c4"/>
    <Land c={T.gnd}/><Rocks cx={lx}/>
    {near(X.opener) && <group position={[X.opener, 0, 0]}><Haram towers={false}/><Kaaba/><Tawaf sec={sec} k={1}/></group>}
    {near(X.house) && <group position={[X.house, 0, 0]}><House sec={sec}/><Palm p={[-2.1, 0, -1.2]} s={0.92} t={sec}/><Palm p={[2.7, 0, -1.9]} s={1.15} t={sec + 2}/></group>}
    {near(X.garden) && <group position={[X.garden, 0, 0]}><Garden sec={sec}/></group>}
    {near(X.verse, 12) && <group position={[X.verse, 0, 0]}><VerseArches/></group>}
    {near(X.mend) && <group position={[X.mend, 0, 0]}><Cyl a={1.15} b={1.3} h={0.22} p={[0, 0.11, 0]} c={C.ivory}/><Cyl a={0.85} b={0.95} h={0.2} p={[0, 0.32, 0]} c={C.blush}/><Mending sec={sec}/></group>}
    {near(kx, 14) && <group position={[kx, 0, 0]}><Haram/><group position={[0, -3 * (1 - rise), 0]}><Kaaba/></group>{tawaf > 0 && <Tawaf sec={sec} k={tawaf}/>}
      <group position={[-0.6, 0, 4.7]} rotation={[0, 0.2, 0]}><Luggage k={still ? 0 : back(cl(sec, 33.3, 34)) * (1 - ease(cl(sec, 35.6, 36)))}/></group>
      <Rug p={[0.35, 0.02, 5.4]} r={0} k={still ? 1 : back(cl(sec, 39.2, 39.9))}/><Lamp p={[1.35, 0.02, 4.9]} k={still ? 1 : back(cl(sec, 39.5, 40.1))} s={1.35}/><Lamp p={[-0.7, 0.02, 4.9]} k={still ? 1 : back(cl(sec, 39.6, 40.2))} s={1.35}/>
      {[[-2.9, 6.6, 0.42], [3.1, 6.9, -0.42], [-1.4, 8.4, 0.17], [1.7, 8.8, -0.19], [-3.6, 9.4, 0.36], [3.9, 9.9, -0.37], [0.1, 10.6, 0]].map(([x, z, r], i) => {const y = z > 7.3 ? land(kx + x, z) + 0.05 : 0.02; return !still && <group key={i}><Rug p={[x, y, z]} r={r} k={every(i)} c={i % 2 ? C.rose : C.clay}/><Lamp p={[x + 0.75, y, z - 0.3]} k={every(i)}/></group>;})}
      {(still || sec > 39) && sec < 47 && Array.from({length: 6}, (_, i) => {const u = still ? 0 : (sec - 39.2 - i * 0.28) * 0.95, x = still ? [-1.9, 1.5, 2.1, -2.3, 0.4, 3][i] : 6 - u * 2.1; return <Dove key={i} t={sec + i * 0.37} s={still ? 0.7 : 0.75} p={[x, 3.12 + (i % 3) * 0.27 + Math.sin(sec * 1.2 + i) * 0.06, 1.2 - i * 0.35]}/>;})}
    </group>}
    {!still && sec > 33.4 && sec < 38 && <Plane p={[kx + 6.5 - (sec - 33.4) * 3.3, 3.7 + (sec - 33.4) * 0.05, -1.5]}/>}
    {sec > 13 && sec < 19.5 && Array.from({length: 5}, (_, i) => <Dove key={i} t={sec * 0.8 + i * 0.5} s={0.8} p={[X.dunes + 4.4 - (sec - 13) * 1.35 + i * 0.8, 5.6 + Math.abs(i - 2) * -0.36 + Math.sin(sec + i) * 0.1, -4]}/>)}
    {sec > 2.3 && <group position={[hp[1], hp[3] + Math.abs(Math.sin(sec * 3.1)) * 0.12, hp[2]]} rotation={[0, Math.sin(sec * 1.4) * 0.35, 0]} ><Heart s={0.235 * beat * cl(sec, 2.3, 2.7)} c="#ad6450" e={0.08 + glow * 0.24}/></group>}
    {/* a thin crescent for the evening */}
    {dusk > 0.01 && <group position={[kx + 3.6, 6.9, -12]} rotation={[0, 0, 0.5]} scale={0.95}><mesh><shapeGeometry args={[(() => {const s = new THREE.Shape(); s.absarc(0, 0, 1, 0.9, Math.PI * 2 - 0.9, false); s.absarc(0.49, 0, 0.8, Math.PI * 2 - 1.36, 1.36, true); return s;})(), 40]}/><meshBasicMaterial color="#fff7ea" transparent opacity={dusk} fog={false}/></mesh></group>}
    {Array.from({length: 26}, (_, i) => {const u = (sec * 0.06 + rnd(i)) % 1; return <mesh key={'m' + i} position={[lx + (rnd(i + 50) - 0.5) * 7, 0.3 + u * 6, 2 + rnd(i + 70) * 3]} scale={(0.012 + rnd(i + 20) * 0.02) * Math.sin(u * Math.PI)}><sphereGeometry args={[1, 8, 6]}/><meshBasicMaterial color="#fffaf0" transparent opacity={0.85} fog={false}/></mesh>;})}
  </ThreeCanvas>;
};
