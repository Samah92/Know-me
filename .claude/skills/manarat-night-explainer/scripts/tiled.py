# flags frames whose top-left block repeats 380 px lower (scrambled GPU readback), prints comma list
import sys, glob, numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
def chk(f):
    a = np.asarray(Image.open(f).convert('L')).astype(float)
    A = a[40:140, 40:260]; s = [abs(A - a[40 + k * 380:140 + k * 380, 40:260]).mean() for k in (1, 2, 3)]
    return int(f.split('-')[-1][:4]), min(s)
fs = sorted(glob.glob(sys.argv[1] + '/element-*.jpeg'))
with ProcessPoolExecutor(4) as ex: r = list(ex.map(chk, fs, chunksize=64))
bad = [n for n, d in r if d < 6]
print(len(bad), 'tiled'); print(','.join(map(str, bad)))
