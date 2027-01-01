import numpy as np, pyworld as pw, soundfile as sf, re, sys
from scipy.signal import fftconvolve, resample_poly, butter, sosfilt
from scipy.ndimage import gaussian_filter1d as gf
from kokoro_onnx import Kokoro
S='/tmp/claude-0/s/734051696565/scratchpad/'
SR=24000; FP=5.0; BEAT=60/100
K=Kokoro(S+'models/kokoro.onnx',S+'models/voices.bin')
SC=[0,2,4,5,7,9,11]
def semi(d): return 12*(d//7)+SC[d%7]
L={'A':'ˈA','B':'bˈi','C':'sˈi','D':'dˈi','E':'ˈi','F':'ˈɛf','G':'ʤˈi','H':'ˈAʧ','I':'ˈI','J':'ʤˈA','K':'kˈA','L':'ˈɛl','M':'ˈɛm','N':'ˈɛn','O':'ˈO','P':'pʰˈi','Q':'kjˈu','R':'ˈɑɹ','S':'ˈɛs','T':'tˈi','U':'jˈu','V':'vˈi','W':'dˈʌbᵊljˌu','X':'ˈɛks','Y':'wˈI','Z':'zˈi',
'allah':'ɑːlˈɑː','made':'mˈAd','the':'ðə','sky':'skˈI','and':'ˈænd','sea':'sˈi','say':'sˈA','bismillah':'bɪsmɪlˈɑ','start':'stˈɑɹt','again':'əɡˈɛn','alhamdulillah':'ɑlhˌɑmdulɪlˈɑ','me':'mˈi','you':'jˈu','salam':'səlˈɑm','to':'tˈu','your':'jˈɔɹ','family':'fˈæmli','is':'ˈɪz','for':'fˈɔɹ','apple':'ˈæpᵊl','bee':'bˈi','camel':'kˈæmᵊl','date':'dˈAt','tree':'tɹˈi','now':'nˈW','i':'ˈI','know':'nˈO','my':'mˈI','sing':'sˈɪŋ','with':'wˈɪð'}
# word, [(scale degree, beats) per syllable]
def w(*a): return a
LINES=[
 [('A',[(0,1)]),('B',[(0,1)]),('C',[(4,1)]),('D',[(4,1)]),('E',[(5,1)]),('F',[(5,1)]),('G',[(4,2)])],
 [('allah',[(3,1),(3,1)]),('made',[(2,1)]),('the',[(2,1)]),('sky',[(1,1)]),('and',[(1,1)]),('sea',[(0,2)])],
 [('H',[(4,1)]),('I',[(4,1)]),('J',[(3,1)]),('K',[(3,1)]),('L',[(2,1)]),('M',[(2,1)]),('N',[(1,2)])],
 [('say',[(4,1)]),('bismillah',[(4,1),(3,1),(3,1)]),('start',[(2,1)]),('again',[(2,1),(1,2)])],
 [('O',[(0,1)]),('P',[(0,1)]),('Q',[(4,1)]),('R',[(4,1)]),('S',[(5,1)]),('T',[(5,1)]),('U',[(4,2)])],
 [('alhamdulillah',[(3,.5),(3,1),(3,.5),(2,1),(2,1)]),('me',[(1,1)]),('and',[(1,1)]),('you',[(0,2)])],
 [('V',[(4,1)]),('W',[(4,.5),(4,.5),(3,1)]),('X',[(3,1)]),('Y',[(2,1)]),('and',[(2,1)]),('Z',[(1,2)])],
 [('say',[(4,1)]),('salam',[(4,1),(3,1)]),('to',[(3,.5)]),('your',[(3,.5)]),('family',[(2,2),(1,2)])],
 [('A',[(0,1)]),('is',[(0,.5)]),('for',[(0,.5)]),('apple',[(4,1),(4,1)]),('B',[(5,1)]),('is',[(5,.5)]),('for',[(5,.5)]),('bee',[(4,2)])],
 [('C',[(3,1)]),('is',[(3,.5)]),('for',[(3,.5)]),('camel',[(2,1),(2,1)]),('D',[(1,1)]),('is',[(1,.5)]),('for',[(1,.5)]),('date',[(0,1)]),('tree',[(0,1)])],
 [('now',[(0,1)]),('i',[(0,1)]),('know',[(4,1)]),('my',[(4,1)]),('A',[(5,1)]),('B',[(5,1)]),('C',[(4,2)])],
 [('alhamdulillah',[(3,.5),(3,1),(3,.5),(2,1),(2,1)]),('sing',[(1,1)]),('with',[(1,1)]),('me',[(0,2)])],
]
cache={}
import os
BOOST=float(os.environ.get('BOOST','8')); TAG=os.environ.get('TAG','')
for kv in os.environ.get('PH','').split(';'):
    if kv: L.update([kv.split('=')])
EE=set('BCDEGPTZ')|{'sea','bee','me','tree'}; EEL={'family'}; LAH={'allah','bismillah','alhamdulillah','salam'}
def ana(word,voice):
    if (word,voice) in cache: return cache[word,voice]
    a,sr=K.create(L[word],voice=voice,speed=.8,is_phonemes=True,trim=False); a=a.astype(float)
    e=np.abs(a); idx=np.where(e>.015*e.max())[0]; a=a[max(0,idx[0]-240):idx[-1]+480]
    a=a/np.sqrt((a**2).mean())*.1
    f,t=pw.harvest(a,SR,f0_floor=60,f0_ceil=350,frame_period=FP); f=pw.stonemask(a,f,t,SR)
    sp=pw.cheaptrick(a,f,t,SR); ap=pw.d4c(a,f,t,SR)
    # vowel loudness: 250-3000 Hz band
    n=sp.shape[1]; hz=np.linspace(0,SR/2,n); b=(hz>250)&(hz<3000)
    en=gf(10*np.log10(sp[:,b].mean(1)+1e-12),2)
    cache[word,voice]=(f,sp,ap,en); return cache[word,voice]
def nuclei(word,en,f,k):
    """split word at the k-1 deepest plausible dips; return vowel onsets and vowel ends"""
    n=len(en); v=f>0
    act=np.where(v&(en>en.max()-22))[0]; s,e=act[0],act[-1]
    cuts=[]
    if k>1:
        # DP: cuts near even spacing, at energy dips
        import itertools
        ms=8; D=(e-s)/k
        best=np.full((k,n),1e9); bp=np.zeros((k,n),int)
        cost=(en-en.max())/6
        for j in range(1,k):
            for x in range(s+ms*j,e-ms*(k-j)+1):
                if j==1: best[j,x]=cost[x]+((x-s-D)/D)**2*4
                else:
                    ps=np.arange(s+ms*(j-1),x-ms+1); c=best[j-1,ps]+((x-ps-D)/D)**2*4
                    i=c.argmin(); best[j,x]=c[i]+cost[x]; bp[j,x]=ps[i]
        last=best[k-1]+((e-np.arange(n)-D)/D)**2*4; x=int(last.argmin())
        for j in range(k-1,0,-1): cuts.insert(0,x); x=bp[j,x]
    bd=[0]+cuts+[n]; on=[];off=[]
    for i in range(k):
        seg=en[bd[i]:bd[i+1]]; m=seg.max(); g=np.where((seg>m-6)&v[bd[i]:bd[i+1]])[0]
        on.append(bd[i]+int(g[0])); off.append(bd[i]+int(g[-1]))
    return on,off
def sing(word,notes,voice,root,harm=0):
    f,sp,ap,en=ana(word,voice); k=len(notes); on,off=nuclei(word,en,f,k); n=len(f)
    fr=lambda s:int(round(s*1000/FP))
    src=[];pitch=[]; pre=min(on[0],fr(.16)); src+=list(range(on[0]-pre,on[0])); pitch+=[notes[0][0]]*pre
    for i,(d,b) in enumerate(notes):
        tot=fr(b*BEAT); end=on[i+1] if i<k-1 else n
        if i==k-1: tot-=fr((.02 if word=='allah' else .05) if b<1.5 else .18)
        tail=min(end-off[i],int(tot*.45))
        if i==k-1 and word=='allah': tail=0; off[i]=on[i]+int((off[i]-on[i])*.85)
        body=tot-tail
        ew=word in EE and i==0 or (word in EEL and i==k-1)
        a0=on[i]; a1=off[i]; h=0 if word in LAH else min(14,(a1-a0)//3,body//4)
        if ew: # hold the steady close-vowel part, not the glide into it
            q=a0+int((a1-a0)*(.62 if word not in ('allah','bismillah','alhamdulillah') else .5)); z=a0+int((a1-a0)*.9); h=min(6 if word in EE else 14,q-a0)
            src+=list(np.linspace(a0,q,h,endpoint=False))+list(np.linspace(q,z,body-h-4))+list(np.linspace(z,a1,4))
        else: src+=list(np.arange(a0,a0+h))+list(np.linspace(a0+h,a1-h,body-2*h))+list(np.arange(a1-h,a1))
        src+=list(np.linspace(off[i],end-1,tail)) if tail else []
        pitch+=[d]*tot
    src=np.array(src); i0=np.floor(src).astype(int).clip(0,n-1); i1=(i0+1).clip(0,n-1); a=(src-i0)[:,None]
    SP=np.exp((1-a)*np.log(sp[i0]+1e-16)+a*np.log(sp[i1]+1e-16)); AP=((1-a)*ap[i0]+a*ap[i1]).clip(0,1)
    vu=f[np.round(src).astype(int).clip(0,n-1)]>0
    SP=SP*np.where(vu,1,10**((0 if word in 'AEIO' else BOOST)/10))[:,None]
    st=gf(np.array([semi(d-harm) for d in pitch],float),4)
    T=np.arange(len(src))*FP/1000
    tl=np.zeros(len(src)); p=pre
    for d,b in notes:
        q=min(len(src),p+fr(b*BEAT)); tl[p:q]=np.arange(q-p)*FP/1000; p=q
    st+=.22*np.clip((tl-.35)/.3,0,1)*np.sin(2*np.pi*5.2*T)+gf(np.random.default_rng(len(src)).normal(size=len(src)),12)*.25
    F=np.where(vu,root*2**(st/12),0.)
    y=pw.synthesize(F,np.ascontiguousarray(SP),np.ascontiguousarray(AP),SR,FP)
    fd=int((.07 if word=='allah' else .025)*SR); y[-fd:]*=np.linspace(1,0,fd); y[:120]*=np.linspace(0,1,120)
    return y,pre*FP/1000
def line(ln,voice,root,harm=0):
    out=np.zeros(int((8*BEAT+1)*SR)); t=.3
    for wd,ns in ln:
        y,pre=sing(wd,ns,voice,root,harm); y=y/np.sqrt((y**2).mean()+1e-9)*.1
        i=int((t-pre)*SR); out[i:i+len(y)]+=y; t+=sum(b for _,b in ns)*BEAT
    return out
def song(lead,root):
    bar=int(8*BEAT*SR); N=len(LINES); gap=int(2*BEAT*SR)
    tot=np.zeros((2*N*bar+gap+4*SR,2)); marks=[]
    for rep in range(2):
        for i,ln in enumerate(LINES):
            p=rep*(N*bar+gap)+i*bar+SR//2; a=line(ln,lead,root); marks.append((p/SR,i))
            tot[p:p+len(a)]+=a[:,None]
            if rep==1:  # soft second singers, verse 2 only
                for v,h,g,l,r in (('am_michael',2,.2,.9,.4),('am_puck',0,.13,.4,.9)):
                    b=line(ln,v,root,h); d=int(.012*SR) if h else int(.02*SR)
                    tot[p+d:p+d+len(b)]+=g*b[:,None]*[l,r]
    rng=np.random.default_rng(1); n=int(1.1*SR); t=np.arange(n)/SR
    ir=rng.normal(size=(n,2))*np.exp(-t*6.5)[:,None]; ir=sosfilt(butter(2,[250,4500],'band',fs=SR,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
    wet=np.stack([fftconvolve(tot[:,c],ir[:,c])[:len(tot)] for c in (0,1)],1)
    m=sosfilt(butter(2,75,'high',fs=SR,output='sos'),tot+.09*wet,axis=0)
    return m/np.abs(m).max()*.9,marks
if __name__=='__main__':
    import json
    lead=sys.argv[1] if len(sys.argv)>1 else 'am_fenrir'
    dry=[line(l,lead,130.8) for l in LINES]
    for i,d in enumerate(dry): sf.write(f'{S}work/dry{TAG}_{lead}_{i:02d}.wav',d/np.abs(d).max()*.8,SR)
    if len(sys.argv)>2: sys.exit()
    m,mk=song(lead,130.8); sf.write(f'{S}work/song_{lead}.wav',m,SR); json.dump(mk,open(S+'work/marks.json','w')); print(lead,len(m)/SR)
