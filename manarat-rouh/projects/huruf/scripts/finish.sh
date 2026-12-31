# after full.sh: put the corrected opening in, scan both formats for flicker, encode into videos/huruf
O=../../videos/huruf; mkdir -p $O; N=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['total']*30))")
python3 - <<'P'
import glob,re,shutil
for a,b in (('out/fixM','seq-Main'),('out/fixW','seq-Wide')):
    for f in glob.glob(a+'/*.jpeg'): shutil.copy(f,f"{b}/f_{int(re.findall(r'(\d+)[.]jpeg',f)[0]):04d}.jpeg")
P
for C in Main Wide; do echo $C $(ls seq-$C | wc -l) of $N; done
python3 scripts/glitch.py seq-Main & python3 scripts/glitch.py seq-Wide & wait
enc(){ ffmpeg -v error -y -framerate 30 -i seq-$1/f_%04d.jpeg -i public/voice.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t $(python3 -c "print($N/30)") $O/$2; }
enc Main huruf.mp4 & enc Wide huruf-wide.mp4 & wait
cp out/full/Cover0000.jpeg $O/huruf-cover.jpg; cp out/full/Thumb0000.jpeg $O/huruf-thumbnail.jpg
for f in huruf huruf-wide; do ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 $O/$f.mp4; done; ls -la $O
