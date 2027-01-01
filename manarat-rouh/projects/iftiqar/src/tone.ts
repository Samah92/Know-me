import * as THREE from 'three';
// one journey of light: blue hour -> pearl morning -> storm -> clearing -> starry night -> blue dawn -> sunrise
export type Tone = {top: string; mid: string; low: string; water: string; mount: string; sun: string; pow: number; hemi: number; gnd: string; near: number; far: number; wave: number; star: number; cloud: number; rain: number; solid: number};
const M: Record<string, Tone> = {
  blue: {top: '#1f333e', mid: '#45606b', low: '#b3a893', water: '#3a5661', mount: '#3d5864', sun: '#ffe2bd', pow: 1.5, hemi: 0.95, gnd: '#4d5d60', near: 9, far: 44, wave: 0.03, star: 0.35, cloud: 0, rain: 0, solid: 0.6},
  pearl: {top: '#b3c3c8', mid: '#d5dbd7', low: '#f5eadb', water: '#a3bac0', mount: '#8ca5ad', sun: '#fff1da', pow: 2.1, hemi: 1.5, gnd: '#a9b5b3', near: 11, far: 50, wave: 0.025, star: 0, cloud: 0, rain: 0, solid: 0.58},
  storm: {top: '#151e25', mid: '#2f3d46', low: '#65737a', water: '#2b3a43', mount: '#28353d', sun: '#c9d6dc', pow: 1.0, hemi: 0.8, gnd: '#2d383e', near: 7, far: 32, wave: 0.3, star: 0, cloud: 1, rain: 1, solid: 0.95},
  clear: {top: '#a9bcc2', mid: '#dcd9cb', low: '#ffe6c0', water: '#a5b7b6', mount: '#8fa3a6', sun: '#ffe7c2', pow: 2.2, hemi: 1.45, gnd: '#b3aea0', near: 11, far: 48, wave: 0.03, star: 0, cloud: 0.12, rain: 0, solid: 0.58},
  night: {top: '#08131c', mid: '#173140', low: '#4d6c76', water: '#1b333e', mount: '#1f3742', sun: '#cfe0ea', pow: 1.1, hemi: 0.75, gnd: '#2b3f48', near: 12, far: 62, wave: 0.02, star: 1, cloud: 0, rain: 0, solid: 0.55},
  dawn: {top: '#22394a', mid: '#57757f', low: '#dcb391', water: '#4b6872', mount: '#476470', sun: '#ffd9ad', pow: 1.7, hemi: 1.0, gnd: '#5d6664', near: 11, far: 50, wave: 0.03, star: 0.25, cloud: 0, rain: 0, solid: 0.6},
  rise: {top: '#b9c7c6', mid: '#eadcc5', low: '#ffdba3', water: '#c0beaa', mount: '#a8aea4', sun: '#ffe3b0', pow: 2.4, hemi: 1.45, gnd: '#c0b093', near: 13, far: 58, wave: 0.03, star: 0, cloud: 0, rain: 0, solid: 0.58}};
const K: [number, keyof typeof M][] = [[0, 'blue'], [34.6, 'blue'], [37.6, 'pearl'], [78.1, 'pearl'], [81.8, 'storm'], [89.4, 'storm'], [94, 'clear'], [103.4, 'clear'], [105.3, 'night'], [119, 'night'], [124.5, 'dawn'], [163.7, 'dawn'], [166.3, 'rise'], [200, 'rise']];
const c = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
export const toneAt = (s: number): Tone => {let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const a = M[K[i][1]], b = M[K[i + 1][1]]; let k = Math.min(1, Math.max(0, (s - K[i][0]) / (K[i + 1][0] - K[i][0]))); k = k * k * (3 - 2 * k); const o: any = {}; for (const q of Object.keys(a) as (keyof Tone)[]) o[q] = typeof a[q] === 'string' ? c(a[q] as string, b[q] as string, k) : (a[q] as number) + ((b[q] as number) - (a[q] as number)) * k; return o;};
/** light sky -> dark letters */
export const lightSky = (s: number) => {const t = toneAt(s), q = new THREE.Color(t.top).lerp(new THREE.Color(t.mid), 0.6); return q.r * 0.3 + q.g * 0.59 + q.b * 0.11 > 0.3;};
