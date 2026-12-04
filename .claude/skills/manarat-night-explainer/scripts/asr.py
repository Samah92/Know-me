import sys, soundfile as sf, sherpa_onnx
M=sys.argv[1]; a,sr=sf.read(sys.argv[2],dtype='float32')
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+'/turbo-encoder.int8.onnx',decoder=M+'/turbo-decoder.int8.onnx',tokens=M+'/turbo-tokens.txt',language='ar',task='transcribe',num_threads=4)
cuts=[float(x) for x in sys.argv[3].split(',')]
for s,e in zip(cuts,cuts[1:]):
    st=rec.create_stream(); st.set_option("max_tokens_per_second","20"); st.accept_waveform(sr,a[int(s*sr):int(e*sr)]); rec.decode_stream(st)
    print(f"[{s:.2f}-{e:.2f}] {st.result.text}", flush=True)
