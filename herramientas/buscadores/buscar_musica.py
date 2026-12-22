# -*- coding: utf-8 -*-
"""Buscador de musica libre para videos Kolegio (Freesound + Jamendo).

Baja de 8 a 10 candidatas con su licencia y el credito listo para la descripcion.
Solo usa la biblioteca estandar de Python. Claves en claves_material.txt (o variables
de entorno FREESOUND_API_KEY y JAMENDO_CLIENT_ID). Nunca imprime las claves.
"""
import argparse, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request, urllib.error

BASE = os.path.dirname(os.path.abspath(__file__))
UA = "KolegioMusica/1.0 (script educativo; uso personal)"
TIMEOUT = 60
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

RUTAS_CLAVES = [
    os.path.join(BASE, "claves_material.txt"),
    os.path.join(BASE, "..", "claves_material.txt"),
    r"C:\Tio Mauricio\Apps\Kolegio 2\Videso Claude\Material\claves_material.txt",
]


def leer_claves():
    claves = {"FREESOUND_API_KEY": os.environ.get("FREESOUND_API_KEY", "").strip(),
              "JAMENDO_CLIENT_ID": os.environ.get("JAMENDO_CLIENT_ID", "").strip()}
    for ruta in RUTAS_CLAVES:
        if not os.path.exists(ruta):
            continue
        for linea in open(ruta, encoding="utf-8-sig"):
            linea = linea.strip()
            if not linea or linea.startswith("#") or "=" not in linea:
                continue
            k, v = linea.split("=", 1)
            k, v = k.strip().upper(), v.strip().strip('"').strip("'")
            if k in claves and v and not claves[k] and "PEGUE" not in v.upper():
                claves[k] = v
    return claves


def pedir(url, binario=False, headers=None):
    h = {"User-Agent": UA}
    h.update(headers or {})
    req = urllib.request.Request(url, headers=h)
    for intento in range(3):
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
                datos = r.read()
                return datos if binario else json.loads(datos.decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and intento < 2:
                time.sleep(3 * (intento + 1))
                continue
            raise
        except Exception:
            if intento < 2:
                time.sleep(2)
                continue
            raise


def limpio(s):
    return re.sub(r"[^A-Za-z0-9áéíóúñÁÉÍÓÚÑ _-]+", "", s or "").strip().replace(" ", "_")[:40] or "sin_nombre"


# ---------------------------------------------------------------- licencias
def licencia_ok(url_o_texto, permitir_nc, permitir_sa):
    t = (url_o_texto or "").lower()
    if "-nc" in t or "noncommercial" in t:
        if not permitir_nc:
            return False
    if "-nd" in t or "noderiv" in t:
        return False  # no se puede recortar ni mezclar
    if "-sa" in t or "sharealike" in t:
        if not permitir_sa:
            return False
    return True


def nombre_licencia(url_o_texto):
    t = (url_o_texto or "").lower()
    if "zero" in t or "publicdomain" in t or "/cc0" in t or "creative commons 0" in t:
        return "CC0 (dominio publico)"
    m = re.search(r"licenses/([a-z-]+)/([0-9.]+)", t)
    if m:
        return "CC " + m.group(1).upper() + " " + m.group(2)
    if "attribution" in t:
        return "CC BY"
    return url_o_texto or "desconocida"


# ----------------------------------------------------------------- fuentes
def buscar_freesound(clave, consulta, dmin, dmax, n, permitir_nc, permitir_sa):
    out = []
    lic = '"Creative Commons 0" OR "Attribution"'
    if permitir_nc:
        lic += ' OR "Attribution NonCommercial"'
    if permitir_sa:
        lic += ' OR "Attribution Sharealike"'
    filtro = 'duration:[%d TO %d] license:(%s)' % (dmin, dmax, lic)
    for q in consulta:
        params = urllib.parse.urlencode({
            "query": q, "filter": filtro, "sort": "rating_desc", "page_size": n,
            "fields": "id,name,username,license,duration,previews,url,tags,avg_rating,description",
            "token": clave})
        try:
            r = pedir("https://freesound.org/apiv2/search/text/?" + params)
        except Exception as e:
            print("  Freesound fallo en '%s': %s" % (q, type(e).__name__))
            continue
        for x in r.get("results", []):
            prev = x.get("previews") or {}
            url_audio = prev.get("preview-hq-mp3") or prev.get("preview-lq-mp3")
            if not url_audio:
                continue
            out.append({"fuente": "Freesound", "id": "fs%s" % x["id"], "titulo": x.get("name", ""),
                        "autor": x.get("username", ""), "duracion": float(x.get("duration", 0)),
                        "licencia_url": x.get("license", ""), "pagina": x.get("url", ""),
                        "audio": url_audio, "tags": x.get("tags", [])[:8],
                        "puntaje": float(x.get("avg_rating") or 0), "busqueda": q})
    return out


def buscar_jamendo(clave, consulta, dmin, dmax, n, permitir_nc, permitir_sa):
    out = []
    for q in consulta:
        params = {"client_id": clave, "format": "json", "limit": n, "order": "popularity_total",
                  "vocalinstrumental": "instrumental", "durationbetween": "%d_%d" % (dmin, dmax),
                  "include": "licenses", "audioformat": "mp32", "search": q}
        try:
            r = pedir("https://api.jamendo.com/v3.0/tracks/?" + urllib.parse.urlencode(params))
        except Exception as e:
            print("  Jamendo fallo en '%s': %s" % (q, type(e).__name__))
            continue
        for x in r.get("results", []):
            audio = x.get("audio") or x.get("audiodownload")
            if not audio:
                continue
            out.append({"fuente": "Jamendo", "id": "jm%s" % x["id"], "titulo": x.get("name", ""),
                        "autor": x.get("artist_name", ""), "duracion": float(x.get("duration", 0)),
                        "licencia_url": x.get("license_ccurl", ""), "pagina": x.get("shareurl", ""),
                        "audio": audio, "tags": [], "puntaje": 0.0, "busqueda": q})
    return out


# ------------------------------------------------------------- analisis
def buscar_ffmpeg():
    p = shutil.which("ffmpeg")
    if p:
        return p
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        pass
    for r in [os.path.join(BASE, "..", "..", "Videso Claude"),
              r"C:\Tio Mauricio\Apps\Kolegio 2\Videso Claude\Kit material real\.venv\Lib\site-packages\imageio_ffmpeg\binaries"]:
        if os.path.isdir(r):
            for f in os.listdir(r):
                if f.lower().startswith("ffmpeg"):
                    return os.path.join(r, f)
    return None


def medir_volumen(ffmpeg, ruta):
    """Devuelve (LUFS integrado, pico dB) o (None, None)."""
    try:
        p = subprocess.run([ffmpeg, "-hide_banner", "-nostats", "-i", ruta, "-af", "ebur128=peak=true",
                            "-f", "null", "-"], capture_output=True, text=True, timeout=120, encoding="utf-8", errors="replace")
        t = p.stderr
        i = t.rfind("Integrated loudness")
        lufs = float(re.search(r"I:\s*(-?[0-9.]+)\s*LUFS", t[i:]).group(1)) if i >= 0 else None
        pk = re.search(r"Peak:\s*(-?[0-9.]+)\s*dBFS", t[i:]) if i >= 0 else None
        return lufs, (float(pk.group(1)) if pk else None)
    except Exception:
        return None, None


def medir_tempo(ruta):
    try:
        import librosa
        y, sr = librosa.load(ruta, sr=22050, mono=True, duration=90)
        t, _ = librosa.beat.beat_track(y=y, sr=sr)
        return float(t if not hasattr(t, "__len__") else t[0])
    except Exception:
        return None


def credito(c):
    lic = nombre_licencia(c["licencia_url"])
    if lic.startswith("CC0"):
        return "Musica: \"%s\" de %s (%s) - %s - %s" % (c["titulo"], c["autor"], c["fuente"], lic, c["pagina"])
    return "Musica: \"%s\" de %s (%s) - licencia %s - %s" % (c["titulo"], c["autor"], c["fuente"], lic, c["pagina"])


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description="Busca y baja musica libre (Freesound + Jamendo).")
    ap.add_argument("consulta", help='Terminos, ej: "calm piano" (separe varias busquedas con ;)')
    ap.add_argument("--min", type=int, default=60, help="duracion minima en segundos (60)")
    ap.add_argument("--max", type=int, default=300, help="duracion maxima en segundos (300)")
    ap.add_argument("--n", type=int, default=3, help="cuantas candidatas bajar (3)")
    ap.add_argument("--permitir-nc", action="store_true", help="aceptar CC BY-NC (SOLO si el video no es comercial)")
    ap.add_argument("--permitir-sa", action="store_true", help="aceptar CC BY-SA")
    ap.add_argument("--lufs-max", type=float, default=-14.0, help="descarta si es mas fuerte que esto (-14)")
    ap.add_argument("--salida", default=os.path.join(BASE, "descargas"), help="carpeta de salida")
    a = ap.parse_args()

    claves = leer_claves()
    consulta = [q.strip() for q in a.consulta.split(";") if q.strip()]
    print("Buscando: %s  (%d a %d s)" % (consulta, a.min, a.max))
    cand = []
    if claves["FREESOUND_API_KEY"]:
        cand += buscar_freesound(claves["FREESOUND_API_KEY"], consulta, a.min, a.max, 15, a.permitir_nc, a.permitir_sa)
    else:
        print("  (sin clave de Freesound, se salta)")
    if claves["JAMENDO_CLIENT_ID"]:
        cand += buscar_jamendo(claves["JAMENDO_CLIENT_ID"], consulta, a.min, a.max, 15, a.permitir_nc, a.permitir_sa)
    else:
        print("  (sin clave de Jamendo, se salta)")

    vistos, filtradas = set(), []
    for c in cand:
        if c["id"] in vistos:
            continue
        vistos.add(c["id"])
        if not licencia_ok(c["licencia_url"], a.permitir_nc, a.permitir_sa):
            continue
        if not (a.min <= c["duracion"] <= a.max):
            continue
        filtradas.append(c)
    # Jamendo primero por ser musica real; Freesound ordenado por puntaje
    filtradas.sort(key=lambda c: (c["fuente"] != "Jamendo", -c["puntaje"]))
    print("%d candidatas con licencia valida; bajando hasta %d" % (len(filtradas), a.n * 2))

    os.makedirs(a.salida, exist_ok=True)
    ffmpeg = buscar_ffmpeg()
    if not ffmpeg:
        print("  (ffmpeg no encontrado: no se mide volumen)")
    ok = []
    for c in filtradas:
        if len(ok) >= a.n:
            break
        nom = "%02d_%s_%s.mp3" % (len(ok) + 1, c["fuente"].lower(), limpio(c["titulo"]))
        ruta = os.path.join(a.salida, nom)
        try:
            datos = pedir(c["audio"], binario=True)
            with open(ruta, "wb") as f:
                f.write(datos)
        except Exception as e:
            print("  no se pudo bajar %s: %s" % (c["id"], type(e).__name__))
            continue
        c["archivo"] = nom
        c["lufs"], c["pico_db"] = medir_volumen(ffmpeg, ruta) if ffmpeg else (None, None)
        c["tempo_bpm"] = medir_tempo(ruta)
        if c["lufs"] is not None and c["lufs"] > a.lufs_max:
            os.remove(ruta)
            print("  descartada por volumen (%.1f LUFS): %s" % (c["lufs"], c["titulo"]))
            continue
        c["credito"] = credito(c)
        c["licencia"] = nombre_licencia(c["licencia_url"])
        ok.append(c)
        print("  %s  [%s, %ds, %s]" % (nom, c["licencia"], c["duracion"],
              ("%.1f LUFS" % c["lufs"]) if c["lufs"] is not None else "volumen ?"))

    with open(os.path.join(a.salida, "candidatas.json"), "w", encoding="utf-8") as f:
        json.dump(ok, f, ensure_ascii=False, indent=1)
    with open(os.path.join(a.salida, "candidatas.md"), "w", encoding="utf-8") as f:
        f.write("# Musica candidata: %s\n\n" % a.consulta)
        for c in ok:
            f.write("## %s\n- Fuente: %s | Duracion: %d s | Licencia: %s\n" % (c["archivo"], c["fuente"], c["duracion"], c["licencia"]))
            if c["lufs"] is not None:
                f.write("- Volumen: %.1f LUFS, pico %s dB\n" % (c["lufs"], c["pico_db"]))
            if c["tempo_bpm"]:
                f.write("- Tempo: %.0f BPM\n" % c["tempo_bpm"])
            f.write("- Credito para la descripcion: %s\n\n" % c["credito"])
    print("\nListo: %d candidatas en %s" % (len(ok), a.salida))
    print("Escuchelas y elija. Detalle y creditos en candidatas.md")


if __name__ == "__main__":
    main()
