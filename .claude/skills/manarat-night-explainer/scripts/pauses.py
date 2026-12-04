# usage: python3 pauses.py voice.wav [min_gap_s=0.08] -> prints pauses and chunk cuts (10-13 s) for asr.py
import sys, numpy as np, soundfile as sf
a, sr = sf.read(sys.argv[1]); a = a if a.ndim == 1 else a.mean(1)
g = float(sys.argv[2]) if len(sys.argv) > 2 else 0.08
hop = sr // 100; e = np.sqrt(np.convolve(a**2, np.ones(hop)/hop, 'same'))[::hop]
med = np.median(e[e > 0.02 * e.max()]); low = e < 0.15 * med
P = []; i = 0
while i < len(low):
    if low[i]:
        j = i
        while j < len(low) and low[j]: j += 1
        if j - i >= g * 100: P.append((i/100, j/100))
        i = j
    else: i += 1
print('pauses:', ' '.join(f'{s:.2f}-{t:.2f}' for s, t in P))
cuts = [P[0][1] if P and P[0][0] == 0 else 0.0]; mids = [(s+t)/2 for s, t in P]
for m in mids:
    if 10 <= m - cuts[-1] <= 13.5: cuts.append(round(m, 2))
cuts.append(round(len(e)/100, 2)); print('chunk cuts:', ','.join(map(str, cuts)))
