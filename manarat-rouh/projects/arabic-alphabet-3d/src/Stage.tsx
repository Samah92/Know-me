import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const Env: React.FC = () => {
  const {gl, scene} = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    return () => { tex.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return null;
};

// deterministic pseudo random
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CONF = ['#ff3b3b','#2f8cff','#ffc21a','#18c96b','#ff5fb8','#8a4dff','#ff8a1f','#16c7d9','#ffffff'];

export const Confetti: React.FC<{t: number; count?: number; spread?: number}> = ({t, count = 70, spread = 1}) => {
  const items = useMemo(() => Array.from({length: count}, (_, k) => ({
    x: (rnd(k) - 0.5) * 9 * spread, y: (rnd(k + 50) - 0.5) * 16, z: -2 - rnd(k + 99) * 6,
    kind: k % 3, color: CONF[k % CONF.length], sp: 0.15 + rnd(k + 7) * 0.35, rot: rnd(k + 3) * 6, s: 0.08 + rnd(k + 11) * 0.12,
  })), [count, spread]);
  return (
    <group>
      {items.map((it, k) => {
        const y = ((it.y - t * it.sp + 8) % 16 + 16) % 16 - 8;
        const r = it.rot + t * (0.6 + it.sp * 2);
        return (
          <mesh key={k} position={[it.x + Math.sin(t * 0.7 + k) * 0.15, y, it.z]} rotation={[r, r * 0.7, r * 0.4]} scale={it.s}>
            {it.kind === 0 ? <sphereGeometry args={[0.6, 16, 12]} /> : it.kind === 1 ? <capsuleGeometry args={[0.25, 1.2, 6, 12]} /> : <octahedronGeometry args={[0.7, 0]} />}
            <meshPhysicalMaterial color={it.color} roughness={0.3} clearcoat={1} emissive={it.color} emissiveIntensity={0.15} />
          </mesh>
        );
      })}
    </group>
  );
};
