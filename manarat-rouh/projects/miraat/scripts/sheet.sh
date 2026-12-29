# contact sheet: bash scripts/sheet.sh <out.jpg> [frames,csv]
F=${2:-$(node -p 'const c=JSON.parse(require("fs").readFileSync("data/timeline.json")).clips;[0,...c.flatMap(x=>[x.at+Math.round(x.len*.35),x.end-14])].join(",")')}
rm -rf out/sheet; IFS=, read -ra A <<< "$F"; for k in 0 1 2; do L=$(for ((i=k;i<${#A[@]};i+=3)); do echo -n "${A[i]},"; done); [ -n "$L" ] && (timeout 110 node scripts/render.mjs stills Main ${L%,} out/sheet 0.4 2>&1 | grep -i error)& done
(timeout 60 node scripts/render.mjs stills Thumb 0 out/sheet 0.8 2>&1 | grep -i error; timeout 60 node scripts/render.mjs stills Cover 0 out/sheet 0.4 2>&1 | grep -i error)& wait
python3 - "$1" <<P
from PIL import Image;import glob,sys
f=sorted(glob.glob('out/sheet/Main*'));W=8;R=-(-len(f)//W);im=Image.new('RGB',(W*300,R*530+530))
for i,x in enumerate(f): im.paste(Image.open(x).resize((294,523)),(i%W*300,i//W*530))
im.paste(Image.open('out/sheet/Cover0000.jpeg').resize((294,523)),(0,R*530)); im.paste(Image.open('out/sheet/Thumb0000.jpeg').resize((924,520)),(300,R*530)); im.save(sys.argv[1]); print(len(f))
P
