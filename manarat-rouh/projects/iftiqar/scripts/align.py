"""data/lines.txt -> src/lines.json : start/end of every word by forced letter alignment. usage: align.py <wav16k> <lead s>"""
import sys,re,json,numpy as np,soundfile as sf
from multiprocessing import Pool
sys.path.insert(0,'../huruf/scripts')
x,_=sf.read(sys.argv[1]); LEAD=float(sys.argv[2])
def plain(t):
    t=re.sub('[\u064b-\u0652\u0670«»﴿﴾،:.؟!…]','',t).replace('\u0670',''); return t.split()
G=[]
for l in open('data/lines.txt',encoding='utf8').read().strip().splitlines():
    if l[0]=='@': G.append([float(l.split()[1]),float(l.split()[2]),[]]); continue
    t,k,en=l.split('|'); t,_,sp=t.partition('#'); G[-1][2].append((t,k,en,sp or t))
def run(g):
    from score import post,ix
    a,b,ls=g; y=x[int(a*16000):int(b*16000)]; y=y/np.abs(y).max()*.9; L=post(y); hop=(b-a)/len(L); W=[(i,w) for i,l in enumerate(ls) for w in plain(l[3])]; s=[0]; own=[-1]
    for q,(i,w) in enumerate(W):
        for c in w:
            if c in ix: s+=[ix[c],0]; own+=[q,q]
    n=len(s); s=np.array(s); D=np.full(n,-1e9); D[0]=L[0,0]; D[1]=L[0,s[1]]; B=np.zeros((len(L),n),int); ok2=np.zeros(n,bool); ok2[2:]=(s[2:]>0)&(s[2:]!=s[:-2]); J=np.arange(n)
    for T in range(1,len(L)):
        c=np.stack([D,np.r_[-1e9,D[:-1]],np.where(ok2,np.r_[-1e9,-1e9,D[:-2]],-1e9)]); m=c.argmax(0); B[T]=J-m; D=c[m,J]+L[T,s]
    j=n-1 if D[-1]>D[-2] else n-2; p=[]
    for T in range(len(L)-1,-1,-1): p.append(j); j=B[T,j]
    p=p[::-1]; tm=[]
    for q,(i,w) in enumerate(W):
        f=[T for T,j in enumerate(p) if own[j]==q and s[j]]; tm.append((i,a+f[0]*hop+LEAD,a+(f[-1]+1)*hop+LEAD) if f else (i,None,None))
    out=[]
    for i,(t,k,en,sp) in enumerate(ls):
        v=[z[1:] for z in tm if z[0]==i]; w=t.split(); n1,n2=len(v),len(w)
        if n1==n2: q=[z[0] for z in v]
        else: q=[float(np.interp(j/n2*n1,range(n1+1),[z[0] for z in v]+[v[-1][1]])) for j in range(n2)]
        out.append(dict(w=w,at=[round(z,2) for z in q],e=round(v[-1][1],2),k=k,en=en))
    return out
if __name__=='__main__':
    with Pool(4) as P: R=[l for r in P.map(run,G,chunksize=1) for l in r]
    for i,l in enumerate(R): print(i,l['at'][0],l['e'],' '.join(l['w']),l['at'] if '-v' in sys.argv else '')
    json.dump(R,open('src/lines.json','w'),ensure_ascii=False)
