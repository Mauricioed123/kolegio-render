# -*- coding: utf-8 -*-
"""Atiende un pedido de material (imágenes, clips y música) dentro de GitHub.

Lee pedidos/pedido.json (o los datos del formulario de GitHub), ejecuta los buscadores y deja todo en
resultado/ con una hoja de miniaturas y un resumen. Las claves llegan como secretos y nunca se escriben.
"""
import glob, json, os, re, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(AQUI, "buscadores")
SAL = os.path.abspath("resultado")


def leer_pedido():
    if os.environ.get("EVENTO") == "workflow_dispatch":
        e = lambda k, d="": os.environ.get("P_" + k, d).strip()
        return {"codigo": e("CODIGO"), "formato": e("FORMATO", "todos"),
                "material": [{"tema": e("TEMA"), "busquedas": e("BUSQUEDAS"), "imagenes": int(e("IMAGENES") or 0),
                              "clips": int(e("CLIPS") or 0)}] if e("TEMA") else [],
                "musica": {"busquedas": e("MUSICA"), "cantidad": 4} if e("MUSICA") else None}
    return json.load(open("pedidos/pedido.json", encoding="utf-8"))


def correr(*args):
    print("\n>>", os.path.basename(args[0]), flush=True)
    subprocess.run([sys.executable, *map(str, args)], check=False)


def hoja():
    """Una hoja con miniaturas numeradas de todo lo descargado."""
    from PIL import Image, ImageDraw, ImageOps
    arch = sorted(glob.glob(SAL + "/material/*/imagenes/*")) + sorted(glob.glob(SAL + "/material/*/clips/*"))
    celdas, danados = [], []
    for f in arch:
        try:
            src = f
            if "/clips/" in f:
                src = "/tmp/cuadro.jpg"
                if os.path.exists(src):
                    os.remove(src)
                subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", "1", "-i", f, "-frames:v", "1", src], check=True)
            im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
            im.thumbnail((360, 270)); celdas.append((f, im))
        except Exception:
            danados.append(os.path.relpath(f, SAL)); os.remove(f)
    if celdas:
        col = 4; fil = -(-len(celdas) // col)
        H = Image.new("RGB", (col * 380, fil * 310), "white"); d = ImageDraw.Draw(H)
        for i, (f, im) in enumerate(celdas):
            x, y = i % col * 380 + 10, i // col * 310 + 8
            H.paste(im, (x, y))
            d.text((x, y + 274), ("CLIP " if "/clips/" in f else "") + os.path.basename(f)[:52], fill="black")
        H.save(SAL + "/hoja_de_miniaturas.jpg", quality=85)
    return len(celdas), danados


def main():
    p = leer_pedido()
    codigo = re.sub(r"[^a-z0-9_-]", "", (p.get("codigo") or "prueba").lower())[:40] or "prueba"
    fmt = p.get("formato") if p.get("formato") in ("h", "v") else "todos"
    os.makedirs(SAL, exist_ok=True)
    for m in p.get("material") or []:
        correr(os.path.join(B, "buscar_material_nube.py"), m["tema"], "--busquedas", m.get("busquedas", ""),
               "--imagenes", min(int(m.get("imagenes", 3)), 30), "--clips", min(int(m.get("clips", 2)), 15),
               "--formato", fmt, "--salida", os.path.join(SAL, "material"))
    mu = p.get("musica")
    if mu:
        n = min(int(mu.get("cantidad", 4)), 10)
        lim = ["--min", mu.get("min", 60), "--max", mu.get("max", 420), "--n", n]
        if os.environ.get("FREESOUND_API_KEY") or os.environ.get("JAMENDO_CLIENT_ID"):
            correr(os.path.join(B, "buscar_musica.py"), mu["busquedas"], *lim, "--salida", SAL + "/musica/con_clave")
            j = SAL + "/musica/con_clave/candidatas.json"   # la dirección de descarga lleva el identificador de la cuenta
            if os.path.exists(j):
                d = json.load(open(j, encoding="utf-8")); [c.pop("audio", None) for c in d]
                json.dump(d, open(j, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        correr(os.path.join(B, "buscar_musica_abierta.py"), mu["busquedas"], *lim, "--salida", SAL + "/musica/abierta")
    n, malos = hoja()
    pistas = glob.glob(SAL + "/musica/*/*.mp3")
    res = {"codigo": codigo, "imagenes_y_clips": n, "danados_descartados": malos, "pistas": len(pistas)}
    json.dump(res, open(SAL + "/resumen.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("\nRESUMEN", res)
    with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as f:
        f.write("codigo=%s\n" % codigo)
    if not n and not pistas:
        sys.exit("No se encontró nada: pruebe con otras búsquedas, también en inglés.")


if __name__ == "__main__":
    main()
