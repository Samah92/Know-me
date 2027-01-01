"""Word start/end times by forced alignment (letter-level listener + Viterbi) -> src/words.json"""
import sys,json,numpy as np,soundfile as sf; sys.path.insert(0,'../huruf/scripts')
from score import post,ix
from scipy.signal import resample_poly
x,sr=sf.read('public/voice.wav'); x=resample_poly(x,160,441)
P=[('a',.25,1.25,'صلوا على النبي'),('b',1.15,2.9,'الصلاة على النبي أصلا من الإيه'),('c',2.95,6.0,'إذا تكفى همك مش كده'),('d',6.4,10.45,'فهو أصلا من الأذكار التي تذهب بالهموم'),('e',10.35,12.5,'الصلاة على النبي عليه الصلاة والسلام'),('f',12.8,16.2,'وإحنا في يوم جمعة من سننه الإكثار من الصلاة عليه'),('g',16.2,17.3,'صلى الله عليه وسلم')]
out={}
for k,a,b,t in P:
    L=post(x[int(a*16000):int(b*16000)]); hop=(b-a)/len(L); W=t.split(); s=[0]; own=[-1]
    for i,w in enumerate(W):
        for c in w: s+=[ix[c],0]; own+=[i,i]
    n=len(s); D=np.full((len(L),n),-1e9); B=np.zeros((len(L),n),int); D[0,0]=L[0,0]; D[0,1]=L[0,s[1]]
    for T in range(1,len(L)):
        for j in range(n):
            c=[(D[T-1,j],j)]+([(D[T-1,j-1],j-1)] if j else [])+([(D[T-1,j-2],j-2)] if j>1 and s[j] and s[j]!=s[j-2] else []); v,B[T,j]=max(c); D[T,j]=v+L[T,s[j]]
    j=n-1 if D[-1,n-1]>D[-1,n-2] else n-2; path=[]
    for T in range(len(L)-1,-1,-1): path.append(j); j=B[T,j]
    path=path[::-1]; r=[]
    for i,w in enumerate(W):
        f=[T for T,j in enumerate(path) if own[j]==i and s[j]]; r.append([w,round(a+f[0]*hop,2),round(a+(f[-1]+1)*hop,2)])
    out[k]=r; print(k,r)
json.dump(out,open('src/words.json','w'),ensure_ascii=False)
