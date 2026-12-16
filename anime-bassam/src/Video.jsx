import React from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Scene, DURATION, clamp01 } from './Scene';

// draw each frame now and hold the screenshot until the browser has presented it
export const GlReady = () => {
  const frame = useCurrentFrame();
  const { gl, scene, camera } = useThree();
  React.useLayoutEffect(() => {
    const h = delayRender('gl frame ' + frame);
    gl.render(scene, camera);
    requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
  }, [frame, gl, scene, camera]);
  return null;
};

export const Film = ({ t, w, h, audio = true }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    {audio && <Audio src={staticFile('ambience.wav')} />}
    <ThreeCanvas width={w} height={h} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, position: [0, 0, 5], near: 0.05, far: 50 }}>
      <Scene t={t} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,10,25,.35) 100%)' }} />
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.07, mixBlendMode: 'overlay' }} />
    <AbsoluteFill style={{ background: '#000', opacity: Math.max(1 - clamp01(t / 0.35), clamp01((t - (DURATION - 0.8)) / 0.8)) }} />
  </AbsoluteFill>
);

export const Video = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return <Film t={f / 30} w={width} h={height} />;
};
