# -*- coding: utf-8 -*-
"""Voz de respaldo cuando el PC está apagado y no se puede usar Google AI Studio.

Motor abierto Supertonic 3, sin claves. Corre en el espacio de Claude o en GitHub. Lee un guion .txt
(un párrafo por idea), genera frase por frase, comprueba cada una por transcripción y entrega:
  voz.wav  y  tiempos.json  (segundo de inicio y fin de cada frase, para sincronizar la imagen)
Uso:  python narrar.py guion.txt carpeta_salida [--voz 8] [--ritmo 0.97]
Requiere: pip install sherpa-onnx numpy soundfile
"""
import argparse, difflib, json, os, re, subprocess, unicodedata
import numpy as np, soundfile as sf, sherpa_onnx as so

M = os.path.expanduser("~/.cache/voz_kolegio/")
R = "https://github.com/k2-fsa/sherpa-onnx/releases/download/"
TTS, ASR = "sherpa-onnx-supertonic-3-tts-int8-2026-05-11", "sherpa-onnx-whisper-base"   # base: 208 MB; small pesa 639


def modelos():
    os.makedirs(M, exist_ok=True)
    for grupo, n in (("tts-models", TTS), ("asr-models", ASR)):
        if not os.path.isdir(M + n):
            subprocess.run("curl -sfL '%s%s/%s.tar.bz2' | tar xj -C '%s'" % (R, grupo, n, M), shell=True, check=True)
    d, w = M + TTS + "/", M + ASR + "/base-"
    c = so.OfflineTtsSupertonicModelConfig(
        duration_predictor=d + "duration_predictor.int8.onnx", text_encoder=d + "text_encoder.int8.onnx",
        vector_estimator=d + "vector_estimator.int8.onnx", vocoder=d + "vocoder.int8.onnx", tts_json=d + "tts.json",
        unicode_indexer=d + "unicode_indexer.bin", voice_style=d + "voice.bin")
    return (so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=c, num_threads=2))),
            so.OfflineRecognizer.from_whisper(w + "encoder.int8.onnx", w + "decoder.int8.onnx", w + "tokens.txt",
                                              language="es", num_threads=2))


def seseo(t):      # sin la "z" española
    return re.sub("C(?=[eiéí])", "S", re.sub("c(?=[eiéí])", "s", t.replace("z", "s").replace("Z", "S")))


def norma(t):
    t = unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode()
    return re.sub("c(?=[ei])|z", "s", " ".join(re.findall("[a-z]+", t)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("guion"); ap.add_argument("salida")
    ap.add_argument("--voz", type=int, default=8); ap.add_argument("--ritmo", type=float, default=.97)
    a = ap.parse_args(); os.makedirs(a.salida, exist_ok=True)
    tts, rec = modelos()
    parrafos = [p.strip() for p in re.split(r"\n\s*\n", open(a.guion, encoding="utf-8").read()) if p.strip()]
    sr = tts.sample_rate; t = .5; piezas = [np.zeros(int(t * sr), np.float32)]; filas = []
    for ip, p in enumerate(parrafos):
        frases = re.findall(r"[^.!?…]+[.!?…]+|[^.!?…]+$", " ".join(p.split()))
        for k, fr in enumerate(f.strip() for f in frases):
            mejor = (-1, None, "")
            for intento in range(4):
                g = so.GenerationConfig(); g.sid = a.voz; g.speed = a.ritmo + .01 * intento; g.num_steps = 24; g.extra = {"lang": "es"}
                x = np.array(tts.generate(seseo(fr), g).samples, np.float32)
                i = np.flatnonzero(np.abs(x) > .012); x = x[max(0, i[0] - 900):i[-1] + 2600]
                y = np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype(np.float32)
                s = rec.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(1500, "f"), y, np.zeros(8000, "f")])); rec.decode_stream(s)
                q = difflib.SequenceMatcher(None, norma(s.result.text), norma(fr)).ratio()
                if q > mejor[0]: mejor = (q, x, s.result.text)
                if q > .97: break
            q, x, oido = mejor; n = len(x); f = np.ones(n, np.float32)
            f[:350] = np.linspace(0, 1, 350); f[-1300:] = np.linspace(1, 0, 1300)
            x = x * f; x = x * (.12 / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)))
            pausa = .75 if k == len(frases) - 1 else .35
            filas.append({"parrafo": ip, "texto": fr, "inicio": round(t, 3), "fin": round(t + n / sr, 3), "calce": round(q, 2), "oido": oido})
            piezas += [x.astype(np.float32), np.zeros(int(pausa * sr), np.float32)]; t += n / sr + pausa
            if q < .85: print("REVISAR (%.2f): %s\n   se oye: %s" % (q, fr, oido))
    v = np.concatenate(piezas); v *= .89 / np.abs(v).max()
    sf.write(a.salida + "/voz.wav", v, sr)
    json.dump({"duracion": len(v) / sr, "frases": filas}, open(a.salida + "/tiempos.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Duración %.1f s, %d frases" % (len(v) / sr, len(filas)))


if __name__ == "__main__":
    main()
