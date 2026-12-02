"""Genera .txt (diálogo), .srt y .vtt desde la línea de tiempo tl_<código>.json.
Uso: python3 subs.py tl_b13.json B13_terremotos "Ciencias Naturales" "¿Por qué tiembla tanto en Chile?" [carpeta_salida]
Los tiempos de 'subs' ya son absolutos en el video final (incluyen la intro de 2,4 s)."""
import json, os, sys
def ts(t, sep):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h:02d}:{m:02d}:{int(s):02d}{sep}{int(round((s - int(s)) * 1000)) % 1000:03d}"
def run(tlp, base, materia, titulo, out='.'):
    subs = json.load(open(tlp, encoding='utf-8'))['subs']; os.makedirs(out, exist_ok=True)
    paras = {}
    for s in subs: paras.setdefault(s['p'], []).append(s['text'].strip())
    txt = '\n\n'.join(' '.join(v) for k, v in sorted(paras.items()))
    open(f'{out}/{base}.txt', 'w', encoding='utf-8').write(f"{titulo}\n{materia}\n\n{txt}\n")
    srt, vtt = [], ['WEBVTT', '']
    for i, s in enumerate(subs, 1):
        a, b = s['s'], s['e']
        if i < len(subs): b = min(b, subs[i]['s'] - .01)
        srt += [str(i), f"{ts(a, ',')} --> {ts(b, ',')}", s['text'].strip(), '']
        vtt += [f"{ts(a, '.')} --> {ts(b, '.')}", s['text'].strip(), '']
    open(f'{out}/{base}.srt', 'w', encoding='utf-8').write('\n'.join(srt))
    open(f'{out}/{base}.vtt', 'w', encoding='utf-8').write('\n'.join(vtt))
if __name__ == '__main__': run(*sys.argv[1:6])
