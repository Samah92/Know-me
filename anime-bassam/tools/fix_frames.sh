#!/usr/bin/env bash
# Find frames that differ sharply from both neighbours (garbled WebGL captures), re-render them alone,
# and splice them back into out/bassam.mp4. Shot cuts change only one step, so they are not touched.
set -e
cd "$(dirname "$0")/.."
bad=$(ffmpeg -i out/bassam.mp4 -vf "signalstats,metadata=print:key=lavfi.signalstats.YDIF" -f null - 2>&1 \
  | grep -o 'YDIF=[0-9.]*' | cut -d= -f2 | awk '{d[NR-1]=$1} END{for(i=1;i<NR-1;i++) if(d[i]>25 && d[i+1]>25) printf "%s%d", (n++?",":""), i}')
echo "bad frames: ${bad:-none}"
[ -z "$bad" ] && exit 0
node render.mjs frames "$bad"
inputs=""; chain="[0:v]"; i=1; filt=""
for f in ${bad//,/ }; do
  inputs="$inputs -i out/frame-$f.png"
  filt="$filt${chain}[$i:v]overlay=enable='eq(n\,$f)'[v$i];"; chain="[v$i]"; i=$((i+1))
done
ffmpeg -v error -y -i out/bassam.mp4 $inputs -filter_complex "${filt%;}" -map "$chain" -map 0:a -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart out/bassam-fixed.mp4
mv out/bassam-fixed.mp4 out/bassam.mp4
