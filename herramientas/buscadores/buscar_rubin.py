# -*- coding: utf-8 -*-
"""Buscador de imagenes y videos reales del Observatorio Vera C. Rubin para videos Kolegio.

Fuente: galeria oficial rubinobservatory.org (licencia Creative Commons Atribucion 4.0,
salvo que el pie de foto diga otra cosa). Baja las piezas elegidas y guarda, junto a cada
archivo, su titulo, descripcion, credito y licencia (creditos.csv, creditos.txt).

Solo usa la biblioteca estandar de Python. No necesita claves.

Uso (desde esta carpeta):
  python buscar_rubin.py                      -> 40 piezas de la coleccion "featured-media"
  python buscar_rubin.py --max 60 --solo imagen
  python buscar_rubin.py --palabras "camera; dome; Milky Way"
  python buscar_rubin.py --prueba             -> solo revisa 3 fichas y guarda su HTML (para depurar)

Los archivos quedan en Material\\rubin\\imagenes y Material\\rubin\\videos.
"""
import argparse, csv, html, json, os, re, sys, time
import urllib.parse, urllib.request, urllib.error

BASE = os.path.dirname(os.path.abspath(__file__))
UA = "Mozilla/5.0 (KolegioMaterial/1.0; uso educativo y personal)"
SITIO = "https://rubinobservatory.org"
COLECCIONES = {
    "featured-media": "/gallery/collections/featured-media",
    "main-gallery": "/gallery/collections/main-gallery",
}
CREDITO_DEFECTO = "RubinObs/NOIRLab/SLAC/NSF/DOE/AURA"
LICENCIA_DEFECTO = "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)"
MAX_MB_IMG = 40     # si el original pesa mas, se usa la version grande reducida
MAX_MB_VIDEO = 900
TIMEOUT = 90

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


def pedir(url, binario=False):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    for intento in range(3):
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
                datos = r.read()
                return datos if binario else datos.decode("utf-8", errors="replace")
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and intento < 2:
                time.sleep(3 * (intento + 1))
                continue
            raise
        except Exception:
            if intento < 2:
                time.sleep(3)
                continue
            raise


def tamano_mb(url):
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=30) as r:
            n = r.headers.get("Content-Length")
            return int(n) / 1e6 if n else None
    except Exception:
        return None


def descargar(url, destino):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r, open(destino + ".part", "wb") as f:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            f.write(b)
    os.replace(destino + ".part", destino)


def limpiar(t):
    t = re.sub(r"<[^>]+>", " ", t or "")
    return re.sub(r"\s+", " ", html.unescape(t)).strip()


def nombre_seguro(t, largo=60):
    t = re.sub(r"[^A-Za-z0-9 _.-]", "", t or "").strip().replace(" ", "_")
    return (t or "pieza")[:largo]


def meta(pagina, clave):
    m = re.search(r'<meta[^>]+(?:property|name)=["\']%s["\'][^>]+content=["\']([^"\']*)["\']' % re.escape(clave), pagina, re.I)
    if not m:
        m = re.search(r'<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']%s["\']' % re.escape(clave), pagina, re.I)
    return html.unescape(m.group(1)) if m else ""


def listar_fichas(coleccion, paginas):
    """Devuelve [(url_ficha, titulo)] recorriendo el listado paginado."""
    ruta = COLECCIONES.get(coleccion, "/gallery/collections/" + coleccion)
    vistas, salida = set(), []
    for p in range(1, paginas + 1):
        try:
            pag = pedir("%s%s?page=%d" % (SITIO, ruta, p))
        except Exception as e:
            print("  pagina %d del listado: %s" % (p, e))
            break
        nuevos = 0
        for m in re.finditer(r'<a[^>]+href=["\'](%s/[a-z0-9]{20,})["\'][^>]*>(.*?)</a>' % re.escape(ruta), pag, re.I | re.S):
            href, texto = m.group(1), limpiar(m.group(2))
            if href in vistas:
                continue
            vistas.add(href)
            nuevos += 1
            salida.append((SITIO + href, texto))
        if nuevos == 0:
            break
        time.sleep(0.5)
    return salida


def leer_ficha(url, guardar_html=None):
    pag = pedir(url)
    if guardar_html:
        open(guardar_html, "w", encoding="utf-8").write(pag)
    titulo = meta(pag, "og:title") or limpiar((re.search(r"<h1[^>]*>(.*?)</h1>", pag, re.S) or [None, ""])[1])
    desc = meta(pag, "og:description") or meta(pag, "description")
    credito = ""
    m = re.search(r"(?:Credit|Cr[eé]dito)s?\s*[:\-]\s*([^<\n]{3,200})", limpiar(pag))
    if m:
        credito = re.split(r'[\\"<{}\[\]]', m.group(1))[0].strip(" .;,")
    licencia = LICENCIA_DEFECTO
    if re.search(r"CC0|public domain", pag, re.I):
        licencia = "Revisar: la ficha menciona CC0 / dominio publico"
    # Todos los enlaces directos a canto (imagenes y videos)
    enlaces = []
    for m in re.finditer(r'https?://[Rr]ubin\.canto\.com/direct/(image|video|document)/[A-Za-z0-9]+/[^\s"\'<>\\]+', pag):
        u = html.unescape(m.group(0)).rstrip("),;")
        if u not in enlaces:
            enlaces.append(u)
    for m in re.finditer(r'https?://[^\s"\'<>\\]+\.(?:mp4|mov|webm)(?:\?[^\s"\'<>\\]*)?', pag, re.I):
        u = html.unescape(m.group(0))
        if u not in enlaces:
            enlaces.append(u)
    return {"titulo": titulo, "descripcion": desc, "credito": credito or CREDITO_DEFECTO,
            "licencia": licencia, "enlaces": enlaces, "ficha": url}


def es_video(u):
    return bool(re.search(r"/direct/video/|\.mp4|\.mov|\.webm|content-type=video", u, re.I))


def elegir(enlaces, quiero_video):
    """Elige el mejor enlace: original (jpg/png/mp4) si existe; si es TIFF o muy pesado, la version grande reducida."""
    cand = [u for u in enlaces if es_video(u) == quiero_video]
    if not cand:
        return None, None
    originales = [u for u in cand if "/original" in u and not re.search(r"tiff?|photoshop|x-icon", u, re.I)]
    grandes = [u for u in cand if re.search(r"/m(\d+)/(\d+)", u)]
    grandes.sort(key=lambda u: -int(re.search(r"/m\d+/(\d+)", u).group(1)))
    return (originales[0] if originales else None), (grandes[0] if grandes else cand[0])


def ext_de(u, defecto):
    q = urllib.parse.parse_qs(urllib.parse.urlparse(u).query)
    nombre = (q.get("name") or [""])[0]
    m = re.search(r"\.([A-Za-z0-9]{2,4})$", nombre)
    if m:
        return "." + m.group(1).lower()
    ct = (q.get("content-type") or [""])[0]
    mapa = {"image/png": ".png", "image/jpeg": ".jpg", "video/mp4": ".mp4", "video/quicktime": ".mov"}
    if ct in mapa:
        return mapa[ct]
    m = re.search(r"\.(jpg|jpeg|png|tif|tiff|mp4|mov|webm)(?:\?|$)", u, re.I)
    return "." + m.group(1).lower() if m else defecto


def main():
    ap = argparse.ArgumentParser(description="Descarga imagenes y videos reales del Observatorio Rubin (CC BY 4.0).")
    ap.add_argument("--coleccion", default="featured-media", help="featured-media (por defecto) o main-gallery")
    ap.add_argument("--paginas", type=int, default=4, help="Paginas del listado a recorrer (30 fichas por pagina)")
    ap.add_argument("--max", type=int, default=40, help="Maximo de piezas a descargar")
    ap.add_argument("--solo", choices=["imagen", "video", "todo"], default="todo")
    ap.add_argument("--palabras", default="", help='Solo fichas cuyo titulo o descripcion contenga alguna (separadas por ;)')
    ap.add_argument("--salida", default=os.path.join(BASE, "rubin"))
    ap.add_argument("--prueba", action="store_true", help="Revisa 3 fichas, guarda su HTML y no descarga nada")
    a = ap.parse_args()

    carp_img = os.path.join(a.salida, "imagenes")
    carp_vid = os.path.join(a.salida, "videos")
    os.makedirs(carp_img, exist_ok=True)
    os.makedirs(carp_vid, exist_ok=True)

    print("Listando fichas de la coleccion %s ..." % a.coleccion)
    fichas = listar_fichas(a.coleccion, 1 if a.prueba else a.paginas)
    print("  %d fichas encontradas" % len(fichas))
    if not fichas:
        print("No se encontraron fichas. Revise la conexion o avise para ajustar el script.")
        return
    palabras = [p.strip().lower() for p in a.palabras.split(";") if p.strip()]

    filas, hechos = [], 0
    depur = os.path.join(a.salida, "_depuracion")
    for i, (url, titulo) in enumerate(fichas, 1):
        if hechos >= a.max or (a.prueba and i > 3):
            break
        try:
            f = leer_ficha(url, os.path.join(depur, "ficha_%02d.html" % i) if a.prueba and os.makedirs(depur, exist_ok=True) is None else None)
        except Exception as e:
            print("[%d] %s: no se pudo leer (%s)" % (i, titulo, e))
            continue
        if palabras and not any(p in (f["titulo"] + " " + f["descripcion"]).lower() for p in palabras):
            continue
        if a.prueba:
            print("\n[%d] %s\n  credito: %s\n  enlaces: %d" % (i, f["titulo"], f["credito"], len(f["enlaces"])))
            for u in f["enlaces"][:8]:
                print("   -", u[:150])
            continue
        for quiero_video in (False, True):
            if (a.solo == "imagen" and quiero_video) or (a.solo == "video" and not quiero_video):
                continue
            original, grande = elegir(f["enlaces"], quiero_video)
            if not (original or grande):
                continue
            tope = MAX_MB_VIDEO if quiero_video else MAX_MB_IMG
            url_bajar = original or grande
            mb = tamano_mb(original) if original else None
            if original and mb is not None and mb > tope and grande and not quiero_video:
                url_bajar = grande
            if quiero_video and not original:
                print("[%d] %s: video sin archivo original, se omite" % (i, f["titulo"]))
                continue
            if quiero_video and mb is not None and mb > tope:
                print("[%d] %s: pesa %.0f MB, se omite" % (i, f["titulo"], mb))
                continue
            carpeta = carp_vid if quiero_video else carp_img
            base = "%03d_%s" % (hechos + 1, nombre_seguro(f["titulo"]))
            destino = os.path.join(carpeta, base + ext_de(url_bajar, ".mp4" if quiero_video else ".jpg"))
            try:
                print("[%d] %s -> %s" % (i, f["titulo"], os.path.basename(destino)))
                descargar(url_bajar, destino)
            except Exception as e:
                print("    fallo la descarga: %s" % e)
                continue
            hechos += 1
            filas.append({"archivo": os.path.relpath(destino, a.salida), "tipo": "video" if quiero_video else "imagen",
                          "titulo": f["titulo"], "descripcion": f["descripcion"], "credito": f["credito"],
                          "licencia": f["licencia"], "ficha": f["ficha"],
                          "mb": round(os.path.getsize(destino) / 1e6, 2)})
        time.sleep(0.4)

    if a.prueba:
        print("\nPrueba terminada. HTML guardado en %s" % depur)
        return
    if not filas:
        print("No se descargo nada.")
        return
    ruta_csv = os.path.join(a.salida, "creditos.csv")
    nuevo = not os.path.exists(ruta_csv)
    with open(ruta_csv, "a", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, fieldnames=list(filas[0].keys()))
        if nuevo:
            w.writeheader()
        w.writerows(filas)
    with open(os.path.join(a.salida, "creditos.txt"), "w", encoding="utf-8") as fh:
        fh.write("Imagenes y videos: %s. Licencia Creative Commons Atribucion 4.0.\n"
                 "Fuente: Observatorio Vera C. Rubin (rubinobservatory.org)\n\n" % CREDITO_DEFECTO)
        for r in filas:
            fh.write("%s | %s | credito: %s | %s | %s\n" % (r["archivo"], r["titulo"], r["credito"], r["licencia"], r["ficha"]))
    print("\nListo: %d archivos en %s" % (len(filas), a.salida))
    print("Creditos en creditos.txt y creditos.csv")


if __name__ == "__main__":
    main()
