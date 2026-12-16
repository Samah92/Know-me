import React, { useMemo, useState, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { continueRender, delayRender, staticFile } from 'remotion';

// ── helpers
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const ramp = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (i) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };

// ── painting geometry: 2560x1912 px  →  4 x 2.9875 world units
const IW = 2560, IH = 1912, U = 4 / IW;
const px = (x, y) => [(x / IW - 0.5) * 4, (0.5 - y / IH) * (IH * U)];
const BR = { x: 842, y: 90, w: 798, h: 1643 };         // sticker crop rect (from tools/masks.py)
const BZ = 0.18;                                       // sticker floats a little in front of the painting

// ── shots: [start, end, from {x,y,h}, to {x,y,h}]  (h = visible height at the painting)
export const SHOTS = [
  [0, 4, { x: -1.22, y: 0.72, h: 1.5 }, { x: -1.15, y: 0.3, h: 1.7 }],     // sky and clouds, tilt down
  [4, 8, { x: -1.45, y: -0.45, h: 1.8 }, { x: -0.8, y: -0.35, h: 1.8 }],   // glide past the palms and cliffs
  [8, 13.5, { x: -0.06, y: -0.05, h: 2.8 }, { x: -0.06, y: 0.55, h: 1.35 }], // push in on Bassam and the fox
  [13.5, 17.5, { x: 1.42, y: -0.7, h: 1.9 }, { x: 1.42, y: 0.42, h: 1.9 }], // up the tall palm, birds at sunset
  [17.5, 22, { x: 0.0, y: 0.25, h: 2.2 }, { x: 0.0, y: 0.0, h: 2.98 }],    // pull back: dusk, first stars
];
export const DURATION = 22;
const shotAt = (t) => {
  const i = Math.max(0, SHOTS.findIndex(([a, b]) => t >= a && t < b));
  const [a, b, A, B] = SHOTS[i < 0 ? SHOTS.length - 1 : i];
  const k = ease((t - a) / (b - a)) * 0.85 + ((t - a) / (b - a)) * 0.15;
  return { i, x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), h: lerp(A.h, B.h, k), x0: A.x, y0: A.y };
};

// ── light over time: afternoon → golden → sunset → dusk
const light = (t) => {
  const g = ramp(t, 7, 12), s = ramp(t, 13, 17), d = ramp(t, 17.8, 21);
  const tint = new THREE.Vector3(1, 1, 1)
    .lerp(new THREE.Vector3(1.08, 0.98, 0.84), g)
    .lerp(new THREE.Vector3(1.12, 0.86, 0.8), s)
    .lerp(new THREE.Vector3(0.55, 0.6, 0.92), d);
  return { tint, dusk: d, sunset: s };
};

const useTex = (files) => {
  const [h] = useState(() => delayRender('textures'));
  const [tex, setTex] = useState(null);
  useEffect(() => {
    const L = new THREE.TextureLoader();
    Promise.all(files.map((f) => new Promise((res, rej) => L.load(staticFile(f), res, undefined, rej)))).then((ts) => {
      ts.forEach((t, i) => { t.colorSpace = i === 1 ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; });
      setTex(ts); continueRender(h);
    });
  }, []);
  return tex;
};

const GRADE = /* glsl */`
  uniform vec3 uTint; uniform float uDusk; uniform float uSunset;
  vec3 grade(vec3 c, float sky, vec2 uv){
    // sunset warms the sky toward peach, dusk turns it deep blue
    vec3 sunsetSky = mix(vec3(1.0,0.72,0.55), vec3(0.98,0.55,0.55), uv.y);
    c = mix(c, c * 0.45 + sunsetSky * 0.55, sky * uSunset * 0.6);
    vec3 duskSky = mix(vec3(0.42,0.36,0.55), vec3(0.06,0.1,0.24), smoothstep(0.35,1.0,uv.y));
    c = mix(c, duskSky, sky * uDusk * 0.85);
    return c * uTint;
  }
`;

const bgVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const bgFrag = /* glsl */`
  varying vec2 vUv;
  uniform sampler2D uImg; uniform sampler2D uMask; uniform float uTime; uniform vec2 uPar;
  ${GRADE}
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  void main(){
    vec2 uv = vUv;
    vec2 mUv = vec2(uv.x, 1.0 - uv.y);
    vec4 m = texture2D(uMask, vUv);          // r = sky, g = fronds, b = depth
    // parallax: nearer parts slide more as the camera drifts
    uv += uPar * m.b;
    // palm fronds sway, stronger toward their tips
    float sway = sin(uTime * 1.7 + vUv.y * 9.0 + vUv.x * 4.0) + 0.5 * sin(uTime * 2.9 + vUv.x * 13.0);
    uv.x += sway * 0.0016 * m.g;
    uv.y += cos(uTime * 1.3 + vUv.x * 7.0) * 0.0008 * m.g;
    // clouds breathe slowly
    uv += vec2(sin(uTime * 0.25 + vUv.y * 6.0), cos(uTime * 0.2 + vUv.x * 5.0)) * 0.0022 * m.r;
    vec3 c = texture2D(uImg, uv).rgb;
    c = grade(c, m.r, vUv);
    // first stars in the dusk sky
    vec2 g = floor(vUv * vec2(260.0, 194.0));
    float h = hash(g);
    float star = step(0.9965, h) * smoothstep(0.55, 1.0, vUv.y);
    float tw = 0.6 + 0.4 * sin(uTime * 3.0 + h * 50.0);
    vec2 f = fract(vUv * vec2(260.0, 194.0)) - 0.5;
    star *= smoothstep(0.22, 0.0, length(f)) * tw;
    c += vec3(1.0, 0.93, 0.75) * star * m.r * smoothstep(0.35, 1.0, uDusk) * 1.4;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

// sticker: breathing, a gentle sway from the feet, and a wave of the raised hand (vertex deform)
const stVert = /* glsl */`
  varying vec2 vUv; uniform float uTime; uniform float uWave;
  uniform vec2 uSize; // world size of the sticker plane
  void main(){
    vUv = uv;
    vec3 p = position;
    // sticker-local pixel coords (origin top-left of the crop)
    vec2 q = vec2(uv.x * ${BR.w.toFixed(1)}, (1.0 - uv.y) * ${BR.h.toFixed(1)});
    // raised arm: rotate around the elbow, weight fades out before the head
    vec2 piv = vec2(${(1030 - BR.x).toFixed(1)}, ${(420 - BR.y).toFixed(1)});
    float w = smoothstep(${(1085 - BR.x).toFixed(1)}, ${(1035 - BR.x).toFixed(1)}, q.x) * smoothstep(${(445 - BR.y).toFixed(1)}, ${(385 - BR.y).toFixed(1)}, q.y);
    float a = uWave * w * sin(uTime * 7.0) * 0.16;
    vec2 d = q - piv; vec2 r = vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a)) + piv;
    vec2 dq = r - q;
    p.x += dq.x * ${U.toFixed(7)}; p.y -= dq.y * ${U.toFixed(7)};
    // breathing (from the feet up) and a slow sway
    float up = uv.y;
    p.y += (p.y + uSize.y * 0.5) * 0.008 * sin(uTime * 2.2);
    p.x += up * up * 0.012 * sin(uTime * 0.9);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const stFrag = /* glsl */`
  varying vec2 vUv; uniform sampler2D uImg;
  ${GRADE}
  void main(){
    vec4 c = texture2D(uImg, vUv);
    if (c.a < 0.02) discard;
    gl_FragColor = vec4(grade(c.rgb, 0.0, vUv) * 1.0, c.a);
    #include <colorspace_fragment>
  }
`;

const useBirdTex = () => useMemo(() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d'); g.strokeStyle = '#2a2230'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(8, 22); g.quadraticCurveTo(36, 8, 64, 40); g.quadraticCurveTo(92, 8, 120, 22); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}, []);
const useGlowTex = () => useMemo(() => {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(0.3, 'rgba(255,190,90,.45)'); gr.addColorStop(1, 'rgba(255,170,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}, []);

// warm lights in the mud-brick houses at dusk (painting px)
const WINDOWS = [[905, 1830], [1010, 1845], [1205, 1790], [1745, 1795], [1880, 1770], [2060, 1760], [2240, 1745], [2410, 1790]];

export const Scene = ({ t }) => {
  const tex = useTex(['bg.jpg', 'masks.png', 'bassam.png']);
  const bird = useBirdTex(), glow = useGlowTex();
  const { camera, gl, scene } = useThree();
  // draw this frame once textures are in, and hold the screenshot until the browser has presented it
  React.useLayoutEffect(() => {
    if (!tex) return;
    const h = delayRender('gl frame');
    gl.render(scene, camera);
    requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
  }, [t, tex, gl, scene, camera]);
  const s = shotAt(t);
  const L = light(t);
  const d = s.h / (2 * Math.tan((15 * Math.PI) / 180));
  camera.position.set(s.x, s.y, d);
  camera.lookAt(s.x, s.y, 0);
  const par = [(s.x - s.x0) * -0.012, (s.y - s.y0) * -0.012];
  const wave = s.i === 2 ? ramp(t, 9.2, 9.8) * (1 - ramp(t, 12.4, 13.0)) : 0;

  const bgMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: bgVert, fragmentShader: bgFrag,
    uniforms: { uImg: { value: null }, uMask: { value: null }, uTime: { value: 0 }, uPar: { value: new THREE.Vector2() }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uDusk: { value: 0 }, uSunset: { value: 0 } },
  }), []);
  const stMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: stVert, fragmentShader: stFrag, transparent: true,
    uniforms: { uImg: { value: null }, uTime: { value: 0 }, uWave: { value: 0 }, uSize: { value: new THREE.Vector2(BR.w * U, BR.h * U) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uDusk: { value: 0 }, uSunset: { value: 0 } },
  }), []);
  if (!tex) return null;
  bgMat.uniforms.uImg.value = tex[0]; bgMat.uniforms.uMask.value = tex[1];
  stMat.uniforms.uImg.value = tex[2];
  for (const m of [bgMat, stMat]) {
    m.uniforms.uTime.value = t; m.uniforms.uTint.value.copy(L.tint);
    m.uniforms.uDusk.value = L.dusk; m.uniforms.uSunset.value = L.sunset;
  }
  bgMat.uniforms.uPar.value.set(par[0], par[1]);
  stMat.uniforms.uWave.value = wave;

  const [bx, by] = px(BR.x + BR.w / 2, BR.y + BR.h / 2);
  const k = (d - BZ) / d; // keep the sticker the same apparent size as in the painting
  return (
    <>
      <mesh material={bgMat}><planeGeometry args={[4, IH * U]} /></mesh>
      <mesh material={stMat} position={[bx * k + s.x * (1 - k), by * k + s.y * (1 - k), BZ]} scale={[k, k, 1]}>
        <planeGeometry args={[BR.w * U, BR.h * U, 80, 160]} />
      </mesh>
      {/* birds crossing the cliffs at sunset */}
      {Array.from({ length: 6 }, (_, i) => {
        const p = (t - 13.6 - i * 0.18) / 4.2;
        if (p < 0 || p > 1) return null;
        const flap = 0.55 + 0.45 * Math.abs(Math.sin(t * 9 + i));
        return (
          <mesh key={i} position={[lerp(2.1, 0.6, p) + rnd(i) * 0.3, lerp(-0.05, 0.75, p) + rnd(i + 9) * 0.35, 0.3]} scale={[0.09, 0.045 * flap, 1]}>
            <planeGeometry /><meshBasicMaterial map={bird} transparent depthWrite={false} />
          </mesh>
        );
      })}
      {/* window glows at dusk */}
      {WINDOWS.map(([x, y], i) => {
        const [wx, wy] = px(x, y);
        const o = ramp(t, 18.3 + i * 0.25, 19.3 + i * 0.25) * (0.75 + 0.25 * Math.sin(t * 5 + i * 2));
        return o > 0 && (
          <sprite key={'w' + i} position={[wx, wy, 0.05]} scale={[0.22, 0.22, 1]}>
            <spriteMaterial map={glow} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
      {/* fireflies at dusk */}
      {t > 18 && Array.from({ length: 16 }, (_, i) => {
        const p = ((t - 18) * 0.08 + rnd(i + 3)) % 1;
        const o = Math.sin(p * Math.PI) * ramp(t, 18.5, 20) * (0.5 + 0.5 * Math.sin(t * 4 + i));
        return (
          <sprite key={'f' + i} position={[lerp(-0.85, 0.85, rnd(i + 20)) + Math.sin(t + i) * 0.04, lerp(-1.4, -0.3, rnd(i + 40)) + p * 0.25, 0.35]} scale={[0.07, 0.07, 1]}>
            <spriteMaterial map={glow} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </>
  );
};
