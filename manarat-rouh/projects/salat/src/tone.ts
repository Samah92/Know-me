import * as THREE from 'three';
// burgundy night -> warm rose -> champagne dawn
type T = {t: number; top: string; mid: string; low: string; sun: string; pow: number; hemi: number; gnd: string; near: number; far: number};
const K: T[] = [
  {t: 0, top: '#17070f', mid: '#3a1020', low: '#5b1c2c', sun: '#ffd9b8', pow: 1.9, hemi: 0.5, gnd: '#2a1018', near: 6.5, far: 15},
  {t: 6.3, top: '#1d0913', mid: '#471526', low: '#742a36', sun: '#ffdcb8', pow: 2.1, hemi: 0.6, gnd: '#2e1219', near: 6.5, far: 16},
  {t: 10.2, top: '#330f1d', mid: '#762c3a', low: '#b65d52', sun: '#ffe0bb', pow: 2.5, hemi: 0.8, gnd: '#3c1c20', near: 7, far: 20},
  {t: 12.6, top: '#451424', mid: '#8f3f47', low: '#dd9472', sun: '#ffe4c0', pow: 2.7, hemi: 0.95, gnd: '#4b2a26', near: 8, far: 30},
  {t: 15.6, top: '#571a2c', mid: '#a5505a', low: '#f3c3a0', sun: '#ffe9c8', pow: 2.9, hemi: 1.15, gnd: '#5a3a2d', near: 14, far: 62},
  {t: 21, top: '#5c1c2f', mid: '#ab565d', low: '#f8cfad', sun: '#ffecce', pow: 3.0, hemi: 1.2, gnd: '#5e3e30', near: 15, far: 66}];
const c = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
export const toneAt = (s: number) => {let i = 0; while (i < K.length - 2 && s > K[i + 1].t) i++; const a = K[i], b = K[i + 1]; let k = Math.min(1, Math.max(0, (s - a.t) / (b.t - a.t))); k = k * k * (3 - 2 * k); const n = (x: number, y: number) => x + (y - x) * k;
  return {top: c(a.top, b.top, k), mid: c(a.mid, b.mid, k), low: c(a.low, b.low, k), sun: c(a.sun, b.sun, k), pow: n(a.pow, b.pow), hemi: n(a.hemi, b.hemi), gnd: c(a.gnd, b.gnd, k), near: n(a.near, b.near), far: n(a.far, b.far)};};
