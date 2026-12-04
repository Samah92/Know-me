# flag frames that differ from both neighbours while the neighbours agree (half-painted captures)
import sys, glob, numpy as np
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/*.jpeg'))
def load(f):
    a = np.asarray(Image.open(f).convert('L').resize((216, 384)), np.float32)
    return a, a[258:320]
prev2, prev = None, None; bad = []
L = [load(f) for f in fs]
for i in range(1, len(L) - 1):
    a, b, c = L[i - 1], L[i], L[i + 1]
    for k, th in ((0, 5), (1, 6)):
        dab = np.abs(a[k] - b[k]).mean(); dbc = np.abs(b[k] - c[k]).mean(); dac = np.abs(a[k] - c[k]).mean()
        if dab > th and dbc > th and dac < th / 2: bad.append(i); break
# also 2-frame runs
for i in range(1, len(L) - 2):
    a, d = L[i - 1][0], L[i + 2][0]
    if np.abs(a - d).mean() < 2.5 and np.abs(a - L[i][0]).mean() > 5 and np.abs(a - L[i + 1][0]).mean() > 5: bad += [i, i + 1]
print(','.join(map(str, sorted(set(bad)))))
