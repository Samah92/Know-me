"""How clearly is each target word spoken? CTC likelihood of the right letters against look-alike mistakes (per clip, higher margin = clearer)."""
import sys,glob,json,numpy as np,soundfile as sf,onnxruntime as ort
d=glob.glob('/tmp/claude-0/s/702660521256/scratchpad/models/omni/*/')[0]; tk={}
for l in open(d+'tokens.txt',encoding='utf8'):
    p=l.rstrip('\n').rsplit(' ',1); tk.setdefault(p[0],int(p[1]))
o=ort.SessionOptions(); o.intra_op_num_threads=1; m=ort.InferenceSession(d+'model.int8.onnx',o,providers=['CPUExecutionProvider'])
AR=[c for c in 'ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهويى' if c in tk]; ix={c:i+1 for i,c in enumerate(AR)}; col=[0]+[tk[c] for c in AR]
SW={'ذ':'زدظ','ث':'سفت','ص':'سث','ش':'س','ط':'تد','ض':'دظ','ظ':'ضزذ','ق':'كغء','ح':'هخع','ع':'ءحا','غ':'خجق','س':'صثش','ز':'ذس','خ':'حغ','ه':'حء','ج':'دغ','ت':'طد','د':'ضت','ك':'قت'}
def post(x):
    x=x.astype('float32'); x=(x-x.mean())/np.sqrt(x.var()+1e-7); L=m.run(None,{m.get_inputs()[0].name:x[None]})[0][0][:,col]; L=L-L.max(1,keepdims=True); return L-np.log(np.exp(L).sum(1,keepdims=True))
def ctc(P,w):
    s=[0]
    for c in w: s+=[ix[c],0]
    a=np.full(len(s),-1e9); a[0]=P[0,0]; a[1]=P[0,s[1]]
    for t in range(1,len(P)):
        b=a.copy()
        for j in range(len(s)):
            v=a[j]
            if j: v=np.logaddexp(v,a[j-1])
            if j>1 and s[j] and s[j]!=s[j-2]: v=np.logaddexp(v,a[j-2])
            b[j]=v+P[t,s[j]]
        a=b
    return np.logaddexp(a[-1],a[-2])
def margin(x,w):
    P=post(x); g=ctc(P,w); alt=[(ctc(P,w[:i]+q+w[i+1:]),w[:i]+q+w[i+1:]) for i,c in enumerate(w) for q in SW.get(c,'') if q in ix]; b=max(alt) if alt else (-99,''); free=P.max(1).sum(); return g-b[0],b[1],g-free
