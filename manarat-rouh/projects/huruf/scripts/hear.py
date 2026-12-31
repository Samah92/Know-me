"""hear.py <model prefix> <files>: transcribe takes"""
import sys,soundfile as sf,sherpa_onnx as so
from scipy.signal import resample_poly
m=sys.argv[1]; r=so.OfflineRecognizer.from_whisper(encoder=m+'encoder.int8.onnx',decoder=m+'decoder.int8.onnx',tokens=m+'tokens.txt',language='ar',num_threads=2)
for f in sys.argv[2:]:
    x,sr=sf.read(f,dtype='float32'); x=resample_poly(x,320,441) if sr==22050 else x; t=r.create_stream(); t.accept_waveform(16000,x.astype('float32')); r.decode_stream(t); print(f[6:-4],t.result.text,flush=True)
