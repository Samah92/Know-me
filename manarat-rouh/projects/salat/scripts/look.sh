# bash scripts/look.sh <frames,csv> [scale] -> out/m.jpg, out/c.jpg
rm -rf out/m out/c; timeout 100 node scripts/render.mjs bundle | tail -1; IFS=, read -ra F <<< "$1"; n=${#F[@]}; h=$(((n+1)/2)); A=$(IFS=,; echo "${F[*]:0:h}"); B=$(IFS=,; echo "${F[*]:h}")
(timeout 250 node scripts/render.mjs stills Main $A out/m ${2:-0.4} 2>&1 | grep -iE 'error' | head -5)& (timeout 250 node scripts/render.mjs stills Main $B out/m ${2:-0.4} 2>&1 | grep -iE 'error' | head -5)& (timeout 100 node scripts/render.mjs stills Cover 0 out/c 0.4 >/dev/null 2>&1; timeout 100 node scripts/render.mjs stills Thumb 0 out/c 0.6 >/dev/null 2>&1)& wait
python3 - <<'P'
from PIL import Image;import glob
a=sorted(glob.glob('out/m/*.jpeg')); c=6; im=Image.new('RGB',(c*400,-(-len(a)//c)*706))
for i,x in enumerate(a): im.paste(Image.open(x).resize((396,704)),(i%c*400,i//c*706))
im.save('out/m.jpg'); im=Image.new('RGB',(1240,704)); im.paste(Image.open('out/c/Cover0000.jpeg').resize((396,704)),(0,0)); im.paste(Image.open('out/c/Thumb0000.jpeg').resize((832,468)),(404,0)); im.save('out/c.jpg')
P
