# contact sheet of every scene (question + answer): bash scripts/sheet.sh <out.jpg>
F=($(node -p 'const t=JSON.parse(require("fs").readFileSync("data/timeline.json")).rounds;[0,20,...t.flatMap(r=>[r.count+40,Math.min(r.end-12,r.reveal+45)]),t[4].end+75,t[8].end+75,t[9].aAt+60,t[9].end-20].join(" ")'))
rm -rf out/sheet; N=${#F[@]}; for k in 0 1 2; do L=$(for ((i=k;i<N;i+=3)); do echo -n "${F[i]},"; done); (timeout 110 node scripts/render.mjs stills Main ${L%,} out/sheet 0.4 >/dev/null 2>&1)& done
(timeout 60 node scripts/render.mjs stills Thumb 0 out/sheet 0.8 >/dev/null 2>&1; timeout 60 node scripts/render.mjs stills Cover 0 out/sheet 0.4 >/dev/null 2>&1)& wait
python3 - "$1" <<P
from PIL import Image;import glob,sys
f=sorted(glob.glob('out/sheet/Main*'));W=8;R=-(-len(f)//W);im=Image.new('RGB',(W*300,R*530+530))
for i,x in enumerate(f): im.paste(Image.open(x).resize((294,523)),(i%W*300,i//W*530))
im.paste(Image.open('out/sheet/Cover0000.jpeg').resize((294,523)),(0,R*530)); im.paste(Image.open('out/sheet/Thumb0000.jpeg').resize((924,520)),(300,R*530)); im.save(sys.argv[1]); print(len(f))
P
