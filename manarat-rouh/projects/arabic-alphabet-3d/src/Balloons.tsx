import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import '@fontsource/baloo-bhaijaan-2/800.css';
import {Glyph3D} from './Glyph3D';
import {Env} from './Stage';
import {AR_NUM, NAMES} from './letters';
import tb from './data/timing-balloons.json';

export const TB = tb as {intro: number; step: number; outro: number; total: number; bpm: number};
export const BALLOON_FRAMES = Math.round(TB.total * 30);
const N = 28;
const BEAT = 60 / TB.bpm;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// bright party-balloon palette
const PAL = ['#ff4d6d', '#3a86ff', '#ffbe0b', '#06d6a0', '#ff70a6', '#8338ec', '#fb5607', '#00b4d8', '#e63946', '#2ec4b6'];
export const BCOL = NAMES.map((_, i) => PAL[(i * 7) % PAL.length]);
const rnd = (s: number) => { const x = Math.sin(s * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

const Sky: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #3fb5ff 0%, #8fd8ff 45%, #d9f3ff 75%, #fff4dc 100%)'}}>
    <AbsoluteFill style={{background: 'radial-gradient(30% 18% at 82% 12%, rgba(255,250,210,0.95) 0%, rgba(255,240,180,0.35) 45%, transparent 75%)'}} />
  </AbsoluteFill>
);

const Clouds: React.FC<{t: number; spread?: number}> = ({t, spread = 1}) => {
  const cl = useMemo(() => Array.from({length: 9}, (_, k) => ({
    x: (rnd(k) - 0.5) * 10 * spread, y: (rnd(k + 20) - 0.5) * 9, z: -3 - rnd(k + 40) * 5, s: 0.6 + rnd(k + 60) * 0.7, v: 0.05 + rnd(k + 80) * 0.1,
    puffs: Array.from({length: 6}, (_, j) => [(j - 2.5) * 0.42 + (rnd(k * 10 + j) - 0.5) * 0.2, Math.sin(j * 1.3) * 0.15 + (j % 2) * 0.12, 0, 0.35 + rnd(k * 7 + j) * 0.25] as const),
  })), [spread]);
  return (
    <group>
      {cl.map((c, k) => {
        const w = 12 * spread; const x = ((c.x + t * c.v + w / 2) % w + w) % w - w / 2;
        return (
          <group key={k} position={[x, c.y, c.z]} scale={c.s}>
            {c.puffs.map((p, j) => (
              <mesh key={j} position={[p[0], p[1], p[2]]} scale={p[3]}>
                <sphereGeometry args={[1, 24, 16]} />
                <meshStandardMaterial color={'#ffffff'} roughness={0.95} emissive={'#ffffff'} emissiveIntensity={0.5} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

const Balloon: React.FC<{i: number; size: number; t: number; string?: number}> = ({i, size, t, string = 1.5}) => {
  const sway = Math.sin(t * 2.2 + i) * 0.12;
  return (
    <group rotation={[0, 0, sway * 0.5]}>
      <Glyph3D i={i} color={BCOL[i]} size={size} foil />
      <mesh position={[0, -size * 0.52 - 0.04, 0]} rotation={[Math.PI, 0, 0]} scale={size * 0.07}>
        <coneGeometry args={[0.8, 1.2, 16]} />
        <meshPhysicalMaterial color={BCOL[i]} metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh position={[Math.sin(t * 3 + i) * 0.05, -size * 0.55 - string / 2, 0]} rotation={[0, 0, Math.sin(t * 3 + i) * 0.06]}>
        <cylinderGeometry args={[0.008, 0.008, string, 6]} />
        <meshStandardMaterial color={'#ffffff'} roughness={0.6} />
      </mesh>
    </group>
  );
};

const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.7} />
    <directionalLight position={[4, 6, 5]} intensity={2.4} color={'#fff3d6'} />
    <directionalLight position={[-4, 1, 3]} intensity={0.8} color={'#bfe6ff'} />
  </>
);

const pop = (frame: number, fps: number, delay = 0) => spring({frame: frame - delay, fps, config: {damping: 10, stiffness: 120, mass: 0.8}});

const Scene: React.FC<{frame: number; fps: number; w: number; h: number}> = ({frame, fps, w, h}) => {
  const t = frame / fps;
  const beat = Math.pow(Math.max(0, Math.cos(((t % BEAT) / BEAT) * Math.PI)), 6); // pulse on each beat
  const items: React.ReactNode[] = [];
  // intro trio
  if (t < TB.intro + 0.2) {
    const out = interpolate(t, [TB.intro - 0.4, TB.intro], [0, 1], clamp);
    [0, 1, 2].forEach((k, j) => {
      const s = pop(frame, fps, 8 + j * 10);
      items.push(<group key={'i' + k} position={[(1 - j) * 1.0, -4.5 + s * 4.9 + out * 5 + Math.sin(t * 2 + j) * 0.1, 0]} scale={0.9 + beat * 0.03}><Balloon i={k} size={0.78} t={t} /></group>);
    });
  }
  // letters
  const idx = Math.floor((t - TB.intro) / TB.step);
  for (const i of [idx - 1, idx]) {
    if (i < 0 || i >= N) continue;
    const lf = frame - Math.round((TB.intro + TB.step * i) * fps); const lt = lf / fps;
    const s = pop(lf, fps);
    const up = interpolate(lt, [TB.step - 0.25, TB.step + 0.45], [0, 6], clamp);
    const y = -5 + s * 5.5 + up;
    items.push(
      <group key={'l' + i} position={[Math.sin(lt * 2.5) * 0.08, y, 0]} rotation={[0, Math.sin(lt * 3) * 0.35 * Math.exp(-lt * 1.2), 0]} scale={2.25 * (1 + beat * 0.035)}>
        <Balloon i={i} size={1} t={t} string={1.1} />
      </group>);
  }
  // outro grid
  if (t >= TB.outro) {
    const ot = t - TB.outro; const of = frame - Math.round(TB.outro * fps);
    NAMES.forEach((_, k) => {
      const r = Math.floor(k / 4), c = k % 4; const s = pop(of, fps, 3 + k * 1.4);
      items.push(<group key={'g' + k} position={[(1.5 - c) * 0.7, -5 + s * (5 + 1.95 - r * 0.56) + Math.sin(ot * 3 - k * 0.6) * 0.05, 0]} rotation={[0, Math.sin(ot * 2 + k) * 0.3, 0]} scale={0.48 * (1 + beat * 0.04)}><Balloon i={k} size={1} t={t} string={0.5} /></group>);
    });
  }
  return (
    <ThreeCanvas width={w} height={h} camera={{fov: 40, position: [0, 0, 8], near: 0.1, far: 50}} gl={{antialias: true, alpha: true}}>
      <Env />
      <Lights />
      <Clouds t={t} />
      {items}
    </ThreeCanvas>
  );
};

const AR: React.CSSProperties = {fontFamily: "'Baloo Bhaijaan 2', sans-serif", direction: 'rtl', fontWeight: 800};
const NAVY = '#163a70';

export const AlphabetBalloons: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const idx = Math.floor((t - TB.intro) / TB.step);
  const inLetters = t >= TB.intro && idx < N;
  const lt = t - (TB.intro + TB.step * idx);
  const nameIn = inLetters ? interpolate(lt, [0.1, 0.28, TB.step - 0.16, TB.step - 0.02], [0, 1, 1, 0], clamp) : 0;
  const introA = interpolate(t, [0.2, 0.6, TB.intro - 0.35, TB.intro], [0, 1, 1, 0], clamp);
  const outroA = interpolate(t, [TB.outro + 0.1, TB.outro + 0.5], [0, 1], clamp);
  const outro2 = interpolate(t, [TB.outro + 1.5, TB.outro + 1.9], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Sky />
      <Scene frame={frame} fps={fps} w={width} h={height} />
      <Audio src={staticFile('nasheed.wav')} />
      <div style={{...AR, position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontSize: 54, color: NAVY, opacity: 1 - outroA}}>
        <span style={{background: 'rgba(255,255,255,0.75)', borderRadius: 60, padding: '10px 44px', boxShadow: '0 6px 0 rgba(22,58,112,0.15)'}}>🎈 نُغَنِّي الحُرُوفَ العَرَبِيَّةَ</span>
      </div>
      <div style={{...AR, position: 'absolute', top: 1180, width: '100%', textAlign: 'center', opacity: introA, transform: `scale(${0.8 + 0.2 * introA})`}}>
        <div style={{fontSize: 124, lineHeight: 1.1, color: '#ffbe0b', WebkitTextStroke: `12px ${NAVY}`, paintOrder: 'stroke'}}>هَيَّا نُغَنِّي</div>
        <div style={{fontSize: 96, color: '#fff', WebkitTextStroke: `10px ${NAVY}`, paintOrder: 'stroke'}}>الحُرُوفَ العَرَبِيَّةَ!</div>
      </div>
      {inLetters && (
        <div style={{...AR, position: 'absolute', top: 1270, width: '100%', textAlign: 'center', opacity: nameIn, transform: `translateY(${(1 - nameIn) * 40}px) scale(${0.85 + 0.15 * nameIn})`}}>
          <div style={{fontSize: 190, lineHeight: 1.05, color: BCOL[idx], WebkitTextStroke: `16px ${NAVY}`, paintOrder: 'stroke', filter: 'drop-shadow(0 0 0 #fff) drop-shadow(0 8px 0 rgba(255,255,255,0.9))'}}>{NAMES[idx]}</div>
          <div style={{fontSize: 50, color: NAVY, marginTop: 10}}>الحَرْفُ {AR_NUM(idx + 1)} مِنْ {AR_NUM(28)}</div>
        </div>
      )}
      {inLetters && (
        <div style={{position: 'absolute', top: 1630, width: '100%', display: 'flex', justifyContent: 'center', gap: 8, direction: 'rtl'}}>
          {Array.from({length: N}, (_, k) => (
            <div key={k} style={{width: 22, height: 22, borderRadius: 11, background: k <= idx ? BCOL[k] : 'rgba(22,58,112,0.18)', transform: `scale(${k === idx ? 1.35 : 1})`}} />
          ))}
        </div>
      )}
      {t >= TB.outro && (
        <div style={{...AR, position: 'absolute', top: 1540, width: '100%', textAlign: 'center'}}>
          <div style={{fontSize: 130, color: '#ffbe0b', WebkitTextStroke: `12px ${NAVY}`, paintOrder: 'stroke', opacity: outroA, transform: `scale(${0.7 + 0.3 * outroA})`}}>أَحْسَنْتَ! 🎈</div>
          <div style={{fontSize: 64, color: '#fff', opacity: outro2, WebkitTextStroke: `8px ${NAVY}`, paintOrder: 'stroke'}}>هَذِهِ حُرُوفُ لُغَةِ القُرْآنِ</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Grid: React.FC<{cols: number; dx: number; dy: number; size: number; y0: number; x0?: number}> = ({cols, dx, dy, size, y0, x0 = 0}) => (
  <group>
    {NAMES.map((_, k) => {
      const r = Math.floor(k / cols), c = k % cols;
      return (
        <group key={k} position={[x0 + ((cols - 1) / 2 - c) * dx, y0 - r * dy + Math.sin(k * 1.7) * 0.04, 0]} rotation={[0, ((k * 37) % 7 - 3) * 0.06, 0]} scale={size}>
          <Balloon i={k} size={1} t={k * 0.4} string={0.45} />
        </group>
      );
    })}
  </group>
);

export const CoverBalloons: React.FC = () => (
  <AbsoluteFill>
    <Sky />
    <ThreeCanvas width={1080} height={1920} camera={{fov: 40, position: [0, 0, 8]}}>
      <Env /><Lights /><Clouds t={4} />
      <Grid cols={4} dx={0.78} dy={0.6} size={0.52} y0={1.1} />
    </ThreeCanvas>
    <div style={{...AR, position: 'absolute', top: 120, width: '100%', textAlign: 'center'}}>
      <div style={{fontSize: 140, color: '#ffbe0b', WebkitTextStroke: `14px ${NAVY}`, paintOrder: 'stroke', lineHeight: 1.1}}>نَشِيدُ الحُرُوفِ</div>
      <div style={{fontSize: 70, color: '#fff', WebkitTextStroke: `9px ${NAVY}`, paintOrder: 'stroke'}}>مِنْ أَلِف إِلَى يَاء 🎈</div>
    </div>
  </AbsoluteFill>
);

export const ThumbBalloons: React.FC = () => (
  <AbsoluteFill>
    <Sky />
    <ThreeCanvas width={1280} height={720} camera={{fov: 40, position: [0, 0, 8]}}>
      <Env /><Lights /><Clouds t={6} spread={2} />
      <Grid cols={7} dx={0.72} dy={0.74} size={0.56} y0={1.0} x0={-1.75} />
    </ThreeCanvas>
    <div style={{...AR, position: 'absolute', right: 40, top: 140, width: 450, textAlign: 'center'}}>
      <div style={{fontSize: 108, color: '#ffbe0b', WebkitTextStroke: `12px ${NAVY}`, paintOrder: 'stroke', lineHeight: 1.05}}>نَشِيدُ</div>
      <div style={{fontSize: 96, color: '#fff', WebkitTextStroke: `10px ${NAVY}`, paintOrder: 'stroke', lineHeight: 1.15}}>الحُرُوفِ<br />🎈</div>
    </div>
  </AbsoluteFill>
);
