"""Avisos del control de calidad visual y hojas de contactos (después de node qc.mjs <código>).
Uso: python3 qc.py <código>
Revisa, para cualquier tema:
  1. Parpadeo: superficies a la misma profundidad (prueba de orden invertido hecha en qc.mjs).
  2. Legibilidad: cada escena declara su protagonista (ver: { txt: 'la ola', obj: () => malla }).
     Avisa si ocupa menos del 1 % del cuadro (no está, quedó tapado o fuera) o si no destaca de lo que
     tiene detrás. Además, contraste y bordes en tamaño chico: avisa la foto muy por debajo del resto.
  3. Letreros: letreros y carteles 3D superpuestos entre sí, con el subtítulo, el título de paso o el logo,
     o fuera del cuadro.
  4. Números y voz: cifras en pantalla (letreros y carteles 3D) que la voz no dice en esa escena.
Escribe qc_<código>/avisos.txt y qc_<código>/hoja_N.jpg (cuadro al 25/50/75 % con el subtítulo
de ese segundo, lo que la escena debe mostrar y los avisos en rojo). Revisar las hojas en tamaño
chico antes de renderizar."""
import sys, json, re, unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFont

code = sys.argv[1]; D = sys.argv[2] if len(sys.argv) > 2 else f'qc_{code}'
Q = json.load(open(f'{D}/qc.json', encoding='utf-8')); TL = json.load(open(f'tl_{code}.json', encoding='utf-8'))

# ---------- números dichos en español ----------
U = {'cero': 0, 'un': 1, 'uno': 1, 'una': 1, 'dos': 2, 'tres': 3, 'cuatro': 4, 'cinco': 5, 'seis': 6, 'siete': 7, 'ocho': 8, 'nueve': 9, 'diez': 10,
     'once': 11, 'doce': 12, 'trece': 13, 'catorce': 14, 'quince': 15, 'dieciseis': 16, 'diecisiete': 17, 'dieciocho': 18, 'diecinueve': 19,
     'veinte': 20, 'veintiun': 21, 'veintiuno': 21, 'veintiuna': 21, 'veintidos': 22, 'veintitres': 23, 'veinticuatro': 24, 'veinticinco': 25,
     'veintiseis': 26, 'veintisiete': 27, 'veintiocho': 28, 'veintinueve': 29, 'treinta': 30, 'cuarenta': 40, 'cincuenta': 50, 'sesenta': 60,
     'setenta': 70, 'ochenta': 80, 'noventa': 90, 'cien': 100, 'ciento': 100, 'doscientos': 200, 'doscientas': 200, 'trescientos': 300,
     'trescientas': 300, 'cuatrocientos': 400, 'cuatrocientas': 400, 'quinientos': 500, 'quinientas': 500, 'seiscientos': 600,
     'seiscientas': 600, 'setecientos': 700, 'setecientas': 700, 'ochocientos': 800, 'ochocientas': 800, 'novecientos': 900, 'novecientas': 900}
ORD = {'primer': 1, 'primera': 1, 'primero': 1, 'segunda': 2, 'segundo': 2, 'tercera': 3, 'tercer': 3, 'tercero': 3, 'cuarta': 4, 'quinta': 5, 'octava': 8}
def plain(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
def spoken_numbers(text):
    out, cur, tot, on = set(), 0, 0, False
    def flush():
        nonlocal cur, tot, on
        if on: out.add(tot + cur)
        cur, tot, on = 0, 0, False
    for w in re.findall(r"[a-z0-9.,]+", plain(text)):
        if re.fullmatch(r"\d[\d.]*(,\d+)?", w): flush(); out.add(float(w.replace('.', '').replace(',', '.'))); continue
        if w in U: cur += U[w]; on = True
        elif w == 'mil': tot += (cur or 1) * 1000; cur = 0; on = True
        elif w in ('millon', 'millones'): tot = (tot + (cur or 1)) * 1_000_000; cur = 0; on = True
        elif w == 'y' and on and cur >= 30 and cur % 10 == 0: continue
        elif w in ORD: flush(); out.add(ORD[w])
        else: flush()
    flush(); return out
def screen_numbers(texts):
    out = []
    for s in texts:
        for m in re.findall(r"\d[\d.]*(?:,\d+)?", s):
            m = m.rstrip('.')
            v = float(m.replace('.', '').replace(',', '.')) if re.fullmatch(r"\d{1,3}(\.\d{3})+(,\d+)?|\d+(,\d+)?", m) else float(m)
            out.append((m, v))
    return out

# ---------- imágenes ----------
def gray(f, size=None):
    im = Image.open(f).convert('L')
    if size: im = im.resize(size)
    return np.asarray(im, float)
def legibility(f, boxes):
    g = gray(f); m = np.ones_like(g, bool)
    for bx in boxes:  # no contar letreros, subtítulo ni logo: se mide la imagen
        x0, y0, x1, y1 = [int(v) for v in bx['r']]; m[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] = False
    sm = np.asarray(Image.fromarray(g.astype(np.uint8)).resize((480, 270)), float); mm = np.asarray(Image.fromarray(m.astype(np.uint8) * 255).resize((480, 270))) > 127
    gx = np.abs(np.diff(sm, axis=1))[:-1, :]; gy = np.abs(np.diff(sm, axis=0))[:, :-1]; e = np.maximum(gx, gy) > 18
    mk = mm[:-1, :-1]; edges = e[mk].mean() * 100 if mk.any() else 0
    v = sm[mm]; contrast = (np.percentile(v, 95) - np.percentile(v, 5)) if v.size else 0
    return edges, contrast
def inter(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0]); h = min(a[3], b[3]) - max(a[1], b[1]); return max(0, w) * max(0, h)
def area(r): return max(1, (r[2] - r[0]) * (r[3] - r[1]))

subs = TL['subs']; rows = []
nums_video = spoken_numbers(' '.join(s['text'] for s in subs))
def ok_number(txt, v, said, tex):
    if v in said or v in nums_video: return True
    if 13 <= v <= 23 and (v - 12) in said: return True            # 15:00 = las tres de la tarde
    if len(said) >= 2 and min(said) < v < max(said) and any(txt in x for x in tex): return True  # contador en camino
    return False
for sc in Q['scenes']:
    said = ' '.join(s['text'] for s in subs if s['e'] >= sc['t0'] - .5 and s['s'] <= sc['t1'] + .5)
    nums_said = spoken_numbers(said)
    for smp in sc['samples']:
        w = []
        zf = [z for z in sc['zfight'] if abs(z[0] - smp['t']) <= (sc['t1'] - sc['t0']) / 6 + .01]
        if zf: w.append('parpadeo (superficies a la misma profundidad) en ' + ', '.join(f'{z[0]:.1f} s' for z in zf))
        ed, ct = legibility(smp['frames'][0], smp['boxes']); smp['edges'], smp['contrast'] = ed, ct
        bx = smp['boxes']
        for i in range(len(bx)):
            r = bx[i]['r']
            if bx[i]['kind'] != 'logo' and (r[0] < 0 or r[1] < 0 or r[2] > Q.get('W', 1920) or r[3] > Q.get('H', 1080)): w.append(f'fuera de cuadro: "{bx[i]["text"][:30]}"')
            for j in range(i + 1, len(bx)):
                ov = inter(r, bx[j]['r'])
                if ov > .08 * min(area(r), area(bx[j]['r'])): w.append(f'se tapan: "{bx[i]["text"][:24]}" y {bx[j]["kind"]} "{bx[j]["text"][:24]}"')
        texts = [b['text'] for b in bx if b['kind'] in ('letrero', 'título de paso')] + smp['tex']
        texts = [x for x in texts if not re.fullmatch(r'\s*\d{1,2}\s*', x)]   # números sueltos: ejes, esferas de reloj, índices
        for txt, v in screen_numbers(texts):
            if txt.startswith('0') and len(txt) == 2: continue                  # minutos :00
            if not ok_number(txt, v, nums_said, smp['tex']): w.append(f'número en pantalla {txt} que la voz no dice')
        pr = smp.get('prot')
        if pr is None: w.append('escena sin protagonista declarado (ver)')
        elif 'error' in pr: w.append('ver.obj con error: ' + pr['error'][:50])
        elif pr['area'] < 1: w.append(f'el protagonista casi no se ve ({pr["area"]:.1f} % del cuadro)')
        elif pr['contrast'] < 18: w.append(f'el protagonista no destaca de su fondo (diferencia {pr["contrast"]:.0f})')
        smp['warn'] = sorted(set(w))
        rows.append((sc, smp))
# legibilidad relativa: la mitad o menos de la mediana del video
med_e = np.median([s['edges'] for _, s in rows]); med_c = np.median([s['contrast'] for _, s in rows])
for sc, smp in rows:
    if smp['edges'] < .3 * med_e and smp['contrast'] < .4 * med_c: smp['warn'].append(f'poca legibilidad (bordes {smp["edges"]:.1f} / contraste {smp["contrast"]:.0f}; mediana {med_e:.1f} / {med_c:.0f})')

with open(f'{D}/avisos.txt', 'w') as fo:
    n = 0
    for sc, smp in rows:
        if smp['warn']:
            n += 1; line = f"escena {sc['i']:2d}  t={smp['t']:7.2f}  " + ' · '.join(smp['warn']); fo.write(line + '\n'); print(line)
    fo.write(f'{n} momentos con avisos de {len(rows)}\n'); print(f'{n} momentos con avisos de {len(rows)}')

# ---------- hojas de contactos ----------
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except OSError: F = FB = ImageFont.load_default()
VERT = Q.get('H', 1080) > Q.get('W', 1920)
W, H, TXT, COLS, PER = (360, 640, 96, 5, 15) if VERT else (640, 360, 74, 3, 18)
CW = 40 if VERT else 84
for p in range(0, len(rows), PER):
    chunk = rows[p:p + PER]; nr = (len(chunk) + COLS - 1) // COLS
    S = Image.new('RGB', (COLS * W, nr * (H + TXT)), 'white'); d = ImageDraw.Draw(S)
    for k, (sc, smp) in enumerate(chunk):
        x, y = k % COLS * W, k // COLS * (H + TXT)
        S.paste(Image.open(smp['frames'][0]).resize((W, H)), (x, y))
        if smp['warn']: d.rectangle([x, y, x + W - 1, y + H - 1], outline='red', width=6)
        if VERT:
            d.text((x + 6, y + H + 2), f"Esc {sc['i']} · {smp['t']:.1f} s · {sc['ver'] or '(sin ver)'}"[:CW], font=FB, fill='black')
            v = 'Voz: ' + (smp['subtitle'] or '—'); d.text((x + 6, y + H + 22), v[:CW], font=F, fill='#333'); d.text((x + 6, y + H + 40), v[CW:2 * CW], font=F, fill='#333')
            d.text((x + 6, y + H + 62), (' · '.join(smp['warn']) or 'sin avisos')[:CW], font=F, fill='red' if smp['warn'] else '#2a7a2a')
        else:
            d.text((x + 6, y + H + 2), f"Escena {sc['i']} · {smp['t']:.1f} s · debe verse: {sc['ver'] or '(sin declarar)'}"[:78], font=FB, fill='black')
            d.text((x + 6, y + H + 22), ('Voz: ' + (smp['subtitle'] or '—'))[:84], font=F, fill='#333')
            d.text((x + 6, y + H + 42), (' · '.join(smp['warn']) or 'sin avisos')[:84], font=F, fill='red' if smp['warn'] else '#2a7a2a')
    S.save(f'{D}/hoja_{p // PER + 1}.jpg', quality=85)
print('hojas en', D)
