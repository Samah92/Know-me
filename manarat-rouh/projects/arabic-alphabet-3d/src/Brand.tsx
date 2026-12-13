import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import '@fontsource/baloo-bhaijaan-2/800.css';
import {Glyph3D, glyphGeometry} from './Glyph3D';
import {Env} from './Stage';
import {BCOL} from './Balloons';

/** Alif Balloon brand kit */
export const BRAND = {
  nameAr: 'ألِف بالون', nameEn: 'Alif Balloon', handle: '@AlifBalloon',
  taglineAr: 'نتعلّم الحروف ونُنشد… بدون موسيقى', taglineEn: 'Learn & sing Arabic, voice only',
  colors: [
    {name: 'Sky', hex: '#3FB5FF'}, {name: 'Balloon Coral', hex: '#FF4D6D'}, {name: 'Sunshine', hex: '#FFBE0B'},
    {name: 'Mint', hex: '#06D6A0'}, {name: 'Grape', hex: '#8338EC'}, {name: 'Night Navy', hex: '#163A70'}, {name: 'Cloud', hex: '#FFFFFF'},
  ],
};
const NAVY = '#163a70', CORAL = '#ff4d6d', SUN = '#ffbe0b';
const AR: React.CSSProperties = {fontFamily: "'Baloo Bhaijaan 2', sans-serif", fontWeight: 800, direction: 'rtl'};
const rnd = (s: number) => { const x = Math.sin(s * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

const Lights = () => (<><ambientLight intensity={0.7} /><directionalLight position={[4, 6, 5]} intensity={2.4} color={'#fff3d6'} /><directionalLight position={[-4, 1, 3]} intensity={0.8} color={'#bfe6ff'} /></>);

const WhiteAlif: React.FC = () => {
  const geo = useMemo(() => glyphGeometry(0), []);
  return (
    <mesh geometry={geo} scale={[1.0, 1.0, 0.7]}>
      <meshPhysicalMaterial color={'#ffffff'} emissive={'#ffffff'} emissiveIntensity={0.75} roughness={0.25} clearcoat={1} />
    </mesh>
  );
};

/** classic round foil balloon with a white 3D Alif on its face */
export const LogoBalloon: React.FC<{color?: string} & JSX.IntrinsicElements['group']> = ({color = CORAL, ...rest}) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let k = 0; k <= 64; k++) {
      const th = (k / 64) * Math.PI;
      const low = Math.max(0, (th - Math.PI / 2) / (Math.PI / 2));
      pts.push(new THREE.Vector2(Math.max(0.0001, Math.sin(th) * (1 - 0.32 * low * low)), Math.cos(th) * (th > Math.PI / 2 ? 1.22 : 1)));
    }
    return new THREE.LatheGeometry(pts, 72);
  }, []);
  return (
    <group {...rest}>
      <mesh geometry={geo} scale={[1, 1, 0.92]}>
        <meshPhysicalMaterial color={color} metalness={0.3} roughness={0.12} clearcoat={1} clearcoatRoughness={0.03} iridescence={0.2} emissive={color} emissiveIntensity={0.12} envMapIntensity={1.5} />
      </mesh>
      <mesh position={[0, -1.27, 0]} rotation={[Math.PI, 0, 0]} scale={0.13}>
        <coneGeometry args={[0.8, 1.1, 20]} />
        <meshPhysicalMaterial color={color} metalness={0.3} roughness={0.2} />
      </mesh>
      <mesh position={[0.05, -1.95, 0]} rotation={[0, 0, 0.08]}>
        <cylinderGeometry args={[0.018, 0.018, 1.25, 8]} />
        <meshStandardMaterial color={'#ffffff'} />
      </mesh>
      <group position={[0, -0.04, 1.02]} rotation={[0, 0, 0]}>
        <WhiteAlif />
      </group>
    </group>
  );
};

const Clouds: React.FC<{items: [number, number, number, number][]}> = ({items}) => (
  <group>
    {items.map(([x, y, z, s], k) => (
      <group key={k} position={[x, y, z]} scale={s}>
        {[-1.05, -0.5, 0, 0.55, 1.05].map((px, j) => (
          <mesh key={j} position={[px, Math.sin(j * 1.7) * 0.12 + (j % 2) * 0.15, 0]} scale={0.42 + rnd(k * 9 + j) * 0.25}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color={'#fff'} roughness={0.95} emissive={'#fff'} emissiveIntensity={0.5} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

const SKY = 'linear-gradient(180deg, #3fb5ff 0%, #8fd8ff 50%, #d9f3ff 80%, #fff4dc 100%)';

const Wordmark: React.FC<{size: number; align?: 'center' | 'right'}> = ({size, align = 'center'}) => (
  <div style={{...AR, textAlign: align, lineHeight: 1}}>
    <span style={{fontSize: size, color: SUN, WebkitTextStroke: `${size * 0.09}px ${NAVY}`, paintOrder: 'stroke', filter: 'drop-shadow(0 6px 0 rgba(255,255,255,0.9))'}}>ألِف </span>
    <span style={{fontSize: size, color: CORAL, WebkitTextStroke: `${size * 0.09}px ${NAVY}`, paintOrder: 'stroke', filter: 'drop-shadow(0 6px 0 rgba(255,255,255,0.9))'}}>بالون</span>
  </div>
);

/** 800x800 channel avatar (circle-safe) */
export const ProfileLogo: React.FC = () => (
  <AbsoluteFill style={{background: SKY}}>
    <AbsoluteFill style={{background: 'radial-gradient(35% 30% at 72% 22%, rgba(255,250,210,0.9), transparent 70%)'}} />
    <ThreeCanvas width={800} height={800} camera={{fov: 35, position: [0, 0, 8]}}>
      <Env /><Lights />
      <Clouds items={[[-1.6, -1.55, -1, 0.9], [1.7, -1.8, -0.5, 0.8], [0, -2.3, 0.5, 1.1]]} />
      <LogoBalloon position={[0, 0.55, 0]} rotation={[0, 0, 0.05]} scale={1.25} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** transparent watermark / small mark */
export const Watermark: React.FC = () => (
  <AbsoluteFill>
    <ThreeCanvas width={300} height={300} camera={{fov: 35, position: [0, 0, 8]}} gl={{alpha: true}}>
      <Env /><Lights />
      <LogoBalloon position={[0, 0.85, 0]} rotation={[0, 0, 0.05]} scale={1.3} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** transparent horizontal logo: balloon + wordmark */
export const LogoHorizontal: React.FC = () => (
  <AbsoluteFill style={{flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 10}}>
    <div style={{width: 520, height: 700, position: 'relative'}}>
      <ThreeCanvas width={520} height={700} camera={{fov: 35, position: [0, 0, 8]}} gl={{alpha: true}}>
        <Env /><Lights />
        <LogoBalloon position={[0, 0.75, 0]} rotation={[0, 0, 0.05]} scale={1.35} />
      </ThreeCanvas>
    </div>
    <div>
      <Wordmark size={260} align="right" />
      <div style={{...AR, fontSize: 64, color: NAVY, textAlign: 'right', marginTop: 24}}>Alif Balloon · نتعلّم ونُنشد</div>
    </div>
  </AbsoluteFill>
);

/** 2560x1440 YouTube banner; text kept inside the 1546x423 safe area */
export const Banner: React.FC = () => {
  const sides: [number, number, number, number][] = [
    [-7.6, 1.3, 0, 0], [-6.2, -0.6, 1, -0.4], [-4.9, 1.6, 2, 0.3], [-8.4, -1.3, 3, 0.6],
    [7.6, 1.2, 27, 0.2], [6.1, -0.5, 26, -0.3], [4.8, 1.7, 25, 0.5], [8.5, -1.2, 24, -0.6],
  ];
  return (
    <AbsoluteFill style={{background: SKY}}>
      <AbsoluteFill style={{background: 'radial-gradient(18% 22% at 86% 14%, rgba(255,250,210,0.95), transparent 70%)'}} />
      <ThreeCanvas width={2560} height={1440} camera={{fov: 40, position: [0, 0, 12]}}>
        <Env /><Lights />
        <Clouds items={[[-9, -3.2, -2, 1.6], [9.5, -3, -2, 1.5], [-3.5, 3.6, -4, 1.2], [5, 3.8, -4, 1.1], [0, -4.4, -3, 2]]} />
        {sides.map(([x, y, i, r], k) => (
          <group key={k} position={[x, y, 0]} rotation={[0, r * 0.4, r * 0.12]} scale={1.25}>
            <Glyph3D i={i} color={BCOL[i]} size={1} foil />
            <mesh position={[0, -1.25, 0]}><cylinderGeometry args={[0.012, 0.012, 1.4, 6]} /><meshStandardMaterial color={'#fff'} /></mesh>
          </group>
        ))}
        <LogoBalloon position={[3.05, 0.45, 0]} rotation={[0, 0, 0.07]} scale={0.95} />
      </ThreeCanvas>
      <div style={{position: 'absolute', left: 507, top: 509, width: 1546, height: 423, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingRight: 260}}>
        <Wordmark size={210} />
        <div style={{...AR, fontSize: 58, color: '#fff', WebkitTextStroke: `8px ${NAVY}`, paintOrder: 'stroke', marginTop: 6}}>نتعلّم الحروف ونُنشد… بدون موسيقى 🎈</div>
      </div>
    </AbsoluteFill>
  );
};

/** 1920x1080 brand board */
export const BrandBoard: React.FC = () => (
  <AbsoluteFill style={{background: '#f6fbff', padding: 70, ...AR, direction: 'ltr'}}>
    <div style={{display: 'flex', gap: 60, height: 560}}>
      <div style={{width: 560, height: 560, borderRadius: 280, overflow: 'hidden', position: 'relative', background: SKY, boxShadow: '0 20px 50px rgba(22,58,112,0.2)'}}>
        <ThreeCanvas width={560} height={560} camera={{fov: 35, position: [0, 0, 8]}}>
          <Env /><Lights />
          <Clouds items={[[-1.6, -1.55, -1, 0.9], [1.7, -1.8, -0.5, 0.8], [0, -2.3, 0.5, 1.1]]} />
          <LogoBalloon position={[0, 0.55, 0]} rotation={[0, 0, 0.05]} scale={1.25} />
        </ThreeCanvas>
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <Wordmark size={190} align="right" />
        <div style={{fontSize: 56, color: NAVY, textAlign: 'right', marginTop: 20}}>Alif Balloon · @AlifBalloon</div>
        <div style={{fontSize: 46, color: '#4a6b99', textAlign: 'right', direction: 'rtl', marginTop: 10}}>نتعلّم الحروف ونُنشد… بدون موسيقى</div>
        <div style={{fontSize: 30, color: '#6a86ad', textAlign: 'right', marginTop: 24, fontFamily: 'sans-serif', fontWeight: 600}}>Font: Baloo Bhaijaan 2 ExtraBold · Voice-only nasheeds · Foil-balloon 3D letters · Sky & clouds</div>
      </div>
    </div>
    <div style={{display: 'flex', gap: 24, marginTop: 70}}>
      {BRAND.colors.map((c) => (
        <div key={c.hex} style={{flex: 1}}>
          <div style={{height: 200, borderRadius: 30, background: c.hex, border: c.hex === '#FFFFFF' ? '3px solid #d8e6f5' : 'none', boxShadow: '0 10px 24px rgba(22,58,112,0.12)'}} />
          <div style={{fontSize: 34, color: NAVY, marginTop: 14, fontFamily: 'sans-serif', fontWeight: 700}}>{c.name}</div>
          <div style={{fontSize: 30, color: '#6a86ad', fontFamily: 'monospace'}}>{c.hex}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
