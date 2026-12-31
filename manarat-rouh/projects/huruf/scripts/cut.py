"""voice-raw/all.mp3 -> voice-raw/NN.wav per line, and find the pause between letter and animal"""
import subprocess,io,json,numpy as np,soundfile as sf
D=[3.082449,1.802449,1.959184,1.880816,1.880816,1.880816,1.880816,1.880816,1.802449,1.802449,2.037551,1.880816,1.880816,1.802449,1.802449,1.959184,1.880816,1.802449,1.880816,1.880816,1.802449,1.724082,1.802449,1.959184,1.959184,1.802449,1.802449,2.507755,1.959184,1.880816]
b=subprocess.run(['ffmpeg','-v','error','-i','voice-raw/all.mp3','-ac','1','-ar','44100','-f','wav','-'],capture_output=True).stdout; x,sr=sf.read(io.BytesIO(b)); t=0; n=441; out=[]
for i,d in enumerate(D):
    y=x[int(t*sr):int((t+d)*sr)]; t+=d; e=np.array([np.sqrt((y[k*n:(k+1)*n]**2).mean()) for k in range(len(y)//n)]); e=np.convolve(e,np.ones(3)/3,'same'); th=max(.012,.06*np.percentile(e,95)); v=np.where(e>th)[0]; a,z=v[0],v[-1]; runs=[]; k=a
    while k<=z:
        if e[k]<=th:
            j=k
            while e[j]<=th: j+=1
            if j-k>=4: runs.append((k,j))
            k=j
        k+=1
    sf.write(f'voice-raw/{i:02d}.wav',y,sr); out.append(dict(a=a/100,z=z/100,runs=[(p/100,q/100) for p,q in runs])); print(i,round(d,2),a/100,z/100,out[-1]['runs'])
json.dump(out,open('data/cuts.json','w'))
