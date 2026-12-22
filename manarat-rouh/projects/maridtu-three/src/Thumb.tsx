import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Bed, Bread, C, Glow, Lantern, Plate, Rays, SH, Table, fontCss, rnd, useFonts } from './kit';

const CAMZ = 360 / Math.tan((15 * Math.PI) / 180);
const Rig: React.FC = () => { const { camera } = useThree(); camera.position.set(0, 0, CAMZ); camera.lookAt(0, 0, 0); return null; };

/** 16:9 YouTube thumbnail: the sick-bed lit by the lantern, the hook words on the right */
export const Thumb: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.night0 }}>
      <style>{fontCss}</style>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 28% 55%, #2e5040 0%, ${C.night1} 45%, ${C.night0} 85%)` }} />
      <svg width={1280} height={720} style={{ position: 'absolute' }}>
        {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1280} cy={rnd(i + 99) * 460} r={1.2 + rnd(i + 7) * 2.2} fill={C.goldL} opacity={0.35 + 0.5 * rnd(i + 3)} />)}
        <path d="M0 640 C 300 590 700 660 1280 600 L1280 720 L0 720Z" fill={C.hill1} />
        <path d="M0 690 C 420 650 860 710 1280 670 L1280 720 L0 720Z" fill={C.hill2} />
      </svg>
      <ThreeCanvas width={1280} height={720} flat shadows camera={{ fov: 30, position: [0, 0, CAMZ], near: 50, far: 9000 }}>
        <Rig />
        <ambientLight intensity={1.4} color={'#cfe6dc'} />
        <hemisphereLight args={['#fff3d6', '#0c201c', 0.7]} />
        <directionalLight position={[700, 1100, 2200]} intensity={2.3} color={'#fff6e4'} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006}
          shadow-camera-left={-1100} shadow-camera-right={1100} shadow-camera-top={1300} shadow-camera-bottom={-1300} shadow-camera-near={100} shadow-camera-far={6000} />
        <group position={[-330, -40, -80]}><Glow r={330} o={0.85} /><Rays r={280} o={0.45} rot={0.1} n={18} pos={[0, 0, -60]} /></group>
        <group position={[-400, -230, 0]} rotation={[0.18, -0.55, 0]} scale={[0.66, 0.66, 0.66]}><Bed /></group>
        <group position={[-150, -250, 0]} rotation={[0.12, -0.4, 0]} scale={[0.62, 0.62, 0.62]}><Table /><group position={[0, 127, 0]}><Lantern lit={1} /></group></group>
        <group position={[-470, -255, 160]} rotation={[0.35, 0, 0]} scale={[0.42, 0.42, 0.42]}><Plate /><Bread /></group>
      </ThreeCanvas>
      <div style={{ position: 'absolute', right: 50, top: 70, width: 640, textAlign: 'center', direction: 'rtl', filter: SH }}>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 44, color: C.goldL }}>سيقولها اللهُ لعبدٍ يوم القيامة</div>
        <div style={{ marginTop: 18 }}>
          <span style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 150, lineHeight: 1.1, color: C.accent, background: C.cream, borderRadius: 24, padding: '0 34px 22px', display: 'inline-block' }}>مَرِضْتُ</span>
        </div>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 112, color: C.paper, lineHeight: 1.2, marginTop: 6 }}>فلم تَعُدْني!</div>
        <div style={{ marginTop: 22 }}>
          <span style={{ fontFamily: 'Tajawal', fontWeight: 800, fontSize: 40, color: C.ink, background: C.gold, padding: '6px 30px 14px', borderRadius: 14, display: 'inline-block' }}>والثالثة أعجبها…</span>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 26, left: 34, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 32, color: C.goldL, opacity: 0.9 }}>منارة روح</div>
      <AbsoluteFill style={{ opacity: 0.05 }}><Img src={staticFile('grain.png')} style={{ width: 1280, height: 720, objectFit: 'cover' }} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
