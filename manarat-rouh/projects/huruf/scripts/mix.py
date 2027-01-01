"""Pick the clearest takes, then lay them on the timeline: letter, animal, and the animal again as a second natural take (no pitch effects).
-> src/timeline.json and public/voice.wav (voice only)"""
import json,subprocess,io,os,glob,numpy as np,soundfile as sf
SR=44100; P=lambda v:round(float(v),3); C=json.load(open('data/cuts.json')); T='voice-raw/takes/'
R={}
for f in glob.glob('out/choose_*.json'): R.update({int(k):v for k,v in json.load(open(f)).items()})
# measured by ear-model + formants where the scores are a tie: sad/zah are emphatic in these takes
FIX={14:('B','C','B'),17:('B','B','A')}
if R:
    pick={}
    for n in range(1,29):
        s=lambda r:min(r[0],4)+r[1]+.5*(r[2][0]=='B')+.5*(r[2][1]!='A')
        r=sorted([q for q in R[n] if q[2][0] in 'AB'],key=lambda q:-s(q)); b=r[0]; o=[q for q in r if q[2][0]==b[2][0] and q[2][1]!=b[2][1] and s(q)>s(b)-3.2]
        pick[n]=FIX.get(n,(b[2][0],b[2][1],(o[0] if o else b)[2][1]))
    json.dump(pick,open('data/pick.json','w'))
pick={int(k):v for k,v in json.load(open('data/pick.json')).items()}
def ff(x,af):
    b=io.BytesIO(); sf.write(b,x,SR,format='WAV'); r=subprocess.run(['ffmpeg','-v','error','-i','-','-af',af,'-ar',str(SR),'-f','wav','-'],input=b.getvalue(),capture_output=True); return sf.read(io.BytesIO(r.stdout))[0]
def lev(x,lv=.1): e=x[abs(x)>.02]; return x*lv/np.sqrt((e**2).mean())
def line(i): y,_=sf.read(f'voice-raw/{i:02d}.wav'); x=y[int(max(0,C[i]['a']-.04)*SR):int((C[i]['z']+.09)*SR)].copy(); x[-1500:]*=np.linspace(1,0,1500); return lev(x)
def take(n,k): return lev(sf.read(f'{T}{n:02d}{k}.wav')[0])
out=[]; t=.1; J={}; x=line(0); out.append((t,x)); J['intro']=dict(s=P(t),e=P(t+len(x)/SR),q=P(t+1.1)); t+=len(x)/SR+.12; it=[]
for n in range(1,29):
    p,q,w=pick[n]; L=take(n,'l_'+p); A=take(n,'a_'+q); E=take(n,'a_'+w)*(.95)
    t0=t; l=t0+.24; le=l+len(L)/SR; a=le+.2; ae=a+len(A)/SR; r=ae+.22; re=r+len(E)/SR; end=re+.2
    out+=[(l,L),(a,A),(r,E)]; it.append({k:P(v) for k,v in dict(t0=t0,l=l+.05,le=le-.1,a=a+.05,ae=ae-.1,r=r+.05,re=re-.1,end=end).items()}); t=end
o=line(29); out.append((t+.35,o)); J['outro']=dict(t0=P(t),s=P(t+.35),e=P(t+.35+len(o)/SR)); J['items']=it; tot=t+.35+len(o)/SR+3; J['total']=P(tot)
y=np.zeros(int(tot*SR)+1)
for s,x in out: k=int(s*SR); y[k:k+len(x)]+=x
y=ff(y,'volume=6dB,alimiter=limit=0.85:level=false'); sf.write('public/voice.wav',y,SR); json.dump(J,open('src/timeline.json','w'))
print(' '.join(f"{n}:{''.join(v)}" for n,v in pick.items())); print('total',round(tot,1),'per letter',round((it[-1]['end']-it[0]['t0'])/28,2))
