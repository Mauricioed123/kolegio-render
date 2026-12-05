"""Render del video completo (o fotos de prueba / control de calidad), en Windows o en Linux.
Uso:
  python renderizar.py <código>                      render completo → <código>_final.mp4
  python renderizar.py <código> --salida X.mp4 --procesos 4   (en Windows, por defecto 1: con 8 GB de memoria 4 procesos se caen)
  python renderizar.py <código> fotos 5 12.5 30      fotos de prueba st_<código>_<t>.jpg
  python renderizar.py <código> qc                   control de calidad visual (qc.mjs + qc.py)
  python renderizar.py <código> audio                solo música y efectos (para repartir la captura entre máquinas)
  python renderizar.py <código> union                une las piezas ya capturadas y mezcla el audio
Levanta solo el servidor local (puerto 8780) si no está, usa el ffmpeg de imageio-ffmpeg si no hay otro, y el
navegador de Playwright o, si no está instalado, Microsoft Edge / Chrome del sistema.
Pasos del render: música y efectos (audio_gen.py, con fx_<código>.py), captura por escenas en paralelo (cap.mjs),
unión de piezas, mezcla de voz + música + efectos, y chequeo de parpadeo del video final.
Si una escena salió mal: borrar solo su pieza <código>_pNN.mp4 y volver a correr (las demás se reutilizan).

Reparto entre máquinas (modo video en la nube):
  máquina A: renderizar.py <código> audio
  máquina B..D: node cap.mjs <código> video <i> <n>     (cada una captura las piezas i, i+n, i+2n…)
  al final: renderizar.py <código> union
"""
import argparse, json, os, shutil, subprocess, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from herramientas import AQUI, ffmpeg, duracion, asegurar_utf8
asegurar_utf8()
os.chdir(AQUI)
ap = argparse.ArgumentParser(); ap.add_argument('code'); ap.add_argument('modo', nargs='?', default='video'); ap.add_argument('tiempos', nargs='*')
ap.add_argument('--procesos', type=int, default=1 if os.name == 'nt' else 4); ap.add_argument('--salida', default=None); ap.add_argument('--vertical', action='store_true')  # en Windows (8 GB) un proceso a la vez
a = ap.parse_args(); code = a.code
ENV = dict(os.environ, FFMPEG=ffmpeg(), PYTHONUTF8='1')
if a.vertical: ENV['FMT'] = 'v'
NODE = shutil.which('node') or 'node'

def navegador():
    if ENV.get('PW_CHANNEL'): return
    r = subprocess.run([NODE, '-e', "const p=require('playwright');console.log(p.chromium.executablePath())"], capture_output=True, text=True, cwd=AQUI)
    exe = r.stdout.strip()
    if exe and os.path.exists(exe): return
    for canal, ruta in (('msedge', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'), ('chrome', r'C:\Program Files\Google\Chrome\Application\chrome.exe'), ('chrome', '/usr/bin/google-chrome')):
        if os.path.exists(ruta): ENV['PW_CHANNEL'] = canal; return
    sys.exit('No hay navegador: instalar con "npx playwright install chromium".')

def servidor():
    try: urllib.request.urlopen('http://localhost:8780/video.html', timeout=2); return None
    except Exception: pass
    p = subprocess.Popen([sys.executable, 'servidor.py', '8780'], cwd=AQUI, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(40):
        try: urllib.request.urlopen('http://localhost:8780/video.html', timeout=2); return p
        except Exception: time.sleep(.25)
    sys.exit('No partió el servidor local en el puerto 8780')

def efectos():
    if not os.path.exists(f'fx_{code}.py'):
        open(f'fx_{code}.py', 'w', encoding='utf-8').write('# Efectos de sonido propios de este video (set nuevo por video). Sin efectos por ahora:\nfx[:] = 0\n')

def unir(tl):
    """Piezas + voz + música + efectos → <código>_final.mp4"""
    D = tl['total']; FF = ENV['FFMPEG']; out = a.salida or f'{code}_final.mp4'
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{code}_parts.txt', '-c', 'copy', f'{code}_video.mp4'], check=True)
    if tl.get('sin_voz'):
        filtro = f'[0:a]volume=0.62[m];[1:a]volume=0.5[fx];[m][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95,atrim=0:{D}[a]'
        entradas = ['-i', f'music_{code}.wav', '-i', f'sfx_{code}.wav']
    else:
        filtro = (f'[0:a]aresample=48000,loudnorm=I=-15:TP=-1.5:LRA=7,apad=whole_dur={D},atrim=0:{D},asplit=2[v][sc];[1:a]volume=0.36[m];'
                  f'[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450[md];[2:a]volume=0.5[fx];[md][v][fx]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,atrim=0:{D}[a]')
        entradas = ['-i', f'voice_{code}.wav', '-i', f'music_{code}.wav', '-i', f'sfx_{code}.wav']
    subprocess.run([FF, '-y', '-loglevel', 'error'] + entradas + ['-filter_complex', filtro, '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', f'{code}_mix.m4a'], check=True)
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', f'{code}_video.mp4', '-i', f'{code}_mix.m4a', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-movflags', '+faststart', out], check=True)
    print('listo:', out, f'{duracion(out):.1f} s')
    subprocess.run([sys.executable, '-X', 'utf8', 'flicker_check.py', out, f'tl_{code}.json'], env=ENV)

srv = None
try:
    if a.modo == 'audio':
        efectos()
        subprocess.run([sys.executable, '-X', 'utf8', 'audio_gen.py', code], env=ENV, check=True)
        print('audio listo')
    elif a.modo == 'union':
        unir(json.load(open(f'tl_{code}.json', encoding='utf-8')))
    elif a.modo == 'tramo':
        # Una máquina de las tres: captura las piezas que le tocan (tramo i de n), con HILOS procesos.
        navegador(); srv = servidor()
        i, n, H = int(a.tiempos[0]), int(a.tiempos[1]), a.procesos
        ps = []
        for k in range(H):
            ps.append(subprocess.Popen([NODE, 'cap.mjs', code, 'video', str(i * H + k), str(n * H)], env=ENV, stdout=open(f'render_{i}_{k}.log', 'w'), stderr=subprocess.STDOUT)); time.sleep(4)
        codigos = [p.wait() for p in ps]
        if any(codigos): sys.exit(f'Falló la captura del tramo {i} (ver render_{i}_N.log): {codigos}')
        print(f'tramo {i} listo')
    elif a.modo == 'fotos':
        navegador(); srv = servidor()
        subprocess.run([NODE, 'cap.mjs', code, 'stills'] + a.tiempos, env=ENV, check=True)
        print('fotos:', ' '.join(f'st_{code}_{t}.jpg' for t in a.tiempos))
    elif a.modo == 'qc':
        navegador(); srv = servidor()
        subprocess.run([NODE, 'qc.mjs', code], env=ENV, check=True)
        subprocess.run([sys.executable, '-X', 'utf8', 'qc.py', code], env=ENV, check=True)
    else:
        navegador(); srv = servidor()
        tl = json.load(open(f'tl_{code}.json', encoding='utf-8'))
        efectos()
        subprocess.run([sys.executable, '-X', 'utf8', 'audio_gen.py', code], env=ENV, check=True)
        t0 = time.time()
        ps = []
        for i in range(a.procesos):  # partida escalonada: no saturar el servidor al cargar
            ps.append(subprocess.Popen([NODE, 'cap.mjs', code, 'video', str(i), str(a.procesos)], env=ENV, stdout=open(f'render_{code}_{i}.log', 'w'), stderr=subprocess.STDOUT)); time.sleep(4)
        codigos = [p.wait() for p in ps]
        if any(codigos): sys.exit(f'Falló la captura (ver render_{code}_N.log): {codigos}')
        print(f'captura lista en {time.time() - t0:.0f} s')
        unir(tl)
finally:
    if srv: srv.terminate()
