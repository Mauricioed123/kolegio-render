"""Busca parpadeo (z-fighting, moiré) en un video ya renderizado.
Uso: python3 flicker_check.py <video.mp4> <tl_código.json>   (finish.sh lo corre solo al final)
Es un segundo control, sobre el video ya renderizado; el control principal es qc.mjs + qc.py ANTES del render.
Toma 3 cuadros seguidos en 3 momentos de cada escena y cuenta los píxeles que
cambian y vuelven (A≈C, B distinto). Sobre 0,5 % hay que mirar ese momento:
superficies coplanares (separarlas o polygonOffset) o patrones de líneas finas en
mapas (engrosar líneas, anisotropy). Movimiento real (puntos, chispas) también suma:
revisar el cuadro antes de corregir."""
import sys, json, subprocess, numpy as np
from herramientas import ffmpeg
vid, tl = sys.argv[1], json.load(open(sys.argv[2]))
segs = [(s['t0'], s['t1']) for s in tl.get('scenes', tl.get('segs', []))]
for k, (a, b) in enumerate(segs):
    res = []
    for f in (.25, .5, .75):
        t = a + (b - a) * f
        out = subprocess.run([ffmpeg(), '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', vid, '-frames:v', '3', '-vf', 'scale=960:540', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
        fr = np.frombuffer(out, np.uint8).reshape(-1, 540, 960).astype(float)
        if len(fr) < 3: continue
        fl = (np.abs(fr[1] - fr[0]) > 25) & (np.abs(fr[2] - fr[1]) > 25) & (np.abs(fr[2] - fr[0]) < 10)
        res.append(round(fl.mean() * 100, 3))
    print(f'escena {k:2d}  t={a:7.2f}  parpadeo % {res}', '  <-- REVISAR' if res and max(res) > .5 else '')
