import json, sys, re, numpy as np, soundfile as sf
a, sr = sf.read(sys.argv[1]); P = json.load(open(sys.argv[2]))
hop = sr // 100; e = np.sqrt(np.convolve(a**2, np.ones(hop)/hop, 'same'))[::hop]
strip = lambda w: re.sub(r'[^ء-ي]', '', w)
words = []
for pi, p in enumerate(P):
    ws = p['text'].split(); L = np.array([max(1, len(strip(w))) for w in ws], float)
    s, t = p['start'], p['end']; seg = e[int(s*100):int(t*100)]; med = np.median(seg) if len(seg) else 0
    b = [s] + list(s + (t - s) * np.cumsum(L)[:-1] / L.sum()) + [t]
    for k in range(1, len(b) - 1):  # snap to quiet dip within +-150ms
        lo, hi = int((b[k]-.15)*100), int((b[k]+.15)*100); w = e[lo:hi]
        if len(w) and w.min() < .45 * med: b[k] = (lo + int(np.argmin(w))) / 100
    for k in range(1, len(b)): b[k] = max(b[k], b[k-1] + .08)
    b[-1] = max(b[-1], t)
    for k, w in enumerate(ws):
        words.append(dict(text=w, startMs=int(b[k]*1000), endMs=int(b[k+1]*1000), phrase=pi))
json.dump(dict(phrases=P, words=words), open(sys.argv[3], 'w'), ensure_ascii=False, indent=0)
print(len(words), 'words')
