import sys, subprocess
sys.path.insert(0, '.')
import tl_build
from autotl import auto, script_of
c = 'm10'
s, d = tl_build.speech_segments(f'{c}.wav'); s = [x for x in s if x[1]-x[0] >= .36]
import os
if os.path.exists(f'asr_{c}.txt'): out=open(f'asr_{c}.txt').read()
else: out = subprocess.run([sys.executable, '-I', '../asr/seg_local.py', f'{c}.wav'] + [f'{v:.2f}' for ab in s for v in ab], capture_output=True, text=True).stdout
open(f'asr_{c}.txt', 'w').write(out); print(len(s), 'segs')
ST = ["¿De dónde salió", "La respuesta estaba", "Ese terremoto no solo", "Imagina una tina", "En Chiloé,", "Unas quince horas", "En Hilo, las sirenas", "Entonces, ¿cómo cruzó", "En medio del océano,", "Ahora, el giro:", "Después de 1960,", "Y en Chile aprendimos", "Te dejo una pregunta:", "El mar no olvida"]
auto(c, f'{c}.wav', script_of('textos_videos_media_v8.txt', 'M10'), ST, min_seg=.36)

import json
tl = json.load(open(f'tl_{c}.json')); sc = tl['scenes']
gi = 10
splits = [157.35 + tl['voiceOffset'] - .25, 170.5 + tl['voiceOffset'] - .25]
a, b = sc[gi]['t0'], sc[gi]['t1']
new = [{'t0': a, 't1': splits[0]}, {'t0': splits[0], 't1': splits[1]}, {'t0': splits[1], 't1': b}]
sc = sc[:gi] + new + sc[gi+1:]
for i, x in enumerate(sc): x['i'] = i
tl['scenes'] = sc; json.dump(tl, open(f'tl_{c}.json', 'w'), ensure_ascii=False, indent=1)
print(len(sc), [round(x['t1']-x['t0'],1) for x in sc], tl['total'])
