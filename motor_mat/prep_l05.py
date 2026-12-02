"""Prepara el material real de L05 (sismos) para las escenas propias de extra_l05.js.
Uso: python prep_l05.py
Fotos -> mat_l05/<nombre>.jpg ; clips -> mat_l05/<nombre>_<ini>/f_0001.jpg... (30 fps)
Escribe mat_l05/material.json con el mismo formato que lista_previa.py (archivos por ruta) y además
'cortos' (nombre corto -> ruta) para usarlos desde extra_l05.js."""
import json, os, re, shutil, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from herramientas import AQUI, ffmpeg, tamano, plan as leer_plan, ruta_material, asegurar_utf8
asegurar_utf8()
code = 'l05'
PL = leer_plan(code); MAT = ruta_material(PL); OUT = os.path.join(AQUI, f'mat_{code}'); os.makedirs(OUT, exist_ok=True)
FF = ffmpeg()
CRED = {c['archivo'].replace('\\', '/'): c for c in json.load(open(os.path.join(MAT, 'creditos.json'), encoding='utf-8'))}

FOTOS = {
    'lax': 'imagenes/22_openverse_de880356-6ec8-4ef2-9143-4483f74841c1.jpg',
    'adak': 'imagenes/03_wikimedia_37747518.jpg',
    'okmok': 'imagenes/04_nasa_PIA03511.jpg',
    'umnak': 'imagenes/24_nasa_PIA03509.jpg',
    'selva': 'imagenes/05_pixabay_1865639.jpg',
    'aguaazul': 'imagenes/06_pixabay_1359494.jpg',
    'palenque': 'imagenes/27_openverse_796596ba-43b5-45bd-b7b9-39e2cb3c72c4.jpg',
    'cdmx1': 'imagenes/07_openverse_0982ba2b-77b6-409f-84fb-28eea9972023.jpg',
    'cdmx2': 'imagenes/28_wikimedia_32182898.jpg',
    'sismografo': 'imagenes/09_wikimedia_31828444.jpg',
    'hudson': 'imagenes/13_openverse_d4b18268-6edf-42c9-ba47-2ea6e9dbe66a.jpg',
    'gelatina': 'imagenes/19_openverse_37efdfb0-238b-47f3-b7d2-d99b8985c57e.jpg',
    'tsunami': 'imagenes/21_wikimedia_100651872.jpg',
}
CLIPS = {
    'pasillo': ('clips/01_pixabay_3593.mp4', 0, 20),
    'tuxtla': ('clips/07_pixabay_63445.mp4', 0, 16),
    'colombia': ('clips/15_pixabay_16011.mp4', 0, 18),
    'panama': ('clips/14_pixabay_144407.mp4', 0, 10),
}

def etiqueta(arch, tipo):
    c = CRED.get(arch)
    if not c: return ''
    autor = (c.get('autor') or '').strip(); fuente = (c.get('fuente') or '').strip()
    m = re.search(r'\s*\(v[ií]a ([^)]+)\)', autor)
    if m: fuente = m.group(1).strip().capitalize(); autor = autor[:m.start()].strip()
    if len(autor) > 38: autor = autor[:36].rstrip() + '…'
    pref = 'Video' if tipo == 'clip' else 'Foto'
    return f'{pref}: {autor} · {fuente}' if autor and autor.lower() != fuente.lower() else f'{pref}: {fuente}'

archivos, cortos = {}, {}
for k, a in FOTOS.items():
    src = os.path.join(MAT, a); dst = os.path.join(OUT, k + '.jpg')
    if not (os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)):
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', src, '-vf', "scale='min(2560,iw)':-2:flags=lanczos,format=yuvj420p", '-frames:v', '1', '-q:v', '2', dst], check=True)
    w, h = tamano(dst)
    archivos[a] = {'url': f'mat_{code}/{k}.jpg', 'ancho': w, 'alto': h, 'etiqueta': etiqueta(a, 'foto'), 'tipo': 'foto'}; cortos[k] = a
    print('foto', k, w, h)
for k, (a, ini, largo) in CLIPS.items():
    src = os.path.join(MAT, a); d = os.path.join(OUT, k)
    if not os.path.isdir(d) or not os.listdir(d):
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', str(ini), '-t', str(largo), '-i', src, '-an', '-vf',
                        "fps=30,scale='min(1920,iw)':-2:flags=lanczos,format=yuvj420p", '-q:v', '3', os.path.join(d, 'f_%04d.jpg')], check=True)
    n = len([f for f in os.listdir(d) if f.endswith('.jpg')]); w, h = tamano(os.path.join(d, 'f_0001.jpg'))
    archivos[a] = {'carpeta': f'mat_{code}/{k}', 'n': n, 'fps': 30, 'ancho': w, 'alto': h, 'etiqueta': etiqueta(a, 'clip'), 'tipo': 'clip', 'segundos': round(n / 30, 2)}; cortos[k] = a
    print('clip', k, n, w, h)
json.dump({'archivos': archivos, 'cortos': cortos}, open(os.path.join(OUT, 'material.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# datos: sismos del año (USGS, M4,5+) y los 55 mayores del 28-11-2026, en formato compacto para el navegador
import csv
def leer(f):
    return [r for r in csv.DictReader(open(os.path.join(AQUI, 'datos_l05', f), encoding='utf-8'))]
ano = [[round(float(r['longitude']), 2), round(float(r['latitude']), 2), round(float(r['mag']), 1)] for r in leer('sismos_ano.csv')]
dia = sorted(leer('sismos_28nov.csv'), key=lambda r: -float(r['mag']))[:55]
dia = [[round(float(r['longitude']), 2), round(float(r['latitude']), 2), round(float(r['mag']), 1)] for r in dia]
# bordes de placas (PB2002): líneas simplificadas
B = json.load(open(os.path.join(AQUI, 'datos_l05', 'PB2002_boundaries.json'), encoding='utf-8'))
bordes = []
for f in B['features']:
    g = f['geometry']; lines = [g['coordinates']] if g['type'] == 'LineString' else g['coordinates']
    for ln in lines: bordes.append({'n': f['properties'].get('Name', ''), 'p': [[round(x, 2), round(y, 2)] for x, y in ln[::2] + [ln[-1]]]})
P = json.load(open(os.path.join(AQUI, 'datos_l05', 'PB2002_plates.json'), encoding='utf-8'))
placas = []
for f in P['features']:
    g = f['geometry']; polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    placas.append({'c': f['properties']['Code'], 'n': f['properties']['PlateName'], 'p': [[[[round(x, 2), round(y, 2)] for x, y in ring[::2]] for ring in poly] for poly in polys]})
json.dump({'ano': ano, 'dia': dia, 'bordes': bordes, 'placas': placas}, open(os.path.join(OUT, 'datos.json'), 'w', encoding='utf-8'), separators=(',', ':'))
print('datos:', len(ano), 'sismos del año,', len(dia), 'del día,', len(bordes), 'bordes,', len(placas), 'placas')

# estaciones sismológicas en América (IRIS FDSN): activas a mediados de 1990 y de 2026
def estaciones(f):
    vistos, out = set(), []
    for ln in open(os.path.join(AQUI, 'datos_l05', f), encoding='utf-8', errors='replace'):
        if ln.startswith('#'): continue
        p = ln.split('|')
        if len(p) < 4: continue
        try: la, lo = round(float(p[2]), 1), round(float(p[3]), 1)
        except ValueError: continue
        if (lo, la) not in vistos: vistos.add((lo, la)); out.append([lo, la])
    return out
D = json.load(open(os.path.join(OUT, 'datos.json'), encoding='utf-8'))
D['est1990'] = estaciones('est_1990.txt'); D['esthoy'] = estaciones('est_hoy.txt')
json.dump(D, open(os.path.join(OUT, 'datos.json'), 'w', encoding='utf-8'), separators=(',', ':'))
print('estaciones:', len(D['est1990']), 'en 1990,', len(D['esthoy']), 'hoy')
