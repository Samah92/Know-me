"""Natural takes (voice-raw/) -> faster narration (public/voice/), same pitch. usage: speed.py [1.15]"""
import sys,glob,os,json,subprocess,soundfile as sf
k=sys.argv[1] if len(sys.argv)>1 else "1.15"; D={}
for p in glob.glob("public/voice/*.wav"): os.remove(p)
for p in sorted(glob.glob("voice-raw/*.wav")):
    o="public/voice/"+os.path.basename(p); subprocess.run(["ffmpeg","-v","error","-y","-i",p,"-af",f"atempo={k}",o],check=True); D[os.path.basename(p)[:-4]]=round(sf.info(o).duration,3)
json.dump(D,open("data/durations.json","w"),indent=1); print(round(sum(D.values()),1))
