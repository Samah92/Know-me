import * as THREE from 'three';
// a nude palette: oat, sand, blush, rose clay. [time, sky top, horizon (also the fog), ground]
const K: [number, string, string, string][] = [
  [0, '#e6cfbb', '#f6ebdd', '#e0c4a8'], [3.4, '#e6c3b1', '#f6e6d9', '#dfb9a0'], [8.2, '#dcae9c', '#f3dccf', '#d5a792'], [13.2, '#cdb09a', '#efdfcd', '#cfae92'],
  [19, '#e8d5bd', '#f8efe1', '#e2cbad'], [26.6, '#d9a994', '#f3dccd', '#d2a088'], [31, '#e4cab2', '#f8ecdc', '#e3cab0'], [43.6, '#e4c1ab', '#f7e4d4', '#dfbfa6'], [50, '#d3a18d', '#f2cfb9', '#d6a88f'], [99, '#d3a18d', '#f2cfb9', '#d6a88f']];
export const toneAt = (s: number) => {
  let i = 0; while (i < K.length - 2 && s >= K[i + 1][0]) i++;
  const k = i === 0 && s < K[0][0] ? 0 : Math.min(1, Math.max(0, (s - (K[i + 1][0] - 1)) / 1.6)), a = K[i], b = K[i + 1];
  const p = i > 0 ? Math.min(1, Math.max(0, (s - (a[0] - 1)) / 1.6)) : 1, prev = i > 0 ? K[i - 1] : a;
  const m = (j: 1 | 2 | 3) => '#' + new THREE.Color(prev[j]).lerp(new THREE.Color(a[j]), p).lerp(new THREE.Color(b[j]), k).getHexString();
  return {top: m(1), hor: m(2), gnd: m(3)};
};
