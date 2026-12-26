"""Mix narration clips onto the timeline -> out/voice.wav (voice only)"""
import json,soundfile as sf,numpy as np
from scipy.signal import resample_poly
t=json.load(open('data/timeline.json')); SR=44100; x=np.zeros(int(t['total']/30*SR))
for c in t['clips']:
    a,sr=sf.read(f"public/voice/{c['id']}.wav"); a=resample_poly(a,SR,sr); a/=np.sqrt((a**2).mean())/0.09
    a[:200]*=np.linspace(0,1,200); a[-800:]*=np.linspace(1,0,800); i=int(c['at']/30*SR); assert i+len(a)<=len(x),c; x[i:i+len(a)]+=a
sf.write('out/voice.wav',np.clip(x,-1,1),SR); print(len(x)/SR,abs(x).max())
