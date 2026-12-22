# -*- coding: utf-8 -*-
"""Buscador de música libre SIN clave (Openverse, que reúne Jamendo, Freesound, Wikimedia y otros).

Complementa a buscar_musica.py: sirve cuando no hay claves guardadas. Usa sus mismas reglas:
descarta licencias NC (no comercial), ND (sin modificaciones) y, salvo que se pida, SA.
Uso:  python buscar_musica_abierta.py "calm piano; soft strings" --n 4 --min 90 --salida carpeta
"""
import argparse, json, os, re, urllib.parse
from buscar_musica import pedir, limpio, buscar_ffmpeg, medir_volumen, medir_tempo


def buscar(consulta, dmin, dmax, permitir_sa):
    vistos, out = set(), []
    for q in consulta:
        url = "https://api.openverse.org/v1/audio/?" + urllib.parse.urlencode({
            "q": q, "license_type": "commercial,modification", "category": "music",
            "page_size": 20, "mature": "false"})
        try:
            r = pedir(url)
        except Exception as e:
            print("  Openverse falló en '%s': %s" % (q, type(e).__name__))
            continue
        utiles = 0
        for x in r.get("results", []):
            lic, dur = (x.get("license") or "").lower(), (x.get("duration") or 0) / 1000
            if x["id"] in vistos or not x.get("url") or "nc" in lic or "nd" in lic or ("sa" in lic and not permitir_sa):
                continue
            if not dmin <= dur <= dmax:
                continue
            vistos.add(x["id"]); utiles += 1
            nom_lic = {"cc0": "CC0 (dominio público)", "pdm": "Dominio público"}.get(
                lic, "CC %s %s" % (lic.upper(), x.get("license_version") or ""))
            out.append({"fuente": x.get("source") or "Openverse", "titulo": x.get("title") or "sin título",
                        "autor": x.get("creator") or "Desconocido", "duracion": round(dur, 1), "licencia": nom_lic.strip(),
                        "licencia_url": x.get("license_url") or "", "pagina": x.get("foreign_landing_url") or "",
                        "busqueda": q, "_audio": x["url"]})
        print("  '%s': %d útiles" % (q, utiles))
    # por turnos entre búsquedas, para que haya variedad
    grupos = {}
    for c in out:
        grupos.setdefault(c["busqueda"], []).append(c)
    lista = []
    while any(grupos.values()):
        for g in grupos.values():
            if g:
                lista.append(g.pop(0))
    return lista


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("consulta")
    ap.add_argument("--min", type=int, default=60)
    ap.add_argument("--max", type=int, default=420)
    ap.add_argument("--n", type=int, default=4)
    ap.add_argument("--permitir-sa", action="store_true")
    ap.add_argument("--salida", required=True)
    a = ap.parse_args()
    os.makedirs(a.salida, exist_ok=True)
    ff, ok = buscar_ffmpeg(), []
    for c in buscar([q.strip() for q in a.consulta.split(";") if q.strip()], a.min, a.max, a.permitir_sa):
        if len(ok) >= a.n:
            break
        nom = "%02d_%s_%s.mp3" % (len(ok) + 1, limpio(c["fuente"]).lower(), limpio(c["titulo"]))
        ruta = os.path.join(a.salida, nom)
        try:
            datos = pedir(c.pop("_audio"), binario=True)
            with open(ruta, "wb") as f:
                f.write(datos)
        except Exception as e:
            print("  no se pudo bajar '%s': %s" % (c["titulo"], type(e).__name__))
            continue
        c["archivo"] = nom
        c["lufs"], c["pico_db"] = medir_volumen(ff, ruta) if ff else (None, None)
        if ff and c["lufs"] is None:
            os.remove(ruta); print("  descartada (no es un audio válido):", c["titulo"]); continue
        c["tempo_bpm"] = medir_tempo(ruta)
        c["credito"] = 'Música: "%s" de %s (%s) - %s - %s' % (c["titulo"], c["autor"], c["fuente"], c["licencia"], c["pagina"])
        ok.append(c)
        print("  OK", nom, "[%s, %d s]" % (c["licencia"], c["duracion"]))
    json.dump(ok, open(os.path.join(a.salida, "candidatas.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(a.salida, "creditos.txt"), "w", encoding="utf-8") as f:
        f.writelines(c["credito"] + "\n" for c in ok)
    print("Listo: %d candidatas" % len(ok))


if __name__ == "__main__":
    main()
