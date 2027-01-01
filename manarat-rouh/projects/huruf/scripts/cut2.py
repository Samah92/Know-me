"""Cut both recordings into single takes: voice-raw/takes/<NN><l|a>_<source>.wav (l = letter name, a = animal)"""
import subprocess,io,os,json,sys,numpy as np,soundfile as sf
sys.path.insert(0,'data'); from script2 import H
ST=[0,1.724082,3.526531,5.407347,7.523265,9.247347,11.206531,13.244082,15.124898,17.005714,19.043265,20.924082,22.726531,24.372245,26.253061,28.212245,30.171429,31.973878,33.933061,36.04898,37.851429,39.57551,41.377959,43.41551,45.531429,47.25551,48.979592,51.487347,53.446531,56.999184,60.551837,64.261224,67.343673,70.739592,74.370612,78.236735,81.632653,85.263673,88.894694,92.212245,95.529796,98.925714]
b=subprocess.run(['ffmpeg','-v','error','-i','voice-raw/clear.mp3','-ac','1','-ar','44100','-f','wav','-'],capture_output=True).stdout; x,sr=sf.read(io.BytesIO(b)); os.makedirs('voice-raw/takes',exist_ok=True)
def env(y,n=441):
    e=np.array([np.sqrt((y[k*n:(k+1)*n]**2).mean()) for k in range(len(y)//n)]); return np.convolve(e,np.ones(3)/3,'same')
def groups(y,want):
    e=env(y); th=max(.008,.045*np.percentile(e,95)); v=e>th; on=np.where(v)[0]; g=[]; s=p=on[0]
    for k in on[1:]:
        if k-p>1: g.append([s,p]); s=k
        p=k
    g.append([s,p]); g=[q for q in g if e[q[0]:q[1]+1].max()>.011 or q[1]-q[0]>6]
    while len(g)>want: i=min(range(len(g)-1),key=lambda i:g[i+1][0]-g[i][1]); g[i][1]=g[i+1][1]; del g[i+1]   # join the closest pieces
    for i,q in enumerate(g):   # keep the soft release of a final b/d/t
        lim=(g[i+1][0]-8) if i+1<len(g) else len(e)-1
        while q[1]+1<lim and e[q[1]+1]>.0035: q[1]+=1
    return g
def save(y,a,z,name):
    c=y[max(0,int((a/100-.05)*sr)):int((z/100+.1)*sr)].copy(); c[:200]*=np.linspace(0,1,200); c[-1500:]*=np.linspace(1,0,1500); sf.write(f'voice-raw/takes/{name}.wav',c,sr)
for i in range(41):
    y=x[int(ST[i]*sr):int(ST[i+1]*sr)]; w=2 if i<28 else 3; n=i+1 if i<28 else list(H)[i-28]; g=groups(y,w) if i!=26 else [(5,0),(0,218)]
    if i==26: e=env(y); k=60+int(e[60:125].argmin()); a=k; z=k
    if i==26:
        while e[a]<.012: a-=1
        while e[z]<.012: z+=1
        g=[(5,a),(z,218)]
    print(n,'B' if i<28 else 'C',[(a/100,z/100) for a,z in g])
    if i<28: save(y,*g[0],f'{n:02d}l_B'); save(y,*g[1],f'{n:02d}a_B')
    else: save(y,*g[0],f'{n:02d}l_C'); save(y,*g[1],f'{n:02d}a_C'); save(y,*g[2],f'{n:02d}a_D')
C=json.load(open('data/cuts.json'))
for n in range(1,29):
    y,_=sf.read(f'voice-raw/{n:02d}.wav'); q=max([r for r in C[n]['runs'] if .4<r[0]<1.0],key=lambda r:r[1]-r[0]); save(y,C[n]['a']*100,q[0]*100,f'{n:02d}l_A'); save(y,q[1]*100,C[n]['z']*100,f'{n:02d}a_A')
