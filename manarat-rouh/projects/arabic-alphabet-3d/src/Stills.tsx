import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import '@fontsource/baloo-bhaijaan-2/800.css';
import {Glyph3D} from './Glyph3D';
import {Confetti, Env} from './Stage';
import {Background} from './Video';
import {COLORS, NAMES} from './letters';

const AR: React.CSSProperties = {fontFamily: "'Baloo Bhaijaan 2', sans-serif", direction: 'rtl', fontWeight: 800};
const Lights = () => (<><ambientLight intensity={0.35} /><directionalLight position={[3, 5, 6]} intensity={2.2} /><directionalLight position={[-4, -2, -3]} intensity={1.2} color={'#9fd0ff'} /><pointLight position={[0, 0, 4]} intensity={8} distance={12} /></>);

const Grid: React.FC<{cols: number; dx: number; dy: number; size: number; y0: number; x0?: number}> = ({cols, dx, dy, size, y0, x0 = 0}) => (
  <group>
    {NAMES.map((_, k) => {
      const r = Math.floor(k / cols), c = k % cols;
      return (
        <group key={k} position={[x0 + ((cols - 1) / 2 - c) * dx, y0 - r * dy, 0]} rotation={[0.05, ((k * 37) % 7 - 3) * 0.07, ((k * 13) % 5 - 2) * 0.04]}>
          <Glyph3D i={k} color={COLORS[k]} size={size} />
        </group>
      );
    })}
  </group>
);

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Background glow={'#8a4dff'} />
    <ThreeCanvas width={1080} height={1920} camera={{fov: 40, position: [0, 0, 8]}}>
      <Env /><Lights /><Confetti t={3} />
      <Grid cols={4} dx={0.8} dy={0.62} size={0.54} y0={1.35} />
    </ThreeCanvas>
    <div style={{...AR, position: 'absolute', top: 120, width: '100%', textAlign: 'center'}}>
      <div style={{fontSize: 140, color: '#ffd23f', WebkitTextStroke: '14px #2a0f5e', paintOrder: 'stroke', lineHeight: 1.1}}>الحُرُوفُ العَرَبِيَّةُ</div>
      <div style={{fontSize: 70, color: '#fff', WebkitTextStroke: '8px #2a0f5e', paintOrder: 'stroke'}}>مِنْ أَلِف إِلَى يَاء ✨</div>
    </div>
  </AbsoluteFill>
);

export const Thumb: React.FC = () => (
  <AbsoluteFill>
    <Background glow={'#ff5fb8'} />
    <ThreeCanvas width={1280} height={720} camera={{fov: 40, position: [0, 0, 8]}}>
      <Env /><Lights /><Confetti t={5} count={50} spread={2.2} />
      <Grid cols={7} dx={0.72} dy={0.74} size={0.6} y0={0.95} x0={-1.75} />
    </ThreeCanvas>
    <div style={{...AR, position: 'absolute', right: 50, top: 150, width: 430, textAlign: 'center'}}>
      <div style={{fontSize: 118, color: '#ffd23f', WebkitTextStroke: '12px #2a0f5e', paintOrder: 'stroke', lineHeight: 1.05}}>أ ب ت</div>
      <div style={{fontSize: 74, color: '#fff', WebkitTextStroke: '8px #2a0f5e', paintOrder: 'stroke', lineHeight: 1.2}}>نَتَعَلَّمُ<br />الحُرُوفَ</div>
    </div>
  </AbsoluteFill>
);
