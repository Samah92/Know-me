import React, {createContext, useContext, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree, useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {FPS, SCENES, FLIPS, TOTAL, VOICE_END} from './lines';
import {toneAt} from './tone';

type V3 = [number, number, number];
export const cl = (x: number, a = 0, b = 1) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const G = '#dda233', WOOD = '#7d4724', WOODD = '#4c2a17', IV = '#ecdfc4';

let ENV: THREE.Texture | null = null; // studio light for the gold, set by <Env/> before anything else renders
// d = how much this object is only a dream (a reflection): bluish, translucent, softly glowing
const Dream = createContext({d: 0, tint: '#9fd8d2'});
const M: React.FC<{c: string; m?: number; r?: number; e?: number; side?: THREE.Side; flat?: boolean}> = ({c, m = 0, r = 0.7, e = 0, side = THREE.FrontSide, flat}) => {
  const {d, tint} = useContext(Dream); const col = new THREE.Color(c).lerp(new THREE.Color(tint), d * 0.24);
  return <meshStandardMaterial color={col} metalness={m * (1 - d * 0.7)} roughness={r} emissive={d > 0.02 ? tint : c} emissiveIntensity={mix(e, 0.07, d)} transparent={d > 0.02} opacity={1 - d * 0.36} side={side} flatShading={!!flat} envMap={ENV} envMapIntensity={m > 0.5 ? 1.0 : 0.16}/>;
};
const Cyl: React.FC<{a: number; b: number; h: number; n?: number; p?: V3; r?: V3; c: string; m?: number; ro?: number}> = ({a, b, h, n = 28, p, r, c, m, ro}) => <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[a, b, h, n]}/><M c={c} m={m} r={ro}/></mesh>;
const Box: React.FC<{s: V3; p?: V3; r?: V3; c: string; m?: number; e?: number}> = ({s, p, r, c, m, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><M c={c} m={m} e={e}/></mesh>;
const Ball: React.FC<{p?: V3; s: number | V3; r?: V3; c: string; m?: number; ro?: number; e?: number}> = ({p, s, r, c, m, ro, e}) => <mesh position={p} scale={s} rotation={r} castShadow receiveShadow><sphereGeometry args={[1, 28, 20]}/><M c={c} m={m} r={ro} e={e}/></mesh>;
const Tube: React.FC<{pts: V3[]; r: number; c: string; m?: number; k: string}> = ({pts, r, c, m, k}) => {const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 12), [k]); return <mesh geometry={g} castShadow receiveShadow><M c={c} m={m}/></mesh>;};
const Lathe: React.FC<{pts: [number, number][]; c: string; m?: number; ro?: number; p?: V3; s?: number; k: string}> = ({pts, c, m, ro, p, s, k}) => {const g = useMemo(() => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), 48), [k]); return <mesh geometry={g} position={p} scale={s} castShadow receiveShadow><M c={c} m={m} r={ro} side={THREE.DoubleSide}/></mesh>;};
const Leaf: React.FC<{p: V3; r: V3; s: number; c: string}> = ({p, r, s, c}) => <group position={p} rotation={r} scale={s}><Ball p={[0, 0.5, 0]} s={[0.24, 0.5, 0.045]} c={c}/></group>;

const Sapling: React.FC<{t: number}> = ({t}) => <group rotation={[0, 0, Math.sin(t * 1.4) * 0.03]}>
  <Ball p={[0, 0, 0]} s={[0.55, 0.16, 0.45]} c="#4d3020"/>
  <Tube k="sap" r={0.034} c="#7ba05b" pts={[[0, 0.1, 0], [0.05, 0.4, 0], [-0.02, 0.75, 0], [0.03, 1.02, 0]]}/>
  <Leaf p={[0.03, 1.0, 0]} r={[0, 0.3, -0.85]} s={0.62} c="#6fae3c"/><Leaf p={[0.02, 1.0, 0]} r={[0, -0.3, 0.75]} s={0.56} c="#86c24c"/><Leaf p={[0.03, 1.0, 0]} r={[0.2, 0, -0.03]} s={0.42} c="#a6d860"/><Leaf p={[0.0, 0.6, 0]} r={[0, 0.2, 1.05]} s={0.36} c="#5f9a36"/>
</group>;
const Tree: React.FC<{t: number}> = ({t}) => {
  const L = useMemo(() => Array.from({length: 46}, (_, i) => {const a = i * 2.4, q = Math.sqrt((i + 0.5) / 46), y = rnd(i) * 0.75 * (1 - q * 0.55); return {p: [Math.cos(a) * q * 0.98, 1.42 + y, Math.sin(a) * q * 0.55] as V3, s: 0.2 + rnd(i + 60) * 0.13, c: ['#c07f1c', '#d6952c', '#8f6a1c', '#e0a83e', '#6f6a24'][i % 5]};}), []);
  return <group scale={0.9}>
    <Tube k="t0" r={0.15} c={WOODD} pts={[[0.04, 0, 0], [-0.07, 0.4, 0], [0.05, 0.85, 0], [0, 1.4, 0]]}/>
    {([[-0.75, 1.55, 0.1], [0.72, 1.6, 0.05], [-0.3, 1.75, -0.2], [0.35, 1.8, 0.2]] as V3[]).map((e, i) => <Tube key={i} k={'tb' + i} r={0.06} c={WOODD} pts={[[0, 0.75 + i * 0.12, 0], [e[0] * 0.5, 1.12 + i * 0.05, e[2] * 0.5], e]}/>)}
    {([[-0.42, 0.12], [0.44, 0.1], [0.15, 0.3], [-0.2, -0.25]] as number[][]).map((e, i) => <Tube key={'r' + i} k={'tr' + i} r={0.05} c={WOODD} pts={[[0, 0.28, 0], [e[0] * 0.5, 0.07, e[1] * 0.5], [e[0], 0.0, e[1]]]}/>)}
    {L.map((l, i) => <mesh key={i} position={[l.p[0] + Math.sin(t * 1.1 + i) * 0.012, l.p[1], l.p[2]]} scale={l.s} rotation={[i, i * 2, 0]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]}/><M c={l.c} flat/></mesh>)}
    {Array.from({length: 7}, (_, i) => {const u = (t * 0.28 + rnd(i)) % 1; return <Ball key={i} p={[(rnd(i + 20) - 0.5) * 1.6 + Math.sin(t * 2 + i) * 0.1, 1.3 * (1 - u) + 0.03, 0.55 + rnd(i + 5) * 0.2]} r={[t * 2 + i, i, t]} s={[0.055, 0.03, 0.012]} c="#e3b454"/>;})}
  </group>;
};
const Chair: React.FC = () => <group rotation={[0, -0.55, 0]} scale={1.02}>
  <Box s={[0.82, 0.07, 0.76]} p={[0, 0.72, 0]} c={WOOD}/><Ball p={[0, 0.77, 0]} s={[0.36, 0.06, 0.33]} c="#7b2f35"/>
  {[[-0.35, 0.32], [0.35, 0.32], [-0.35, -0.32], [0.35, -0.32]].map(([x, z], i) => <Cyl key={i} a={0.045} b={0.032} h={0.7} p={[x, 0.35, z]} c={WOODD}/>)}
  {[-0.35, 0.35].map(x => <Cyl key={x} a={0.035} b={0.045} h={0.98} p={[x, 1.22, -0.35]} r={[-0.07, 0, 0]} c={WOODD}/>)}
  {[-0.17, 0, 0.17].map(x => <Cyl key={x} a={0.022} b={0.022} h={0.72} p={[x, 1.12, -0.345]} r={[-0.07, 0, 0]} c={WOOD}/>)}
  <Box s={[0.8, 0.17, 0.06]} p={[0, 1.58, -0.385]} r={[-0.07, 0, 0]} c={WOOD}/>{[-0.35, 0.35].map(x => <Ball key={x} p={[x, 1.74, -0.39]} s={0.055} c={G} m={0.9} ro={0.3}/>)}
  {[0.32, -0.32].map(z => <Cyl key={z} a={0.02} b={0.02} h={0.7} p={[0, 0.27, z]} r={[0, 0, Math.PI / 2]} c={WOODD}/>)}
</group>;
const Desk: React.FC<{t: number}> = ({t}) => <group rotation={[0, 0.22, 0]}>
  <Box s={[2.0, 0.09, 0.95]} p={[0, 0.78, 0]} c={WOOD}/><Box s={[1.84, 0.16, 0.82]} p={[0, 0.66, 0]} c={WOODD}/>
  {[[-0.88, 0.38], [0.88, 0.38], [-0.88, -0.38], [0.88, -0.38]].map(([x, z], i) => <Cyl key={i} a={0.055} b={0.038} h={0.62} p={[x, 0.3, z]} c={WOODD}/>)}
  {[[-0.62, 19, 0], [0.03, 12, 5], [0.55, 24, 9]].map(([x, n, k], j) => Array.from({length: n}, (_, i) => <Box key={j + '-' + i} s={[0.46, 0.036, 0.6]} p={[x + (rnd(i + k) - 0.5) * 0.05 + Math.sin(t * 1.6 + j) * 0.0016 * i, 0.845 + i * 0.039, (rnd(i + k + 40) - 0.5) * 0.06 - 0.06]} r={[0, (rnd(i + k + 9) - 0.5) * 0.2, 0]} c={i % 6 === 3 ? '#c9a35a' : i % 5 === 1 ? '#d9cbb0' : IV}/>))}
  <Cyl a={0.09} b={0.11} h={0.14} p={[0.03, 0.89, 0.38]} c="#22384a" m={0.4} ro={0.25}/><Cyl a={0.012} b={0.02} h={0.5} p={[0.09, 1.14, 0.38]} r={[0, 0, -0.35]} c={IV}/>
  {Array.from({length: 4}, (_, i) => {const u = (t * 0.33 + i / 4) % 1; return <Box key={i} s={[0.26, 0.008, 0.34]} p={[(i % 2 ? 1 : -1) * (0.7 + u * 0.45), 1.6 * (1 - u) + 0.05, 0.55]} r={[Math.sin(t * 3 + i) * 0.6, i, Math.cos(t * 2.4 + i) * 0.5]} c={IV}/>;})}
</group>;
const Coin: React.FC<{p: V3; r: V3}> = ({p, r}) => <Cyl a={0.1} b={0.1} h={0.028} n={22} p={p} r={r} c="#f0bf4e" m={1} ro={0.26}/>;
const Chest: React.FC<{t: number}> = ({t}) => <group rotation={[0, -0.3, 0]} scale={1.05}>
  <Box s={[1.35, 0.6, 0.82]} p={[0, 0.32, 0]} c={WOOD}/>{[-0.55, 0, 0.55].map(x => <Box key={x} s={[0.1, 0.63, 0.86]} p={[x, 0.32, 0]} c={G} m={0.95}/>)}<Box s={[1.4, 0.07, 0.87]} p={[0, 0.61, 0]} c={G} m={0.95}/><Box s={[0.2, 0.24, 0.06]} p={[0, 0.5, 0.44]} c="#f0c662" m={1}/>
  <group position={[0, 0.65, -0.4]} rotation={[-1.05, 0, 0]}><mesh position={[0, 0, 0.4]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.41, 0.41, 1.35, 28, 1, false, Math.PI / 2 - Math.PI / 2, Math.PI]}/><M c={WOODD} side={THREE.DoubleSide}/></mesh></group>
  {Array.from({length: 58}, (_, i) => {const a = i * 2.4, q = Math.sqrt(i / 58); return <Coin key={i} p={[Math.cos(a) * q * 0.56, 0.66 + (1 - q) * 0.3 + rnd(i) * 0.04, Math.sin(a) * q * 0.3]} r={[rnd(i + 3) * 1.1 - 0.5, 0, rnd(i + 8) * 1.1 - 0.5]}/>;})}
  {Array.from({length: 9}, (_, i) => <Coin key={'f' + i} p={[(rnd(i + 30) - 0.5) * 1.9, 0.03, 0.55 + rnd(i + 70) * 0.35]} r={[0.05, 0, rnd(i) * 0.2]}/>)}
  {Array.from({length: 6}, (_, i) => {const k = Math.max(0, Math.sin(t * 2.6 + i * 1.9)); return <mesh key={'s' + i} position={[(rnd(i + 11) - 0.5) * 1.1, 0.8 + rnd(i + 14) * 0.35, 0.42]} scale={0.055 * k} rotation={[0, 0, t]}><octahedronGeometry args={[1, 0]}/><meshBasicMaterial color="#fff3c8" toneMapped={false}/></mesh>;})}
</group>;
const Bowl: React.FC = () => <group><Ball p={[0, 0.0, 0]} s={[1.0, 0.035, 0.62]} c="#a08a6c"/>
  <Lathe k="bowl" c="#8a4f28" ro={0.6} p={[0, 0.03, 0]} s={1.25} pts={[[0.001, 0.05], [0.2, 0.05], [0.22, 0], [0.3, 0.02], [0.52, 0.2], [0.63, 0.46], [0.66, 0.5], [0.61, 0.5], [0.5, 0.25], [0.28, 0.1], [0.001, 0.09]]}/>
</group>;
const Petal: React.FC<{a: number; o: number; h: number; s: number; c: string}> = ({a, o, h, s, c}) => <group rotation={[0, a, 0]}><group position={[0, h, 0]} rotation={[o, 0, 0]}><Ball p={[0, s * 0.62, 0]} s={[s * 0.62, s * 0.72, s * 0.12]} c={c} ro={0.55}/></group></group>;
const Rose: React.FC<{t: number}> = ({t}) => <group rotation={[0, t * 0.25, 0]}>
  <Tube k="rs" r={0.036} c="#4e7d4a" pts={[[0, 0, 0], [0.06, 0.4, 0], [-0.03, 0.8, 0], [0, 1.18, 0]]}/><Leaf p={[0.04, 0.42, 0]} r={[0, 0, -1.0]} s={0.62} c="#5e9457"/><Leaf p={[-0.01, 0.68, 0]} r={[0, 0.6, 1.0]} s={0.55} c="#4e8450"/>
  {Array.from({length: 23}, (_, i) => {const k = i / 22; return <Petal key={i} a={i * 2.4} o={0.12 + k * 1.02} h={1.18 + (1 - k) * 0.16} s={0.27 + k * 0.23} c={['#c4203f', '#d93a55', '#ad1836', '#e55d72'][i % 4]}/>;})}
  <Ball p={[0, 1.42, 0]} s={[0.13, 0.17, 0.13]} c="#b52c48"/>
</group>;
const Wilt: React.FC<{t: number}> = ({t}) => <group rotation={[0, -0.2, Math.sin(t * 1.2) * 0.02]}>
  <Tube k="ws" r={0.034} c="#7a7048" pts={[[-0.15, 0, 0], [-0.13, 0.55, 0], [-0.05, 1.05, 0], [0.22, 1.32, 0], [0.5, 1.16, 0]]}/><Leaf p={[-0.13, 0.55, 0]} r={[0, 0, 2.3]} s={0.45} c="#8a7a4a"/><Leaf p={[-0.1, 0.8, 0]} r={[0, 0, -2.4]} s={0.4} c="#7d6e42"/>
  <group position={[0.52, 1.14, 0]} rotation={[0, 0, Math.PI + 0.35]}>{Array.from({length: 9}, (_, i) => <Petal key={i} a={i * 2.4} o={0.1 + i * 0.035} h={0} s={0.27} c={['#6e3a40', '#5a2e36', '#80504a'][i % 3]}/>)}</group>
  {Array.from({length: 7}, (_, i) => <Ball key={i} p={[(rnd(i + 4) - 0.35) * 1.4, 0.03, (rnd(i + 44) - 0.3) * 0.8]} r={[0.1, i, 0.15]} s={[0.13, 0.022, 0.1]} c={['#6e3a40', '#84504c'][i % 2]}/>)}
  {(() => {const u = (t * 0.42) % 1; return <Ball p={[0.55 + Math.sin(t * 3) * 0.12, 0.95 * (1 - u) + 0.03, 0.12]} r={[t * 2, 0, t * 1.5]} s={[0.12, 0.02, 0.09]} c="#a0706a"/>;})()}
</group>;
const Scales: React.FC<{tilt: number}> = ({tilt}) => <group>
  <Lathe k="scb" c={G} m={1} ro={0.28} pts={[[0.001, 0.0], [0.48, 0], [0.48, 0.06], [0.3, 0.1], [0.1, 0.18], [0.055, 0.3], [0.085, 0.42], [0.045, 0.54], [0.04, 1.6], [0.09, 1.66], [0.001, 1.72]]}/>
  <Ball p={[0, 1.8, 0]} s={0.1} c="#f3cd74" m={1} ro={0.2}/>
  <group position={[0, 1.62, 0]} rotation={[0, 0, tilt]}><Box s={[1.9, 0.055, 0.055]} c={G} m={1}/>
    {[-0.94, 0.94].map(x => <group key={x} position={[x, 0, 0]} rotation={[0, 0, -tilt]}><Ball s={0.05} c={G} m={1} ro={0.25}/>{[0, 1, 2].map(i => {const a = i * 2.094 + 0.5; return <Tube key={i} k={'c' + i} r={0.009} c={G} m={1} pts={[[0, 0, 0], [Math.cos(a) * 0.17, -0.42, Math.sin(a) * 0.17], [Math.cos(a) * 0.34, -0.84, Math.sin(a) * 0.34]]}/>;})}
      <Lathe k="pan" c="#eec066" m={1} ro={0.25} p={[0, -0.98, 0]} pts={[[0.001, 0], [0.2, 0.025], [0.33, 0.1], [0.37, 0.15], [0.35, 0.15], [0.19, 0.045], [0.001, 0.02]]}/></group>)}</group>
</group>;
const Cloth: React.FC<{t: number; win: boolean}> = ({t, win}) => {
  const g = useMemo(() => new THREE.PlaneGeometry(1.25, 0.8, 30, 14), []), {d} = useContext(Dream);
  const geo = useMemo(() => {const q = g.clone(), a = q.attributes.position; for (let i = 0; i < a.count; i++) {const x = a.getX(i) + 0.625, y = a.getY(i), k = x / 1.25;
    if (win) {a.setXYZ(i, x, y + Math.sin(x * 4 - t * 5) * 0.05 * k, Math.sin(x * 5 - t * 6) * 0.13 * k);} else {const rag = k > 0.75 ? -Math.abs(Math.sin((y + 0.4) * 21)) * 0.3 * (k - 0.75) * 4 : 0; const X = (x + rag) * 0.36; a.setXYZ(i, X, y * 0.95 - k * 0.62 - Math.sin(k * 3) * 0.05, Math.sin(k * 15 + y * 2 + t * 0.9) * 0.06);}} q.computeVertexNormals(); return q;}, [t, win]);
  return <mesh geometry={geo} position={[0, 1.42, 0]} castShadow><M c={win ? '#d99a22' : '#7a3b44'} m={win ? 0.25 : 0} r={0.55} side={THREE.DoubleSide}/></mesh>;
};
const Flag: React.FC<{t: number; win: boolean}> = ({t, win}) => <group position={[win ? -0.45 : -0.1, 0, 0]} rotation={[0, 0, win ? 0 : -0.3 + Math.sin(t) * 0.01]}>
  <Ball p={[0, 0, 0]} s={[0.42, 0.13, 0.36]} c={win ? '#c9a35a' : '#6d625e'}/><Cyl a={0.03} b={0.036} h={1.9} p={[0, 0.95, 0]} c={win ? G : WOODD} m={win ? 1 : 0} ro={0.3}/><Ball p={[0, 1.94, 0]} s={0.075} c={win ? '#f6d27a' : '#7a6a58'} m={win ? 1 : 0} ro={0.2}/><Cloth t={t} win={win}/>
</group>;
const Compass: React.FC<{t: number}> = ({t}) => <group position={[0, 0.98, 0]} rotation={[0.18, Math.sin(t * 0.8) * 0.18, 0]}>
  <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.92, 0.92, 0.16, 64]}/><M c={G} m={1} r={0.25}/></mesh><mesh position={[0, 0, 0.085]}><circleGeometry args={[0.8, 64]}/><M c="#12303c" r={0.4}/></mesh>
  {Array.from({length: 32}, (_, i) => <group key={i} rotation={[0, 0, i * Math.PI / 16]}><Box s={[i % 8 ? 0.014 : 0.03, i % 4 ? 0.07 : 0.14, 0.012]} p={[0, 0.7, 0.095]} c="#f3d68c" m={0.6}/></group>)}
  {[0, 1, 2, 3].map(i => <mesh key={i} position={[0, 0, 0.09]} rotation={[0, 0, i * Math.PI / 4]}><planeGeometry args={[0.36, 0.36]}/><M c={i % 2 ? '#235060' : '#1b4252'}/></mesh>)}
  <group position={[0, 0, 0.14]} rotation={[0, 0, t * 1.7 + Math.sin(t * 2.3) * 1.5]}>{[1, -1].map(s => <mesh key={s} position={[0, s * 0.29, 0]} rotation={[0, 0, s > 0 ? 0 : Math.PI]} scale={[1, 1, 0.3]} castShadow><coneGeometry args={[0.085, 0.58, 4]}/><M c={s > 0 ? '#f6d27a' : '#c65a52'} m={0.6} r={0.3}/></mesh>)}<Ball s={0.07} c="#fff0c8" m={0.8} ro={0.2}/></group>
  <mesh position={[0, 1.04, 0]} castShadow><torusGeometry args={[0.11, 0.028, 12, 28]}/><M c={G} m={1} r={0.25}/></mesh>
</group>;
const Boat: React.FC<{t: number; calm: number}> = ({t, calm}) => {
  const g = useMemo(() => {const v = (a: number[][]) => a.flat(), W = 0.42, L = 1.05, H = 0.5; const A = [-L, H, 0], B = [L, H, 0], C1 = [-0.55, 0, W * 0.35], D1 = [0.55, 0, W * 0.35], C2 = [-0.55, 0, -W * 0.35], D2 = [0.55, 0, -W * 0.35], M1 = [0, H * 0.72, W], M2 = [0, H * 0.72, -W], P = [0, 1.02, 0];
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v([A, C1, M1, C1, D1, M1, D1, B, M1, C2, A, M2, D2, C2, M2, B, D2, M2, C1, C2, D1, C2, D2, D1, A, C2, C1, B, D1, D2, [-0.5, 0.42, 0.12], [0.5, 0.42, 0.12], P, [0.5, 0.42, -0.12], [-0.5, 0.42, -0.12], P]), 3)); q.computeVertexNormals(); return q;}, []);
  const a = 1 - calm * 0.88;
  return <group position={[0, -0.04 + Math.sin(t * 2.1) * 0.09 * a, 0]} rotation={[Math.sin(t * 1.7) * 0.1 * a, -0.35, Math.sin(t * 2.3) * 0.2 * a]}><mesh geometry={g} castShadow receiveShadow><M c="#fbf3e2" side={THREE.DoubleSide} flat r={0.8}/></mesh>
    <Cyl a={0.014} b={0.018} h={0.62} p={[0.62, 0.66, 0.06]} c={WOODD}/><Cyl a={0.01} b={0.01} h={0.2} p={[0.7, 0.96, 0.06]} r={[0, 0, Math.PI / 2]} c={WOODD}/><group position={[0.79, 0.8, 0.06]} scale={0.85}><Ball s={[0.085, 0.11, 0.085]} c="#ffd98a" e={0.7 + calm * 1.4}/><Cyl a={0.03} b={0.1} h={0.07} p={[0, 0.13, 0]} c={G} m={1}/></group><pointLight position={[0.79, 0.8, 0.4]} color="#ffcf7a" intensity={1 + calm * 3} distance={4}/></group>;
};

const Rings: React.FC<{t: number; up: 1 | -1; amp?: number}> = ({t, up, amp = 1}) => <>{[0, 1, 2].map(i => {const u = (t * 0.32 + i / 3) % 1; return <mesh key={i} position={[0, up * 0.031, 0]} rotation={[-up * Math.PI / 2, 0, 0]}><ringGeometry args={[u * 1.72, u * 1.72 + 0.016, 72]}/><meshBasicMaterial color="#f2d488" transparent opacity={0.75 * amp * Math.sin(u * Math.PI)} depthWrite={false} toneMapped={false}/></mesh>;})}</>;
const Disc: React.FC<{c: string}> = ({c}) => <group>
  <mesh receiveShadow><cylinderGeometry args={[1.78, 1.78, 0.05, 96]}/><meshStandardMaterial color={c} metalness={0.35} roughness={0.24} envMap={ENV} envMapIntensity={0.1}/></mesh>
  <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[1.8, 0.042, 16, 120]}/><meshStandardMaterial color={G} metalness={1} roughness={0.24} envMap={ENV} envMapIntensity={1.3}/></mesh></group>;

/** One mirror: `a` stands on it, `b` is what it longs for, underneath. It turns over at the flip. */
const Mirror: React.FC<{i: number; sec: number; tint: string; disc: string; a: React.ReactNode; b: React.ReactNode; flip: number}> = ({sec, tint, disc, a, b, flip, i}) => {
  const f = ease(cl(sec, flip - 0.12, flip + 0.72)); const lt = sec + i * 3;
  return <group rotation={[Math.sin(f * Math.PI) * 0.18, 0, f * Math.PI + Math.sin(lt * 0.9) * 0.012]}>
    <Disc c={disc}/><Rings t={lt} up={1}/><Rings t={lt + 0.5} up={-1}/>
    <Dream.Provider value={{d: f, tint}}><group position={[0, 0.03, 0]}>{a}</group></Dream.Provider>
    <Dream.Provider value={{d: 1 - f, tint}}><group position={[0, -0.03, 0]} rotation={[0, 0, Math.PI]}>{b}</group></Dream.Provider></group>;
};
// the GL state is reset before each frame: without it long renders lose the depth test after a scene change
const Env: React.FC = () => {const {gl, scene} = useThree(); useFrame(() => {gl.state.reset(); gl.resetState();}, -1); useMemo(() => {const p = new THREE.PMREMGenerator(gl); ENV = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose();}, [gl, scene]); return null;};
const Cam: React.FC<{p: V3; look: V3}> = ({p, look}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(...look); camera.updateProjectionMatrix(); return null;};
const Halo: React.FC<{p: V3; s: number; c: string; o: number; t: number}> = ({p, s, c, o, t}) => {
  const g = useMemo(() => {const v: number[] = []; const add = (r: number, n: number, st: number) => {for (let i = 0; i < n; i++) {const a = i * 2 * Math.PI / n, b = (i + st) * 2 * Math.PI / n; v.push(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(b) * r, Math.sin(b) * r, 0);}}; add(1, 16, 6); add(1.12, 8, 3); add(1.12, 96, 1); add(1.16, 96, 1); add(0.42, 16, 5); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return q;}, []);
  return <lineSegments geometry={g} position={p} scale={s} rotation={[0, 0, t * 0.035]}><lineBasicMaterial color={c} transparent opacity={o} toneMapped={false} depthWrite={false}/></lineSegments>;
};

const GAPX = 4.9;
const pos = (i: number): V3 => [i * -GAPX, Math.sin(i * 1.3) * 0.7, 0]; // the river of mirrors runs right to left, like the poem
export const Mirrors: React.FC<{f: number; w: number; h: number; mode?: 'main' | 'cover' | 'thumb'}> = ({f, w, h, mode = 'main'}) => {
  const still = mode !== 'main', sec = f / FPS, T = toneAt(f), end = TOTAL / FPS;
  let n = 0; while (n < 7 && sec >= SCENES[n + 1] - 0.2) n++;
  const go = n ? ease(cl(sec, SCENES[n] - 0.2, SCENES[n] + 0.62)) : 1, A = pos(Math.max(0, n - 1)), B = pos(n);
  const far = ease(cl(sec, 23.7, 24.7)) * (1 - ease(cl(sec, 25.7, 26.2))); // step back at the question about destiny
  const calm = ease(cl(sec, VOICE_END - 0.1, VOICE_END + 1.9));
  const cx = mix(A[0], B[0], go), cy = mix(A[1], B[1], go), lift = Math.sin(go * Math.PI) * (n ? 1 : 0);
  const sway = Math.sin(sec * 0.42) * 0.55, D = 12.1 + lift * 1.6 + far * 1.5;
  const cam: V3 = still ? [mode === 'thumb' ? 2.9 : 0, 1.5, mode === 'thumb' ? 9.4 : 11.6] : [cx + sway, cy + 1.9 + far * 0.8, D], look: V3 = still ? [mode === 'thumb' ? 2.9 : 0, mode === 'thumb' ? 0 : 0.35, 0] : [cx, cy + 0.62 - far * 0.2 - calm * 0.5, 0];
  const stars = useMemo(() => Array.from({length: 150}, (_, i) => [(rnd(i) - 0.5) * 34, (rnd(i + 200) - 0.5) * 30, -13 - rnd(i + 300) * 3, 0.018 + rnd(i + 600) ** 3 * 0.06]), []);
  const items: [React.ReactNode, React.ReactNode][] = [[<Sapling t={sec}/>, <Tree t={sec}/>], [<Chair/>, <Desk t={sec}/>], [<Chest t={sec}/>, <Bowl/>], [<Wilt t={sec}/>, <Rose t={sec}/>],
    [<Scales tilt={Math.sin((sec - 16) * 2.2) * 0.22}/>, <Scales tilt={Math.sin((sec - 16) * 2.2) * 0.22}/>], [<Flag t={sec} win={false}/>, <Flag t={sec} win/>], [<Compass t={sec}/>, <Compass t={-sec}/>], [<Boat t={sec} calm={calm}/>, <Boat t={sec} calm={calm}/>]];
  const show = (i: number) => still ? i === 0 : i === n || (i === n - 1 && go < 1) || i === n + 1 && sec > SCENES[n + 1] - 0.35;
  return <ThreeCanvas width={w} height={h} shadows camera={{fov: 35, position: cam, near: 0.1, far: 80}} gl={{antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0}} dpr={1}>
    <Env/><Cam p={cam} look={look}/>
    <ambientLight intensity={0.42} color={T.amb}/>
    <directionalLight key={n} position={[look[0] + 4, look[1] + 7, 6]} target-position={[look[0], look[1], 0]} intensity={2.5} color="#ffe9c6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.001} shadow-normalBias={0.02}/>
    <directionalLight position={[look[0] - 5, look[1] + 1, -4]} intensity={1.8} color={T.rim}/>
    <pointLight position={[look[0], look[1] - 2.4, 3.2]} intensity={9} distance={8} color={T.glow}/>
    {stars.map((q, i) => <mesh key={i} position={[q[0] + look[0] * 0.93 + ((i * 7) % 5 - 2) * 0, q[1] + look[1], q[2]]} scale={q[3] * (0.75 + 0.4 * Math.sin(sec * 1.8 + i))}><octahedronGeometry args={[1, 0]}/><meshBasicMaterial color={i % 5 ? '#fdf6e4' : '#f0cd7c'} toneMapped={false}/></mesh>)}
    {/* the moon, rising whole at the end */}
    <group position={[look[0] + 0.1, look[1] + 1.5 - (1 - calm) * 1.1, -9]} >{calm > 0.01 && <><mesh scale={1.4}><circleGeometry args={[1, 80]}/><meshBasicMaterial color="#fff0c4" transparent opacity={0.94 * calm} toneMapped={false}/></mesh>{[1.7, 2.15, 2.8].map((s, i) => <mesh key={s} position={[0, 0, -0.05 * i - 0.05]} scale={s}><circleGeometry args={[1, 80]}/><meshBasicMaterial color="#ffe3a0" transparent opacity={(0.16 - i * 0.045) * calm} depthWrite={false} toneMapped={false}/></mesh>)}</>}</group>
    <Halo p={[look[0], look[1] - 0.25, -5]} s={mode === 'thumb' ? 3.2 : 3.9} c={T.glow} o={0.3 * (1 - far) * (1 - calm)} t={sec}/>
    {items.map(([a, b], i) => show(i) && <group key={i} position={still ? [0, 0, 0] : pos(i)}><Mirror i={i} sec={still ? 0 : sec} tint={T.dream} disc={T.disc} a={a} b={b} flip={still ? 99 : FLIPS[i]}/></group>)}
    {!still && far > 0.01 && [<Sapling t={sec}/>, <Chest t={sec}/>, <Rose t={sec}/>, <Chair/>, <Tree t={sec}/>, <Bowl/>, <Flag t={sec} win/>, <Wilt t={sec}/>].map((o, i) => {const a = i * Math.PI / 4 + sec * 0.75, k = far; return <group key={'o' + i} position={[pos(6)[0] + Math.cos(a) * 1.6 * k, pos(6)[1] - 0.05 + Math.sin(a) * 1.75 * k, -0.4 + Math.sin(a * 2) * 0.35]} scale={0.36 * k} rotation={[0.1, Math.sin(sec + i) * 0.4, 0]}>{o}</group>;})}
    {!still && sec > 25.6 && calm < 1 && Array.from({length: 60}, (_, i) => {const u = (sec * (1.3 + rnd(i) * 0.5) + rnd(i + 90)) % 1; return <mesh key={i} position={[look[0] + (rnd(i + 10) - 0.5) * 6.5, look[1] + 4.6 - u * 9, (rnd(i + 30) - 0.5) * 4]} rotation={[0, 0, 0.1]}><boxGeometry args={[0.012, 0.36, 0.012]}/><meshBasicMaterial color="#cfe2f2" transparent opacity={0.34 * (1 - calm) * cl(sec, 25.8, 26.6)} toneMapped={false}/></mesh>;})}
    {Array.from({length: 26}, (_, i) => {const u = (sec * 0.07 + rnd(i)) % 1; return <mesh key={i} position={[look[0] + (rnd(i + 50) - 0.5) * 6, look[1] - 4 + u * 8, 1.5 + rnd(i + 70) * 2]} scale={(0.012 + rnd(i + 20) * 0.02) * Math.sin(u * Math.PI)}><sphereGeometry args={[1, 8, 6]}/><meshBasicMaterial color="#ffdf94" transparent opacity={0.8} toneMapped={false}/></mesh>;})}
  </ThreeCanvas>;
};
