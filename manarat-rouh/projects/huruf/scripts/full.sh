# renders both formats, two halves at a time -> seq-Main/, seq-Wide/ (element-0000.jpeg ...)
N=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['total']*30))"); H=$((N/2))
for C in Main Wide; do rm -rf seq-$C seq-$C-b; (COMP=$C node scripts/render.mjs part 0 $((H-1)) seq-$C 2 > out/$C-1.log 2>&1)& (COMP=$C node scripts/render.mjs part $H $((N-1)) seq-$C-b 2 > out/$C-2.log 2>&1)& wait
python3 - $C <<'P'
import os,re,sys,glob
c=sys.argv[1]
for d in (f'seq-{c}',f'seq-{c}-b'):
    for f in glob.glob(d+'/*.jpeg'): n=int(re.findall(r'(\d+)\.jpeg',f)[0]); os.rename(f,f'seq-{c}/f_{n:04d}.jpeg')
print(c,len(os.listdir(f'seq-{c}')))
P
done; echo finished $N
