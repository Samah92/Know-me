# Find where a TikTok/Reels outro starts: last hard scene cut + loud jingle spike after speech.
# usage: python3 find_outro.py clip.mp4   -> prints suggested cut time (s)
import subprocess, sys, re, numpy as np, json
f = sys.argv[1]
dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
st = max(0, dur - 12)
out = subprocess.run(['ffmpeg','-ss',str(st),'-i',f,'-vf',"select='gt(scene,0.3)',showinfo",'-an','-f','null','-'],capture_output=True,text=True).stderr
cuts = [st + float(x) for x in re.findall(r'pts_time:([0-9.]+)', out)]
raw = subprocess.run(['ffmpeg','-v','error','-ss',str(st),'-i',f,'-vn','-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout
a = np.frombuffer(raw, np.float32); hop = 800
rms = np.array([np.sqrt((a[i:i+hop]**2).mean()) for i in range(0, len(a)-hop, hop)])
db = 20*np.log10(rms+1e-9); med = np.median(db[db > -50]) if (db > -50).any() else -30
spikes = [st + i*0.1 for i in range(len(db)) if db[i] > med + 9]
print(json.dumps({'duration': round(dur,2), 'scene_cuts': [round(c,2) for c in cuts], 'loud_spikes': [round(s,2) for s in spikes[:10]]}))
cand = [c for c in cuts if any(abs(s-c) < 0.4 for s in spikes)] or cuts
if cand: print('suggested cut (end speech before):', round(cand[-1]-0.05, 2))
