# Buscador de material libre para los videos de Kolegio.
# Busca y descarga imagenes y clips cortos libres de derechos y guarda, junto a cada archivo,
# su fuente, autor y licencia (creditos.csv, creditos.json y creditos.txt).
#
# Fuentes:
#   - Openverse, Wikimedia Commons y NASA: no necesitan clave.
#   - Pixabay, Smithsonian y Pexels: necesitan una clave gratuita. Se lee de las variables de entorno
#     PIXABAY_API_KEY, SMITHSONIAN_API_KEY y PEXELS_API_KEY, o del archivo "claves_material.txt".
#     Si falta una clave, esa fuente simplemente se salta (Pexels hoy no entrega claves nuevas).
#
# Uso (desde esta carpeta):
#   python buscar_material.py "volcanes"
#   python buscar_material.py "volcanes" --busquedas "volcán; volcano; lava" --imagenes 3 --clips 2 --formato v
#
# Los archivos quedan en Material\<tema>\imagenes y Material\<tema>\clips.
# Solo usa la biblioteca estandar de Python (no hay que instalar nada).
import argparse, csv, html, json, os, re, sys, time
import urllib.parse, urllib.request, urllib.error

BASE = os.path.dirname(os.path.abspath(__file__))
UA = "KolegioMaterial/1.0 (script educativo; uso personal)"
MAX_MB_CLIP = 80          # no baja clips mas pesados que esto
MAX_SEG_CLIP = 30         # duracion maxima de un clip (cuando la fuente la informa)
TIMEOUT = 60

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


# ----------------------------------------------------------------- utilidades
def leer_claves():
    claves = {"PEXELS": os.environ.get("PEXELS_API_KEY", "").strip(),
              "PIXABAY": os.environ.get("PIXABAY_API_KEY", "").strip(),
              "SMITHSONIAN": os.environ.get("SMITHSONIAN_API_KEY", "").strip()}
    ruta = os.path.join(BASE, "claves_material.txt")
    if os.path.exists(ruta):
        for linea in open(ruta, encoding="utf-8-sig"):
            linea = linea.strip()
            if not linea or linea.startswith("#") or "=" not in linea:
                continue
            k, v = linea.split("=", 1)
            k, v = k.strip().upper(), v.strip().strip('"').strip("'")
            if k in claves and v and not claves[k] and "PEGUE" not in v.upper():
                claves[k] = v
    return claves


def pedir_json(url, headers=None):
    h = {"User-Agent": UA, "Accept": "application/json"}
    h.update(headers or {})
    req = urllib.request.Request(url, headers=h)
    for intento in range(3):
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and intento < 2:
                time.sleep(3 * (intento + 1))
                continue
            if e.code in (401, 403):
                raise RuntimeError(f"clave rechazada o sin permiso (error {e.code})")
            raise RuntimeError(f"error {e.code}")
        except urllib.error.URLError as e:
            if intento < 2:
                time.sleep(2)
                continue
            raise RuntimeError(f"sin conexion ({e.reason})")


def url_segura(url):
    # algunas URLs (NASA) traen espacios u otros caracteres
    p = urllib.parse.urlsplit(url)
    return urllib.parse.urlunsplit((p.scheme, p.netloc, urllib.parse.quote(p.path, safe="/%~"),
                                    p.query, p.fragment))


def descargar(url, destino, max_mb=None):
    req = urllib.request.Request(url_segura(url), headers={"User-Agent": UA})
    tmp = destino + ".parcial"
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        largo = int(r.headers.get("Content-Length") or 0)
        if max_mb and largo > max_mb * 1024 * 1024:
            raise RuntimeError(f"muy pesado ({largo // 1048576} MB)")
        total = 0
        with open(tmp, "wb") as f:
            while True:
                bloque = r.read(1 << 16)
                if not bloque:
                    break
                total += len(bloque)
                if max_mb and total > max_mb * 1024 * 1024:
                    f.close()
                    os.remove(tmp)
                    raise RuntimeError(f"muy pesado (más de {max_mb} MB)")
                f.write(bloque)
    os.replace(tmp, destino)
    return total


def limpiar_html(texto):
    texto = re.sub(r"<[^>]+>", " ", texto or "")
    return re.sub(r"\s+", " ", html.unescape(texto)).strip()


def nombre_carpeta(texto):
    texto = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", texto).strip().rstrip(".")
    return re.sub(r"\s+", " ", texto)[:80] or "tema"


def extension(url, defecto):
    ext = os.path.splitext(urllib.parse.urlsplit(url).path)[1].lower()
    return ext if ext in (".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm", ".ogv", ".mov") else defecto


def orientacion_ok(ancho, alto, formato):
    if not formato or not ancho or not alto:
        return True
    return ancho >= alto if formato == "h" else alto >= ancho


def q(texto):
    return urllib.parse.quote(texto)


# ----------------------------------------------------------------- fuentes
# Cada funcion devuelve una lista de candidatos (dict) con: fuente, id, url, titulo, autor,
# autor_url, licencia, licencia_url, pagina, ancho, alto, duracion.

def pexels(busqueda, tipo, cantidad, formato, clave):
    orient = {"h": "&orientation=landscape", "v": "&orientation=portrait"}.get(formato, "")
    head = {"Authorization": clave}
    n = min(max(cantidad * 3, 5), 40)
    res = []
    if tipo == "imagen":
        d = pedir_json(f"https://api.pexels.com/v1/search?query={q(busqueda)}&per_page={n}&locale=es-ES{orient}", head)
        for p in d.get("photos", []):
            src = p.get("src", {})
            res.append(dict(fuente="Pexels", id=p.get("id"), url=src.get("large2x") or src.get("original"),
                            titulo=p.get("alt") or "", autor=p.get("photographer", ""),
                            autor_url=p.get("photographer_url", ""), licencia="Licencia Pexels (uso libre, sin atribución obligatoria)",
                            licencia_url="https://www.pexels.com/license/", pagina=p.get("url", ""),
                            ancho=p.get("width"), alto=p.get("height"), duracion=""))
    else:
        d = pedir_json(f"https://api.pexels.com/videos/search?query={q(busqueda)}&per_page={n}&locale=es-ES{orient}", head)
        for v in d.get("videos", []):
            dur = v.get("duration") or 0
            if dur and dur > MAX_SEG_CLIP:
                continue
            archivos = [a for a in v.get("video_files", []) if a.get("file_type") == "video/mp4" and a.get("link")]
            if not archivos:
                continue
            # el mas cercano a 1080 de lado menor, sin pasarse de 4K
            def puntaje(a):
                lado = min(a.get("width") or 0, a.get("height") or 0)
                return abs(lado - 1080) + (10000 if lado > 2160 else 0)
            a = min(archivos, key=puntaje)
            user = v.get("user", {})
            res.append(dict(fuente="Pexels", id=v.get("id"), url=a["link"], titulo="",
                            autor=user.get("name", ""), autor_url=user.get("url", ""),
                            licencia="Licencia Pexels (uso libre, sin atribución obligatoria)",
                            licencia_url="https://www.pexels.com/license/", pagina=v.get("url", ""),
                            ancho=a.get("width"), alto=a.get("height"), duracion=dur))
    return res


def pixabay(busqueda, tipo, cantidad, formato, clave):
    n = min(max(cantidad * 3, 5), 50)
    lic = "Licencia de contenido Pixabay (uso libre, sin atribución obligatoria)"
    lic_url = "https://pixabay.com/service/license-summary/"
    res = []
    if tipo == "imagen":
        orient = {"h": "&orientation=horizontal", "v": "&orientation=vertical"}.get(formato, "")
        d = pedir_json(f"https://pixabay.com/api/?key={q(clave)}&q={q(busqueda[:100])}&lang=es&image_type=photo"
                       f"&safesearch=true&per_page={n}{orient}")
        for h in d.get("hits", []):
            res.append(dict(fuente="Pixabay", id=h.get("id"), url=h.get("largeImageURL") or h.get("webformatURL"),
                            titulo=h.get("tags", ""), autor=h.get("user", ""),
                            autor_url=f"https://pixabay.com/users/{h.get('user','')}-{h.get('user_id','')}/",
                            licencia=lic, licencia_url=lic_url, pagina=h.get("pageURL", ""),
                            ancho=h.get("imageWidth"), alto=h.get("imageHeight"), duracion=""))
    else:
        d = pedir_json(f"https://pixabay.com/api/videos/?key={q(clave)}&q={q(busqueda[:100])}&lang=es"
                       f"&safesearch=true&per_page={n}")
        for h in d.get("hits", []):
            dur = h.get("duration") or 0
            if dur and dur > MAX_SEG_CLIP:
                continue
            vids = h.get("videos", {})
            a = next((vids[k] for k in ("large", "medium", "small") if vids.get(k, {}).get("url")), None)
            if not a or not orientacion_ok(a.get("width"), a.get("height"), formato):
                continue
            res.append(dict(fuente="Pixabay", id=h.get("id"), url=a["url"], titulo=h.get("tags", ""),
                            autor=h.get("user", ""),
                            autor_url=f"https://pixabay.com/users/{h.get('user','')}-{h.get('user_id','')}/",
                            licencia=lic, licencia_url=lic_url, pagina=h.get("pageURL", ""),
                            ancho=a.get("width"), alto=a.get("height"), duracion=dur))
    return res


LICENCIAS_OK = ("cc0", "public domain", "pd", "dominio público", "cc by", "cc-by", "attribution")


def wikimedia(busqueda, tipo, cantidad, formato, clave=None):
    filtro = "filetype:bitmap" if tipo == "imagen" else "filetype:video"
    n = min(max(cantidad * 4, 8), 50)
    url = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search"
           f"&gsrsearch={q(busqueda + ' ' + filtro)}&gsrnamespace=6&gsrlimit={n}"
           "&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1920")
    d = pedir_json(url)
    paginas = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    res = []
    for p in paginas:
        info = (p.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata", {})
        val = lambda k: limpiar_html(meta.get(k, {}).get("value", ""))
        lic = val("LicenseShortName")
        lic_l = lic.lower()
        if not lic or "nc" in lic_l.replace("-", " ").split() or "nd" in lic_l.replace("-", " ").split() \
                or not any(x in lic_l for x in LICENCIAS_OK):
            continue
        mime = info.get("mime", "")
        if tipo == "imagen":
            if not mime.startswith("image/"):
                continue
            descarga = info.get("thumburl") or info.get("url")
            ancho, alto = info.get("thumbwidth") or info.get("width"), info.get("thumbheight") or info.get("height")
            dur = ""
        else:
            if not mime.startswith("video/"):
                continue
            dur = info.get("duration") or ""
            if dur and float(dur) > MAX_SEG_CLIP:
                continue
            if info.get("size", 0) > MAX_MB_CLIP * 1024 * 1024:
                continue
            descarga, ancho, alto = info.get("url"), info.get("width"), info.get("height")
        if not descarga or not orientacion_ok(ancho, alto, formato):
            continue
        autor = val("Artist") or val("Credit") or "Desconocido"
        res.append(dict(fuente="Wikimedia Commons", id=p.get("pageid"), url=descarga,
                        titulo=p.get("title", "").replace("File:", "").replace("Archivo:", ""),
                        autor=autor[:200], autor_url="", licencia=lic, licencia_url=val("LicenseUrl"),
                        pagina=info.get("descriptionurl", ""), ancho=ancho, alto=alto,
                        duracion=round(float(dur), 1) if dur else ""))
    return res


def nasa(busqueda, tipo, cantidad, formato, clave=None):
    media = "image" if tipo == "imagen" else "video"
    d = pedir_json(f"https://images-api.nasa.gov/search?q={q(busqueda)}&media_type={media}&page_size={min(cantidad * 4, 50)}")
    res = []
    for item in d.get("collection", {}).get("items", [])[: cantidad * 4]:
        datos = (item.get("data") or [{}])[0]
        nid = datos.get("nasa_id", "")
        if not nid or not item.get("href"):
            continue
        try:
            archivos = pedir_json(url_segura(item["href"]))
        except Exception:
            continue
        archivos = [a if isinstance(a, str) else a.get("href", "") for a in archivos]
        if tipo == "imagen":
            orden = ("~large.jpg", "~orig.jpg", "~medium.jpg")
        else:
            orden = ("~medium.mp4", "~small.mp4", "~orig.mp4")
        url = next((a for suf in orden for a in archivos if a.lower().endswith(suf)), None)
        if not url:
            continue
        autor = datos.get("photographer") or datos.get("secondary_creator") or datos.get("center") or "NASA"
        res.append(dict(fuente="NASA", id=nid, url=url.replace("http://", "https://"), titulo=datos.get("title", ""),
                        autor=autor, autor_url="",
                        licencia="NASA, dominio público (no usar el logo de NASA ni insinuar respaldo)",
                        licencia_url="https://www.nasa.gov/nasa-brand-center/images-and-media/",
                        pagina=f"https://images.nasa.gov/details/{q(nid)}", ancho="", alto="", duracion=""))
        if len(res) >= cantidad * 2:
            break
    return res


def openverse(busqueda, tipo, cantidad, formato, clave=None):
    # Openverse no tiene videos: solo aporta imagenes. Sin clave (limite anonimo de 20 por pagina).
    if tipo != "imagen":
        return []
    aspecto = {"h": "&aspect_ratio=wide", "v": "&aspect_ratio=tall"}.get(formato, "")
    n = min(max(cantidad * 3, 5), 20)
    d = pedir_json(f"https://api.openverse.org/v1/images/?q={q(busqueda)}&page_size={n}"
                   f"&license_type=commercial,modification&mature=false{aspecto}")
    res = []
    for r in d.get("results", []):
        lic = (r.get("license") or "").lower()
        if not lic or "nc" in lic or "nd" in lic:
            continue
        nombre_lic = "CC0" if lic == "cc0" else ("Dominio público" if lic in ("pdm", "pd") else
                     f"CC {lic.upper()} {r.get('license_version') or ''}".strip())
        if not orientacion_ok(r.get("width"), r.get("height"), formato):
            continue
        res.append(dict(fuente="Openverse", id=r.get("id"), url=r.get("url"), titulo=r.get("title") or "",
                        autor=(r.get("creator") or "Desconocido") + (f" (vía {r.get('source') or r.get('provider')})"
                                                                     if r.get("source") or r.get("provider") else ""),
                        autor_url=r.get("creator_url") or "", licencia=nombre_lic,
                        licencia_url=r.get("license_url") or "", pagina=r.get("foreign_landing_url") or "",
                        ancho=r.get("width"), alto=r.get("height"), duracion=""))
    return res


def smithsonian(busqueda, tipo, cantidad, formato, clave):
    # Smithsonian Open Access: solo imagenes con licencia CC0. Clave gratis de api.data.gov.
    if tipo != "imagen":
        return []
    n = min(max(cantidad * 5, 10), 50)
    consulta = f'{busqueda} AND online_media_type:"Images"'
    d = pedir_json(f"https://api.si.edu/openaccess/api/v1.0/search?q={q(consulta)}&rows={n}&api_key={q(clave)}")
    res = []
    for row in d.get("response", {}).get("rows", []):
        cont = row.get("content", {})
        dnr = cont.get("descriptiveNonRepeating", {})
        acceso_reg = (dnr.get("metadata_usage") or {}).get("access", "")
        medios = (dnr.get("online_media") or {}).get("media", [])
        for m in medios:
            if m.get("type") != "Images":
                continue
            acceso = (m.get("usage") or {}).get("access") or acceso_reg
            if acceso != "CC0":
                continue
            recursos = {r.get("label", ""): r.get("url") for r in m.get("resources", []) if r.get("url")}
            url = recursos.get("High-resolution JPEG") or recursos.get("Screen Image") or m.get("content")
            if not url:
                continue
            nombres = (cont.get("freetext") or {}).get("name") or []
            autor = nombres[0].get("content") if nombres else ""
            unidad = dnr.get("data_source") or dnr.get("unit_code") or "Smithsonian"
            res.append(dict(fuente="Smithsonian", id=row.get("id") or m.get("idsId"), url=url,
                            titulo=(dnr.get("title") or {}).get("content") or row.get("title", ""),
                            autor=(f"{autor} / " if autor else "") + unidad, autor_url="",
                            licencia="CC0 (Smithsonian Open Access, uso libre)",
                            licencia_url="https://www.si.edu/openaccess", pagina=dnr.get("record_link") or dnr.get("guid") or "",
                            ancho="", alto="", duracion=""))
            break
    return res


FUENTES = {"pexels": pexels, "pixabay": pixabay, "openverse": openverse, "smithsonian": smithsonian,
           "wikimedia": wikimedia, "nasa": nasa}
ORDEN_DEFECTO = ["pixabay", "openverse", "smithsonian", "wikimedia", "nasa", "pexels"]


# ----------------------------------------------------------------- principal
CAMPOS = ["archivo", "tipo", "fuente", "titulo", "autor", "autor_url", "licencia", "licencia_url",
          "pagina", "url_descarga", "busqueda", "ancho", "alto", "duracion_seg", "fecha_descarga"]


def guardar_creditos(carpeta, filas, tema):
    with open(os.path.join(carpeta, "creditos.json"), "w", encoding="utf-8") as f:
        json.dump(filas, f, ensure_ascii=False, indent=2)
    with open(os.path.join(carpeta, "creditos.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=CAMPOS, delimiter=";")
        w.writeheader()
        w.writerows(filas)
    with open(os.path.join(carpeta, "creditos.txt"), "w", encoding="utf-8") as f:
        f.write(f"Créditos del material ({tema})\n")
        f.write("Para copiar en la descripción del video. Las licencias CC BY y CC BY-SA exigen nombrar al autor.\n\n")
        for r in filas:
            f.write(f"- {r['archivo']}: \"{r['titulo'] or 'sin título'}\", de {r['autor']} ({r['fuente']}). "
                    f"Licencia: {r['licencia']}. {r['pagina']}\n")


def buscar_tipo(tipo, cantidad, busquedas, fuentes, claves, formato, ya_vistos, todos=None):
    # candidatos separados por (búsqueda, fuente)
    candidatos = {(b, f): [] for b in busquedas for f in fuentes}
    for f in fuentes:
        clave = claves.get(f.upper())
        if f in ("pexels", "pixabay", "smithsonian") and not clave:
            continue
        for b in busquedas:
            try:
                encontrados = FUENTES[f](b, tipo, cantidad, formato, clave)
                print(f"   {f:<9} '{b}': {len(encontrados)} {tipo}(es) encontrados")
            except Exception as e:
                print(f"   {f:<9} '{b}': no se pudo buscar ({e})")
                continue
            for c in encontrados:
                c["busqueda"] = b
                c["tipo"] = tipo
                if todos is not None:
                    todos.append(c)
                if c["pagina"] not in ya_vistos and c.get("url"):
                    candidatos[(b, f)].append(c)
    # se reparten por turnos entre búsquedas y, dentro de cada búsqueda, entre fuentes,
    # para que todas las búsquedas aporten algo y haya variedad de fuentes
    lista, vistos = [], set()
    while any(candidatos.values()):
        for i, b in enumerate(busquedas):
            k = i % len(fuentes)
            for f in fuentes[k:] + fuentes[:k]:  # cada búsqueda parte por una fuente distinta
                if candidatos[(b, f)]:
                    c = candidatos[(b, f)].pop(0)
                    if c["pagina"] not in vistos:
                        vistos.add(c["pagina"])
                        lista.append(c)
                    break  # una por búsqueda en cada vuelta
            # la próxima vuelta empieza por otra fuente
        fuentes = fuentes[1:] + fuentes[:1]
    return lista


def guardar_candidatos(carpeta, todos, bajados_pag, tema):
    """Lista de todo lo encontrado (antes de filtrar repetidos), marcando lo descargado."""
    campos = ["descargado", "tipo", "fuente", "busqueda", "titulo", "pagina", "url_descarga"]
    filas = [dict(descargado="SI" if c["pagina"] in bajados_pag else "", tipo=c.get("tipo", ""),
                  fuente=c.get("fuente", ""), busqueda=c.get("busqueda", ""), titulo=c.get("titulo", ""),
                  pagina=c.get("pagina", ""), url_descarga=c.get("url", "")) for c in todos]
    with open(os.path.join(carpeta, "candidatos.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=campos, delimiter=";")
        w.writeheader()
        w.writerows(filas)
    with open(os.path.join(carpeta, "candidatos.txt"), "w", encoding="utf-8") as f:
        f.write(f"Todo lo encontrado ({tema}). [X] = descargado. Título y etiquetas según la fuente.\n")
        for tipo in ("imagen", "clip"):
            grupo = [r for r in filas if r["tipo"] == tipo]
            if not grupo:
                continue
            f.write(f"\n=== {'IMÁGENES' if tipo == 'imagen' else 'CLIPS'} ({len(grupo)}) ===\n")
            for b in dict.fromkeys(r["busqueda"] for r in grupo):
                f.write(f"\n-- Búsqueda: {b}\n")
                for r in grupo:
                    if r["busqueda"] == b:
                        marca = "[X]" if r["descargado"] else "[ ]"
                        f.write(f"{marca} {r['fuente']}: {r['titulo'] or 'sin título'}\n     {r['pagina']}\n")


def main():
    ap = argparse.ArgumentParser(description="Busca y descarga imágenes y clips libres de derechos para un video.")
    ap.add_argument("tema", help="Tema del video. Es el nombre de la carpeta y la búsqueda por defecto.")
    ap.add_argument("--busquedas", default="", help='Búsquedas separadas por punto y coma, ej: "volcán; volcano"')
    ap.add_argument("--imagenes", type=int, default=3, help="Cantidad de imágenes (por defecto 3)")
    ap.add_argument("--clips", type=int, default=2, help="Cantidad de clips (por defecto 2)")
    ap.add_argument("--formato", choices=["h", "v", "todos"], default="todos",
                    help="h = horizontal, v = vertical, todos = sin filtro")
    ap.add_argument("--fuentes", default=",".join(ORDEN_DEFECTO),
                    help="Fuentes a usar, en orden de preferencia: pixabay,openverse,smithsonian,wikimedia,nasa,pexels")
    ap.add_argument("--salida", default=os.path.join(BASE), help="Carpeta donde se crea la carpeta del tema")
    a = ap.parse_args()

    formato = None if a.formato == "todos" else a.formato
    busquedas = [b.strip() for b in a.busquedas.split(";") if b.strip()] or [a.tema.strip()]
    fuentes = [f.strip().lower() for f in a.fuentes.split(",") if f.strip().lower() in FUENTES]
    claves = leer_claves()

    carpeta = os.path.join(a.salida, nombre_carpeta(a.tema))
    os.makedirs(os.path.join(carpeta, "imagenes"), exist_ok=True)
    os.makedirs(os.path.join(carpeta, "clips"), exist_ok=True)
    ruta_json = os.path.join(carpeta, "creditos.json")
    filas = json.load(open(ruta_json, encoding="utf-8")) if os.path.exists(ruta_json) else []
    ya_vistos = {r["pagina"] for r in filas}
    todos = []  # todo lo encontrado en esta pasada, para candidatos.txt

    print(f"Tema: {a.tema}")
    print(f"Búsquedas: {', '.join(busquedas)}")
    for f in ("pixabay", "smithsonian"):
        if f in fuentes and not claves[f.upper()]:
            print(f"Aviso: no hay clave de {f.capitalize()}, esa fuente se salta.")
    print(f"Carpeta: {carpeta}\n")

    for tipo, cantidad, sub, defecto in (("imagen", a.imagenes, "imagenes", ".jpg"), ("clip", a.clips, "clips", ".mp4")):
        if cantidad <= 0:
            continue
        print(f"Buscando {cantidad} {'imágenes' if tipo == 'imagen' else 'clips'}...")
        lista = buscar_tipo(tipo, cantidad, busquedas, fuentes, claves, formato, ya_vistos, todos)
        n_prev = sum(1 for r in filas if r["tipo"] == tipo)
        bajados = 0
        for c in lista:
            if bajados >= cantidad:
                break
            num = n_prev + bajados + 1
            nombre = f"{num:02d}_{c['fuente'].split()[0].lower()}_{c['id']}{extension(c['url'], defecto)}"
            nombre = re.sub(r'[<>:"/\\|?*\s]', "_", nombre)
            destino = os.path.join(carpeta, sub, nombre)
            try:
                peso = descargar(c["url"], destino, MAX_MB_CLIP if tipo == "clip" else 40)
            except Exception as e:
                print(f"   (se salta uno de {c['fuente']}: {e})")
                continue
            bajados += 1
            print(f"   OK {sub}/{nombre}  ({peso / 1048576:.1f} MB, {c['fuente']}, {c['licencia'].split('(')[0].strip()})")
            filas.append(dict(archivo=f"{sub}/{nombre}", tipo=tipo, fuente=c["fuente"], titulo=c["titulo"],
                              autor=c["autor"], autor_url=c["autor_url"], licencia=c["licencia"],
                              licencia_url=c["licencia_url"], pagina=c["pagina"], url_descarga=c["url"],
                              busqueda=c["busqueda"], ancho=c["ancho"] or "", alto=c["alto"] or "",
                              duracion_seg=c["duracion"], fecha_descarga=time.strftime("%Y-%m-%d")))
            guardar_creditos(carpeta, filas, a.tema)
        if bajados < cantidad:
            print(f"   Solo se consiguieron {bajados} de {cantidad}. Pruebe con otras búsquedas (también en inglés).")
        print()

    guardar_creditos(carpeta, filas, a.tema)
    guardar_candidatos(carpeta, todos, {r["pagina"] for r in filas}, a.tema)
    print(f"Listo. Créditos en: {os.path.join(carpeta, 'creditos.txt')}")
    print(f"Todo lo encontrado (descargado o no) en: {os.path.join(carpeta, 'candidatos.txt')}")


if __name__ == "__main__":
    main()
