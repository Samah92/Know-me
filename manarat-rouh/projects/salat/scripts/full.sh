# bash scripts/full.sh -> ../../videos/salat/{salat.mp4,salat-cover.jpg,salat-youtube-thumbnail.jpg}
O=../../videos/salat; N=627; H=313; rm -rf out/a out/b seq; mkdir -p seq $O
node scripts/render.mjs part 0 $H out/a 2 > out/a.log 2>&1 & P1=$!; node scripts/render.mjs part $((H+1)) $((N-1)) out/b 2 > out/b.log 2>&1 & P2=$!; wait $P1 $P2; cat out/a.log out/b.log | grep -i error
python3 - <<'P'
import glob,re,shutil
for d in 'ab':
    for f in glob.glob(f'out/{d}/*.jpeg'): shutil.move(f,'seq/f_%04d.jpeg'%int(re.findall(r'(\d+)\.jpeg',f)[0]))
print(len(glob.glob('seq/*')),'frames')
P
(node scripts/render.mjs stills Cover 0 out/k 1 >/dev/null; cp out/k/Cover0000.jpeg $O/salat-cover.jpg)& (node scripts/render.mjs stills Thumb 0 out/k 1 >/dev/null; cp out/k/Thumb0000.jpeg $O/salat-youtube-thumbnail.jpg)& wait
ffmpeg -v error -y -framerate 30 -i seq/f_%04d.jpeg -i public/voice.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O/salat.mp4
