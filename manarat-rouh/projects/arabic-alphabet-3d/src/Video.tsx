import React from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import '@fontsource/baloo-bhaijaan-2/800.css';
import '@fontsource/tajawal/800.css';
import {Glyph3D} from './Glyph3D';
import {Confetti, Env} from './Stage';
import {AR_NUM, COLORS, NAMES, T} from './letters';

export const FPS = 30;
export const TOTAL_FRAMES = Math.round(T.total * FPS);
const N = 28;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.35} />
    <directionalLight position={[3, 5, 6]} intensity={2.2} />
    <directionalLight position={[-4, -2, -3]} intensity={1.2} color={'#9fd0ff'} />
    <pointLight position={[0, 0, 4]} intensity={8} distance={12} />
  </>
);

const pop = (frame: number, fps: number, delay = 0) =>
  spring({frame: frame - delay, fps, config: {damping: 9, stiffness: 160, mass: 0.7}});

/** big centre letter i, local time lt in seconds */
const ActiveLetter: React.FC<{i: number; frame: number; fps: number}> = ({i, frame, fps}) => {
  const start = Math.round((T.intro + T.step * i) * fps);
  const lf = frame - start;
  const lt = lf / fps;
  if (lt < 0 || lt > T.step + 0.05) return null;
  const s = pop(lf, fps);
  const out = interpolate(lt, [T.step - 0.22, T.step], [1, 0], clamp);
  const squash = 1 + 0.14 * Math.sin(lt * 13) * Math.exp(-lt * 3.5);
  const swing = Math.sin(lt * 3.2) * 0.45 * Math.exp(-lt * 0.8) + (1 - out) * 3;
  const size = 2.25;
  return (
    <group position={[0, 0.55 + (1 - s) * -0.6 + (1 - out) * 0.6, 0]} rotation={[0.08 * Math.sin(lt * 2), swing, 0.05 * Math.sin(lt * 4)]} scale={[s * out / squash, s * out * squash, s * out]}>
      <Glyph3D i={i} color={COLORS[i]} size={size} />
    </group>
  );
};

const Intro: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const t = frame / fps;
  if (t > T.intro + 0.1) return null;
  const out = interpolate(t, [T.intro - 0.35, T.intro], [1, 0], clamp);
  const trio = [0, 1, 2];
  return (
    <group>
      {trio.map((k, j) => {
        const s = pop(frame, fps, 6 + j * 7) * out;
        const x = (1 - j) * 0.95; // RTL: أ on the right
        return (
          <group key={k} position={[x, 0.2 + Math.sin(t * 4 + j) * 0.12, 0]} rotation={[0, Math.sin(t * 2 + j) * 0.5, 0]} scale={s}>
            <Glyph3D i={k} color={COLORS[k]} size={0.8} />
          </group>
        );
      })}
    </group>
  );
};

const OutroGrid: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const start = Math.round(T.outro * fps);
  if (frame < start) return null;
  const t = (frame - start) / fps;
  return (
    <group position={[0, 0.1, 0]}>
      {NAMES.map((_, k) => {
        const r = Math.floor(k / 4), c = k % 4;
        const s = pop(frame - start, fps, 4 + k * 1.6);
        const bob = Math.sin(t * 5 - k * 0.5) * 0.04;
        return (
          <group key={k} position={[(1.5 - c) * 0.7, 1.85 - r * 0.56 + bob, 0]} rotation={[0, Math.sin(t * 2.5 + k) * 0.35, 0]} scale={s}>
            <Glyph3D i={k} color={COLORS[k]} size={0.48} />
          </group>
        );
      })}
    </group>
  );
};

export const Scene3D: React.FC<{frame: number; fps: number; width: number; height: number}> = ({frame, fps, width, height}) => (
  <ThreeCanvas width={width} height={height} camera={{fov: 40, position: [0, 0, 8], near: 0.1, far: 50}} gl={{antialias: true, alpha: true}}>
    <Env />
    <Lights />
    <Confetti t={frame / fps} />
    <Intro frame={frame} fps={fps} />
    {Array.from({length: N}, (_, i) => <ActiveLetter key={i} i={i} frame={frame} fps={fps} />)}
    <OutroGrid frame={frame} fps={fps} />
  </ThreeCanvas>
);

const AR: React.CSSProperties = {fontFamily: "'Baloo Bhaijaan 2', 'Tajawal', sans-serif", direction: 'rtl', fontWeight: 800};

export const Background: React.FC<{glow: string}> = ({glow}) => (
  <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 40%, #241457 0%, #0f0a2c 55%, #05030f 100%)'}}>
    <AbsoluteFill style={{background: `radial-gradient(42% 26% at 50% 40%, ${glow}55 0%, transparent 70%)`}} />
  </AbsoluteFill>
);

export const AlphabetShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const idx = Math.floor((t - T.intro) / T.step);
  const inLetters = t >= T.intro && idx < N;
  const lt = t - (T.intro + T.step * idx);
  const glow = inLetters ? COLORS[idx] : '#8a4dff';
  const nameIn = inLetters ? interpolate(lt, [0.12, 0.32, T.step - 0.2, T.step - 0.02], [0, 1, 1, 0], clamp) : 0;
  const introA = interpolate(t, [0.1, 0.5, T.intro - 0.3, T.intro], [0, 1, 1, 0], clamp);
  const outroA = interpolate(t, [T.outro + 0.3, T.outro + 0.7], [0, 1], clamp);
  const outro2 = interpolate(t, [T.outro + 1.3, T.outro + 1.7], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Background glow={glow} />
      <Scene3D frame={frame} fps={fps} width={width} height={height} />
      <Audio src={staticFile('soundtrack.wav')} />
      {/* header */}
      <div style={{...AR, position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontSize: 54, color: '#fff', opacity: 0.92 * (1 - outroA), letterSpacing: 0}}>
        <span style={{background: 'rgba(255,255,255,0.10)', border: '3px solid rgba(255,255,255,0.25)', borderRadius: 60, padding: '10px 44px'}}>نَتَعَلَّمُ الحُرُوفَ العَرَبِيَّةَ</span>
      </div>
      {/* intro title */}
      <div style={{...AR, position: 'absolute', top: 1180, width: '100%', textAlign: 'center', opacity: introA, transform: `scale(${0.8 + 0.2 * introA})`}}>
        <div style={{fontSize: 120, lineHeight: 1.1, color: '#ffd23f', WebkitTextStroke: '10px #2a0f5e', paintOrder: 'stroke'}}>هَيَّا نَتَعَلَّمْ</div>
        <div style={{fontSize: 96, color: '#fff', WebkitTextStroke: '9px #2a0f5e', paintOrder: 'stroke'}}>الحُرُوفَ العَرَبِيَّةَ!</div>
      </div>
      {/* letter name */}
      {inLetters && (
        <div style={{...AR, position: 'absolute', top: 1250, width: '100%', textAlign: 'center', opacity: nameIn, transform: `translateY(${(1 - nameIn) * 40}px) scale(${0.85 + 0.15 * nameIn})`}}>
          <div style={{fontSize: 190, lineHeight: 1.05, color: COLORS[idx], WebkitTextStroke: '16px #fff', paintOrder: 'stroke', filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.35))'}}>{NAMES[idx]}</div>
          <div style={{fontSize: 50, color: 'rgba(255,255,255,0.85)', marginTop: 14}}>الحَرْفُ {AR_NUM(idx + 1)} مِنْ {AR_NUM(28)}</div>
        </div>
      )}
      {/* progress dots */}
      {inLetters && (
        <div style={{position: 'absolute', top: 1620, width: '100%', display: 'flex', justifyContent: 'center', gap: 8, direction: 'rtl'}}>
          {Array.from({length: N}, (_, k) => (
            <div key={k} style={{width: 22, height: 22, borderRadius: 11, background: k <= idx ? COLORS[k] : 'rgba(255,255,255,0.18)', transform: `scale(${k === idx ? 1.35 : 1})`}} />
          ))}
        </div>
      )}
      {/* outro */}
      {t >= T.outro && (
        <div style={{...AR, position: 'absolute', top: 1540, width: '100%', textAlign: 'center'}}>
          <div style={{fontSize: 130, color: '#ffd23f', WebkitTextStroke: '12px #2a0f5e', paintOrder: 'stroke', opacity: outroA, transform: `scale(${0.7 + 0.3 * outroA})`}}>أَحْسَنْتَ! ⭐</div>
          <div style={{fontSize: 64, color: '#fff', opacity: outro2, WebkitTextStroke: '7px #2a0f5e', paintOrder: 'stroke'}}>هَذِهِ حُرُوفُ لُغَةِ القُرْآنِ</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
