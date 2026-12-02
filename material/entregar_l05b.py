"""Entrega de L05 versión 2 (bloque regrabado con "catorce") (escenas propias): .txt (diálogo + créditos completos), .srt, .vtt, copia del .mp4 y zip.
Igual que entregar.py del kit, pero los créditos salen de la lista de material usado por extra_l05.js
(las escenas propias nombran el material con nombres cortos) y suma datos y música.
Uso: python entregar_l05.py "<carpeta de salida>" [video.mp4]"""
import json, os, re, shutil, sys, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from herramientas import AQUI, plan, ruta_material, asegurar_utf8
asegurar_utf8()
import subs
out = os.path.normpath(os.path.join(os.getcwd(), sys.argv[1])); os.makedirs(out, exist_ok=True)
vid = sys.argv[2] if len(sys.argv) > 2 else os.path.join(AQUI, 'l05b_final.mp4')
base = 'L05_sismos_v2'; code = 'l05b'
PL = plan(code); MAT = ruta_material(PL)
subs.run(os.path.join(AQUI, f'tl_{code}.json'), base, PL.get('materia', ''), PL.get('titulo', ''), out)
M = json.load(open(os.path.join(AQUI, 'mat_l05', 'material.json'), encoding='utf-8'))
cred = {c['archivo'].replace('\\', '/'): c for c in json.load(open(os.path.join(MAT, 'creditos.json'), encoding='utf-8'))}
usados = ['lax', 'pasillo', 'adak', 'palenque', 'tuxtla', 'selva', 'colombia', 'panama', 'aguaazul', 'sismografo', 'hudson', 'cdmx2', 'cdmx1', 'gelatina']
L = ['', 'Créditos de imágenes y videos']
for k in usados:
    c = cred[M['cortos'][k]]
    tipo = 'Video' if c.get('tipo') == 'clip' else 'Foto'
    autor = re.sub(r'\s*\(v[ií]a ([^)]+)\)', r' (\1)', c.get('autor') or 'autor sin nombre')
    lic, lu = c.get('licencia', ''), c.get('licencia_url', '')
    L.append(f'- {tipo}: "{c.get("titulo", "").strip()[:120]}", de {autor}, vía {c.get("fuente", "")}. Licencia: {lic}' + (f' ({lu})' if lu and 'creativecommons' in lu else '') + f'. {c.get("pagina", "")}'.rstrip())
L += ['- Imagen de referencia: el pasillo de aeropuerto del video no es el aeropuerto de Los Ángeles.',
      '- Mapas: elaborados con datos de Natural Earth (dominio público).',
      '- Sismos: catálogo del Servicio Geológico de Estados Unidos, USGS (dominio público). https://earthquake.usgs.gov/earthquakes/search/',
      '- Conteo de sismos de magnitud 7 o más: catálogo del USGS. De enero a noviembre de 2026 hubo 14; el promedio de 1976 a 2025 es de 13,9 por año. https://earthquake.usgs.gov/fdsnws/event/1/',
      '- Bordes de placas tectónicas: Peter Bird (2003), modelo PB2002, versión digital de Hugo Ahlenius (Nordpil), licencia ODC-BY. https://github.com/fraxen/tectonicplates',
      '- Estaciones sismológicas: servicio de estaciones FDSN de IRIS/EarthScope. https://service.iris.edu/fdsnws/station/1/',
      '', 'Música',
      '- "Emotional Mysterious Music", de Migfus20, vía Freesound. Licencia: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). https://freesound.org/people/Migfus20/sounds/683270/',
      '- "Cinematic Documentary Ambient", de UNIVERSFIELD, vía Freesound. Licencia: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). https://freesound.org/people/UNIVERSFIELD/sounds/711635/',
      'En el video, las fotos se muestran con zoom y recorte.']
txt = os.path.join(out, base + '.txt'); open(txt, 'a', encoding='utf-8').write('\n'.join(L) + '\n')
entrega = [os.path.join(out, base + e) for e in ('.txt', '.srt', '.vtt')]
if os.path.exists(vid): dst = os.path.join(out, base + '.mp4'); shutil.copyfile(vid, dst); entrega.insert(0, dst)
else: print('AVISO: no encontré el video', vid)
z = os.path.join(out, base + '.zip')
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
    for f in entrega: zf.write(f, os.path.basename(f))
print('\n'.join(entrega + [z]))
