import * as THREE from 'three';
// the journey of one day. [time, sky top, sky low, land, path, sun colour, sun power, sky light]
type T = [number, string, string, string, string, string, number, number];
const K: T[] = [
  [0, '#1a2346', '#a5688a', '#4d4170', '#8a7398', '#ffb98a', 0.9, 1.15], [7, '#22305c', '#d98a86', '#5d4c74', '#a98598', '#ffb98a', 1.2, 1.2], [11.5, '#336684', '#ffcb93', '#8f8a62', '#e8c795', '#ffd9a0', 2.1, 1.35], [18.5, '#3a8194', '#fbe3b4', '#8aa066', '#f0dcae', '#fff0cc', 2.3, 1.55],
  [25, '#3b7c93', '#fbdba6', '#8d9c62', '#efd5a2', '#ffe9bd', 2.3, 1.5], [30, '#574b82', '#f59763', '#96705e', '#e0a884', '#ffad72', 1.9, 1.2], [33.2, '#111a3e', '#3c4a80', '#2f3a62', '#5a6596', '#a9bcff', 0.95, 0.95], [47.5, '#131d44', '#47548c', '#323d68', '#606b9c', '#b4c2ff', 1.0, 1.0], [51.5, '#2f5a80', '#ffbd94', '#8d8a66', '#dcb48e', '#ffd0a0', 1.9, 1.3], [60, '#34718c', '#ffd9a2', '#87925f', '#eccc98', '#ffe3b4', 2.2, 1.45]];
const mix = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
export const toneAt = (s: number) => {let i = 0; while (i < K.length - 2 && s >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))), k = u * u * (3 - 2 * u); const c = (j: 1 | 2 | 3 | 4 | 5) => mix(a[j], b[j], k); return {top: c(1), low: c(2), gnd: c(3), path: c(4), sun: c(5), pow: a[6] + (b[6] - a[6]) * k, hemi: a[7] + (b[7] - a[7]) * k};};
