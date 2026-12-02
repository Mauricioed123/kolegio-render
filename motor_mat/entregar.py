"""Entrega: .txt (diálogo + créditos de licencia del material usado), .srt y .vtt, copia del .mp4 y zip.
Uso: python entregar.py <código> <nombre_base> <carpeta_salida> [video.mp4]
  ej: python entregar.py v01 V01_volcanes "../../Videos Libre"
El .txt queda listo para pegar en la descripción de YouTube: diálogo y, al final, "Créditos de imágenes y videos"
con título, autor, fuente, licencia y enlace de cada archivo usado (sale de creditos.json del buscador).
Si la entrega tiene 3 archivos o más, arma además <nombre_base>.zip con todos."""
import json, os, re, shutil, sys, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from herramientas import AQUI, plan, ruta_material, asegurar_utf8
asegurar_utf8()
import subs
code, base, out = sys.argv[1], sys.argv[2], sys.argv[3]
vid = sys.argv[4] if len(sys.argv) > 4 else os.path.join(AQUI, f'{code}_final.mp4')
out = out if os.path.isabs(out) else os.path.normpath(os.path.join(os.getcwd(), out)); os.makedirs(out, exist_ok=True)
PL = plan(code); MAT = ruta_material(PL)
subs.run(os.path.join(AQUI, f'tl_{code}.json'), base, PL.get('materia', ''), PL.get('titulo', ''), out)

# créditos: solo el material que de verdad aparece en el video, en el orden en que aparece
cred = {}
cj = os.path.join(MAT, 'creditos.json')
if os.path.exists(cj): cred = {c['archivo'].replace('\\', '/'): c for c in json.load(open(cj, encoding='utf-8'))}
usados, hay_mapa = [], False
for tr in PL['tramos']:
    for t in tr.get('tomas', [tr]):
        if t.get('tipo') == 'mapa': hay_mapa = True
        for k in ('archivo', 'foto'):
            a = (t.get(k) or '').replace('\\', '/')
            if a and a not in usados: usados.append(a)
L, faltan = ['', 'Créditos de imágenes y videos'], []
for a in usados:
    c = cred.get(a)
    if not c: faltan.append(a); continue
    tipo = 'Video' if c.get('tipo') == 'clip' else 'Foto'
    autor = re.sub(r'\s*\(v[ií]a ([^)]+)\)', r' (\1)', c.get('autor') or 'autor sin nombre')
    lic = c.get('licencia', ''); lu = c.get('licencia_url', '')
    L.append(f'- {tipo}: "{c.get("titulo", "").strip()}", de {autor}, vía {c.get("fuente", "")}. Licencia: {lic}' + (f' ({lu})' if lu and 'creativecommons' in lu else '') + f'. {c.get("pagina", "")}'.rstrip())
if hay_mapa: L.append('- Mapas: elaborados con datos de Natural Earth (dominio público).')
if any((cred.get(a) or {}).get('tipo') == 'imagen' for a in usados):
    L.append('En el video, las fotos se muestran con zoom y recorte.')
txt = os.path.join(out, base + '.txt')
open(txt, 'a', encoding='utf-8').write('\n'.join(L) + '\n')
if faltan: print('AVISO: sin créditos en creditos.json (agregar a mano en el .txt):', ', '.join(faltan))

entrega = [os.path.join(out, base + e) for e in ('.txt', '.srt', '.vtt')]
if os.path.exists(vid):
    dst = os.path.join(out, base + '.mp4'); shutil.copyfile(vid, dst); entrega.insert(0, dst)
else: print('AVISO: no encontré el video', vid)
if len(entrega) >= 3:
    z = os.path.join(out, base + '.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for f in entrega: zf.write(f, os.path.basename(f))
    print('zip:', z)
print('\n'.join(entrega))
