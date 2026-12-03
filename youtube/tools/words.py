import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8")
a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','s16le','-']),np.int16).astype(np.float32)/32768
segs,_=m.transcribe(a,language="en",beam_size=5,word_timestamps=True)
out=[{"start":s.start,"end":s.end,"text":s.text.strip(),"words":[{"w":w.word,"s":w.start,"e":w.end} for w in s.words]} for s in segs]
json.dump(out,open(sys.argv[2],"w"),indent=1); print(len(out),"segments, end",round(out[-1]["end"],1))
