# bash scripts/finish.sh : after full.sh -> cover, thumbnail and the mp4 in ../../videos/iftiqar
[ -f public/voice.wav ] || ffmpeg -v error -i data/voice.flac public/voice.wav   # the repo keeps the voice as lossless flac
O=../../videos/iftiqar; mkdir -p $O
(node scripts/render.mjs stills Cover 0 out/k 1 >/dev/null; cp out/k/Cover0000.jpeg $O/iftiqar-cover.jpg)& (node scripts/render.mjs stills Thumb 0 out/k 1 >/dev/null; cp out/k/Thumb0000.jpeg $O/iftiqar-youtube-thumbnail.jpg)& python3 scripts/glitch.py seq & wait
ffmpeg -v error -y -framerate 30 -i seq/f_%04d.jpeg -i public/voice.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O/iftiqar.mp4; ls -la $O
