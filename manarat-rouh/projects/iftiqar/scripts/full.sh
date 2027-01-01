# bash scripts/full.sh : renders the film in two halves at once -> seq/f_0000.jpeg ...
N=5376; H=2687; rm -rf out/a out/b; mkdir -p seq
node scripts/render.mjs part 0 $H out/a 2 > out/a.log 2>&1 & P1=$!; node scripts/render.mjs part $((H+1)) $((N-1)) out/b 2 > out/b.log 2>&1 & P2=$!; wait $P1 $P2; grep -hi 'error' out/a.log out/b.log
python3 - <<'P'
import glob,re,shutil
for d in 'ab':
    for f in glob.glob(f'out/{d}/*.jpeg'): shutil.move(f,'seq/f_%04d.jpeg'%int(re.findall(r'(\d+)\.jpeg',f)[0]))
print(len(glob.glob('seq/*')),'frames')
P
