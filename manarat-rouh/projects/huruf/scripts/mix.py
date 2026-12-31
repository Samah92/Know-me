"""Recorded lines + measured cuts -> src/timeline.json and public/voice.wav (voice only; the 'little friend' echo is the same voice, pitched up)"""
import json,subprocess,io,numpy as np,soundfile as sf
C=json.load(open('data/cuts.json')); SR=44100; P=lambda v:round(v,3)
def ff(x,af):
    b=io.BytesIO(); sf.write(b,x,SR,format='WAV'); r=subprocess.run(['ffmpeg','-v','error','-i','-','-af',af,'-ar',str(SR),'-f','wav','-'],input=b.getvalue(),capture_output=True); return sf.read(io.BytesIO(r.stdout))[0]
def seg(i,a,z,lv=.1):
    y,_=sf.read(f'voice-raw/{i:02d}.wav'); x=y[int(max(0,a-.04)*SR):int((z+.09)*SR)].copy(); x[:150]*=np.linspace(0,1,150); x[-1500:]*=np.linspace(1,0,1500); e=x[abs(x)>.02]; return x*lv/np.sqrt((e**2).mean())
def split(i): r=[q for q in C[i]['runs'] if .4<q[0]<1.0]; return max(r,key=lambda q:q[1]-q[0])
out=[]; t=.1; J={}; x=seg(0,C[0]['a'],C[0]['z']); out.append((t,x)); J['intro']=dict(s=P(t),e=P(t+len(x)/SR),q=P(t+1.1)); t+=len(x)/SR+.12; it=[]
for i in range(1,29):
    p,q=split(i); L=seg(i,C[i]['a'],p); A=seg(i,q,C[i]['z']); R=ff(A,f'asetrate={int(SR*1.27)},aresample={SR},atempo=0.84')*.8
    t0=t; l=t0+.26; le=l+len(L)/SR; a=le+.26; ae=a+len(A)/SR; r=ae+.24; re=r+len(R)/SR; end=re+.24
    out+=[(l,L),(a,A),(r,R)]; it.append({k:P(v) for k,v in dict(t0=t0,l=l,le=le-.1,a=a+.03,ae=ae-.08,r=r+.03,re=re-.08,end=end).items()}); t=end
o=seg(29,C[29]['a'],C[29]['z']); out.append((t+.35,o)); J['outro']=dict(t0=P(t),s=P(t+.35),e=P(t+.35+len(o)/SR)); J['items']=it; tot=t+.35+len(o)/SR+3; J['total']=P(tot)
y=np.zeros(int(tot*SR)+1)
for s,x in out: k=int(s*SR); y[k:k+len(x)]+=x
y=ff(y,'volume=6dB,alimiter=limit=0.85:level=false'); sf.write('public/voice.wav',y,SR); json.dump(J,open('src/timeline.json','w')); print('total',tot,'peak',abs(y).max(),'per letter',(it[-1]['end']-it[0]['t0'])/28)
