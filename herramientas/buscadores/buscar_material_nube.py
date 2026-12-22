# -*- coding: utf-8 -*-
"""buscar_material.py para la nube: mismos argumentos y reglas, pero reintenta cuando una fuente responde
"ocupado" (Wikimedia lo hace a menudo y el original lo contaba como cero resultados, sin avisar)."""
import time
import buscar_material as b

_original = b.pedir_json


def pedir_json(url, headers=None):
    for espera in (4, 10, 20, 35, 0):
        d = _original(url, headers)
        error = d.get("error") if isinstance(d, dict) else None
        if not error:
            return d
        if espera:
            time.sleep(espera)
    raise RuntimeError("la fuente sigue ocupada: %s" % (error.get("code") if isinstance(error, dict) else error))


b.pedir_json = pedir_json
if __name__ == "__main__":
    b.main()
