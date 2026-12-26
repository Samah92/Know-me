import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {interpolate, spring} from 'remotion';
import {ROUNDS, HOOK_END, MID, FPS} from './timeline';

export const C = {night0: '#0c201c', night1: '#132f29', ink: '#183b33', paper: '#fffaf0', cream: '#fbf0d9', g1: '#2f8f6f', g2: '#5aa58a', g3: '#8fc9b0', hill1: '#1d4a3f', hill2: '#2a6b59', gold: '#d9a520', goldL: '#f3cf6a', wood: '#a9713c', woodD: '#7c4f29', stone: '#c9b48c', grey: '#9aa8a3', sea: '#2b7f86', seaL: '#58b0ad'};
type V3 = [number, number, number];
const rnd = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const cl = (x: number) => Math.min(1, Math.max(0, x));

const M: React.FC<{c: string; e?: number; m?: number; r?: number}> = ({c, e = 0, m = 0, r = 0.85}) =>
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={c} emissiveIntensity={e} flatShading/>;
const Box: React.FC<{s: V3; p?: V3; r?: V3; c: string; e?: number}> = ({s, p, r, c, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><M c={c} e={e}/></mesh>;
const Cyl: React.FC<{a: number; b: number; h: number; n?: number; p?: V3; r?: V3; c: string; e?: number}> = ({a, b, h, n = 24, p, r, c, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[a, b, h, n]}/><M c={c} e={e}/></mesh>;
const Ext: React.FC<{draw: (s: THREE.Shape) => void; d?: number; c: string; e?: number; p?: V3; r?: V3; s?: number | V3; k?: string; flat?: boolean}> = ({draw, d = 0.1, c, e, p, r, s, k, flat}) => {
  const g = useMemo(() => {const sh = new THREE.Shape(); draw(sh); return new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 20});}, [k]);
  return <mesh geometry={g} position={p} rotation={r} scale={s} castShadow={!flat} receiveShadow={!flat}><M c={c} e={e}/></mesh>;
};

export const Lantern: React.FC<{p?: V3; s?: number; lit: number}> = ({p, s = 1, lit}) => <group position={p} scale={s}>
  <Cyl a={0.03} b={0.03} h={0.3} p={[0, 0.72, 0]} c={C.gold}/>
  <mesh position={[0, 0.48, 0]} castShadow><coneGeometry args={[0.3, 0.3, 6]}/><M c={C.gold} e={0.12}/></mesh>
  <Cyl a={0.22} b={0.17} h={0.5} n={6} p={[0, 0.08, 0]} c={lit > 0.5 ? C.goldL : '#3d6258'} e={lit * 1.1}/>
  {[0, 1, 2, 3, 4, 5].map(i => <Box key={i} s={[0.03, 0.52, 0.03]} p={[Math.sin(i * Math.PI / 3) * 0.21, 0.08, Math.cos(i * Math.PI / 3) * 0.21]} c={C.gold}/>)}
  <Cyl a={0.2} b={0.26} h={0.09} n={6} p={[0, -0.22, 0]} c={C.gold}/>
</group>;

const Waves: React.FC<{t: number; y?: number}> = ({t, y = 0}) => <>{[0, 1, 2].map(i => <Ext key={i} k="w" d={0.12} c={[C.seaL, C.sea, '#1f666f'][2 - i]} p={[Math.sin(t * 1.3 + i * 1.9) * 0.13, y + 0.02 - i * 0.03 + Math.sin(t * 1.7 + i) * 0.03, -0.5 + i * 0.5]} draw={s => {
  s.moveTo(-1.6, -0.12); for (let j = 0; j < 8; j++) {const x = -1.6 + j * 0.4; s.quadraticCurveTo(x + 0.02, 0.24, x + 0.2, 0.24); s.quadraticCurveTo(x + 0.3, 0.2, x + 0.4, 0.1);} s.lineTo(1.6, -0.12);}}/>)}</>;

const Feather: React.FC<{t: number}> = ({t}) => <group position={[0, 1.0, 0]} rotation={[0.1, Math.sin(t * 0.9) * 0.5, -0.55 + Math.sin(t * 1.4) * 0.07]}>
  <Cyl a={0.018} b={0.035} h={2.3} p={[0, -0.05, 0]} c={C.paper}/>
  {Array.from({length: 34}, (_, i) => {const u = i / 33, L = 0.52 * Math.sin(Math.PI * Math.pow(u * 0.93 + 0.07, 0.75)) + 0.05; const c = u > 0.86 ? '#26332f' : u > 0.7 ? '#e8954a' : Math.floor(u * 11) % 3 === 0 ? C.paper : '#d97b34';
    return [-1, 1].map(sd => <Box key={sd + '' + i} s={[L, 0.062, 0.03]} p={[sd * L * 0.42, -0.7 + u * 1.72 + L * 0.27, 0]} r={[0, sd * -0.25, sd * 0.62]} c={c}/>);})}
</group>;

const Whale: React.FC<{t: number}> = ({t}) => <group>
  <group position={[0, 0.15 + Math.sin(t * 1.2) * 0.1, -0.15]} rotation={[0, Math.sin(t * 0.8) * 0.3, Math.sin(t * 1.2) * 0.08]}>
    <Cyl a={0.1} b={0.42} h={1.2} p={[0, 0.5, 0]} c="#3f6f86"/>
    {[-1, 1].map(sd => <Ext key={sd} k="fluke" d={0.12} c="#4d8199" p={[0, 1.0, -0.06]} s={[sd, 1, 1]} draw={s => {s.moveTo(0, 0); s.quadraticCurveTo(0.45, 0.1, 0.95, 0.62); s.quadraticCurveTo(0.45, 0.72, 0.0, 0.3);}}/>)}
  </group>
  {Array.from({length: 9}, (_, i) => {const u = (t * 0.6 + i / 9) % 1; return <mesh key={i} position={[(rnd(i) - 0.5) * 1.5, 0.2 + Math.sin(u * Math.PI) * 0.6, 0.2]} scale={0.05 * (1 - u * 0.6)}><icosahedronGeometry args={[1, 0]}/><M c={C.g3} e={0.3}/></mesh>;})}
  <Waves t={t}/>
</group>;

const Rocks: React.FC<{lit: number}> = ({lit}) => <group>
  {([[-1.0, 0.45, -0.4, 0.75, 1.1], [1.0, 0.55, -0.45, 0.72, 1.3], [0, 0.75, -0.55, 0.95, 1.25], [-0.55, 0.2, 0.25, 0.3, 0.7], [1.2, 0.12, 0.3, 0.28, 0.6]] as number[][]).map((q, i) => <mesh key={i} position={[q[0], q[1], q[2]]} scale={[q[3], q[3] * q[4], q[3] * 0.8]} rotation={[0, i * 1.1, 0]} castShadow receiveShadow><dodecahedronGeometry args={[1, 0]}/><M c={['#c98a5b', '#b97749', '#d69a68', '#c98a5b', '#b97749'][i]}/></mesh>)}
  <Box s={[0.95, 1.15, 0.2]} p={[0, 0.55, 0.3]} c="#e3b284"/>
  <Box s={[1.1, 0.12, 0.28]} p={[0, 1.17, 0.31]} c="#f0c79c"/>
  {[-0.36, 0.36].map(x => <Cyl key={x} a={0.07} b={0.08} h={1.05} p={[x, 0.55, 0.43]} c="#f0c79c"/>)}
  <Box s={[0.4, 0.75, 0.06]} p={[0, 0.36, 0.41]} c={lit > 0.05 ? C.goldL : '#4a2f1e'} e={lit * 0.9}/>
  {[-1, 1].map(s => <Box key={s} s={[0.42, 0.1, 0.12]} p={[s * 0.24, 1.38, 0.33]} r={[0, 0, s * -0.7]} c="#f0c79c"/>)}
</group>;

const Ark: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  <group position={[0, 0.2 + Math.sin(t * 1.3) * 0.05, 0]} rotation={[0, 0.25, Math.sin(t * 1.1) * 0.06]}>
    {[0, 1, 2].map(i => <Ext key={i} k={'hull' + i} d={0.7 - i * 0.02} c={i % 2 ? C.woodD : C.wood} p={[0, i * 0.17, -0.35 + i * 0.01]} draw={s => {const a = 0.95 + i * 0.13, b = a + 0.13; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(b, 0.16); s.lineTo(-b, 0.16);}}/>)}
    <Box s={[1.25, 0.42, 0.5]} p={[0, 0.72, 0]} c="#c58d52"/>
    {[-0.4, 0, 0.4].map(x => <Box key={x} s={[0.16, 0.18, 0.04]} p={[x, 0.72, 0.26]} c={C.goldL} e={0.35 + lit * 0.8}/>)}
    {[-1, 1].map(s => <Box key={s} s={[1.45, 0.07, 0.42]} p={[0, 1.02, s * 0.17]} r={[s * 0.5, 0, 0]} c={C.woodD}/>)}
  </group>
  {Array.from({length: 26}, (_, i) => {const u = (t * 1.1 + rnd(i)) % 1; return <Box key={i} s={[0.015, 0.16, 0.015]} p={[(rnd(i + 40) - 0.5) * 3.2, 1.95 - u * 1.8, (rnd(i + 80) - 0.5)]} r={[0, 0, -0.15]} c={C.g3} e={0.3 * (1 - lit)}/>;})}
  <Waves t={t} y={0.02}/>
</group>;

const Book: React.FC<{t: number; lit: number}> = ({t, lit}) => <group position={[0, 0.05, 0]} rotation={[0, Math.sin(t * 0.7) * 0.25, 0]}>
  {[-1, 1].map(s => <Box key={s} s={[0.1, 1.25, 0.8]} p={[s * 0.1, 0.45, 0]} r={[0, 0, s * 0.75]} c={s > 0 ? C.wood : C.woodD}/>)}
  <group position={[0, 0.95, 0.05]} rotation={[0.55, 0, 0]}>
    {[-1, 1].map(s => <group key={s} rotation={[0, 0, s * 0.2]}>
      <Box s={[1.06, 0.06, 1.36]} p={[s * 0.54, -0.02, 0]} c={C.g1}/>
      <Box s={[0.98, 0.1, 1.26]} p={[s * 0.5, 0.06, 0]} c={C.paper}/>
      {Array.from({length: 7}, (_, i) => <Box key={i} s={[(i === 6 ? 0.45 : 0.72), 0.012, 0.045]} p={[s * 0.52, 0.118, -0.42 + i * 0.14]} c={i === 0 ? C.gold : '#7d9a8f'} e={i === 0 ? 0.3 + lit * 0.7 : 0}/>)}
    </group>)}
  </group>
</group>;

const Scroll: React.FC<{t: number; lit: number}> = ({t, lit}) => {const o = 0.55 + 0.45 * cl(t / 1.6); return <group position={[0, 0.98, 0]} rotation={[-0.05, Math.sin(t * 0.8) * 0.35, 0.06]}>
  <Box s={[1.35, 1.5 * o, 0.04]} c={C.cream}/>
  {[1, -1].map(s => <group key={s} position={[0, s * 0.78 * o, 0.05]}><Cyl a={0.13} b={0.13} h={1.45} r={[0, 0, Math.PI / 2]} c="#ead7ac"/><Cyl a={0.06} b={0.06} h={1.85} r={[0, 0, Math.PI / 2]} c={C.gold}/></group>)}
  {[0, 1, 2, 3].map(i => <Box key={i} s={[i === 0 ? 0.6 : 0.98, 0.05, 0.02]} p={[0, (0.42 - i * 0.2) * o, 0.03]} c={i === 0 ? C.gold : '#a99a74'} e={i === 0 ? lit : 0}/>)}
  <Cyl a={0.17} b={0.17} h={0.06} n={10} p={[0, -0.47 * o, 0.05]} r={[Math.PI / 2, 0, 0]} c="#b83b32" e={0.15}/>
</group>;};

const Thirds: React.FC<{t: number; lit: number}> = ({t, lit}) => <group position={[0, 0.98, 0]} rotation={[0.15, Math.sin(t * 0.7) * 0.35, 0]}>
  {[0, 1, 2].map(i => {const on = i === 0; const sep = 0.05 + (on ? lit * 0.12 : 0); const mid = Math.PI / 2 + i * 2.094; return <mesh key={i} position={[Math.cos(mid) * sep, Math.sin(mid) * sep, 0]} rotation={[0, 0, mid - 0.95]} castShadow><torusGeometry args={[0.72, 0.19, 12, 30, 1.9]}/><M c={on ? (lit > 0.05 ? C.goldL : C.gold) : [C.g1, C.g1, C.g2][i]} e={on ? 0.15 + lit * 0.7 : 0.05}/></mesh>;})}
  {[0, Math.PI / 4].map(r => <Box key={r} s={[0.42, 0.42, 0.12]} r={[0, 0, r + t * 0.25]} c={C.paper} e={0.1}/>)}
</group>;

const Palm: React.FC<{t: number; lit: number}> = ({t, lit}) => <group position={[0, -0.02, 0]} rotation={[0, t * 0.15, 0]}>
  {Array.from({length: 9}, (_, i) => <Cyl key={i} a={0.13 - i * 0.004} b={0.1 - i * 0.004} h={0.16} n={9} p={[Math.sin(i * 0.12) * 0.12, 0.08 + i * 0.145, 0]} c={i % 2 ? C.woodD : C.wood}/>)}
  <group position={[0.11, 1.38, 0]}>
    {Array.from({length: 9}, (_, i) => <group key={i} rotation={[0, i * Math.PI * 2 / 9, 0]}>{Array.from({length: 6}, (_, j) => <Box key={j} s={[0.2, 0.035, 0.3 * (1 - Math.abs(j - 2) * 0.17)]} p={[0.1 + j * 0.165, 0.2 + 0.1 * j - 0.045 * j * j + Math.sin(t * 1.5 + i) * 0.006 * j, 0]} r={[0, 0, 0.5 - j * 0.26]} c={(i + j) % 2 ? C.g1 : '#3aa57f'}/>)}</group>)}
    {Array.from({length: 24}, (_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.2, -0.02 - (i % 6) * 0.06, Math.sin(i * 2.4) * 0.2]} castShadow><icosahedronGeometry args={[0.062, 0]}/><M c={i % 2 ? '#c4702b' : C.gold} e={0.1 + lit * 0.7}/></mesh>)}
  </group>
</group>;

const Well: React.FC<{t: number; lit: number}> = ({t, lit}) => <group rotation={[0, 0.3 + Math.sin(t * 0.6) * 0.15, 0]}>
  {[0, 1, 2].map(r => Array.from({length: 12}, (_, i) => {const a = (i + (r % 2) * 0.5) * Math.PI / 6; return <Box key={r + '-' + i} s={[0.3, 0.19, 0.2]} p={[Math.sin(a) * 0.62, 0.1 + r * 0.2, Math.cos(a) * 0.62]} r={[0, a, 0]} c={(i + r) % 3 === 0 ? '#e2d2ad' : (i + r) % 3 === 1 ? C.stone : '#b7a27a'}/>;}))}
  <Cyl a={0.54} b={0.54} h={0.04} p={[0, 0.5, 0]} c={C.seaL} e={0.15 + lit * 0.6}/>
  {[-1, 1].map(s => <Box key={s} s={[0.1, 1.35, 0.1]} p={[s * 0.7, 0.85, 0]} c={C.wood}/>)}
  <Cyl a={0.06} b={0.06} h={1.5} r={[t * 1.2, 0, Math.PI / 2]} p={[0, 1.36, 0]} c={C.woodD}/>
  {[-1, 1].map(s => <Box key={s} s={[1.75, 0.07, 0.55]} p={[0, 1.66, s * 0.22]} r={[s * 0.6, 0, 0]} c={C.g1}/>)}
  <Cyl a={0.012} b={0.012} h={0.5} n={6} p={[0, 1.1 - Math.sin(t) * 0.06, 0]} c={C.cream}/>
  <Cyl a={0.17} b={0.13} h={0.25} n={12} p={[0, 0.78 - Math.sin(t) * 0.12, 0]} c={C.gold} e={0.1 + lit * 0.3}/>
</group>;

const Plaque: React.FC<{t: number}> = ({t}) => <group position={[0, 0.95, 0]} rotation={[0, Math.sin(t * 0.9) * 0.22, 0]}>
  <Box s={[2.7, 1.5, 0.12]} c={C.gold} e={0.12}/><Box s={[2.5, 1.3, 0.14]} c={C.ink}/>
  {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y], i) => <group key={i} position={[x * 1.35, y * 0.75, 0.05]}><Box s={[0.2, 0.2, 0.16]} c={C.goldL} e={0.2}/><Box s={[0.2, 0.2, 0.16]} r={[0, 0, Math.PI / 4]} c={C.goldL} e={0.2}/></group>)}
</group>;

const Hook10: React.FC<{f: number; max?: number}> = ({f, max = 10}) => <group>{Array.from({length: 10}, (_, i) => {const a = Math.PI * (0.06 + 0.88 * i / 9); return <Lantern key={i} s={0.62} lit={9 - i < max ? cl((f + 14 - (max < 10 ? 9 - i : i) * 5) / 5) : 0} p={[Math.cos(a) * 1.72, 0.3 + Math.sin(a) * 1.75, Math.sin(f / 22 + i) * 0.06]}/>;})}</group>;

const Island: React.FC = () => <group position={[0, -0.12, 0]}>
  <Cyl a={1.85} b={1.8} h={0.2} n={40} p={[0, 0, 0]} c={C.g2}/><Cyl a={1.8} b={1.55} h={0.25} n={14} p={[0, -0.21, 0]} c="#8a6a45"/><Cyl a={1.5} b={0.5} h={1.1} n={9} p={[0, -0.86, 0]} c="#6d5236"/>
  {Array.from({length: 22}, (_, i) => {const a = rnd(i) * 6.28, r = 1.4 + rnd(i + 9) * 0.35; return <mesh key={i} position={[Math.sin(a) * r, 0.16, Math.cos(a) * r]} castShadow><coneGeometry args={[0.05, 0.16, 5]}/><M c={i % 3 ? C.g1 : C.g3}/></mesh>;})}
</group>;

const Hill: React.FC<{y: number; z: number; c: string; k: number}> = ({y, z, c, k}) => <Ext flat k={'h' + k} d={0.2} c={c} p={[0, y, z]} draw={s => {s.moveTo(-9, -6); s.lineTo(-9, 0); for (let i = 0; i < 9; i++) {const x = -9 + i * 2; s.quadraticCurveTo(x + 1, (rnd(i + k * 7) - 0.2) * 1.5, x + 2, (rnd(i + k * 13) - 0.5) * 0.7);} s.lineTo(9, -6);}}/>;

const Cloud: React.FC<{p: V3; s: number}> = ({p, s}) => <group position={p} scale={s}>{([[0, 0, 0.5], [0.55, -0.08, 0.38], [-0.55, -0.1, 0.36], [0.25, 0.2, 0.36], [1, -0.18, 0.22], [-0.95, -0.18, 0.2]] as V3[]).map((q, i) => <mesh key={i} position={[q[0], q[1], i * 0.02]} scale={[1, 0.8, 0.35]}><sphereGeometry args={[q[2], 18, 12]}/><meshStandardMaterial color="#6fa595" roughness={1} transparent opacity={0.55}/></mesh>)}</group>;

const Cam: React.FC<{p: V3; look: V3}> = ({p, look}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(...look); camera.updateMatrixWorld(); return null;};

// one camera move per round: [x0,x1,y0,y1,z0,z1]
const MOVES = [[-1.6, 1.0, 1.6, 1.0, 13.2, 14], [0, 0, 0.5, 2.2, 15.2, 13.8], [2.2, -0.8, 1.2, 1.2, 14, 14], [-2, 1.4, 0.7, 1.4, 14.4, 13.8], [0, 0, 3.4, 1.8, 14, 14], [1.8, -1, 0.7, 1.6, 14.6, 13.9], [0, 0.4, 1, 1, 17, 13.8], [-1.4, 1.8, 0.2, 1.4, 14, 14], [2, -1.2, 3, 1.8, 14, 14], [0, 0, 1, 1, 15.6, 13.7]];
const FIT = [0.8, 0.8, 0.84, 0.92, 0.92, 0.82, 0.75, 0.92, 0.85, 0.86];
const LIGHT = ['#ffd9a0', '#a8dfe0', '#ffb98a', '#bcd4f0', '#fff0c8', '#ffd0b0', '#d8ffd8', '#ffe0a0', '#d0e8ff', '#ffe6a0'];

export const World: React.FC<{frame: number; w: number; h: number; mode?: 'main' | 'cover' | 'thumb'}> = ({frame, w, h, mode = 'main'}) => {
  const t = frame / FPS;
  const mid = mode === 'main' && frame >= MID.start && frame < MID.end;
  const hook = mode !== 'main' || frame < HOOK_END || mid;
  const r = ROUNDS.find(q => frame >= q.start && frame < q.end) ?? ROUNDS[9];
  const lf = mid ? frame - MID.start : hook ? frame : frame - r.start, lt = lf / FPS;
  const len = mid ? MID.end - MID.start : hook ? HOOK_END : r.end - r.start;
  const pop = hook && !mid ? 1 : spring({frame: lf, fps: FPS, config: {damping: 13, stiffness: 110}});
  const out = mode !== 'main' ? 1 : interpolate(lf, [len - 7, len], [1, r.i === 9 && !hook ? 1 : 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lit = hook ? 1 : r.i === 9 ? 0.5 : cl((frame - r.reveal) / 10);
  const m = hook ? [0, 0, 1, 1, 14.6, 14] : MOVES[r.i];
  const e = 1 - Math.pow(1 - cl(lf / Math.min(len, 170)), 3);
  const L = (a: number, b: number) => a + (b - a) * e;
  const off = mode === 'thumb' ? 0 : 0;
  const cam: V3 = mode === 'thumb' ? [0, 1, 9.6] : [L(m[0], m[1]), L(m[2], m[3]), L(m[4], m[5])];
  const look: V3 = mode === 'thumb' ? [2.42, 1.05, 0] : [off, 0, 0];
  const s = Math.max(0.001, pop * out);
  const stars = useMemo(() => Array.from({length: 90}, (_, i) => [(rnd(i) - 0.5) * 22, rnd(i + 200) * 13 - 4, -9 - rnd(i + 400) * 2, 0.02 + rnd(i + 600) * 0.045]), []);
  const obj = [<Feather t={lt}/>, <Whale t={lt}/>, <Rocks lit={lit}/>, <Ark t={lt} lit={lit}/>, <Book t={lt} lit={lit}/>, <Scroll t={lt} lit={lit}/>, <Thirds t={lt} lit={lit}/>, <Palm t={lt} lit={lit}/>, <Well t={lt} lit={lit}/>, <Plaque t={lt}/>];
  return <ThreeCanvas width={w} height={h} shadows camera={{fov: 35, position: [0, 1, 14], near: 0.1, far: 60}} gl={{antialias: true, alpha: true}} dpr={1}>
    <Cam p={cam} look={look}/>
    <ambientLight intensity={1.15} color="#cfe6dc"/>
    <directionalLight position={[4, 8, 7]} intensity={2.1} color={hook ? '#ffe2a8' : LIGHT[r.i]} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={5} shadow-camera-bottom={-4} shadow-bias={-0.002}/>
    <pointLight position={[0, 1.6, 2.4]} intensity={(hook ? 8 : 2 + lit * 16)} color={C.goldL} distance={9}/>
    {stars.map((q, i) => <mesh key={i} position={[q[0], q[1], q[2]]} scale={q[3] * (0.75 + 0.35 * Math.sin(t * 2 + i))}><octahedronGeometry args={[1, 0]}/><meshBasicMaterial color={i % 4 ? C.paper : C.goldL}/></mesh>)}
    <Ext flat k="moon" d={0.08} c={C.goldL} e={0.75} p={mode === 'thumb' ? [0.1, 1.15, -6] : [2.05 - 0.43 * cam[0], 5.0 - 0.43 * (cam[1] - 1), -6]} r={[0, 0, 0.5]} s={mode === 'thumb' ? 0.85 : 0.5} draw={x => {x.absarc(0, 0, 1, 0.75, Math.PI * 2 - 0.75, false); x.absarc(0.55, 0, 0.71, Math.PI * 2 - 1.27, 1.27, true);}}/>
    <Cloud p={[-3.6 + ((t * 0.09) % 8), 3.6, -4]} s={0.9}/><Cloud p={[3.2 - ((t * 0.07) % 8), 1.6, -5]} s={1.15}/>
    <group scale={[mode === 'thumb' ? 1.8 : 1, 1, 1]}><Hill y={-1.4} z={-4} c={C.hill2} k={1}/><Hill y={-2.3} z={-2.4} c={C.hill1} k={2}/><Hill y={-3.4} z={-1} c="#173d34" k={3}/></group>
    <group position={[0, hook ? (mode === 'thumb' ? 0.1 : mid ? 0.72 : -0.2) : 0.14 + Math.sin(t * 1.1) * 0.03, 0]}>
      {!hook && <Island/>}
      <group scale={s * (hook ? 1 : FIT[r.i])} rotation={[0, (1 - pop) * -1.6, 0]}>{hook ? <Hook10 f={mode === 'main' ? lf : 200} max={mid ? 5 : 10}/> : obj[r.i]}</group>
    </group>
  </ThreeCanvas>;
};
