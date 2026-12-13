import numpy as np, wave, json, sys
SR=48000
def rd(p):
    w=wave.open(p); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768; return a
v=rd(sys.argv[1])
segs=[(0,2.22),(2.69,3.07),(3.52,4.05),(4.48,4.9),(5.31,5.77),(6.12,6.69),(7.02,7.53),(7.86,8.37),(8.67,9.25),(9.59,10.17),(10.5,10.97),(11.3,11.85),(12.19,12.76),(13.06,13.65),(13.93,14.42),(14.78,15.37),(15.68,16.08),(16.35,16.86),(17.14,17.69),(17.94,18.47),(18.79,19.13),(19.57,19.93),(20.31,20.68),(21.07,21.65),(21.91,22.45),(22.67,23.21),(23.46,23.82),(24.12,24.63),(24.87,25.33),(25.65,26.27),(26.65,28.5)]
INTRO=3.0; STEP=1.5; N=28
OUT=INTRO+STEP*N   # 45.0
TOTAL=OUT+6.0
mix=np.zeros(int(TOTAL*SR),np.float32)
def put(clip,t,g=1.0):
    i=int(t*SR); mix[i:i+len(clip)]+=clip[:max(0,len(mix)-i)]*g
def cut(a,b):
    c=v[int(max(0,a-0.04)*SR):int((b+0.08)*SR)].copy(); f=int(0.01*SR)
    c[:f]*=np.linspace(0,1,f); c[-f:]*=np.linspace(1,0,f); return c
def pop(f0=320,f1=980,dur=0.09):
    t=np.arange(int(dur*SR))/SR; f=f0+(f1-f0)*(t/dur)**0.6
    ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)*np.exp(-t*38)).astype(np.float32)
def whoosh(dur=0.7):
    n=int(dur*SR); x=np.random.default_rng(1).standard_normal(n).astype(np.float32)
    k=np.ones(40)/40; x=np.convolve(x,k,'same'); env=np.sin(np.linspace(0,np.pi,n))**2; return x*env
voice_times=[]
put(whoosh(),0.0,0.25)
put(cut(*segs[0]),0.35); voice_times.append(0.35)
for i in range(N):
    t=INTRO+STEP*i
    put(pop(),t,0.22)
    vt=t+0.18; put(cut(*segs[i+1]),vt); voice_times.append(vt)
put(whoosh(0.9),OUT-0.1,0.25)
put(cut(*segs[29]),OUT+0.45); put(cut(*segs[30]),OUT+1.45)
for k in range(8): put(pop(400+k*40,1100+k*60,0.07),OUT+0.3+k*0.06,0.12)
pk=np.abs(mix).max(); mix=mix/pk*0.89
w=wave.open(sys.argv[2],'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
json.dump({"intro":INTRO,"step":STEP,"outro":OUT,"total":TOTAL},open('src/data/timing.json','w'))
print(TOTAL)
