"""Free narration with Piper (ar_JO-kareem-medium). usage: voice.py <model.onnx> <data/narration.json> <public/voice>
Writes <id>.wav (voice only, edges trimmed) and prints durations as JSON to data/durations.json."""
import sys,json,wave,os,numpy as np
from piper import PiperVoice,SynthesisConfig
m,src,out=sys.argv[1:4]; v=PiperVoice.load(m,config_path=m+".json"); D={}
for k,s in json.load(open(src)).items():
    b=b""
    for c in v.synthesize(s,syn_config=SynthesisConfig(length_scale=1.08)): b+=c.audio_int16_bytes; sr=c.sample_rate
    x=np.frombuffer(b,np.int16).astype(float); i=np.where(abs(x)>350)[0]; x=x[max(0,i[0]-int(.04*sr)):i[-1]+int(.12*sr)]
    x*=0.8*32767/abs(x).max(); w=wave.open(f"{out}/{k}.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.astype(np.int16).tobytes()); w.close(); D[k]=round(len(x)/sr,3)
json.dump(D,open(os.path.join(os.path.dirname(src),"durations.json"),"w"),indent=1); print(D, sum(D.values()))
