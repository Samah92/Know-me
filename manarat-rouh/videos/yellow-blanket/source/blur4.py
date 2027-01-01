import cv2,numpy as np,subprocess
c=cv2.VideoCapture('c/04.mp4');F=[]
while 1:
    ok,f=c.read()
    if not ok:break
    F.append(f)
ref=F[72];S=cv2.SIFT_create(3000);m=np.zeros(ref.shape[:2],np.uint8);m[585:712,440:862]=255
k0,d0=S.detectAndCompute(cv2.cvtColor(ref,7),m);B=cv2.BFMatcher()
box=np.float32([[578,646],[724,646],[724,694],[578,694]])[:,None]
p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1280x720 -r 24 -i - -c:v libx264 -crf 10 -preset fast p/04fix.mp4',shell=True,stdin=subprocess.PIPE)
bad=[];Ms=[]
for i,f in enumerate(F):
    k,d=S.detectAndCompute(cv2.cvtColor(f,7),None)
    g=[a for a,b in B.knnMatch(d0,d,k=2) if a.distance<.75*b.distance]
    M=None
    if len(g)>=8:
        M,inl=cv2.estimateAffinePartial2D(np.float32([k0[a.queryIdx].pt for a in g]),np.float32([k[a.trainIdx].pt for a in g]),ransacReprojThreshold=4)
        if M is not None and inl.sum()<8:M=None
    if M is None:bad.append(i)
    Ms.append(M)
for i,f in enumerate(F):
    M=Ms[i]
    if M is None:
        j=min((j for j in range(len(F)) if Ms[j] is not None),key=lambda j:abs(j-i));M=Ms[j]
    q=cv2.transform(box,M);mk=np.zeros(f.shape[:2],np.float32);cv2.fillConvexPoly(mk,q.astype(int),1.);mk=cv2.GaussianBlur(mk,(0,0),3)[...,None]
    b=cv2.GaussianBlur(f,(0,0),9);p.stdin.write((f*(1-mk)+b*mk).astype(np.uint8).tobytes())
p.stdin.close();p.wait();print(len(F),'untracked',bad)
