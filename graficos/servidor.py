"""Servidor local del motor (puerto 8780) con varios hilos y cola larga: aguanta varios navegadores a la vez
(el http.server simple rechaza conexiones en Windows cuando 4 procesos piden cuadros al mismo tiempo)."""
import http.server, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class S(http.server.ThreadingHTTPServer): request_queue_size = 256; daemon_threads = True
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8780), H).serve_forever()
