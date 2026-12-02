import sherpa_onnx, soundfile as sf, numpy as np, sys
import os
d=os.environ.get('WHISPER_DIR','/home/claude/asr/sherpa-onnx-whisper-base/').rstrip('/' + chr(92)) + '/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'base-encoder.int8.onnx',decoder=d+'base-decoder.int8.onnx',tokens=d+'base-tokens.txt',language='es',task='transcribe')
a,sr=sf.read(sys.argv[1],dtype='float32',always_2d=True);a=a.mean(1)
if sr!=16000:
    import scipy.signal as ss; a=ss.resample_poly(a,16000,sr).astype(np.float32); sr=16000
segs=[float(x) for x in sys.argv[2:]]
for s,e in zip(segs[::2],segs[1::2]):
    st=rec.create_stream();st.accept_waveform(sr,a[int(s*sr):int(e*sr)]);rec.decode_stream(st);print(f"{s:6.2f}-{e:6.2f} {st.result.text}")
