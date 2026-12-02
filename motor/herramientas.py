"""Ayudas comunes del kit con material real: ffmpeg, duración de archivos y rutas.
Busca ffmpeg en este orden: variable FFMPEG, el que trae imageio-ffmpeg (pip), el del sistema."""
import os, re, shutil, subprocess, sys, json

AQUI = os.path.dirname(os.path.abspath(__file__))

def ffmpeg():
    if os.environ.get('FFMPEG'): return os.environ['FFMPEG']
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        pass
    f = shutil.which('ffmpeg')
    if not f: sys.exit('No encuentro ffmpeg: instale imageio-ffmpeg (pip) o ffmpeg del sistema.')
    return f

def duracion(f):
    """Duración en segundos (sin ffprobe: lee la salida de ffmpeg -i)."""
    out = subprocess.run([ffmpeg(), '-hide_banner', '-i', f], capture_output=True, text=True, errors='replace').stderr
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', out)
    if not m: return 0.0
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))

def tamano(f):
    """(ancho, alto) de una imagen o video."""
    out = subprocess.run([ffmpeg(), '-hide_banner', '-i', f], capture_output=True, text=True, errors='replace').stderr
    m = re.search(r'Video: .*?(\d{2,5})x(\d{2,5})', out)
    return (int(m.group(1)), int(m.group(2))) if m else (0, 0)

def plan(code):
    p = os.path.join(AQUI, f'plan_{code}.json')
    return json.load(open(p, encoding='utf-8'))

def ruta_material(pl):
    """Carpeta del material (la que creó el buscador), relativa a motor/ o absoluta."""
    m = pl['material']
    return m if os.path.isabs(m) else os.path.normpath(os.path.join(AQUI, m))

def asegurar_utf8():
    """Los scripts del kit leen y escriben textos en UTF-8; en Windows hay que pedirlo explícitamente."""
    if not sys.flags.utf8_mode:
        r = subprocess.run([sys.executable, '-X', 'utf8'] + sys.argv)
        sys.exit(r.returncode)

def norm(w):
    import unicodedata
    w = unicodedata.normalize('NFD', w.lower()); w = ''.join(c for c in w if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9ñ]', '', w)

def tramos_del_guion(pl):
    """Divide el guion en los tramos del plan según la frase 'desde' de cada tramo. Devuelve la lista de textos."""
    g = open(os.path.join(AQUI, pl['guion']), encoding='utf-8').read().strip()
    sw = g.split(); sn = [norm(w) for w in sw]
    idx = [0]
    for k, tr in enumerate(pl['tramos'][1:], 2):
        pw = [norm(w) for w in tr['desde'].split()]; pw = [w for w in pw if w]
        for i in range(idx[-1] + 1, len(sn) - len(pw) + 1):
            if sn[i:i + len(pw)] == pw: idx.append(i); break
        else: sys.exit(f'No encuentro en el guion la frase del tramo {k}: "{tr["desde"]}"')
    idx.append(len(sw))
    return [' '.join(sw[idx[i]:idx[i + 1]]) for i in range(len(pl['tramos']))]
