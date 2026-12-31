"""Flag single-frame flicker: a frame far from both neighbours while the neighbours agree."""
import glob,sys,numpy as np
from PIL import Image
from multiprocessing import Pool
fs=sorted(glob.glob((sys.argv[1] if len(sys.argv)>1 else 'seq')+'/*.jp*g'))
def L(f):
    i=Image.open(f); i.draft('L',(270,480)); return np.asarray(i.convert('L').resize((108,192)),np.int16)
if __name__=='__main__':
    with Pool(4) as p: a=np.stack(p.map(L,fs,32))
    d=abs(np.diff(a,axis=0)).mean((1,2)); s=abs(a[2:]-a[:-2]).mean((1,2)); m=np.minimum(d[:-1],d[1:])
    print(len(fs),'max step',d.max().round(1),'flagged',[i+1 for i in range(len(m)) if m[i]>1.2 and m[i]>1.8*s[i]])
