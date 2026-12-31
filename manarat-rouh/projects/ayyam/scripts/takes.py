"""takes.py <model.onnx> <n> [ids]: several natural takes of each line -> takes/<id>_<n>.wav"""
import sys,json,wave,os,numpy as np
from piper import PiperVoice,SynthesisConfig
v=PiperVoice.load(sys.argv[1],config_path=sys.argv[1]+".json"); os.makedirs('takes',exist_ok=True); D={}
for k,s in json.load(open('data/narration.json')).items():
    if len(sys.argv)>3 and k not in sys.argv[3]: continue
    for n in range(int(sys.argv[2])):
        b=b"".join(c.audio_int16_bytes for c in v.synthesize(s,syn_config=SynthesisConfig(length_scale=1.06))); x=np.frombuffer(b,np.int16).astype(float); sr=v.config.sample_rate
        i=np.where(abs(x)>350)[0]; x=x[max(0,i[0]-int(.04*sr)):i[-1]+int(.12*sr)]; x*=0.8*32767/abs(x).max()
        w=wave.open(f"takes/{k}_{n}.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.astype(np.int16).tobytes()); w.close(); D[f'{k}{n}']=round(len(x)/sr,2)
print(D)
