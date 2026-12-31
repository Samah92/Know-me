# bash scripts/look.sh <frames,csv>  -> out/m.jpg (9:16) and out/w.jpg (16:9)
rm -rf out/m out/w; F=$1; timeout 100 node scripts/render.mjs bundle | tail -1
(timeout 250 node scripts/render.mjs stills Main $F out/m 0.4 2>&1 | grep -iE '^\S*error')& (timeout 250 node scripts/render.mjs stills Wide $F out/w 0.35 2>&1 | grep -iE '^\S*error')& (timeout 200 node scripts/render.mjs stills Cover 0 out/c 0.4 >/dev/null 2>&1;timeout 200 node scripts/render.mjs stills Thumb 0 out/c 0.6 >/dev/null 2>&1)& wait
python3 - <<'P'
from PIL import Image;import glob
a=sorted(glob.glob('out/m/Main*')); n=len(a); im=Image.new('RGB',(7*330,-(-n//7)*587))
for i,x in enumerate(a): im.paste(Image.open(x).resize((324,576)),(i%7*330,i//7*587))
im.save('out/m.jpg'); a=sorted(glob.glob('out/w/Wide*')); R=-(-(n+2)//4); im=Image.new('RGB',(4*560,R*318))
for i,x in enumerate(a): im.paste(Image.open(x).resize((556,313)),(i%4*560,i//4*318))
im.paste(Image.open('out/c/Thumb0000.jpeg').resize((556,313)),(n%4*560,n//4*318)); im.paste(Image.open('out/c/Cover0000.jpeg').resize((176,313)),((n+1)%4*560,(n+1)//4*318)); im.save('out/w.jpg')
P
