"""Lista previa de material: qué imagen, clip o gráfico va en cada tramo del guion, y preparación del material.
Uso:  python lista_previa.py <código>
Lee plan_<código>.json y guion_<código>.txt, y:
  1. Prepara el material usado en mat_<código>/ (fotos en JPG, clips como cuadros JPG a 30 fps) y escribe
     mat_<código>/material.json con medidas, cuadros y la etiqueta de fuente de cada archivo.
  2. Escribe lista_previa_<código>.html (con miniaturas, para revisar y aprobar) y lista_previa_<código>.txt.
  3. Avisa: archivos que faltan, tomas que duran más de 8 s o menos de 4 s, clips más cortos que su toma,
     reparto entre material real y gráficos propios, material bajado que no se usa y créditos que faltan.
La duración se estima a 135 palabras por minuto (antes de que exista la voz)."""
import base64, html, json, os, re, shutil, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from herramientas import AQUI, ffmpeg, tamano, duracion, plan as leer_plan, ruta_material, tramos_del_guion, asegurar_utf8

asegurar_utf8()
code = sys.argv[1]
PL = leer_plan(code); MAT = ruta_material(PL); OUT = os.path.join(AQUI, f'mat_{code}'); os.makedirs(OUT, exist_ok=True)
PPS = 135 / 60  # palabras por segundo
REALES = ('foto', 'clip')

# ---------------------------------------------------------------- créditos del buscador
CRED = {}
cj = os.path.join(MAT, 'creditos.json')
if os.path.exists(cj):
    for c in json.load(open(cj, encoding='utf-8')): CRED[c['archivo'].replace('\\', '/')] = c

def etiqueta(arch, tipo):
    c = CRED.get(arch)
    if not c: return ''
    autor = (c.get('autor') or '').strip(); fuente = (c.get('fuente') or '').strip()
    m = re.search(r'\s*\(v[ií]a ([^)]+)\)', autor)
    if m: fuente = m.group(1).strip().capitalize(); autor = autor[:m.start()].strip()
    if re.fullmatch(r'\d+\s*-\s*', autor[:5] or 'x'): autor = autor.split('-', 1)[1].strip()
    if len(autor) > 38: autor = autor[:36].rstrip() + '…'
    pref = 'Video' if tipo == 'clip' else 'Foto'
    return f'{pref}: {autor} · {fuente}' if autor and autor.lower() != fuente.lower() else f'{pref}: {fuente}'

def seguro(arch): return re.sub(r'[^A-Za-z0-9_.-]', '_', os.path.splitext(os.path.basename(arch))[0])[:60]

# ---------------------------------------------------------------- preparación
mj = os.path.join(OUT, 'material.json')
previo = json.load(open(mj, encoding='utf-8')).get('archivos', {}) if os.path.exists(mj) else {}
archivos, avisos = {}, []
FF = ffmpeg()

def preparar_foto(arch):
    src = os.path.join(MAT, arch)
    if not os.path.exists(src): avisos.append(f'FALTA el archivo {arch}'); return None
    dst = os.path.join(OUT, seguro(arch) + '.jpg'); rel = f'mat_{code}/' + os.path.basename(dst)
    if not (os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)):
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', src, '-vf', "scale='min(2560,iw)':-2:flags=lanczos,format=yuvj420p", '-frames:v', '1', '-q:v', '2', dst], check=True)
    w, h = tamano(dst)
    if max(w, h) < 1280: avisos.append(f'{arch}: resolución baja ({w}×{h}); con zoom se verá algo borrosa. Si hay otra opción, mejor.')
    return {'url': rel, 'ancho': w, 'alto': h, 'etiqueta': etiqueta(arch, 'foto'), 'tipo': 'foto'}

def preparar_clip(arch, t):
    src = os.path.join(MAT, arch)
    if not os.path.exists(src): avisos.append(f'FALTA el archivo {arch}'); return None
    ini = float(t.get('inicio', 0)); largo = float(t.get('largo', 15))
    d = os.path.join(OUT, seguro(arch) + f'_{int(ini * 10)}'); rel = f'mat_{code}/' + os.path.basename(d)
    clave = f'{ini}|{largo}|{os.path.getmtime(src)}'
    p = previo.get(arch)
    if not (p and p.get('clave') == clave and os.path.isdir(d)):
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', str(ini), '-t', str(largo), '-i', src, '-an', '-vf',
                        "fps=30,scale='if(gt(iw,ih),min(1920,iw),-2)':'if(gt(iw,ih),-2,min(1920,ih))':flags=lanczos,format=yuvj420p", '-q:v', '3', os.path.join(d, 'f_%04d.jpg')], check=True)
    n = len([f for f in os.listdir(d) if f.endswith('.jpg')])
    if n == 0: avisos.append(f'{arch}: no se pudieron sacar cuadros del clip'); return None
    w, h = tamano(os.path.join(d, 'f_0001.jpg'))
    return {'carpeta': rel, 'n': n, 'fps': 30, 'ancho': w, 'alto': h, 'etiqueta': etiqueta(arch, 'clip'), 'tipo': 'clip', 'clave': clave, 'segundos': round(n / 30, 2)}

tramos_txt = tramos_del_guion(PL)
usados = []
for tr in PL['tramos']:
    for t in tr.get('tomas', [tr]):
        for k in ('archivo', 'foto'):
            a = t.get(k)
            if not a or a in archivos: continue
            a = a.replace('\\', '/'); usados.append(a)
            r = preparar_clip(a, t) if t.get('tipo') == 'clip' and k == 'archivo' else preparar_foto(a)
            if r: archivos[a] = r
json.dump({'codigo': code, 'material': PL['material'], 'archivos': archivos}, open(mj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- lista y revisión
def miniatura(path, w=300):
    try:
        out = subprocess.run([FF, '-loglevel', 'error', '-i', path, '-vf', f'scale={w}:-2,format=yuvj420p', '-frames:v', '1', '-f', 'image2', '-c:v', 'mjpeg', '-q:v', '5', '-'], capture_output=True).stdout
        return 'data:image/jpeg;base64,' + base64.b64encode(out).decode() if out else ''
    except Exception: return ''

filas, t_real, t_prop, t_total, ncap = [], 0.0, 0.0, 0.0, 0
reloj = 2.4
for i, (tr, txt) in enumerate(zip(PL['tramos'], tramos_txt), 1):
    dur = len(txt.split()) / PPS + .6 * len(re.findall(r'[.?!:]', txt)); tomas = tr.get('tomas', [tr])
    pesos = [t.get('peso', 1) for t in tomas]; tot = sum(pesos)
    if tr.get('capitulo'): ncap += 1
    for j, t in enumerate(tomas):
        d = dur * pesos[j] / tot; tipo = t.get('tipo', '?'); a = (t.get('archivo') or '').replace('\\', '/')
        if tipo in REALES: t_real += d
        else: t_prop += d
        av = []
        lim = 12 if tipo == 'mapa' else 8.5
        if d > lim: av.append(f'dura unos {d:.0f} s: conviene partirla en dos tomas (la imagen debe cambiar cada 5 a 8 s)')
        if d < 3.5 and len(tomas) > 1: av.append(f'dura solo {d:.1f} s: muy corta')
        info = archivos.get(a)
        if tipo == 'clip' and info and info['segundos'] / t.get('velocidad', 1) < d - .3 and t.get('bucle') != 'ida-vuelta':
            av.append(f'el clip dura {info["segundos"]:.1f} s y la toma {d:.1f} s: se queda quieto al final (usar "velocidad": 0.7, "bucle": "ida-vuelta" o "largo")')
        if tipo in REALES and a and a not in CRED: av.append('sin créditos en creditos.json: agregar autor y licencia a mano')
        thumb = ''
        if info and tipo == 'foto': thumb = miniatura(os.path.join(AQUI, info['url']))
        elif info and tipo == 'clip': thumb = miniatura(os.path.join(AQUI, info['carpeta'], 'f_%04d.jpg' % max(1, info['n'] // 2)))
        if tipo == 'cifra' and t.get('foto') in archivos: thumb = miniatura(os.path.join(AQUI, archivos[t['foto']]['url']))
        desc = {'foto': lambda: f'{a} · movimiento: {t.get("mov", "automático")}', 'clip': lambda: f'{a} · desde el segundo {t.get("inicio", 0)}',
                'mapa': lambda: 'mapa' + (f' · resalta {", ".join(t.get("resaltar", []))}' if t.get('resaltar') else '') + (f' · ruta de {len(t.get("ruta", []))} puntos' if t.get('ruta') else '') + (f' · {", ".join(p["nombre"] for p in t.get("puntos", []) if p.get("nombre"))}' if t.get('puntos') else ''),
                'cifra': lambda: f'cifra «{t.get("antes", "")}{t.get("valor")}{t.get("despues", "")}» · {t.get("texto", "")}', 'propio': lambda: f'escena propia {t.get("fn")}'}.get(tipo, lambda: tipo)()
        filas.append(dict(tramo=i, toma=j + 1, n=len(tomas), cap=tr.get('capitulo') if j == 0 else '', ini=reloj + dur * sum(pesos[:j]) / tot, d=d, tipo=tipo, desc=desc,
                          etiqueta=(t.get('etiqueta') or (info or {}).get('etiqueta', '')) if tipo in REALES else '', texto=txt if j == 0 else '', avisos=av, thumb=thumb))
        for x in av: avisos.append(f'Tramo {i}, toma {j + 1}: {x}')
    reloj += dur
    t_total += dur
pr = t_real / max(1e-9, t_real + t_prop) * 100
if not 35 <= pr <= 65: avisos.append(f'Material real {pr:.0f} % del tiempo y gráficos propios {100 - pr:.0f} %: la idea es cerca de mitad y mitad.')
if CRED:
    sobran = [a for a in CRED if a not in usados]
    if sobran: avisos.append('Material bajado que no se usa (revisar si sirve o si no tiene que ver con el tema): ' + ', '.join(sobran))

fmt = lambda s: f'{int(s // 60)}:{int(s % 60):02d}'
# texto
L = [f'LISTA PREVIA DE MATERIAL · {code.upper()} · {PL.get("titulo", "")}', f'Material: {PL["material"]}  ·  Color de acento: {PL.get("acento", "")}',
     f'Duración estimada: {fmt(t_total + 2.4 + 7)}  ·  Material real {pr:.0f} % · gráficos propios {100 - pr:.0f} %  ·  Capítulos: {ncap}', '']
for f in filas:
    if f['toma'] == 1: L += ['', f'TRAMO {f["tramo"]}' + (f'  ·  CAPÍTULO: {f["cap"]}' if f['cap'] else ''), '  «' + f['texto'] + '»']
    L.append(f'  {fmt(f["ini"])}  toma {f["toma"]}/{f["n"]}  {f["d"]:4.1f} s  {f["tipo"].upper():6}  {f["desc"]}' + (f'  [{f["etiqueta"]}]' if f['etiqueta'] else ''))
    for a in f['avisos']: L.append('      AVISO: ' + a)
L += ['', 'AVISOS'] + ([' - ' + a for a in avisos] or [' (ninguno)'])
open(os.path.join(AQUI, f'lista_previa_{code}.txt'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')

# html
ac = PL.get('acento', '#f39c33'); E = html.escape
H = [f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Lista previa {E(code.upper())}</title><style>
body{{font-family:Segoe UI,Arial,sans-serif;background:#f4f2ee;color:#1d2129;margin:0;padding:28px 40px;max-width:1150px}}
h1{{font-size:26px;margin:0 0 4px}} .sub{{color:#5b6270;margin-bottom:18px}} .acento{{display:inline-block;width:14px;height:14px;border-radius:3px;background:{ac};vertical-align:-2px}}
.tramo{{background:#fff;border-radius:12px;padding:14px 18px;margin:14px 0;box-shadow:0 1px 4px rgba(0,0,0,.08)}}
.cap{{display:inline-block;background:{ac};color:#fff;font-weight:700;border-radius:6px;padding:2px 10px;margin-left:8px;font-size:14px}}
.txt{{font-style:italic;color:#3c4350;margin:6px 0 10px;line-height:1.4}} .toma{{display:flex;gap:14px;align-items:center;border-top:1px solid #eee;padding:8px 0}}
.toma img,.ph{{width:180px;height:101px;object-fit:cover;border-radius:6px;background:#2a3140;flex:none}} .ph{{display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;letter-spacing:1px}}
.tipo{{font-weight:700;color:{ac};text-transform:uppercase;font-size:13px}} .et{{color:#5b6270;font-size:13px}} .av{{color:#b3261e;font-size:14px;margin-top:3px}}
.res{{background:#fff;border-left:5px solid {ac};padding:10px 16px;border-radius:8px}}</style></head><body>
<h1>Lista previa de material · {E(code.upper())}</h1><div class="sub">{E(PL.get("titulo", ""))} · color de acento <span class="acento"></span> · duración estimada {fmt(t_total + 2.4 + 7)} · material real {pr:.0f} % y gráficos propios {100 - pr:.0f} % · {ncap} capítulos</div>''']
cur = None
for f in filas:
    if f['toma'] == 1:
        if cur: H.append('</div>')
        H.append(f'<div class="tramo"><b>Tramo {f["tramo"]}</b>' + (f'<span class="cap">Capítulo: {E(f["cap"])}</span>' if f['cap'] else '') + f'<div class="txt">«{E(f["texto"])}»</div>'); cur = 1
    im = f'<img src="{f["thumb"]}">' if f['thumb'] else f'<div class="ph">{E(f["tipo"].upper())}</div>'
    H.append(f'<div class="toma">{im}<div><span class="tipo">{E(f["tipo"])}</span> · {fmt(f["ini"])} · {f["d"]:.1f} s<br>{E(f["desc"])}' + (f'<div class="et">Etiqueta en pantalla: {E(f["etiqueta"])}</div>' if f['etiqueta'] else '') + ''.join(f'<div class="av">Aviso: {E(a)}</div>' for a in f['avisos']) + '</div></div>')
if cur: H.append('</div>')
H.append('<div class="res"><b>Avisos</b><ul>' + (''.join(f'<li>{E(a)}</li>' for a in avisos) or '<li>Ninguno</li>') + '</ul></div></body></html>')
open(os.path.join(AQUI, f'lista_previa_{code}.html'), 'w', encoding='utf-8').write('\n'.join(H))
print('\n'.join(L))
