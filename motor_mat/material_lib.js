// Material real para los videos Kolegio: fotos y clips con zoom lento y etiqueta de fuente,
// mapas con ruta animada, cifras destacadas y tarjetas de capítulo, con un solo color de acento.
// Cada "toma" es un plano que llena la pantalla; un tramo del guion (una escena) puede tener varias
// tomas seguidas, con fundido corto entre ellas, para que la imagen cambie cada 5 a 8 segundos.
// Lo usa plan_video.js (video armado desde plan_<código>.json); también se puede importar desde un
// scenes_<código>.js propio para mezclar material real con escenas 3D del kit.
import * as THREE from 'three';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const suave = u => lerp(u, sstep(0, 1, u), .35); // casi lineal, sin tirón al partir ni al terminar
export const FUNDIDO = .45; // segundos de fundido entre tomas de un mismo tramo

// ---------------------------------------------------------------- vista y cámara
// Plano de 10 unidades de alto a la distancia justa para que la cámara (fov 38) lo vea completo.
export const vista = A => ({ Vw: 10 * A.W / A.H, Vh: 10, d: 5 / Math.tan(THREE.MathUtils.degToRad(19)) });
export const camFija = A => { const { d } = vista(A); const p = new THREE.Vector3(0, 0, d), o = new THREE.Vector3(0, 0, 0); return () => [p, o, 38]; };

// ---------------------------------------------------------------- color de acento
export function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
export function mezcla(h1, h2, t) { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16); const c = s => Math.round(lerp(a >> s & 255, b >> s & 255, t)); return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0'); }

export function cssMaterial(acento) {
  return `
  :root{--accent:${acento};--chip:${acento};--chipt:#fff;--bar:${acento};--stepbg:${acento}}
  #fuente{position:absolute;left:30px;bottom:40px;max-width:240px;font-family:'Fira Sans';font-weight:600;font-size:19px;line-height:1.22;color:rgba(255,255,255,.92);
    background:rgba(0,0,0,.5);border-left:4px solid var(--accent);padding:5px 11px 6px;border-radius:0 6px 6px 0;pointer-events:none;display:none}
  body.vert #fuente{left:40px;bottom:auto;top:160px;max-width:520px;font-size:24px}
  #chap{position:absolute;inset:0;display:none;flex-direction:column;justify-content:center;align-items:center;text-align:center;pointer-events:none;
    backdrop-filter:blur(14px) brightness(.40) saturate(.8);-webkit-backdrop-filter:blur(14px) brightness(.40) saturate(.8);background:rgba(8,10,14,.25)}
  #chap .n{font-family:'Fira Sans';font-weight:800;font-size:38px;letter-spacing:10px;color:var(--accent);text-transform:uppercase}
  #chap .t{font-family:'Anton';font-size:112px;line-height:1.04;color:#fff;margin-top:18px;max-width:1500px;padding:0 80px;text-shadow:0 6px 30px rgba(0,0,0,.5)}
  #chap .bar{height:8px;border-radius:4px;background:var(--accent);margin-top:34px}
  body.vert #chap .t{font-size:96px;max-width:940px;padding:0 50px}
  body.vert #chap .n{font-size:36px}`;
}

// Elementos de pantalla: etiqueta de fuente (abajo a la izquierda) y tarjeta de capítulo.
export function crearOverlays() {
  const f = document.createElement('div'); f.id = 'fuente';
  const c = document.createElement('div'); c.id = 'chap'; c.innerHTML = '<div class="n"></div><div class="t"></div><div class="bar"></div>';
  // la tarjeta de capítulo (con su difuminado) va DEBAJO del logo y de los subtítulos: ambos quedan siempre encima y nítidos
  const sub = document.getElementById('wm') || document.getElementById('sub') || document.getElementById('fade'); sub.parentNode.insertBefore(c, sub); sub.parentNode.insertBefore(f, c);
  const cn = c.querySelector('.n'), ct = c.querySelector('.t'), cb = c.querySelector('.bar');
  return {
    fuente(texto, op) { if (!texto || op < .02) { f.style.display = 'none'; return; } if (f.dataset.t !== texto) { f.textContent = texto; f.dataset.t = texto; } f.style.display = 'block'; f.style.opacity = op; },
    capitulo(num, titulo, lt, dur = 3.2) {
      const op = sstep(.05, .4, lt) * (1 - sstep(dur - .45, dur, lt));
      if (op < .01) { c.style.display = 'none'; return 0; }
      c.style.display = 'flex'; c.style.opacity = op; cn.textContent = 'Capítulo ' + num; ct.textContent = titulo;
      const k = sstep(.2, 1.1, lt); cb.style.width = (40 + 220 * k) + 'px'; ct.style.transform = `translateY(${lerp(18, 0, sstep(.05, .7, lt))}px)`;
      return op;
    },
    ocultar() { f.style.display = 'none'; c.style.display = 'none'; },
  };
}

// ---------------------------------------------------------------- texturas
const cargador = new THREE.TextureLoader();
export function texturaImagen(url) {
  return new Promise((ok, mal) => cargador.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => mal(new Error('No se pudo cargar ' + url))));
}
// Copia borrosa y pequeña de una imagen, para el fondo de las fotos que no llenan la pantalla.
function borrosa(img, w = 320) {
  const c = document.createElement('canvas'); const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  c.width = w; c.height = Math.max(2, Math.round(w * ih / iw));
  const g = c.getContext('2d'); g.filter = 'blur(10px) brightness(.55)'; g.drawImage(img, -16, -16, c.width + 32, c.height + 32);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.redibujar = im => { g.drawImage(im, -16, -16, c.width + 32, c.height + 32); t.needsUpdate = true; }; return t;
}
function plano(map, orden) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 1, depthTest: false, depthWrite: false, toneMapped: false }));
  m.renderOrder = orden; return m;
}

// ---------------------------------------------------------------- movimiento lento (zoom y paneo)
// mov: acercar · alejar · izquierda · derecha · subir · bajar · quieto. foco: [x, y] de 0 a 1 en la imagen (punto que importa).
export const MOVS = ['acercar', 'derecha', 'alejar', 'izquierda'];
function mover(mesh, base, mov, u, foco, Vw, Vh, k = 1) {
  const e = suave(clamp(u, 0, 1)); let z = 1, fx = foco ? foco[0] : .5, fy = foco ? foco[1] : .5, px = 0, py = 0, usaFoco = true;
  const Z = 1 + .14 * k;
  if (mov === 'acercar') z = lerp(1, Z, e);
  else if (mov === 'alejar') z = lerp(Z, 1, e);
  else if (mov === 'quieto') z = lerp(1.02, 1.02 + .04 * k, e);
  else { z = 1 + .1 * k; usaFoco = false; const s = lerp(-1, 1, e) * .9; if (mov === 'derecha') px = -s; else if (mov === 'izquierda') px = s; else if (mov === 'subir') py = -s; else if (mov === 'bajar') py = s; }
  const w = base[0] * z, h = base[1] * z, rx = Math.max(0, (w - Vw) / 2), ry = Math.max(0, (h - Vh) / 2);
  mesh.scale.set(w, h, 1);
  if (usaFoco) { mesh.position.x = clamp((.5 - fx) * w, -rx, rx); mesh.position.y = clamp((fy - .5) * h, -ry, ry); }
  else { mesh.position.x = px * rx; mesh.position.y = py * ry; }
}
const cubrir = (a, Vw, Vh) => a > Vw / Vh ? [Vh * a, Vh] : [Vw, Vw / a];
const contener = (a, Vw, Vh, m = .92) => a > Vw / Vh ? [Vw * m, Vw * m / a] : [Vh * m * a, Vh * m];

// ---------------------------------------------------------------- tomas
// Cada constructor devuelve { grupo, pintar(lt, u, alpha), cargar?(lt) async, etiqueta, objs() }.
// lt: segundos desde que empieza la toma; u: avance de 0 a 1 dentro de la toma.

// Foto: info = { url, ancho, alto, etiqueta }
export async function tomaFoto(A, t, info, orden) {
  const { Vw, Vh } = vista(A); const tex = await texturaImagen(info.url);
  const iw = tex.image.width, ih = tex.image.height, a = iw / ih, g = new THREE.Group();
  const ajuste = t.ajuste || (a < Vw / Vh * .72 || a > Vw / Vh * 1.9 ? 'completa' : 'cubrir');
  const fr = plano(tex, orden + .5); let fondo = null;
  if (ajuste === 'completa') { fondo = plano(borrosa(tex.image), orden); g.add(fondo); }
  g.add(fr);
  const base = ajuste === 'completa' ? contener(a, Vw, Vh, t.margen || .92) : cubrir(a, Vw, Vh), bf = cubrir(a, Vw, Vh);
  return {
    grupo: g, etiqueta: t.etiqueta ?? info.etiqueta, objs: () => [fr],
    pintar(lt, u, al) { mover(fr, base, t.mov, u, t.foco, ajuste === 'completa' ? Infinity : Vw, ajuste === 'completa' ? Infinity : Vh, ajuste === 'completa' ? .4 : (t.zoom ?? 1)); fr.material.opacity = al;
      if (fondo) { mover(fondo, bf, 'acercar', u, null, Vw, Vh, .5); fondo.material.opacity = al; } },
  };
}

// Clip: info = { carpeta, n (cuadros), fps, ancho, alto, etiqueta }. Los cuadros ya vienen extraídos como JPG (lista_previa.py).
export async function tomaClip(A, t, info, orden) {
  const { Vw, Vh } = vista(A); const fps = info.fps || 30, n = info.n, vel = t.velocidad || 1;
  const url = i => `${info.carpeta}/f_${String(i + 1).padStart(4, '0')}.jpg`;
  const cache = new Map();
  const leer = i => { if (!cache.has(i)) { const im = new Image(); im.src = url(i); cache.set(i, im.decode().then(() => im)); if (cache.size > 10) cache.delete(cache.keys().next().value); } return cache.get(i); };
  const im0 = await leer(0);
  const tex = new THREE.Texture(im0); tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true;
  const a = info.ancho / info.alto, g = new THREE.Group();
  const ajuste = t.ajuste || (a < Vw / Vh * .72 || a > Vw / Vh * 1.9 ? 'completa' : 'cubrir');
  const fr = plano(tex, orden + .5); let fondo = null, btex = null;
  if (ajuste === 'completa') { btex = borrosa(im0); fondo = plano(btex, orden); g.add(fondo); }
  g.add(fr);
  const base = ajuste === 'completa' ? contener(a, Vw, Vh, t.margen || .92) : cubrir(a, Vw, Vh), bf = cubrir(a, Vw, Vh);
  const cuadro = lt => { let k = Math.round(Math.max(0, lt) * vel * fps); if (t.bucle === 'ida-vuelta' && n > 1) { const p = 2 * (n - 1); k = k % p; return k < n ? k : p - k; } return Math.min(n - 1, k); };
  let actual = 0;
  return {
    grupo: g, etiqueta: t.etiqueta ?? info.etiqueta, objs: () => [fr],
    async cargar(lt) { const k = cuadro(lt); if (k === actual) return; const im = await leer(k); leer(Math.min(n - 1, k + 1)); tex.image = im; tex.needsUpdate = true; if (btex) btex.userData.redibujar(im); actual = k; },
    pintar(lt, u, al) { mover(fr, base, t.mov || 'quieto', u, t.foco, ajuste === 'completa' ? Infinity : Vw, ajuste === 'completa' ? Infinity : Vh, ajuste === 'completa' ? .3 : (t.zoom ?? .6)); fr.material.opacity = al;
      if (fondo) { mover(fondo, bf, 'quieto', u, null, Vw, Vh); fondo.material.opacity = al; } },
  };
}

// Mapa con proporciones reales y ruta animada.
// t = { zona: [lonOeste, latSur, lonEste, latNorte], resaltar: ['Chile'], ruta: [[lon, lat], ...], ruta_tiempo: [0.15, 0.8], curva: true,
//       puntos: [{ lon, lat, nombre, t: 0.3, lado: 'der'|'izq'|'arriba'|'abajo' }], titulo: 'texto opcional', mov: 'acercar' }
let GEO = null;
export async function tomaMapa(A, t, acento, orden) {
  GEO = GEO || await fetch('geo_mundo.json').then(r => r.json());
  const { Vw, Vh } = vista(A); const K = 1.25, cw = Math.round(A.W * K), ch = Math.round(A.H * K);
  // proyección equirectangular corregida por la latitud media (proporciones reales)
  let [L0, B0, L1, B1] = t.zona; const mid = (B0 + B1) / 2, kx = Math.cos(mid * Math.PI / 180);
  let wd = (L1 - L0) * kx, hd = B1 - B0; const R = cw / ch;
  if (wd / hd < R) { const ex = (hd * R / kx - (L1 - L0)) / 2; L0 -= ex; L1 += ex; } else { const ey = (wd / R - hd) / 2; B0 -= ey; B1 += ey; }
  const s = cw / ((L1 - L0) * kx);
  const un = lon => { while (lon < L0 - 180) lon += 360; while (lon > L1 + 180) lon -= 360; return lon; };
  const X = lon => (un(lon) - L0) * kx * s, Y = lat => (B1 - lat) * s;
  const base = document.createElement('canvas'); base.width = cw; base.height = ch; const b = base.getContext('2d');
  const MAR = t.mar || '#1f3a4f', TIERRA = t.tierra || '#ece5d3', TINTA = 'rgba(40,44,52,.55)';
  b.fillStyle = MAR; b.fillRect(0, 0, cw, ch);
  // cuadrícula suave cada 10° (o 5° en mapas chicos)
  const paso = (L1 - L0) > 60 ? 10 : 5; b.strokeStyle = 'rgba(255,255,255,.07)'; b.lineWidth = 2;
  for (let lo = Math.ceil(L0 / paso) * paso; lo <= L1; lo += paso) { b.beginPath(); b.moveTo(X(lo), 0); b.lineTo(X(lo), ch); b.stroke(); }
  for (let la = Math.ceil(B0 / paso) * paso; la <= B1; la += paso) { b.beginPath(); b.moveTo(0, Y(la)); b.lineTo(cw, Y(la)); b.stroke(); }
  const offs = [-360, 0, 360];
  const trazo = (polys, off) => { b.beginPath(); for (const pl of polys) for (const ring of pl) { ring.forEach((p, i) => { const x = (p[0] + off - L0) * kx * s, y = Y(p[1]); i ? b.lineTo(x, y) : b.moveTo(x, y); }); b.closePath(); } };
  for (const off of offs) { trazo(GEO.land, off); b.fillStyle = TIERRA; b.shadowColor = 'rgba(0,0,0,.35)'; b.shadowBlur = 14; b.fill('evenodd'); b.shadowBlur = 0; }
  const resalte = mezcla(TIERRA, acento, .38);
  for (const nom of (t.resaltar || [])) { const p = GEO.paises[nom]; if (!p) { console.log('país no encontrado en geo_mundo.json:', nom); continue; } for (const off of offs) { trazo(p, off); b.fillStyle = resalte; b.fill('evenodd'); } }
  b.strokeStyle = 'rgba(70,74,82,.45)'; b.lineWidth = 1.6; b.lineJoin = 'round';
  for (const off of offs) { b.beginPath(); for (const line of GEO.fronteras) line.forEach((p, i) => { const x = (p[0] + off - L0) * kx * s, y = Y(p[1]); i ? b.lineTo(x, y) : b.moveTo(x, y); }); b.stroke(); }
  for (const off of offs) { trazo(GEO.land, off); b.strokeStyle = TINTA; b.lineWidth = 2.2; b.stroke(); }
  // ruta en píxeles (suavizada si curva)
  let ruta = (t.ruta || []).map(([lo, la]) => [X(lo), Y(la)]);
  if (t.curva !== false && ruta.length > 2) { const out = []; for (let i = 0; i < ruta.length - 1; i++) { const p0 = ruta[Math.max(0, i - 1)], p1 = ruta[i], p2 = ruta[i + 1], p3 = ruta[Math.min(ruta.length - 1, i + 2)];
      for (let k = 0; k < 16; k++) { const q = k / 16, q2 = q * q, q3 = q2 * q; out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * q + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * q2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * q3))); } } out.push(ruta[ruta.length - 1]); ruta = out; }
  const largos = [0]; for (let i = 1; i < ruta.length; i++) largos.push(largos[i - 1] + Math.hypot(ruta[i][0] - ruta[i - 1][0], ruta[i][1] - ruta[i - 1][1]));
  const total = largos[largos.length - 1] || 1;
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g2 = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const pl = plano(tex, orden); const grupo = new THREE.Group(); grupo.add(pl);
  const pts = (t.puntos || []).map((p, i, arr) => Object.assign({ t: .12 + .5 * i / Math.max(1, arr.length) }, p));
  const [r0, r1] = t.ruta_tiempo || [.15, .8];
  const dibujar = u => {
    g2.clearRect(0, 0, cw, ch); g2.drawImage(base, 0, 0);
    if (ruta.length > 1) {
      const L = total * sstep(r0, r1, u); if (L > 0) {
        g2.lineCap = g2.lineJoin = 'round';
        const camino = () => { g2.beginPath(); g2.moveTo(ruta[0][0], ruta[0][1]); let fin = ruta[0]; for (let i = 1; i < ruta.length; i++) { if (largos[i] <= L) { g2.lineTo(ruta[i][0], ruta[i][1]); fin = ruta[i]; } else { const q = (L - largos[i - 1]) / (largos[i] - largos[i - 1]); fin = [lerp(ruta[i - 1][0], ruta[i][0], q), lerp(ruta[i - 1][1], ruta[i][1], q)]; g2.lineTo(fin[0], fin[1]); break; } } return fin; };
        g2.strokeStyle = 'rgba(255,255,255,.95)'; g2.lineWidth = 16; camino(); g2.stroke();
        g2.strokeStyle = acento; g2.lineWidth = 9; const fin = camino(); g2.stroke();
        const gr = g2.createRadialGradient(fin[0], fin[1], 0, fin[0], fin[1], 46); gr.addColorStop(0, hexA(acento, .85)); gr.addColorStop(1, hexA(acento, 0));
        g2.fillStyle = gr; g2.beginPath(); g2.arc(fin[0], fin[1], 46, 0, 7); g2.fill(); g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(fin[0], fin[1], 11, 0, 7); g2.fill();
      }
    }
    for (const p of pts) {
      const k = sstep(p.t, p.t + .06, u); if (k <= 0) continue; const x = X(p.lon), y = Y(p.lat), r = 15 * (k < 1 ? 1 + .35 * Math.sin(k * Math.PI) : 1);
      g2.globalAlpha = k; g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(x, y, r + 7, 0, 7); g2.fill(); g2.fillStyle = acento; g2.beginPath(); g2.arc(x, y, r, 0, 7); g2.fill();
      if (p.nombre) { g2.font = `800 ${p.tam || 50}px "Fira Sans"`; const lado = p.lado || 'der'; const m = g2.measureText(p.nombre).width;
        let tx = x + 34, ty = y + 17; if (lado === 'izq') tx = x - 34 - m; if (lado === 'arriba') { tx = x - m / 2; ty = y - 34; } if (lado === 'abajo') { tx = x - m / 2; ty = y + 66; }
        g2.lineJoin = 'round'; g2.lineWidth = 12; g2.strokeStyle = 'rgba(255,255,255,.95)'; g2.strokeText(p.nombre, tx, ty); g2.fillStyle = '#1b1f26'; g2.fillText(p.nombre, tx, ty); }
      g2.globalAlpha = 1;
    }
    if (t.titulo) { g2.font = '800 54px "Fira Sans"'; const m = g2.measureText(t.titulo).width; g2.fillStyle = 'rgba(10,14,20,.72)'; g2.fillRect(60, 64, m + 64, 92); g2.fillStyle = acento; g2.fillRect(60, 64, 9, 92); g2.fillStyle = '#fff'; g2.fillText(t.titulo, 98, 128); }
    tex.needsUpdate = true;
  };
  let ultimo = -1;
  return {
    grupo, etiqueta: t.etiqueta || '', objs: () => [pl],
    pintar(lt, u, al) { const q = Math.round(u * 600); if (q !== ultimo) { dibujar(u); ultimo = q; } mover(pl, [Vw, Vh], t.mov || 'acercar', u, t.foco, Vw, Vh, t.zoom ?? .8); pl.material.opacity = al; },
  };
}

// Cifra destacada: un número grande en el color de acento y una frase corta. Fondo: foto oscurecida (opcional) o degradado.
// t = { valor: '92', texto: 'volcanes activos', antes: '', despues: '', contar: true }, infoFoto opcional (fondo).
export async function tomaCifra(A, t, acento, orden, infoFoto) {
  const { Vw, Vh } = vista(A); const cw = A.W, ch = A.H;
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext('2d');
  let fondo = null; if (infoFoto) { const tx = await texturaImagen(infoFoto.url); fondo = tx.image; }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const pl = plano(tex, orden); const grupo = new THREE.Group(); grupo.add(pl);
  const num = String(t.valor).replace(/\./g, '').replace(',', '.'), esNum = /^-?\d+(\.\d+)?$/.test(num) && t.contar !== false;
  const fmt = v => { const dec = (String(t.valor).split(',')[1] || '').length; let s = v.toFixed(dec).replace('.', ','); const [e, d] = s.split(','); return e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : ''); };
  const dibujar = k => {
    g.clearRect(0, 0, cw, ch); // borra también la lista de textos que lee el control de calidad
    if (fondo) { const a = fondo.width / fondo.height, [w, h] = a > cw / ch ? [ch * a, ch] : [cw, cw / a]; g.filter = 'blur(18px) brightness(.38) saturate(.7)'; g.drawImage(fondo, (cw - w) / 2 - 30, (ch - h) / 2 - 30, w + 60, h + 60); g.filter = 'none'; }
    else { const gr = g.createRadialGradient(cw / 2, ch * .45, 0, cw / 2, ch * .45, Math.max(cw, ch) * .7); gr.addColorStop(0, mezcla('#151a22', acento, .22)); gr.addColorStop(1, '#0b0e13'); g.fillStyle = gr; g.fillRect(0, 0, cw, ch); }
    g.textAlign = 'center'; const vert = A.H > A.W; const big = vert ? 260 : 300;
    const val = (t.antes || '') + (esNum ? fmt(parseFloat(num) * k) : String(t.valor)) + (t.despues || '');
    g.font = `${big}px Anton`; g.fillStyle = acento; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 30; g.fillText(val, cw / 2, ch * (vert ? .44 : .5)); g.shadowBlur = 0;
    g.fillStyle = acento; g.fillRect(cw / 2 - 90, ch * (vert ? .44 : .5) + 40, 180, 8);
    if (t.texto) { g.font = `800 ${vert ? 62 : 66}px "Fira Sans"`; g.fillStyle = '#fff'; const lineas = partir(g, t.texto, cw * .8); lineas.forEach((l, i) => g.fillText(l, cw / 2, ch * (vert ? .44 : .5) + 130 + i * 78)); }
    tex.needsUpdate = true;
  };
  let ultimo = -1;
  return {
    grupo, etiqueta: '', objs: () => [pl],
    pintar(lt, u, al) { const k = esNum ? sstep(.1, 1.4, lt) : 1, q = Math.round(k * 400); if (q !== ultimo) { dibujar(k); ultimo = q; } mover(pl, [Vw, Vh], 'quieto', u, null, Vw, Vh, .6); pl.material.opacity = al; },
  };
}
function partir(g, txt, max) { const out = []; let l = ''; for (const w of txt.split(' ')) { const p = l ? l + ' ' + w : w; if (g.measureText(p).width > max && l) { out.push(l); l = w; } else l = p; } if (l) out.push(l); return out; }

// ---------------------------------------------------------------- escena con varias tomas
// tramos: lista de tomas ya construidas con sus tiempos relativos [a, b] dentro de la escena (en segundos) que se fijan con tiempos(dur).
export function escenaTomas(A, tomas, opts = {}) {
  const grupo = new THREE.Group(); tomas.forEach(t => grupo.add(t.grupo));
  const cam = camFija(A);
  const visibles = lt => tomas.map((t, i) => { const a = t.a, b = t.b; const al = i === 0 ? 1 : sstep(a - FUNDIDO / 2, a + FUNDIDO / 2, lt); const on = lt >= a - FUNDIDO / 2 && (i === tomas.length - 1 || lt < tomas[i + 1].a + FUNDIDO / 2); return { t, al: on ? al : 0 }; });
  return {
    group: grupo, cam, tomas,
    ver: { txt: opts.ver || tomas.map(t => t.ver || t.etiqueta || t.tipo).join(' / '), obj: () => tomas.flatMap(t => t.objs()) },
    fijarTiempos(dur, inicios) { tomas.forEach((t, i) => { t.a = inicios[i]; t.b = i < tomas.length - 1 ? inicios[i + 1] : dur; }); },
    async cargar(lt) { for (const { t, al } of visibles(lt)) if (al > 0 && t.cargar) await t.cargar(lt - t.a); },
    update(lt, u, dur) {
      for (const { t, al } of visibles(lt)) { t.grupo.visible = al > 0; if (al > 0) { const span = Math.max(.5, t.b - t.a + FUNDIDO); t.pintar(lt - t.a, (lt - t.a + FUNDIDO / 2) / span, al); } }
    },
    etiquetaEn(lt) { let best = null; for (const { t, al } of visibles(lt)) if (al > .5) best = t; return best ? [best.etiqueta, 1] : ['', 0]; },
  };
}
