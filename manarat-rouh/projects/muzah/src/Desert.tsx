import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {spring} from 'remotion';
import {FPS, at, TOTAL} from './timeline';
import {skyAt} from './sky';

type V3 = [number, number, number];
export const cl = (x: number, a = 0, b = 1) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const sp = (f: number, s: number, damping = 11, stiffness = 130) => f < s ? 0 : spring({frame: f - s, fps: FPS, config: {damping, stiffness}});

const M: React.FC<{c: string; e?: number; flat?: boolean}> = ({c, e = 0, flat = true}) => <meshStandardMaterial color={c} roughness={0.9} emissive={c} emissiveIntensity={e} flatShading={flat}/>;
const Box: React.FC<{s: V3; p?: V3; r?: V3; c: string; e?: number}> = ({s, p, r, c, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><M c={c} e={e}/></mesh>;
const Cyl: React.FC<{a: number; b: number; h: number; n?: number; p?: V3; r?: V3; c: string}> = ({a, b, h, n = 14, p, r, c}) => <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[a, b, h, n]}/><M c={c} flat={false}/></mesh>;

/** Carved toy camel with no facial features. g: 0 calf, 1 full grown. Head towards -x, feet at y=0. */
const Camel: React.FC<{g: number; c: string; d: string; walk?: number; t: number; tilt?: number}> = ({g, c, d, walk = 0, t, tilt = 0}) => {
  const key = Math.round(g * 40) / 40;
  const geo = useMemo(() => {
    const k = key, s = new THREE.Shape(), hump = mix(1.68, 2.1, k), nk = mix(-0.02, 0, k);
    s.moveTo(0.78, 1.12); s.quadraticCurveTo(0.9, 1.5, 0.55, 1.58);
    s.bezierCurveTo(0.4, 1.64, 0.32, hump, 0.08, hump); s.bezierCurveTo(-0.16, hump, -0.25, 1.62, -0.46, 1.54);
    s.bezierCurveTo(-0.72, 1.44, -0.84, 1.4, -0.9 + nk, 2.0); s.quadraticCurveTo(-0.92, 2.26, -1.12, 2.27);
    s.quadraticCurveTo(-1.28, 2.27, -1.5, 2.12); s.quadraticCurveTo(-1.62, 2.04, -1.55, 1.93); s.quadraticCurveTo(-1.45, 1.87, -1.2, 1.93);
    s.bezierCurveTo(-1.24, 1.4, -1.16, 0.96, -0.6, 0.93); s.quadraticCurveTo(0.1, 0.84, 0.55, 0.98); s.quadraticCurveTo(0.74, 1.0, 0.78, 1.12);
    const x = new THREE.ExtrudeGeometry(s, {depth: 0.26, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 18}); x.translate(0, 0, -0.13); return x;
  }, [key]);
  const L = mix(1.18, 1.0, g), th = mix(0.085, 0.1, g);
  return <group rotation={[0, 0, tilt]}>
    <group position={[0, (L - 1) * 1.0 + Math.abs(Math.sin(t * 5)) * 0.04 * walk, 0]}>
      <mesh geometry={geo} castShadow receiveShadow><M c={c} flat={false}/></mesh>
      {[-1, 1].map(z => <mesh key={z} position={[-0.98, 2.33, z * 0.1]} rotation={[z * 0.3, 0, 0.35]} scale={[0.05, 0.13, 0.035]} castShadow><sphereGeometry args={[1, 10, 8]}/><M c={d}/></mesh>)}
      <group position={[0.84, 1.42, 0]} rotation={[0, 0, 0.28 + Math.sin(t * 2.6) * 0.16]}><Cyl a={0.03} b={0.022} h={0.5} p={[0, -0.24, 0]} c={d}/><mesh position={[0, -0.54, 0]} scale={[0.06, 0.12, 0.06]}><sphereGeometry args={[1, 8, 8]}/><M c="#5b3a24"/></mesh></group>
      {([[-0.44, 0.15, 0], [-0.44, -0.15, 1], [0.52, 0.15, 1], [0.52, -0.15, 0]] as V3[]).map(([x, z, ph], i) => <group key={i} position={[x, 1.02, z]} rotation={[0, 0, Math.sin(t * 5 + ph * Math.PI) * 0.36 * walk]}>
        <Cyl a={th * 1.35} b={th * 0.82} h={L * 0.52} p={[0, -L * 0.22, 0]} c={z > 0 ? c : d}/><Cyl a={th * 0.8} b={th * 0.72} h={L * 0.52} p={[0, -L * 0.7, 0]} c={z > 0 ? c : d}/>
        <mesh position={[0, -L * 0.47, 0]} scale={th}><sphereGeometry args={[1, 10, 8]}/><M c={d}/></mesh><Cyl a={th * 0.95} b={th * 1.35} h={0.09} p={[-0.02, -L * 0.97, 0]} c="#6b4629"/></group>)}
    </group>
  </group>;
};

/** Woven rug, cushion and wooden frame. Origin = where it rests on the back. */
const Saddle: React.FC = () => <group>
  {[-1, 1].map(z => <group key={z} position={[0, -0.3, z * 0.29]} rotation={[z * -0.07, 0, 0]}>
    {['#c8344a', '#f2b632', '#1d8c8a', '#f7ead0', '#c8344a'].map((c, i) => <Box key={i} s={[0.92, 0.145, 0.05]} p={[0, 0.28 - i * 0.145, 0]} c={c}/>)}
    {[-0.3, 0, 0.3].map(x => <Box key={x} s={[0.11, 0.11, 0.06]} p={[x, -0.01, z * 0.012]} r={[0, 0, Math.PI / 4]} c="#c8344a"/>)}
    {[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => <Cyl key={x} a={0.022} b={0.05} h={0.16} n={6} p={[x, -0.45, 0]} c={i % 2 ? '#1d8c8a' : '#f2b632'}/>)}</group>)}
  <Box s={[0.92, 0.07, 0.62]} p={[0, 0.07, 0]} c="#c8344a"/>
  <mesh position={[0, 0.17, 0]} scale={[0.4, 0.13, 0.27]} castShadow><sphereGeometry args={[1, 16, 10]}/><M c="#1d8c8a" flat={false}/></mesh>
  {[-0.4, 0.4].map(x => <group key={x} position={[x, 0.12, 0]} rotation={[0, 0, x * -0.5]}><Cyl a={0.04} b={0.05} h={0.44} p={[0, 0.16, 0.13]} r={[-0.5, 0, 0]} c="#8a5630"/><Cyl a={0.04} b={0.05} h={0.44} p={[0, 0.16, -0.13]} r={[0.5, 0, 0]} c="#8a5630"/><mesh position={[0, 0.39, 0]} castShadow><sphereGeometry args={[0.075, 12, 10]}/><M c="#f2b632" e={0.15}/></mesh></group>)}
</group>;
const Rack: React.FC = () => <group>{[-0.42, 0.42].map(x => [-1, 1].map(z => <Cyl key={x + '' + z} a={0.045} b={0.055} h={1.12} p={[x, 0.52, z * 0.22]} r={[z * -0.36, 0, 0]} c="#7d4f2c"/>))}<Cyl a={0.06} b={0.06} h={1.15} p={[0, 1.02, 0]} r={[0, 0, Math.PI / 2]} c="#94612f"/></group>;

const Palm: React.FC<{p: V3; s: number; t: number; k: number; leaf: string}> = ({p, s, t, k, leaf}) => <group position={p} scale={s} rotation={[0, k, 0.06 + Math.sin(t * 0.9 + k) * 0.02]}>
  {Array.from({length: 7}, (_, i) => <Cyl key={i} a={0.13 - i * 0.008} b={0.1 - i * 0.006} h={0.42} n={8} p={[Math.sin(i * 0.22) * 0.25, 0.2 + i * 0.38, 0]} c={i % 2 ? '#8b5a35' : '#9d6a41'}/>)}
  {Array.from({length: 8}, (_, i) => <group key={i} position={[0.25, 2.75, 0]} rotation={[0, i * Math.PI / 4, 0]}>{[0, 1, 2].map(j => <Box key={j} s={[0.5, 0.045, 0.26 - j * 0.06]} p={[0.22 + j * 0.4, 0.12 - j * j * 0.13, 0]} r={[0, 0, 0.2 - j * 0.42]} c={leaf}/>)}</group>)}
  {[0, 1, 2].map(i => <mesh key={i} position={[0.25 + Math.cos(i * 2.1) * 0.15, 2.6, Math.sin(i * 2.1) * 0.15]} scale={0.1}><icosahedronGeometry args={[1, 0]}/><M c="#a4452a"/></mesh>)}
</group>;
const Dune: React.FC<{p: V3; s: V3; c: string}> = ({p, s, c}) => <mesh position={p} scale={s} receiveShadow><sphereGeometry args={[1, 40, 20]}/><M c={c} flat={false}/></mesh>;
const Cloud: React.FC<{p: V3; s: number; c: string; o: number}> = ({p, s, c, o}) => <group position={p} scale={s}>{([[0, 0, 0.5], [0.55, -0.08, 0.38], [-0.55, -0.1, 0.36], [0.2, 0.2, 0.36]] as V3[]).map((q, i) => <mesh key={i} position={[q[0], q[1], -i * 0.02]} scale={[q[2], q[2] * 0.72, 0.2]}><sphereGeometry args={[1, 20, 14]}/><meshBasicMaterial color={c} transparent opacity={o} depthWrite={false} toneMapped={false}/></mesh>)}</group>;
const Cam: React.FC<{p: V3; look: V3}> = ({p, look}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(...look); camera.updateProjectionMatrix(); return null;};

export const Desert: React.FC<{f: number; w: number; h: number; mode?: 'main' | 'cover' | 'thumb'}> = ({f, w, h, mode = 'main'}) => {
  const main = mode === 'main', t = f / FPS, K = skyAt(f);
  const [s2, s3, s4, s5, s6, s7] = ['s2', 's3', 's4', 's5', 's6', 's7'].map(at), grow = s6 + 48;
  // calf trots in, wears the huge saddle, shakes it off, then grows up
  const inn = ease(cl(f, s2 - 6, s2 + 44)), on1 = ease(cl(f, s3 + 6, s3 + 32)), off1 = ease(cl(f, s4 + 6, s4 + 34));
  const g = cl(sp(f, grow, 13, 90)), on2 = ease(cl(f, grow + 22, grow + 46)); const gs = main ? mix(0.56, 1, sp(f, grow, 11, 110)) : 0.56;
  const mom = ease(cl(f, s5 + 4, s5 + 62)), car = f >= s7, ck = ease(cl(f, s7, s7 + 40));
  const drift = car ? (f - s7) / FPS * 0.16 : 0;
  const land = f >= s3 + 32 && f < s4 + 8 ? Math.exp(-(f - s3 - 32) / 8) * Math.cos((f - s3 - 32) * 0.55) * 0.16 : 0;
  const land2 = f >= grow + 46 ? Math.exp(-(f - grow - 46) / 8) * Math.cos((f - grow - 46) * 0.55) * 0.05 : 0;
  const wob = on1 >= 1 && off1 <= 0 ? Math.sin(t * 5.5) * 0.045 : 0;
  const calfX = main ? mix(4.4, -0.62, inn) + mix(0, 0.72, cl(g)) - drift : -0.25;
  const walkC = main ? Math.max(inn > 0 && inn < 1 ? 1 : 0, car ? ck : 0) : 0, walkM = Math.max(mom > 0 && mom < 1 ? 1 : 0, car ? ck : 0);
  const momX = mix(-5.2, -1.15, mom) - drift, momZ = -1.35;
  // saddle: rack -> calf -> rack -> grown camel
  const rackX = main ? 1.28 + 3.2 * ease(cl(f, grow + 50, grow + 80)) : 1.3, rack: V3 = [rackX, 1.12, 0.1];
  const back = (sc: number, big: number): V3 => [calfX + 0.07 * sc, (mix(1.86, 2.02, big)) * sc, 0];
  let sad: V3 = rack, sr = 0;
  if (main) {
    const lerp = (a: V3, b: V3, k: number, up: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k) + Math.sin(k * Math.PI) * up, mix(a[2], b[2], k)];
    if (on1 > 0) {sad = lerp(rack, back(0.56, 0), on1, 0.9); sr = on1 * (0.13 + wob * 1.6); sad = [sad[0], sad[1] - land * 0.5, sad[2]];}
    if (off1 > 0) {sad = lerp(back(0.56, 0), rack, off1, 0.8); sr = (1 - off1) * 0.13 - Math.sin(off1 * Math.PI) * 0.4;}
    if (on2 > 0) {sad = lerp(rack, back(1, 1), on2, 1.2); sr = Math.sin(on2 * Math.PI) * -0.3; if (on2 >= 1) sad = [sad[0], sad[1] - land2 + Math.abs(Math.sin(t * 5)) * 0.04 * walkC, sad[2]];}
  } else {sad = [calfX + 0.05, 1.05, 0]; sr = 0.13;}
  const kf: [number, V3, V3][] = [[0, [1.0, 1.7, 8.6], [1.0, 0.9, 0]], [s2 - 4, [1.05, 1.7, 8.0], [1.05, 0.86, 0]], [s2 + 40, [0.3, 1.9, 11.4], [0.3, 0.98, 0]], [s3, [0.2, 1.8, 11.0], [0.25, 0.95, 0]], [s3 + 60, [-0.35, 1.4, 8.6], [-0.35, 0.72, 0]], [s4 + 30, [0.3, 1.9, 11.4], [0.3, 0.95, 0]], [s5 + 60, [-0.55, 2.0, 14.2], [-0.55, 1.2, 0]], [grow, [-0.55, 2.0, 13.8], [-0.55, 1.17, 0]], [grow + 60, [-0.75, 1.9, 14], [-0.75, 1.2, 0]], [s7, [-0.75, 1.9, 13.8], [-0.75, 1.2, 0]], [s7 + 70, [-0.95, 1.5, 17], [-0.95, 1.5, 0]], [TOTAL, [-0.95, 1.5, 16], [-0.95, 1.42, 0]]];
  let i = 0; while (i < kf.length - 2 && f >= kf[i + 1][0]) i++;
  const k = ease(cl(f, kf[i][0], kf[i + 1][0])), v = (n: 1 | 2): V3 => [0, 1, 2].map(j => mix(kf[i][n][j], kf[i + 1][n][j], k) - (j === 0 ? drift : 0)) as V3;
  const cam: V3 = mode === 'thumb' ? [1.55, 1.3, 6.4] : mode === 'cover' ? [-0.25, 1.2, 7.4] : v(1), look: V3 = mode === 'thumb' ? [1.55, 0.98, 0] : mode === 'cover' ? [-0.25, 1.3, 0] : v(2);
  const stars = useMemo(() => Array.from({length: 80}, (_, i) => [(rnd(i) - 0.5) * 30, 2.5 + rnd(i + 200) * 13, -13, 0.03 + rnd(i + 600) * 0.05]), []);
  const cx = cam[0];
  return <ThreeCanvas width={w} height={h} shadows camera={{fov: 35, position: cam, near: 0.1, far: 80}} gl={{antialias: true, alpha: true}} dpr={1}>
    <Cam p={cam} look={look}/>
    <ambientLight intensity={K.ambI} color={K.amb}/>
    <directionalLight position={[cx + 4, 8, 6]} target-position={[cx, 0, 0]} intensity={K.sunI} color={K.sun} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-5} shadow-bias={-0.0015} shadow-normalBias={0.02}/>
    {K.star > 0.02 && stars.map((q, i) => <mesh key={i} position={[q[0] + cx, q[1], q[2]]} scale={K.star * q[3] * (0.75 + 0.35 * Math.sin(t * 2 + i))}><octahedronGeometry args={[1, 0]}/><meshBasicMaterial color={i % 4 ? '#fffaf0' : '#ffd97a'} toneMapped={false}/></mesh>)}
    <group position={[cx + K.orbX, K.orbY, -14]}><mesh scale={K.orbS * 1.5}><circleGeometry args={[1, 48]}/><meshBasicMaterial color={K.orb} transparent opacity={0.22} depthWrite={false} toneMapped={false}/></mesh><mesh position={[0, 0, 0.02]} scale={K.orbS}><circleGeometry args={[1, 48]}/><meshBasicMaterial color={K.orb} toneMapped={false}/></mesh></group>
    <Cloud p={[cx - 3.4 + ((t * 0.1) % 9), 5.0, -11]} s={1.5} c={K.cloud} o={0.75 * (1 - K.star * 0.75)}/><Cloud p={[cx + 3.6 - ((t * 0.08) % 9), 3.7, -12]} s={1.9} c={K.cloud} o={0.6 * (1 - K.star * 0.75)}/>
    <Dune p={[-6, -1.7, -10]} s={[8, 3.4, 2.4]} c={K.dune[0]}/><Dune p={[6.5, -1.9, -9]} s={[8, 3.3, 2.4]} c={K.dune[0]}/><Dune p={[1, -1.9, -6.6]} s={[7.5, 2.55, 2.2]} c={K.dune[1]}/><Dune p={[-8, -1.6, -5.6]} s={[5.6, 2.4, 2]} c={K.dune[1]}/>
    <mesh position={[0, 0, 13]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 40]}/><M c={K.dune[2]}/></mesh>
    {mode !== 'thumb' && <Palm p={[-2.6, 0, -4.2]} s={1.15} t={t} k={0} leaf={K.leaf}/>}<Palm p={[-10.5, 0, -4.4]} s={1.1} t={t} k={3} leaf={K.leaf}/><Palm p={[3.3, 0, -3.6]} s={0.95} t={t} k={2.4} leaf={K.leaf}/><Palm p={[-6.4, 0, -3.8]} s={1.05} t={t} k={1.2} leaf={K.leaf}/>
    {Array.from({length: 22}, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 14, 0.03, 1.2 + rnd(i + 50) * 2.4 - (i % 3) * 2.6]} rotation={[0, i, 0]} scale={0.05 + rnd(i + 90) * 0.09} castShadow><dodecahedronGeometry args={[1, 0]}/><M c={K.dune[1]}/></mesh>)}
    {(main ? inn > 0 : true) && <group position={[calfX, 0, 0]} scale={[gs * (1 + land * 0.4), gs * (1 - Math.max(0, land)), gs]}><Camel g={main ? g : 0} c="#dd9247" d="#b9702f" walk={walkC} t={t} tilt={wob * 0.5}/></group>}
    {main && mom > 0 && <group position={[momX, 0, momZ]} scale={1.12}><Camel g={1} c="#a9623a" d="#874a29" walk={walkM} t={t + 0.4}/></group>}
    {main && rackX < 4.4 && <group position={[rackX, 0, 0.1]}><Rack/></group>}
    <group position={sad} rotation={[0, 0, sr]}><Saddle/></group>
    {main && f >= grow && f < grow + 70 && Array.from({length: 26}, (_, i) => {const u = cl(f, grow, grow + 34 + rnd(i) * 30), a = i * 2.4; return <mesh key={i} position={[calfX + Math.cos(a) * u * (1 + rnd(i + 9) * 1.3), 1.1 + Math.sin(a) * u * 1.3 + u * 0.4, 0.7]} rotation={[t * 3, i, t * 2]} scale={0.1 * (1 - u)}><octahedronGeometry args={[1, 0]}/><meshBasicMaterial color={['#ffd84f', '#fffaf0', '#1fb5a8', '#ff6f6a'][i % 4]} toneMapped={false}/></mesh>;})}
  </ThreeCanvas>;
};
