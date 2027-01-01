import soundfile as sf,numpy as np,glob,sherpa_onnx
from kokoro_onnx import Kokoro
k=Kokoro('m/kokoro-v1.0.onnx','m/voices-v1.0.bin')
P={'ALH':'ˌælhæmdʊlˈɪlɑː','BIS':'bɪsmˈɪlɑː','ALLAH':'əlˈɑː','FAJR':'fˈæʤəɹ','ASR':'ˈɑsəɹ','DUA':'dʊˈɑː','NOOR':'nˈʊɹ','QURAN':'kʊɹˈɑːn'}
L=["Before the sun. Before the noise. Her day begins with ALH.",
"She covers her girls first. Remember this blanket.",
"NOOR is seven. Nobody called her. She simply came, and stood beside her mother.",
"Then, a quiet moment with the book of ALLAH.",
"Breakfast begins with BIS.",
"On the way to school, they make DUA, for knowledge that helps people.",
"Her hands are busy. But her heart is at rest.",
"When she cooks, she cooks a little more. The neighbour has a share.",
"At FAJR, two stood in prayer. By ASR, there are three.",
"And she asks ALLAH for what matters most.",
"For a tired body, something better than a servant.",
"This morning, she covered them. Tonight, they remembered.",
"Two girls. One ordinary day. And a promise."]
d='m/sherpa-onnx-whisper-base.en/base.en-'
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',num_threads=2)
import re
for i,t in enumerate(L,1):
    parts=re.split(r'([A-Z]{3,})',t)
    ph=''.join(P[p] if p in P else ( (' ' if p[:1]==' ' else '')+k.tokenizer.phonemize(p,'en-us').strip()+(' ' if p[-1:]==' ' else '') if re.search('[a-z]',p) else p) for p in parts)
    a,sr=k.create(ph,voice='af_heart',speed=0.9,is_phonemes=True)
    sf.write(f't/{i:02d}.wav',a,sr)
    s=R.create_stream();s.accept_waveform(sr,a);R.decode_stream(s)
    print(i,round(len(a)/sr,2),ph,'|',s.result.text)
