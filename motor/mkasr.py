import sys, subprocess, tl_build
for c in sys.argv[1:]:
    s, d = tl_build.speech_segments(f'{c}.wav'); s = [x for x in s if x[1]-x[0] >= .3]
    open(f'segs_{c}.txt','w').write(' '.join(f'{a:.2f} {b:.2f}' for a,b in s))
    out = subprocess.run(['python3','/home/claude/kit/kit/asr/seg.py',f'{c}.wav']+[f'{v:.2f}' for ab in s for v in ab],capture_output=True,text=True).stdout
    open(f'asr_{c}.txt','w').write(out); print(c, len(s), 'segs')
