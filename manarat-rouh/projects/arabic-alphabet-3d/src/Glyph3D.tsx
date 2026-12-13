import React, {useMemo} from 'react';
import * as THREE from 'three';
import {GLYPHS} from './letters';

const cache = new Map<number, THREE.ExtrudeGeometry>();
export function glyphGeometry(i: number) {
  if (cache.has(i)) return cache.get(i)!;
  const g = GLYPHS[i];
  const sp = new THREE.ShapePath();
  for (const c of g.cmds) {
    if (c.type === 'M') sp.moveTo(c.x, -c.y);
    else if (c.type === 'L') sp.lineTo(c.x, -c.y);
    else if (c.type === 'Q') sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
    else if (c.type === 'C') sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
  }
  const shapes = sp.toShapes(false);
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 10, bevelEnabled: true, bevelThickness: 7, bevelSize: 3.2, bevelSegments: 8, curveSegments: 14,
  });
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const c = new THREE.Vector3(); bb.getCenter(c);
  geo.translate(-c.x, -c.y, -c.z);
  // normalise: tallest dimension -> 1 unit
  const s = 1 / Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y);
  geo.scale(s, s, s);
  geo.computeVertexNormals();
  cache.set(i, geo);
  return geo;
}

export const Glyph3D: React.FC<{i: number; color: string; size?: number; foil?: boolean} & JSX.IntrinsicElements['group']> = ({i, color, size = 1, foil = false, ...rest}) => {
  const geo = useMemo(() => glyphGeometry(i), [i]);
  return (
    <group {...rest}>
      <mesh geometry={geo} scale={size}>
        {foil ? <meshPhysicalMaterial color={color} metalness={0.3} roughness={0.14} clearcoat={1} clearcoatRoughness={0.03} iridescence={0.25} emissive={color} emissiveIntensity={0.12} envMapIntensity={1.5} /> : <meshPhysicalMaterial color={color} roughness={0.22} metalness={0} clearcoat={1} clearcoatRoughness={0.05} sheen={0.4} sheenColor={'#ffffff'} envMapIntensity={1.1} />}
      </mesh>
    </group>
  );
};
