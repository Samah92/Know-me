import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {interpolate, spring} from 'remotion';
import {themeAt, Theme, HOOK} from './theme';
import {ROUNDS, MID, PREV_AT, FPS} from './timeline';

export const C = {night0: '#0c201c', night1: '#132f29', ink: '#183b33', paper: '#fffaf0', cream: '#fbf0d9', g1: '#2f8f6f', g2: '#5aa58a', g3: '#8fc9b0', hill1: '#1d4a3f', hill2: '#2a6b59', gold: '#d9a520', goldL: '#f3cf6a', wood: '#a9713c', woodD: '#7c4f29', stone: '#c9b48c', grey: '#9aa8a3', sea: '#2b7f86', seaL: '#58b0ad'};
type V3 = [number, number, number];
const rnd = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const cl = (x: number) => Math.min(1, Math.max(0, x));

const M: React.FC<{c: string; e?: number; m?: number; r?: number}> = ({c, e = 0, m = 0, r = 0.85}) =>
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={c} emissiveIntensity={e} flatShading/>;
const Box: React.FC<{s: V3; p?: V3; r?: V3; c: string; e?: number}> = ({s, p, r, c, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><M c={c} e={e}/></mesh>;
const Cyl: React.FC<{a: number; b: number; h: number; n?: number; p?: V3; r?: V3; c: string; e?: number; g?: number}> = ({a, b, h, n = 24, p, r, c, e, g}) => <mesh position={p} rotation={r} castShadow={!g} receiveShadow={!g}><cylinderGeometry args={[a, b, h, n]}/>{g ? <meshStandardMaterial color={c} transparent opacity={g} depthWrite={false}/> : <M c={c} e={e}/>}</mesh>;
const Ext: React.FC<{draw: (s: THREE.Shape) => void; d?: number; c: string; e?: number; p?: V3; r?: V3; s?: number | V3; k?: string; flat?: boolean}> = ({draw, d = 0.1, c, e, p, r, s, k, flat}) => {
  const g = useMemo(() => {const sh = new THREE.Shape(); draw(sh); return new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 20});}, [k]);
  return <mesh geometry={g} position={p} rotation={r} scale={s} castShadow={!flat} receiveShadow={!flat}><M c={c} e={e}/></mesh>;
};

export const Lantern: React.FC<{p?: V3; s?: number; lit: number}> = ({p, s = 1, lit}) => <group position={p} scale={s}>
  <Cyl a={0.03} b={0.03} h={0.3} p={[0, 0.72, 0]} c={C.gold}/>
  <mesh position={[0, 0.48, 0]} castShadow><coneGeometry args={[0.3, 0.3, 6]}/><M c={C.gold} e={0.12}/></mesh>
  <Cyl a={0.22} b={0.17} h={0.5} n={6} p={[0, 0.08, 0]} c={lit > 0.5 ? C.goldL : '#565a78'} e={lit * 1.1}/>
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

const Plaque: React.FC<{t: number; c?: string}> = ({t, c = C.ink}) => <group position={[0, 0.95, 0]} rotation={[0, Math.sin(t * 0.9) * 0.22, 0]}>
  <Box s={[2.7, 1.5, 0.12]} c={C.gold} e={0.12}/><Box s={[2.5, 1.3, 0.14]} c={c}/>
  {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y], i) => <group key={i} position={[x * 1.35, y * 0.75, 0.05]}><Box s={[0.2, 0.2, 0.16]} c={C.goldL} e={0.2}/><Box s={[0.2, 0.2, 0.16]} r={[0, 0, Math.PI / 4]} c={C.goldL} e={0.2}/></group>)}
</group>;

/* ---------- episode 2 objects ---------- */
const Ico: React.FC<{p: V3; s: number | V3; c: string; e?: number; d?: number}> = ({p, s, c, e, d = 0}) => <mesh position={p} scale={s} castShadow receiveShadow><icosahedronGeometry args={[1, d]}/><M c={c} e={e}/></mesh>;

const Anvil: React.FC<{t: number; lit: number}> = ({t, lit}) => {const hit = Math.pow(Math.abs(Math.sin(t * 2.6)), 0.6); return <group>
  <Cyl a={0.55} b={0.62} h={0.5} n={12} p={[0, 0.25, 0]} c={C.wood}/><Cyl a={0.56} b={0.56} h={0.07} n={12} p={[0, 0.42, 0]} c={C.woodD}/>
  <Box s={[0.75, 0.14, 0.5]} p={[0, 0.57, 0]} c="#56686a"/><Box s={[0.42, 0.24, 0.36]} p={[0, 0.74, 0]} c="#4a5a5d"/><Box s={[1.15, 0.24, 0.52]} p={[0.05, 0.96, 0]} c="#6d8083"/>
  <mesh position={[-0.78, 0.98, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><coneGeometry args={[0.2, 0.55, 10]}/><M c="#6d8083"/></mesh>
  <Box s={[0.95, 0.09, 0.14]} p={[0.2, 1.13, 0.05]} c="#ff9a3c" e={0.7 + lit * 0.8}/>
  <group position={[0.95, 1.2, 0.05]} rotation={[0, 0, -0.5 * hit]}><Box s={[0.95, 0.08, 0.08]} p={[-0.4, 0.12, 0]} c={C.wood}/><Box s={[0.24, 0.42, 0.26]} p={[-0.85, 0.12, 0]} c="#8fa3a5"/></group>
  {Array.from({length: 10}, (_, i) => {const u = (t * 2.6 / Math.PI + i * 0.013) % 1; return <Ico key={i} p={[0.05 + (rnd(i) - 0.5) * 1.6 * u, 1.18 + u * (0.5 + rnd(i + 5) * 0.4) - u * u * 0.5, 0.2 + (rnd(i + 9) - 0.3) * u]} s={0.035 * (1 - u)} c={C.goldL} e={1.2}/>;})}
</group>;};

const Gourd: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  {Array.from({length: 12}, (_, i) => {const u = i / 11; return <Cyl key={i} a={0.05} b={0.06} h={0.24} n={8} p={[-0.95 + u * 1.9, 0.12 + Math.sin(u * Math.PI) * 1.2, 0]} r={[0, 0, -Math.PI / 2 + Math.cos(u * Math.PI) * 1.05]} c={C.g1}/>;})}
  {Array.from({length: 9}, (_, i) => {const u = (i + 0.5) / 9; return <group key={i} position={[-0.95 + u * 1.9, 0.24 + Math.sin(u * Math.PI) * 1.2, (i % 3 - 1) * 0.22]} rotation={[-0.15, (i % 3 - 1) * 0.45, (i - 4) * -0.42 + Math.sin(t * 1.4 + i) * 0.07]}><Ext k="leaf" d={0.03} c={i % 2 ? '#3aa57f' : C.g2} s={0.62} draw={s => {s.moveTo(0, -0.1); s.quadraticCurveTo(0.6, -0.15, 0.55, 0.25); s.quadraticCurveTo(0.35, 0.3, 0.32, 0.5); s.quadraticCurveTo(0.12, 0.45, 0, 0.72); s.quadraticCurveTo(-0.12, 0.45, -0.32, 0.5); s.quadraticCurveTo(-0.35, 0.3, -0.55, 0.25); s.quadraticCurveTo(-0.6, -0.15, 0, -0.1);}}/></group>;})}
  {[[-0.5, 0.2, 0.35, 0.27], [0.45, 0.22, 0.3, 0.32], [0, 0.17, 0.62, 0.2]].map((g, i) => {const k = Math.max(0.001, lit * (1 + 0.04 * Math.sin(t * 3 + i))); return <group key={i} position={[g[0], g[1] - 0.02, g[2]]} scale={g[3] / 0.3 * k}><Ico d={1} p={[0, 0.05, 0]} s={[0.3, 0.26, 0.3]} c="#e9a13a" e={0.25}/><Ico d={1} p={[0, 0.36, 0]} s={[0.17, 0.2, 0.17]} c="#f0b858" e={0.25}/><Cyl a={0.03} b={0.04} h={0.14} n={6} p={[0, 0.6, 0]} c={C.g1}/></group>;})}
</group>;

const Peak: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  {([[0, 0.72, -0.2, 1.05, 1.45, '#7f8f7c'], [-0.85, 0.42, 0.05, 0.65, 0.85, '#6d7f70'], [0.9, 0.48, 0, 0.62, 0.96, '#93a18a']] as [number, number, number, number, number, string][]).map((q, i) => <group key={i} position={[q[0], q[1], q[2]]} rotation={[0, i * 0.7 + 0.3, 0]}><mesh castShadow receiveShadow><coneGeometry args={[q[3], q[4], 7]}/><M c={q[5]}/></mesh></group>)}
  <Cyl a={0.3} b={0.36} h={0.1} n={7} p={[0, 1.17, -0.2]} c="#a9b59f"/>
  <group position={[0, 1.22, -0.15]} rotation={[0, 0.3, Math.sin(t) * 0.02]} scale={0.62}>
    {[0, 1, 2].map(i => <Ext key={i} k={'sh' + i} d={0.6} c={i % 2 ? C.woodD : C.wood} p={[0, i * 0.13, -0.3]} draw={s => {const a = 0.62 + i * 0.12, b = a + 0.12; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(b, 0.12); s.lineTo(-b, 0.12);}}/>)}
    <Box s={[0.8, 0.3, 0.4]} p={[0, 0.53, 0]} c="#c58d52"/><Box s={[0.95, 0.07, 0.52]} p={[0, 0.71, 0]} c={C.woodD}/>{[-0.22, 0.22].map(x => <Box key={x} s={[0.14, 0.14, 0.03]} p={[x, 0.54, 0.21]} c={C.goldL} e={0.4 + lit}/>)}
  </group>
  {[0, 1, 2].map(i => <Ext key={i} k="mist" d={0.05} c={C.seaL} p={[Math.sin(t * 0.7 + i * 2) * 0.12, 0.02, 0.35 + i * 0.28]} s={[1, 0.7, 1]} draw={s => {s.moveTo(-1.5, 0); for (let j = 0; j < 6; j++) {const x = -1.5 + j * 0.5; s.quadraticCurveTo(x + 0.25, 0.32, x + 0.5, 0.06);} s.lineTo(1.5, 0);}}/>)}
</group>;

const Chest: React.FC<{t: number; lit: number}> = ({t, lit}) => <group rotation={[0, -0.25 + Math.sin(t * 0.7) * 0.12, 0]}>
  <Box s={[1.7, 0.7, 1]} p={[0, 0.37, 0]} c={C.wood}/>{[-0.7, 0, 0.7].map(x => <Box key={x} s={[0.13, 0.74, 1.05]} p={[x, 0.37, 0]} c={C.gold}/>)}
  <Box s={[1.55, 0.06, 0.86]} p={[0, 0.73, 0]} c={C.goldL} e={0.35 + lit * 0.6}/>
  <group position={[0, 0.76, -0.5]} rotation={[-1.05 - 0.2 * lit, 0, 0]}>
    <Ext k="lid" d={1.7} c={C.wood} p={[-0.85, 0, 0.5]} r={[0, Math.PI / 2, 0]} draw={x => {x.absarc(0, 0, 0.5, 0, Math.PI, false); x.lineTo(0.5, 0);}}/>
    {[-0.7, 0, 0.7].map(x => <Ext key={x} k="lidb" d={0.13} c={C.gold} p={[x - 0.065, 0, 0.5]} r={[0, Math.PI / 2, 0]} draw={q => {q.absarc(0, 0, 0.525, 0, Math.PI, false); q.lineTo(0.525, 0);}}/>)}
    <Box s={[1.5, 0.02, 0.82]} p={[0, -0.02, 0.5]} c="#4d3018"/></group>
  {Array.from({length: 34}, (_, i) => <Cyl key={i} a={0.12} b={0.12} h={0.035} n={12} p={[(rnd(i) - 0.5) * 1.35, 0.78 + rnd(i + 30) * 0.2 * (1 - Math.abs(rnd(i) - 0.5)), (rnd(i + 60) - 0.45) * 0.75]} r={[rnd(i + 7) * 1.2 - 0.3, 0, rnd(i + 11) * 1.2 - 0.6]} c={i % 3 ? C.gold : C.goldL} e={0.2 + lit * 0.3}/>)}
  {[[-1.1, 0.3], [1.15, 0.45], [0.75, 0.85], [-0.6, 0.85]].map((q, i) => <Cyl key={i} a={0.13} b={0.13} h={0.05} n={12} p={[q[0], 0.04, q[1]]} c={C.goldL} e={0.2}/>)}
  <Box s={[0.26, 0.3, 0.06]} p={[0, 0.5, 0.54]} c={C.goldL} e={0.1}/><Box s={[0.06, 0.12, 0.03]} p={[0, 0.48, 0.58]} c={C.ink}/>
</group>;

const Springs: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  <Ico p={[0, 0.72, -0.1]} s={[0.85, 0.82, 0.7]} c="#b3a083"/><Ico p={[-0.55, 0.35, 0.1]} s={[0.45, 0.42, 0.42]} c="#9c8a6e"/><Ico p={[0.6, 0.38, 0.05]} s={[0.45, 0.45, 0.4]} c="#c4b295"/>
  <group position={[1.12, 0.9, 0.45]} rotation={[0, 0, 0.5 - 0.12 * lit]}><Cyl a={0.05} b={0.04} h={1.75} n={8} c={C.woodD}/><mesh position={[0.11, 0.88, 0]} castShadow><torusGeometry args={[0.11, 0.045, 8, 14, Math.PI]}/><M c={C.woodD}/></mesh></group>
  {lit > 0.02 && Array.from({length: 12}, (_, i) => {const a = (i / 11 - 0.5) * 2.7, dx = Math.sin(a), dz = Math.cos(a); return <group key={i}>{Array.from({length: 13}, (_, j) => {const u = (j / 13 + t * 0.9) % 1; return <Ico key={j} d={1} p={[dx * (0.72 + u * 0.55), 0.72 - 0.66 * u * u, -0.05 + dz * (0.62 + u * 0.5)]} s={(0.05 + u * 0.022) * lit} c={i % 2 ? '#8fd6d2' : '#c9f0ec'} e={0.45}/>;})}</group>;})}
  <Cyl a={1.35} b={1.4} h={0.05} n={30} p={[0, 0.03, 0.15]} c={lit > 0.3 ? C.seaL : '#a08d6d'} e={lit * 0.25}/>
</group>;

const Wind: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  {Array.from({length: 9}, (_, i) => <mesh key={i} position={[Math.sin(t * 2 + i * 0.6) * 0.09 * (1 + i * 0.12), 0.12 + i * 0.2, 0]} rotation={[Math.PI / 2 + Math.sin(t * 3 + i) * 0.12, Math.cos(t * 2.4 + i) * 0.12, t * 5 + i]} castShadow><torusGeometry args={[0.14 + i * 0.085, 0.05 + i * 0.006, 6, 22, Math.PI * 1.65]}/><M c={i % 2 ? '#cbbf9f' : C.g3} e={0.12 + lit * 0.35}/></mesh>)}
  {Array.from({length: 16}, (_, i) => {const a = t * (4 - (i % 4) * 0.5) + i, y = 0.15 + ((i * 0.13 + t * 0.35) % 1.8), r = 0.3 + y * 0.52; return <Box key={i} s={[0.07, 0.05, 0.05]} p={[Math.cos(a) * r, y, Math.sin(a) * r]} r={[a, a * 2, 0]} c={i % 3 ? C.woodD : C.goldL}/>;})}
  {[[-1.15, 0.35, 0.5], [1.15, 0.5, -0.45], [0.75, 0.95, 0.15]].map((q, i) => <group key={i} position={[q[0], 0.1, q[1]]} rotation={[0, q[2], Math.PI / 2 - 0.08]}>{[0, 1, 2, 3, 4].map(j => <Cyl key={j} a={0.095} b={0.08} h={0.17} n={9} p={[0, -0.34 + j * 0.16, 0]} c={j % 2 ? C.woodD : C.wood}/>)}</group>)}
</group>;

const Ledger: React.FC<{t: number; lit: number}> = ({t, lit}) => {const n = Math.min(8, t * 1.6); const li = Math.min(7, Math.floor(n)), fr = n >= 8 ? 1 : n - li; return <group position={[0, 0.05, 0]} rotation={[0, Math.sin(t * 0.6) * 0.12, 0]}>
  <group position={[-0.1, 0.82, 0]} rotation={[-0.32, 0, 0]}><Box s={[1.5, 1.72, 0.07]} p={[0, 0, -0.05]} c={C.woodD}/><Box s={[1.32, 1.56, 0.05]} c={C.cream}/>
    {Array.from({length: 8}, (_, i) => {const k = i < li ? 1 : i === li ? fr : 0; return k < 0.02 ? null : <Box key={i} s={[1.05 * k, 0.05, 0.02]} p={[0.525 - 0.525 * k, 0.62 - i * 0.175, 0.035]} c={i === 0 ? C.gold : '#8b8063'} e={lit * (i % 2 ? 0.1 : 0.3)}/>;})}
    <group position={[0.525 - 1.05 * fr, 0.62 - li * 0.175, 0.05]} rotation={[0.4, 0, -0.5 + Math.sin(t * 14) * 0.05]}><Cyl a={0.02} b={0.008} h={0.75} n={6} p={[0, 0.36, 0]} c={C.paper}/>{Array.from({length: 9}, (_, i) => <Box key={i} s={[0.2 * Math.sin((i + 1) / 10 * Math.PI) + 0.06, 0.055, 0.02]} p={[0, 0.34 + i * 0.055, 0]} r={[0, 0, 0.25]} c={i % 3 ? C.g2 : C.goldL}/>)}</group></group>
  <Cyl a={0.14} b={0.22} h={0.3} n={10} p={[1.05, 0.15, 0.45]} c={C.gold}/><Cyl a={0.11} b={0.11} h={0.02} n={10} p={[1.05, 0.31, 0.45]} c={C.ink}/>
</group>;};

const Lock: React.FC<{t: number; lit: number}> = ({t, lit}) => <group position={[0, 0.05, 0]} rotation={[0, Math.sin(t * 0.8) * 0.3, 0]}>
  <Box s={[1.15, 0.9, 0.42]} p={[0, 0.5, 0]} c={C.gold} e={0.08 + lit * 0.25}/><Box s={[0.98, 0.73, 0.46]} p={[0, 0.5, 0]} c="#d4574a"/>
  <group position={[0.36, 0.95 + lit * 0.17, 0]} rotation={[0, lit * 0.9, 0]}><mesh position={[-0.36, 0.18, 0]} castShadow><torusGeometry args={[0.36, 0.085, 10, 24, Math.PI]}/><M c="#c9d3d0"/></mesh><Cyl a={0.085} b={0.085} h={0.3} p={[0, 0.05, 0]} c="#c9d3d0"/><Cyl a={0.085} b={0.085} h={0.2} p={[-0.72, 0.1, 0]} c="#c9d3d0"/></group>
  <Cyl a={0.13} b={0.13} h={0.06} n={18} p={[0, 0.58, 0.23]} r={[Math.PI / 2, 0, 0]} c={C.goldL} e={0.2 + lit * 0.7}/><Box s={[0.08, 0.26, 0.05]} p={[0, 0.42, 0.24]} c={C.goldL} e={0.2 + lit * 0.7}/>
  <group position={[1.15, 0.62 + Math.sin(t * 1.6) * 0.05, 0.4]} rotation={[0, 0.3, 0.25]}><mesh position={[0, 0.42, 0]} castShadow><torusGeometry args={[0.17, 0.055, 8, 20]}/><M c={C.goldL} e={0.25}/></mesh><Cyl a={0.045} b={0.045} h={0.75} p={[0, -0.08, 0]} c={C.goldL} e={0.2}/><Box s={[0.2, 0.07, 0.07]} p={[0.1, -0.4, 0]} c={C.goldL} e={0.2}/><Box s={[0.15, 0.07, 0.07]} p={[0.08, -0.25, 0]} c={C.goldL} e={0.2}/></group>
</group>;

const Gate: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  {[-1, 1].map(s => <group key={s}><Box s={[0.42, 1.25, 0.5]} p={[s * 0.82, 0.62, 0]} c="#dcc79a"/><Box s={[0.52, 0.12, 0.6]} p={[s * 0.82, 1.24, 0]} c="#efdcb2"/><Box s={[0.52, 0.12, 0.6]} p={[s * 0.82, 0.06, 0]} c="#c9b27f"/><Box s={[0.18, 0.5, 0.05]} p={[s * 0.82, 0.68, 0.26]} c="#2f6f9f"/></group>)}
  {Array.from({length: 9}, (_, i) => {const a = Math.PI * (i + 0.5) / 9; return <Box key={i} s={[0.27, 0.34, 0.5]} p={[Math.cos(a) * 0.75, 1.27 + Math.sin(a) * 0.62, 0]} r={[0, 0, a - Math.PI / 2]} c={i % 2 ? '#efdcb2' : '#4f93c0'}/>;})}
  <Lantern p={[0, 1.05 + Math.sin(t * 1.3) * 0.02, 0.05]} s={0.62} lit={0.35 + lit * 0.65}/>
  {[0, 1, 2].map(i => <Box key={i} s={[1.35 + i * 0.3, 0.07, 0.4]} p={[0, 0.1 - i * 0.03, 0.2 + i * 0.25]} c={i % 2 ? '#c9b27f' : '#e6d3a5'}/>)}
</group>;

const Beads22: React.FC<{t: number}> = ({t}) => <group position={[0, 0.98, 0]} rotation={[0, Math.sin(t * 0.8) * 0.15, 0]}>
  {Array.from({length: 22}, (_, i) => {const a = Math.PI / 2 - i / 22 * Math.PI * 2, on = cl((t * 7 - i) / 2); return <Ico key={i} d={1} p={[Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0]} s={0.105 * (1 + 0.12 * on * Math.sin(t * 4 - i * 0.5))} c={on > 0.5 ? C.goldL : '#5a4aa8'} e={0.1 + on * 0.55}/>;})}
</group>;

/* ---------- episode 3 objects ---------- */
const Staff: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  <Cyl a={0.95} b={1.05} h={0.18} n={8} p={[0, 0.09, 0]} c="#e9d6ae"/><Cyl a={0.7} b={0.78} h={0.18} n={8} p={[0, 0.27, 0]} c="#f5e7c8"/>
  <group position={[0, 0.36, 0]} rotation={[0, 0.25, 0.04 * Math.sin(t * 1.4) - lit * 0.55]}>
    {Array.from({length: 9}, (_, i) => <Cyl key={i} a={0.062} b={0.066} h={0.155} n={8} p={[(i % 2 ? 0.012 : -0.012) + (i < 4 ? lit * 0.03 * (i % 2 ? 1 : -1) : 0), 0.08 + i * 0.15, 0]} c={i % 2 ? C.wood : '#94602f'}/>)}
    <Ico p={[0, 1.44, 0]} s={0.15} c={C.goldL} e={0.35}/><Cyl a={0.1} b={0.1} h={0.05} p={[0, 1.3, 0]} c={C.gold}/><Cyl a={0.09} b={0.09} h={0.05} p={[0, 0.06, 0]} c={C.gold}/>
  </group>
  {lit > 0.02 && Array.from({length: 18}, (_, i) => {const u = (t * 0.8 + rnd(i)) % 1; return <Box key={i} s={[0.05, 0.035, 0.05]} p={[(rnd(i + 3) - 0.4) * 0.5 + u * 0.15, 0.85 - u * 0.5, (rnd(i + 8) - 0.3) * 0.5]} r={[u * 6, i, 0]} c={i % 2 ? '#d9a566' : C.wood}/>;})}
</group>;

const Valley: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  {([[-1.0, 0.72, -0.25, 0.75, 1.5, '#5c6f8c'], [1.0, 0.82, -0.3, 0.8, 1.7, '#6d7f9c'], [-1.45, 0.4, 0.3, 0.48, 0.85, '#8393ac'], [1.45, 0.42, 0.3, 0.45, 0.9, '#50627e']] as [number, number, number, number, number, string][]).map((q, i) => <mesh key={i} position={[q[0], q[1], q[2]]} rotation={[0, i * 0.8 + 0.2, 0]} castShadow receiveShadow><coneGeometry args={[q[3], q[4], 6]}/><M c={q[5]}/></mesh>)}
  {Array.from({length: 8}, (_, i) => <Cyl key={i} a={0.24 - i * 0.018} b={0.24 - i * 0.018} h={0.03} n={10} p={[Math.sin(i * 0.8) * 0.22, 0.03 + i * 0.008, 1.0 - i * 0.24]} c="#f0dcae" e={0.1 + lit * 0.4}/>)}
  {[0, 1, 2].map(i => <mesh key={i} position={[0, 0.55 + i * 0.12, -1.0 - i * 0.05]}><circleGeometry args={[0.85 - i * 0.22, 32]}/><meshBasicMaterial color={['#ffb46a', '#ffd48a', '#fff2c4'][i]} transparent opacity={(0.25 + 0.2 * lit) * (0.9 + 0.1 * Math.sin(t * 3))}/></mesh>)}
</group>;

const Dam: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  {Array.from({length: 5}, (_, y) => Array.from({length: 7}, (_, x) => {const c0 = Math.abs(x - 3) < 2 && y > 0, k = c0 ? cl(lit * 1.4 - rnd(x + y * 7) * 0.4) : 0; return <Box key={x + '-' + y} s={[0.35, 0.2, 0.34]} p={[(x - 3) * 0.37 + (y % 2 ? 0.08 : -0.08), 0.12 + y * 0.215 - k * (y * 0.19), k * (0.55 + rnd(x + y) * 0.65)]} r={[k * 2 * rnd(x), k * rnd(y), k * 0.8]} c={(x + y) % 3 ? '#d8b98a' : '#bd9a68'}/>;}))}
  <Box s={[2.7, 0.75, 0.3]} p={[0, 0.42 - lit * 0.1, -0.4]} c={C.sea} e={0.2}/>
  {lit > 0.02 && Array.from({length: 36}, (_, i) => {const u = (t * 1.1 + rnd(i)) % 1; return <Ico key={i} d={1} p={[(rnd(i + 40) - 0.5) * (0.7 + u * 1.5), 0.75 * (1 - u * u) + 0.08, -0.2 + u * 1.5]} s={(0.1 + 0.07 * rnd(i + 9)) * lit} c={i % 3 ? C.seaL : '#d4f6f2'} e={0.25}/>;})}
  {[-1.55, 1.55].map((x, i) => <group key={x} position={[x, 0, 0.35]} rotation={[0, 0, Math.sin(t * 1.5 + i) * 0.04]}><Cyl a={0.05} b={0.08} h={0.6} n={7} p={[0, 0.3, 0]} c={C.woodD}/><Ico p={[0, 0.8, 0]} s={0.34} c="#4fae6a"/><Ico p={[0.17, 0.62, 0.12]} s={0.2} c="#3a9458"/>{[0, 1, 2].map(j => <Ico key={j} p={[Math.sin(j * 2.1) * 0.24, 0.78 + j * 0.08, 0.26]} s={0.055} c="#ff8a4a" e={0.3}/>)}</group>)}
</group>;

const Hourglass: React.FC<{t: number; lit: number}> = ({t, lit}) => {const u = cl(t / 9); return <group rotation={[0, t * 0.5, 0]}>
  {[0.08, 1.78].map(y => <Cyl key={y} a={0.62} b={0.62} h={0.14} n={8} p={[0, y, 0]} c={C.wood}/>)}{[0.17, 1.69].map(y => <Cyl key={y} a={0.52} b={0.52} h={0.05} n={8} p={[0, y, 0]} c={C.gold}/>)}
  {[0, 1, 2, 3].map(i => <Cyl key={i} a={0.045} b={0.045} h={1.6} n={8} p={[Math.cos(i * Math.PI / 2 + 0.78) * 0.52, 0.93, Math.sin(i * Math.PI / 2 + 0.78) * 0.52]} c={C.woodD}/>)}
  <Cyl a={0.42} b={0.05} h={0.74} p={[0, 1.31, 0]} c="#ffffff" g={0.28}/><Cyl a={0.05} b={0.42} h={0.74} p={[0, 0.55, 0]} c="#ffffff" g={0.28}/>
  <Cyl a={0.3 * (1 - u * 0.75) + 0.05} b={0.03} h={0.5 * (1 - u * 0.75)} p={[0, 0.98 + 0.25 * (1 - u * 0.75), 0]} c="#ff9f42" e={0.35}/><Cyl a={0.03} b={0.37} h={0.1 + 0.36 * u} p={[0, 0.24 + 0.18 * u, 0]} c="#ff9f42" e={0.35 + lit * 0.3}/><Cyl a={0.015} b={0.015} h={0.7} p={[0, 0.6, 0]} c="#ffc27a" e={0.6}/>
</group>;};

const Crown: React.FC<{t: number; lit: number}> = ({t, lit}) => <group>
  <Cyl a={0.62} b={0.8} h={0.28} n={8} p={[0, 0.14, 0]} c="#efe0bd"/><Box s={[1.25, 0.22, 1.0]} p={[0, 0.4, 0]} c="#8a1f3f"/>{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Ico key={i} p={[x * 0.62, 0.38, z * 0.5]} s={0.09} c={C.goldL} e={0.2}/>)}
  <group position={[0, 0.62 + lit * 0.12 + Math.sin(t * 1.8) * 0.02, 0]} rotation={[0.12, t * 0.6, 0]}>
    <mesh castShadow position={[0, 0.12, 0]}><cylinderGeometry args={[0.55, 0.5, 0.26, 32, 1, true]}/><meshStandardMaterial color={C.gold} emissive={C.gold} emissiveIntensity={0.25 + lit * 0.3} roughness={0.5} side={THREE.DoubleSide}/></mesh>
    {Array.from({length: 8}, (_, i) => {const a = i * Math.PI / 4; return <group key={i} position={[Math.cos(a) * 0.55, 0.25, Math.sin(a) * 0.55]} rotation={[0, -a + Math.PI / 2, 0]}><mesh position={[0, 0.17, 0]} castShadow><coneGeometry args={[0.16, 0.4, 4]}/><M c={C.gold} e={0.25 + lit * 0.3}/></mesh><Ico p={[0, 0.41, 0]} s={0.065} c={C.goldL} e={0.5}/><Ico p={[0, -0.12, 0.02]} s={0.075} c={i % 2 ? '#e0405a' : '#2fb0a8'} e={0.4}/></group>;})}
  </group>
</group>;

const Shield: React.FC<{t: number; lit: number}> = ({t, lit}) => <group position={[0, 0.92, 0]} rotation={[0, Math.sin(t * 0.8) * 0.28, 0]}>
  {[-1, 1].map(s => <group key={s} rotation={[0, 0, s * 0.72]} position={[0, 0, -0.14]}><Box s={[0.13, 1.55, 0.05]} p={[0, 0.18, 0]} c="#dfe8ea" e={0.08 + lit * 0.2}/><mesh position={[0, 1.02, 0]}><coneGeometry args={[0.09, 0.2, 4]}/><M c="#dfe8ea" e={0.08 + lit * 0.2}/></mesh><Box s={[0.5, 0.08, 0.1]} p={[0, -0.6, 0]} c={C.gold}/><Cyl a={0.05} b={0.05} h={0.28} p={[0, -0.78, 0]} c={C.woodD}/><Ico p={[0, -0.95, 0]} s={0.08} c={C.goldL}/></group>)}
  <Cyl a={0.7} b={0.7} h={0.12} n={32} r={[Math.PI / 2, 0, 0]} c={C.gold} e={0.12}/><Cyl a={0.6} b={0.6} h={0.15} n={32} r={[Math.PI / 2, 0, 0]} c="#2f6a7a"/><Cyl a={0.4} b={0.4} h={0.18} n={32} r={[Math.PI / 2, 0, 0]} c={C.gold} e={0.12}/><Cyl a={0.33} b={0.33} h={0.2} n={32} r={[Math.PI / 2, 0, 0]} c="#3f8494"/>
  <Ico d={1} p={[0, 0, 0.1]} s={[0.16, 0.16, 0.12]} c={C.goldL} e={0.3 + lit * 0.7}/>{Array.from({length: 8}, (_, i) => <Ico key={i} p={[Math.cos(i * Math.PI / 4) * 0.5, Math.sin(i * Math.PI / 4) * 0.5, 0.09]} s={0.045} c={C.goldL} e={0.3}/>)}
</group>;

const Star8: React.FC<{p?: V3; s?: number; c: string; e?: number; d?: number; r?: number}> = ({p, s = 1, c, e, d = 0.12, r = 0}) => <group position={p} scale={s} rotation={[0, 0, r]}><Box s={[1, 1, d]} c={c} e={e}/><Box s={[1, 1, d]} r={[0, 0, Math.PI / 4]} c={c} e={e}/></group>;
const Rosette: React.FC<{t: number; lit: number}> = ({t, lit}) => <group position={[0, 0.95, 0]}>
  <group rotation={[0, Math.sin(t * 0.9) * 0.3, 0]}><Star8 s={1.02} c={C.gold} e={0.15} r={t * 0.12}/><Star8 s={0.86} c="#343f92" d={0.2} r={t * 0.12}/><Star8 s={0.6} c={C.goldL} e={0.25 + lit * 0.4} d={0.36} r={-t * 0.2}/><Star8 s={0.42} c="#7a1a6a" d={0.62} r={-t * 0.2}/><Ico d={1} p={[0, 0, 0.14]} s={0.12} c={C.goldL} e={0.6}/></group>
  {[0, 1, 2, 3].map(i => {const k = cl(lit * 2.2 - i * 0.35), a = Math.PI / 4 + i * Math.PI / 2; return k < 0.02 ? null : <Star8 key={i} p={[Math.cos(a) * 1.3, Math.sin(a) * 0.72, 0.1]} s={0.32 * k} c="#e8920c" e={0.25 + 0.15 * Math.sin(t * 4 + i)} r={t * 0.6 + i}/>;})}
</group>;

const Letter: React.FC<{t: number; lit: number}> = ({t, lit}) => <group position={[0, 0.12 + Math.sin(t * 1.5) * 0.03, 0]} rotation={[-0.12, Math.sin(t * 0.8) * 0.2, 0]}>
  <Box s={[1.45, 0.1 + 0.75, 0.03]} p={[0, 0.55 + lit * 0.55, -0.02]} c={C.paper}/>{[0, 1, 2].map(i => <Box key={i} s={[1.0 - i * 0.15, 0.045, 0.02]} p={[0, 0.88 + lit * 0.55 - i * 0.14, 0.0]} c="#c9b48a"/>)}
  <Box s={[1.75, 1.1, 0.06]} p={[0, 0.58, -0.1]} c="#d9bf8c"/>
  <Ext k="env" d={0.05} c="#f0dcb0" p={[0, 0.03, 0.06]} draw={s => {s.moveTo(-0.875, 0); s.lineTo(0.875, 0); s.lineTo(0.875, 1.08); s.lineTo(0, 0.42); s.lineTo(-0.875, 1.08);}}/>
  <group position={[0, 1.12, 0.1]} rotation={[-2.6 * lit, 0, 0]}><Ext k="flap" d={0.03} c="#e3c994" draw={s => {s.moveTo(-0.875, 0); s.lineTo(0.875, 0); s.lineTo(0, -0.72);}}/></group>
  <group position={[0, 0.5, 0.2]} scale={1 + 0.06 * Math.sin(t * 3)}><Cyl a={0.2} b={0.21} h={0.07} n={14} r={[Math.PI / 2, 0, 0]} c="#c22b45" e={0.25 + lit * 0.4}/><Star8 p={[0, 0, 0.04]} s={0.17} c={C.goldL} e={0.4} d={0.06}/></group>
</group>;

const Ewer: React.FC<{t: number; lit: number}> = ({t, lit}) => {const tilt = 0.12 + lit * 0.62; return <group>
  <Cyl a={0.72} b={0.42} h={0.28} n={28} p={[-0.45, 0.2, 0.1]} c="#c4d3da"/><Cyl a={0.78} b={0.74} h={0.05} n={28} p={[-0.45, 0.35, 0.1]} c="#eef6f8"/><Cyl a={0.66} b={0.66} h={0.03} n={28} p={[-0.45, 0.37, 0.1]} c={C.seaL} e={0.3 + 0.1 * Math.sin(t * 4)}/><Cyl a={0.3} b={0.4} h={0.08} n={20} p={[-0.45, 0.04, 0.1]} c="#a9bcc4"/>
  <group position={[0.62, 0.98, 0.1]} rotation={[0, 0, tilt]}><Ico d={2} p={[0, 0, 0]} s={[0.4, 0.42, 0.4]} c="#dbe7ec" e={0.05}/><Cyl a={0.14} b={0.24} h={0.36} p={[0, 0.48, 0]} c="#c4d3da"/><Cyl a={0.2} b={0.14} h={0.08} p={[0, 0.69, 0]} c="#eef6f8"/><mesh position={[0, 0.79, 0]}><coneGeometry args={[0.15, 0.2, 14]}/><M c={C.gold} e={0.15}/></mesh><Cyl a={0.24} b={0.3} h={0.1} p={[0, -0.42, 0]} c="#a9bcc4"/>
    <Cyl a={0.045} b={0.08} h={0.62} p={[-0.48, 0.22, 0]} r={[0, 0, 0.75]} c="#c4d3da"/><mesh position={[0.36, 0.22, 0]} rotation={[0, 0, -1.4]}><torusGeometry args={[0.24, 0.04, 8, 18, Math.PI * 1.1]}/><M c={C.gold} e={0.15}/></mesh><Cyl a={0.42} b={0.42} h={0.05} p={[0, 0.02, 0]} c={C.gold} e={0.1}/></group>
  {lit > 0.3 && Array.from({length: 16}, (_, i) => {const u = (i / 16 + t * 1.3) % 1; return <Ico key={i} d={1} p={[-0.18 - u * 0.2, 0.82 - 0.44 * u * u - 0.02, 0.1]} s={0.05 * lit} c="#c4f0f2" e={0.4}/>;})}
</group>;};

const Fruits: React.FC<{t: number}> = ({t}) => <group rotation={[0, Math.sin(t * 0.6) * 0.3, 0]}>
  <Cyl a={0.95} b={0.6} h={0.38} n={16} p={[0, 0.22, 0]} c={C.wood}/><mesh position={[0, 0.41, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.94, 0.065, 8, 30]}/><M c="#c98d50"/></mesh>
  {([[-0.5, 0.52, 0.3, 0.25, '#d8324a'], [0.1, 0.54, 0.48, 0.24, '#ff9f2f'], [0.58, 0.52, 0.15, 0.25, '#e8475a'], [-0.05, 0.62, -0.05, 0.3, '#f2c430'], [-0.6, 0.5, -0.25, 0.22, '#8fc93f'], [0.4, 0.55, -0.4, 0.24, '#8fc93f']] as [number, number, number, number, string][]).map((q, i) => <group key={i} position={[q[0], q[1] + Math.sin(t * 2 + i) * 0.012, q[2]]}><Ico d={1} p={[0, 0, 0]} s={q[3]} c={q[4]} e={0.12}/><Cyl a={0.02} b={0.03} h={0.12} n={6} p={[0, q[3] + 0.03, 0]} c={C.woodD}/></group>)}
  {Array.from({length: 14}, (_, i) => <Ico key={i} d={1} p={[0.82 + (i % 3) * 0.1 - 0.1, 0.42 - Math.floor(i / 3) * 0.085, 0.42 + (i % 2) * 0.1]} s={0.075} c="#7a3ab0" e={0.15}/>)}
</group>;

const Hook10: React.FC<{f: number; max?: number}> = ({f, max = 10}) => <group>{Array.from({length: 10}, (_, i) => {const a = Math.PI * (0.06 + 0.88 * i / 9); return <Lantern key={i} s={0.62} lit={9 - i < max ? cl((f + 14 - (max < 10 ? 9 - i : i) * 5) / 5) : 0} p={[Math.cos(a) * 1.72, 0.3 + Math.sin(a) * 1.75, Math.sin(f / 22 + i) * 0.06]}/>;})}</group>;

const Island: React.FC<{T: Theme}> = ({T}) => <group position={[0, -0.12, 0]}>
  <Cyl a={1.85} b={1.8} h={0.2} n={40} p={[0, 0, 0]} c={T.grass[0]}/><Cyl a={1.8} b={1.55} h={0.25} n={14} p={[0, -0.21, 0]} c={T.rock[0]}/><Cyl a={1.5} b={0.5} h={1.1} n={9} p={[0, -0.86, 0]} c={T.rock[1]}/>
  {Array.from({length: 22}, (_, i) => {const a = rnd(i) * 6.28, r = 1.4 + rnd(i + 9) * 0.35; return <mesh key={i} position={[Math.sin(a) * r, 0.16, Math.cos(a) * r]} castShadow><coneGeometry args={[0.05, 0.16, 5]}/><M c={i % 3 ? T.grass[1] : T.grass[2]}/></mesh>;})}
</group>;

const Hill: React.FC<{y: number; z: number; c: string; k: number}> = ({y, z, c, k}) => <Ext flat k={'h' + k} d={0.2} c={c} p={[0, y, z]} draw={s => {s.moveTo(-9, -6); s.lineTo(-9, 0); for (let i = 0; i < 9; i++) {const x = -9 + i * 2; s.quadraticCurveTo(x + 1, (rnd(i + k * 7) - 0.2) * 1.5, x + 2, (rnd(i + k * 13) - 0.5) * 0.7);} s.lineTo(9, -6);}}/>;

const Cloud: React.FC<{p: V3; s: number; c: string; o: number}> = ({p, s, c, o}) => <group position={p} scale={s}>{([[0, 0, 0.5], [0.55, -0.08, 0.38], [-0.55, -0.1, 0.36], [0.25, 0.2, 0.36], [1, -0.18, 0.22], [-0.95, -0.18, 0.2]] as V3[]).map((q, i) => <mesh key={i} position={[q[0], q[1], i * 0.02]} scale={[1, 0.8, 0.35]}><sphereGeometry args={[q[2], 18, 12]}/><meshStandardMaterial color={c} roughness={1} transparent opacity={o} toneMapped={false}/></mesh>)}</group>;

const Cam: React.FC<{p: V3; look: V3}> = ({p, look}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(...look); camera.updateMatrixWorld(); return null;};

// one camera move per round: [x0,x1,y0,y1,z0,z1]
const MOVES = [[-1.6, 1.0, 1.6, 1.0, 13.2, 14], [0, 0, 0.5, 2.2, 15.2, 13.8], [2.2, -0.8, 1.2, 1.2, 14, 14], [-2, 1.4, 0.7, 1.4, 14.4, 13.8], [0, 0, 3.4, 1.8, 14, 14], [1.8, -1, 0.7, 1.6, 14.6, 13.9], [0, 0.4, 1, 1, 17, 13.8], [-1.4, 1.8, 0.2, 1.4, 14, 14], [2, -1.2, 3, 1.8, 14, 14], [0, 0, 1, 1, 15.6, 13.7]];
const FIT = [0.8, 0.92, 0.95, 0.86, 0.98, 0.88, 0.92, 0.95, 0.9, 0.92];

export const World: React.FC<{frame: number; w: number; h: number; mode?: 'main' | 'cover' | 'thumb'}> = ({frame, w, h, mode = 'main'}) => {
  const t = frame / FPS, T = mode === 'main' ? themeAt(frame) : HOOK;
  const mid = mode === 'main' && frame >= MID.start && frame < MID.end;
  const hook = mode !== 'main' || mid;
  const rec = mode === 'main' && frame >= PREV_AT.start && frame < PREV_AT.end;
  const r = ROUNDS.find(q => frame >= q.start && frame < q.end) ?? ROUNDS[9];
  const lf = rec ? frame - PREV_AT.start : mid ? frame - MID.start : hook ? frame : frame - r.start, lt = lf / FPS;
  const len = rec ? PREV_AT.end - PREV_AT.start : mid ? MID.end - MID.start : r.end - r.start;
  const pop = hook && !mid ? 1 : spring({frame: !hook && !rec && r.i === 0 ? lf + 30 : lf, fps: FPS, config: {damping: 13, stiffness: 110}});
  const out = mode !== 'main' ? 1 : interpolate(lf, [len - 7, len], [1, r.i === 9 && !hook && !rec ? 1 : 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lit = hook ? 1 : rec ? cl((lf - 36) / 10) : r.i === 9 ? 0.5 : cl((frame - r.reveal) / 10);
  const m = hook ? [0, 0, 1, 1, 14.6, 14] : MOVES[r.i];
  const e = 1 - Math.pow(1 - cl(lf / Math.min(len, 170)), 3);
  const L = (a: number, b: number) => a + (b - a) * e;
  const off = mode === 'thumb' ? 0 : 0;
  const cam: V3 = mode === 'thumb' ? [0, 1, 9.6] : [L(m[0], m[1]), L(m[2], m[3]), L(m[4], m[5])];
  const look: V3 = mode === 'thumb' ? [2.42, 1.05, 0] : [off, 0, 0];
  const s = Math.max(0.001, pop * out);
  const stars = useMemo(() => Array.from({length: 90}, (_, i) => [(rnd(i) - 0.5) * 22, rnd(i + 200) * 13 - 4, -9 - rnd(i + 400) * 2, 0.02 + rnd(i + 600) * 0.045]), []);
  const obj = [<Staff t={lt} lit={lit}/>, <Valley t={lt} lit={lit}/>, <Dam t={lt} lit={lit}/>, <Hourglass t={lt} lit={lit}/>, <Crown t={lt} lit={lit}/>, <Shield t={lt} lit={lit}/>, <Rosette t={lt} lit={lit}/>, <Letter t={lt} lit={lit}/>, <Ewer t={lt} lit={lit}/>, <Fruits t={lt}/>];
  return <ThreeCanvas width={w} height={h} shadows camera={{fov: 35, position: [0, 1, 14], near: 0.1, far: 60}} gl={{antialias: true, alpha: true}} dpr={1}>
    <Cam p={cam} look={look}/>
    <ambientLight intensity={1.15} color={T.amb}/>
    <directionalLight position={[4, 8, 7]} intensity={2.1} color={T.sun} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={5} shadow-camera-bottom={-4} shadow-bias={-0.002}/>
    <pointLight position={[0, 1.6, 2.4]} intensity={(hook ? 8 : 2 + lit * 16)} color={C.goldL} distance={9}/>
    {T.day < 0.98 && stars.map((q, i) => <mesh key={i} position={[q[0], q[1], q[2]]} scale={(1 - T.day) * q[3] * (0.75 + 0.35 * Math.sin(t * 2 + i))}><octahedronGeometry args={[1, 0]}/><meshBasicMaterial color={i % 4 ? C.paper : C.goldL}/></mesh>)}
    {T.day < 0.49 && <Ext flat k="moon" d={0.08} c={C.goldL} e={0.75} p={mode === 'thumb' ? [0.1, 1.15, -6] : [2.05 - 0.43 * cam[0], 5.0 - 0.43 * (cam[1] - 1), -6]} r={[0, 0, 0.5]} s={(mode === 'thumb' ? 0.85 : 0.5) * (1 - 2 * T.day)} draw={x => {x.absarc(0, 0, 1, 0.75, Math.PI * 2 - 0.75, false); x.absarc(0.55, 0, 0.71, Math.PI * 2 - 1.27, 1.27, true);}}/>}
    {T.day > 0.51 && <group position={[2.05 - 0.43 * cam[0], 5.0 - 0.43 * (cam[1] - 1), -6]} scale={0.46 * (2 * T.day - 1)} rotation={[0, 0, t * 0.25]}><mesh><circleGeometry args={[1, 40]}/><meshBasicMaterial color="#fffbe2" toneMapped={false}/></mesh>{Array.from({length: 12}, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 6) * 1.4, Math.sin(i * Math.PI / 6) * 1.4, 0]} rotation={[0, 0, i * Math.PI / 6]}><planeGeometry args={[0.36, 0.13]}/><meshBasicMaterial color="#fffbe2" toneMapped={false}/></mesh>)}</group>}
    <Cloud p={[-3.6 + ((t * 0.09) % 8), 3.6, -4]} s={0.9} c={T.cloud} o={0.4 + 0.45 * T.day}/><Cloud p={[3.2 - ((t * 0.07) % 8), 1.6, -5]} s={1.15} c={T.cloud} o={0.4 + 0.45 * T.day}/>
    <group scale={[mode === 'thumb' ? 1.8 : 1, 1, 1]}><Hill y={-1.4} z={-4} c={T.hills[0]} k={1}/><Hill y={-2.3} z={-2.4} c={T.hills[1]} k={2}/><Hill y={-3.4} z={-1} c={T.hills[2]} k={3}/></group>
    <group position={[0, hook ? (mode === 'thumb' ? 0.1 : mid ? 0.72 : -0.2) : 0.14 + Math.sin(t * 1.1) * 0.03, 0]}>
      {!hook && <Island T={T}/>}
      <group scale={s * (hook ? 1 : FIT[r.i])} rotation={[0, (1 - pop) * -1.6, 0]}>{hook ? <Hook10 f={mode === 'main' ? lf : 200} max={mid ? 5 : 10}/> : rec ? <Plaque t={lt} c={T.ink}/> : obj[r.i]}</group>
    </group>
  </ThreeCanvas>;
};
