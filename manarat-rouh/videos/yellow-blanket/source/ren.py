import subprocess,os
from concurrent.futures import ThreadPoolExecutor as T
D=[9.5,6,6,5.5,6,6,7,5.2,5.5,7.9,8.9,7,9]
X=[0,130,240,120,150,160,200,0,160,160,140,160,160]
C={0:('cq',)}
def sc(a):
    k,i=a;n=f'{i+1:02d}';d=D[i];inp=['-i',f'p/s{n}.mp4','-loop','1','-i',f'o/{k}{n}h.png'];cards=[]
    for t in 'cq':
        if os.path.exists(f'o/{k}{n}{t}.png'):cards.append(t)
    for t in cards:inp+=['-loop','1','-i',f'o/{k}{n}{t}.png']
    if k=='L':
        cr='crop=600:337:130:130,' if i==7 else ''
        f=f'[0:v]{cr}scale=1920:1080:flags=lanczos,unsharp=5:5:0.5,tpad=stop_mode=clone:stop_duration=1[b];[b][1:v]overlay=0:0[v0]'
    else:
        cr='crop=560:420:130:100' if i==7 else f'crop=960:720:{X[i]}:0'
        f=f'[0:v]{cr},scale=1080:810:flags=lanczos,unsharp=5:5:0.3,tpad=stop_mode=clone:stop_duration=1[b];[1:v][b]overlay=0:300[v0]'
    for j,t in enumerate(cards):
        s,e=(0.1 if i==0 and t=='c' else 0.6),d+1
        if len(cards)==2:s,e=(0.1,4.6) if t=='c' else (4.8,d+1)
        f+=f';[{j+2}:v]format=rgba,fade=in:st={s}:d=0.4:alpha=1,fade=out:st={e}:d=0.3:alpha=1[t{j}];[v{j}][t{j}]overlay=0:0[v{j+1}]'
    f+=f';[v{len(cards)}]fps=24,format=yuv420p[o]'
    subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',f,'-map','[o]','-t',str(d),'-r','24','-c:v','libx264','-crf','12','-preset','veryfast',f'r/{k}{n}.mp4'],check=True)
with T(4) as t:list(t.map(sc,[(k,i) for i in range(13) for k in 'LV']))
st=[0]
for d in D[:-1]:st.append(st[-1]+d-.5)
tot=st[-1]+D[-1];print('total',tot)
def join(k):
    inp=sum([['-i',f'r/{k}{i+1:02d}.mp4'] for i in range(13)],[]);f='';p='[0:v]'
    for i in range(1,13):f+=f'{p}[{i}:v]xfade=duration=0.5:offset={st[i]:.3f}[x{i}];';p=f'[x{i}]'
    f+=f'{p}fade=out:st={tot-.8}:d=0.8[o]'
    subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',f,'-map','[o]','-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p',f'r/{k}.mp4'],check=True)
def audio(_):
    src=[11,2,10,4,5,6,7,9,10,10,11,12,12];mean={2:-43.8,4:-31.4,5:-43.1,6:-36.2,7:-45.6,9:-43.4,10:-48.5,11:-38.5,12:-34.7}
    for name,tgt in (('voice',-39),('novoice',-31)):
        inp=[];f=''
        for i in range(13):
            s=src[i];ss,ln=(1,6.9)
            if i==4:ss,ln=2.3,4.1
            r=max(.5,min(1,ln/D[i]));inp+=['-ss',str(ss),'-t',str(ln),'-i',f'c/{s:02d}.mp4']
            f+=f'[{i}:a]aresample=48000,atempo={r},highpass=f=90,volume={tgt-mean[s]}dB,alimiter=limit={0.09 if name=="voice" else .25}:level=0,apad,atrim=0:{D[i]},afade=in:d=.5,afade=out:st={D[i]-.5}:d=.5,adelay={int(st[i]*1000)}:all=1[a{i}];'
        mix=''.join(f'[a{i}]' for i in range(13));n=13
        if name=='voice':
            for i in range(13):
                inp+=['-i',f't/{i+1:02d}.wav'];dl=int((st[i]+(.3 if i==0 else .8))*1000)
                f+=f'[{13+i}:a]aresample=48000,aformat=channel_layouts=stereo,volume=2dB,adelay={dl}:all=1[w{i}];';mix+=f'[w{i}]'
            n=26
        f+=f'{mix}amix=inputs={n}:normalize=0:duration=longest,apad,atrim=0:{tot},afade=out:st={tot-1.2}:d=1.2,'+('loudnorm=I=-16:TP=-1.5:LRA=11,' if name=='voice' else 'alimiter=limit=.7:level=0,')+'aresample=48000[o]'
        subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',f,'-map','[o]','-c:a','aac','-b:a','192k',f'r/{name}.m4a'],check=True)
with T(3) as t:[x.result() for x in (t.submit(join,'L'),t.submit(join,'V'),t.submit(audio,0))]
