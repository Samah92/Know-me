"""Chosen takes -> faster (same pitch) -> placed on the timeline: public/voice.wav + src/timeline.json (voice only)"""
import json,subprocess,soundfile as sf,numpy as np,io
R=22050; K="1.16"; L=lambda n: sf.read(f'takes/{n}.wav')[0]
g=L('g_1'); q=L('q_06'); rms=lambda x:np.sqrt((x**2).mean()); a,b=g[:int(5.46*R)],g[int(7.8*R):]; q=q*rms(g[int(5.65*R):int(7.6*R)])/rms(q)
for y in (a,b,q): y[:120]*=np.linspace(0,1,120); y[-400:]*=np.linspace(1,0,400)
src={k:L(k+'_0') for k in 'abcdefhijklm'}; src['g']=np.concatenate([a,q,np.zeros(int(.12*R)),b])
gap=dict(a=.45,b=.3,c=.22,d=.25,e=.6,f=.2,g=.6,h=.2,i=.65,j=.2,k=.6,l=.35,m=0); SR=44100; T=.15; out=[]; J={}
for k in 'abcdefghijklm':
    sf.write('/tmp/v.wav',src[k],R); r=subprocess.run(['ffmpeg','-v','error','-i','/tmp/v.wav','-af',f'atempo={K}','-ar',str(SR),'-f','wav','-'],capture_output=True).stdout
    x=sf.read(io.BytesIO(r))[0]; x=x/rms(x)*.085; x[:200]*=np.linspace(0,1,200); x[-900:]*=np.linspace(1,0,900)
    n=SR//50; d=np.array([rms(x[i*n:(i+1)*n]) for i in range(len(x)//n)]); s=[];i=0
    while i<len(d):
        if d[i]<.009:
            j=i
            while j<len(d) and d[j]<.009:j+=1
            if j-i>=5 and i>5 and j<len(d)-5: s.append([round(T+i/50,2),round(T+j/50,2)])
            i=j
        i+=1
    J[k]=dict(s=round(T,2),e=round(T+len(x)/SR-.08,2),gaps=s); out.append((T,x)); T+=len(x)/SR+gap[k]
tot=round(T+1.9,2); y=np.zeros(int(tot*SR))
for t,x in out: i=int(t*SR); y[i:i+len(x)]+=x
sf.write('/tmp/v.wav',np.clip(y,-.98,.98),SR); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/v.wav','-af','volume=5.6dB,alimiter=limit=0.88:level=false','-ar',str(SR),'public/voice.wav'],check=True); json.dump(dict(total=tot,clips=J),open('src/timeline.json','w'),indent=1); print(tot,abs(y).max()); print(J)
