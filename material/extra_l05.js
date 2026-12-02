// Escenas propias del video L05 "¿Se está despertando América?" (sismos de fines de noviembre de 2026).
// Todo se dibuja en 2D sobre un lienzo compartido (una sola textura para todas las escenas: ahorra memoria).
// Gráfico protagonista: mapa plano de América, fondo azul noche, un solo acento naranjo rojizo.
// Datos reales: sismos USGS (último año M4,5+ y los 55 mayores del 28-11-2026), bordes y placas PB2002
// (Bird 2003, versión de H. Ahlenius), estaciones sismológicas IRIS FDSN; mapas Natural Earth (geo_mundo.json).
import * as THREE from 'three';
import { vista, camFija, hexA, mezcla } from './material_lib.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const eo = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const eio = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const rebote = u => { u = clamp(u, 0, 1); if (u <= 0) return 0; return 1 + Math.pow(2, -9 * u) * Math.sin((u * 9 - .75) * 2.1) * -1; };
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();

let ACC = '#ff5a2c';
const NOCHE = '#0a1326', MAR = '#0d1d3a', TIERRA = '#24395f', COSTA = 'rgba(150,185,235,.55)', FRONT = 'rgba(150,185,235,.16)';
const CREMA = '#efe9dc', TINTA = '#1d2433';
let W = 1920, H = 1080;

// ------------------------------------------------------------------ carga común
let LISTO = null, MATJ = null, DATOS = null, GEO = null, GEO10 = null, LIENZO = null;
const IMG = {};
function cargarImg(url) { const im = new Image(); im.src = url; return im.decode().then(() => im); }
async function prep(A, ctx) {
  ACC = ctx.acento || ACC; W = A.W; H = A.H;
  if (!LISTO) LISTO = (async () => {
    MATJ = await fetch('mat_l05/material.json').then(r => r.json());
    DATOS = await fetch('mat_l05/datos.json').then(r => r.json());
    GEO = await fetch('geo_mundo.json').then(r => r.json());
    GEO10 = await fetch('mat_l05/geo10.json').then(r => r.json());
    for (const k of Object.keys(MATJ.cortos)) { const m = MATJ.archivos[MATJ.cortos[k]]; if (m.tipo === 'foto') IMG[k] = await cargarImg(m.url); }
    // cuadros fijos sacados de clips (para fotos tipo polaroid)
    for (const [k, n] of [['tuxtla', 200], ['colombia', 120], ['panama', 60]]) IMG[k + '_q'] = await cargarImg(`${info(k).carpeta}/f_${String(n).padStart(4, '0')}.jpg`);
    for (const f of ['700 40px "Fira Sans"', '600 40px "Fira Sans"', '800 40px "Fira Sans"', '80px Anton']) await document.fonts.load(f);
    const c = document.createElement('canvas'); c.width = A.W; c.height = A.H; const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const mat = new THREE.MeshBasicMaterial({ map: tex, depthTest: false, depthWrite: false, toneMapped: false });
    LIENZO = { c, g, tex, mat };
  })();
  await LISTO;
}
const info = k => MATJ.archivos[MATJ.cortos[k]];
const credito = k => (info(k) || {}).etiqueta || '';

// tiempos de las frases dentro de una escena (palabra por palabra, interpolando dentro de cada subtítulo)
function cueF(A, i, mudo = false) {
  const t0 = A.tl.scenes[i].t0, ws = [];
  for (const sb of A.tl.subs.filter(x => x.p === i)) {
    const p = sb.text.split(/\s+/).filter(Boolean), tot = p.reduce((a, w) => a + w.length + 1, 0); let acc = 0;
    for (const w of p) { ws.push({ w: norm(w), t: sb.s + (sb.e - sb.s) * acc / tot - t0 }); acc += w.length + 1; }
  }
  return (frase, def = 0) => { const f = norm(frase).split(' ');
    for (let k = 0; k <= ws.length - f.length; k++) if (f.every((x, j) => ws[k + j].w === x)) return ws[k].t;
    if (!mudo) console.error('frase no encontrada en la escena', i, frase); return def; };
}

// escena: un plano que llena la pantalla con el lienzo compartido
function escena(A, o) {
  const { Vw, Vh } = vista(A);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Vw, Vh), LIENZO.mat); const grp = new THREE.Group(); grp.add(m);
  return {
    group: grp, cam: camFija(A), ver: { txt: o.ver || '', obj: () => [m] },
    async cargar(lt) { if (o.cargar) await o.cargar(lt); },
    update(lt, u, dur) { const g = LIENZO.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); o.dibujar(g, lt, dur); g.restore(); LIENZO.tex.needsUpdate = true; },
    etiquetaEn(lt) { const e = o.etiqueta ? o.etiqueta(lt) : ''; return e ? [e, 1] : ['', 0]; },
  };
}

// lector de cuadros de un clip preparado (30 fps)
function lectorClip(k) {
  const inf = info(k), cache = new Map(); let im = null, k0 = -1;
  const leer = i => { if (!cache.has(i)) { cache.set(i, cargarImg(`${inf.carpeta}/f_${String(i + 1).padStart(4, '0')}.jpg`)); if (cache.size > 8) cache.delete(cache.keys().next().value); } return cache.get(i); };
  return {
    async cargar(t, vel = 1) { const i = clamp(Math.round(Math.max(0, t) * vel * 30), 0, inf.n - 1); if (i === k0) return; im = await leer(i); k0 = i; leer(Math.min(inf.n - 1, i + 1)); },
    get im() { return im; },
  };
}

// ------------------------------------------------------------------ dibujo básico
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fondo(g, col = NOCHE) { g.fillStyle = col; g.fillRect(0, 0, W, H); }
function vineta(g, a = .45) { const gr = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function papel(g) { fondo(g, CREMA); g.strokeStyle = 'rgba(120,100,70,.08)'; g.lineWidth = 2; for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
function cubrir(g, im, x, y, w, h, fx = .5, fy = .5) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, a = iw / ih; let sw, sh; if (a > w / h) { sh = ih; sw = sh * w / h; } else { sw = iw; sh = sw * h / w; } g.drawImage(im, (iw - sw) * fx, (ih - sh) * fy, sw, sh, x, y, w, h); }
// foto con zoom y paneo lento; devuelve la función que lleva coordenadas de la imagen (0-1) a la pantalla
function foto(g, im, u, o = {}) {
  const X = o.x || 0, Y = o.y || 0, Wd = o.w || W, Hd = o.h || H, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, a = iw / ih;
  let bw, bh; if (a > Wd / Hd) { bh = Hd; bw = Hd * a; } else { bw = Wd; bh = Wd / a; }
  const e = lerp(u, ss(0, 1, u), .35), K = o.k ?? .14, mov = o.mov || 'acercar'; let z = 1, px = 0, py = 0;
  if (mov === 'acercar') z = 1 + K * e; else if (mov === 'alejar') z = 1 + K * (1 - e); else if (mov === 'quieto') z = 1.03;
  else { z = 1 + K * .8; const s = lerp(-1, 1, e); if (mov === 'derecha') px = -s; if (mov === 'izquierda') px = s; if (mov === 'subir') py = -s; if (mov === 'bajar') py = s; }
  const w = bw * z, h = bh * z, rx = (w - Wd) / 2, ry = (h - Hd) / 2, fx = o.foco ? o.foco[0] : .5, fy = o.foco ? o.foco[1] : .5;
  let cx, cy; if (['acercar', 'alejar', 'quieto'].includes(mov)) { cx = clamp((.5 - fx) * w, -rx, rx); cy = clamp((.5 - fy) * h, -ry, ry); } else { cx = px * rx; cy = py * ry; }
  const x0 = X + Wd / 2 - w / 2 + cx + (o.dx || 0), y0 = Y + Hd / 2 - h / 2 + cy + (o.dy || 0);
  g.save(); g.beginPath(); g.rect(X, Y, Wd, Hd); g.clip(); if (o.filtro) g.filter = o.filtro; g.drawImage(im, x0, y0, w, h); g.restore();
  return (nx, ny) => [x0 + nx * w, y0 + ny * h];
}
function oscurecer(g, a = .35, abajo = .25) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(4,8,20,${a})`); gr.addColorStop(.6, `rgba(4,8,20,${a * .6})`); gr.addColorStop(1, `rgba(4,8,20,${a + abajo})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

// trazos "a mano": líneas con un leve temblor, que se dibujan de a poco (k de 0 a 1)
function semilla(s) { let v = (Math.abs(s * 9301 + 49297) % 233280) + 1; return () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
function amano(pts, seed = 1, amp = 2.5) {
  const r = semilla(seed), out = [], f1 = r() * 6, f2 = r() * 6;
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 14)), nx = -(y1 - y0) / (d || 1), ny = (x1 - x0) / (d || 1);
    for (let k = 0; k < n; k++) { const q = k / n, s = out.length; const off = amp * (Math.sin(s * .37 + f1) * .7 + Math.sin(s * .11 + f2) * .6); out.push([lerp(x0, x1, q) + nx * off, lerp(y0, y1, q) + ny * off]); } }
  out.push(pts[pts.length - 1]); return out;
}
function trazo(g, pts, k, o = {}) {
  if (k <= 0 || pts.length < 2) return null;
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const lim = L[L.length - 1] * clamp(k, 0, 1); let fin = pts[0], dir = [1, 0];
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = o.col || ACC; g.lineWidth = o.w || 7; g.globalAlpha *= o.a ?? 1;
  if (o.sombra !== false) { g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8; }
  if (o.dash) g.setLineDash(o.dash);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { if (L[i] <= lim) { g.lineTo(pts[i][0], pts[i][1]); fin = pts[i]; dir = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; } else { const q = (lim - L[i - 1]) / (L[i] - L[i - 1]); fin = [lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)]; dir = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; g.lineTo(fin[0], fin[1]); break; } }
  g.stroke(); g.restore(); return { fin, dir };
}
function circuloMano(g, cx, cy, rx, ry, k, o = {}) {
  const r = semilla(o.seed || 3), a0 = -2.3 + r() * .4, pts = [];
  for (let i = 0; i <= 64; i++) { const a = a0 + i / 64 * Math.PI * 2 * 1.12, f = 1 + .05 * Math.sin(i * .3 + r() * 2) + i / 64 * .06; pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]); }
  return trazo(g, pts, k, o);
}
function flecha(g, a, b, k, o = {}) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], cv = o.curva ?? .18;
  const c = [mx - dy * cv, my + dx * cv], pts = []; for (let i = 0; i <= 24; i++) { const q = i / 24; pts.push([(1 - q) * (1 - q) * a[0] + 2 * (1 - q) * q * c[0] + q * q * b[0], (1 - q) * (1 - q) * a[1] + 2 * (1 - q) * q * c[1] + q * q * b[1]]); }
  const r = trazo(g, amano(pts, o.seed || 5, 1.6), k / .85, o);
  if (r && k > .85) { const kk = (k - .85) / .15, an = Math.atan2(r.dir[1], r.dir[0]), L = (o.punta || 30) * kk;
    for (const s of [1, -1]) trazo(g, [r.fin, [r.fin[0] - Math.cos(an + s * .5) * L, r.fin[1] - Math.sin(an + s * .5) * L]], 1, o); }
}
// etiqueta chica (lugar, dato): caja azul noche con barra de acento
function etiqueta(g, x, y, txt, k, o = {}) {
  if (k <= 0 || !txt) return;
  const sz = o.size || 34; g.save(); g.font = `800 ${sz}px "Fira Sans"`; const tw = g.measureText(txt).width, pw = tw + 44, ph = sz + 26;
  let bx = o.alinear === 'der' ? x - pw : o.alinear === 'centro' ? x - pw / 2 : x; const by = y - ph / 2;
  g.globalAlpha *= clamp(k * 1.6, 0, 1); g.translate(0, (1 - eo(k)) * 16);
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 16; g.fillStyle = o.fondo || 'rgba(8,15,34,.88)'; rrect(g, bx, by, pw, ph, 10); g.fill(); g.shadowBlur = 0;
  g.fillStyle = o.col || ACC; rrect(g, bx, by, 8, ph, 4); g.fill();
  g.fillStyle = o.tinta || '#fff'; g.textBaseline = 'middle'; g.fillText(txt, bx + 25, by + ph / 2 + 1); g.restore();
}
function lugar(g, txt, k) { etiqueta(g, 60, 92, txt, k, { size: 36 }); }
// nombre sobre un mapa: texto blanco con borde oscuro
function nombre(g, x, y, txt, k, lado = 'der', sz = 34, col = '#fff') {
  if (k <= 0) return; g.save(); g.globalAlpha *= clamp(k * 1.5, 0, 1); g.font = `700 ${sz}px "Fira Sans"`; const m = g.measureText(txt).width;
  let tx = x + 26, ty = y + sz * .35; if (lado === 'izq') tx = x - 26 - m; if (lado === 'arriba') { tx = x - m / 2; ty = y - 26; } if (lado === 'abajo') { tx = x - m / 2; ty = y + sz + 18; } if (lado === 'centro') { tx = x - m / 2; ty = y + sz * .35; }
  g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(5,10,24,.85)'; g.strokeText(txt, tx, ty); g.fillStyle = col; g.fillText(txt, tx, ty); g.restore();
}
// punto de sismo: tamaño según magnitud; al aparecer, un anillo que se abre
function punto(g, x, y, mag, k, o = {}) {
  if (k <= 0) return; const r = (5 + Math.max(0, mag - 4.5) * 6.5) * (o.esc || 1), q = eo(k / .5); g.save(); g.globalAlpha *= o.a ?? 1;
  if (k < 1.6) { const u = clamp(k / 1.6, 0, 1); g.strokeStyle = hexA(o.col || ACC, (1 - u) * .9); g.lineWidth = 4; g.beginPath(); g.arc(x, y, r + u * 70, 0, 7); g.stroke(); }
  if (o.pulso) { const u = (o.pulso % 1.4) / 1.4; g.strokeStyle = hexA(o.col || ACC, (1 - u) * .7); g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + u * 46, 0, 7); g.stroke(); }
  const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.6); gr.addColorStop(0, hexA(o.col || ACC, .55 * q)); gr.addColorStop(1, hexA(o.col || ACC, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, (r + 3.5) * q, 0, 7); g.fill(); g.fillStyle = o.col || ACC; g.beginPath(); g.arc(x, y, r * q, 0, 7); g.fill(); g.restore();
}
function polaroid(g, im, cx, cy, w, rot, k, cap, fx = .5, fy = .5) {
  if (k <= 0) return; const h = w * .9, pad = w * .05, ih = h - pad - w * .17;
  g.save(); g.translate(cx, cy); g.rotate(rot); const s = lerp(.55, 1, rebote(k)); g.scale(s, s); g.globalAlpha *= clamp(k * 2.5, 0, 1);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 34; g.shadowOffsetY = 12; g.fillStyle = '#f5f2ea'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
  cubrir(g, im, -w / 2 + pad, -h / 2 + pad, w - 2 * pad, ih, fx, fy);
  if (cap) { g.fillStyle = TINTA; g.font = `700 ${Math.round(w * .068)}px "Fira Sans"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cap, 0, -h / 2 + pad + ih + (h - pad - ih) / 2); }
  g.restore();
}
// hoja de calendario
const DIAS = [['SÁBADO', '28'], ['DOMINGO', '29'], ['LUNES', '30']];
function hojaDia(g, x, y, w, d, k, activo = true, rot = 0) {
  if (k <= 0) return; const h = w * 1.16; g.save(); g.translate(x, y); g.rotate(rot); const s = lerp(.6, 1, rebote(k)); g.scale(s, s); g.globalAlpha *= clamp(k * 2.5, 0, 1) * (activo ? 1 : .62);
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = '#f7f3ea'; rrect(g, -w / 2, -h / 2, w, h, w * .06); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = activo ? ACC : '#7d8799'; g.save(); rrect(g, -w / 2, -h / 2, w, h, w * .06); g.clip(); g.fillRect(-w / 2, -h / 2, w, h * .24); g.restore();
  g.fillStyle = '#fff'; g.font = `800 ${Math.round(w * .13)}px "Fira Sans"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NOVIEMBRE', 0, -h / 2 + h * .125);
  g.fillStyle = TINTA; g.font = `${Math.round(w * .5)}px Anton`; g.fillText(DIAS[d][1], 0, h * .07);
  g.fillStyle = '#4a5468'; g.font = `800 ${Math.round(w * .12)}px "Fira Sans"`; g.fillText(DIAS[d][0], 0, h * .36);
  g.fillStyle = '#2a3142'; for (const sx of [-.28, 0, .28]) { g.beginPath(); g.arc(sx * w, -h / 2 + 8, w * .025, 0, 7); g.fill(); }
  g.restore();
}
function reloj(g, x, y, r, hh, mm, k) {
  if (k <= 0) return; g.save(); g.translate(x, y); const s = rebote(k); g.scale(s, s);
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 20; g.fillStyle = '#f7f3ea'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = TINTA; g.lineWidth = r * .07; g.beginPath(); g.arc(0, 0, r * .93, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? r * .03 : r * .06; g.beginPath(); g.moveTo(Math.sin(a) * r * .72, -Math.cos(a) * r * .72); g.lineTo(Math.sin(a) * r * .84, -Math.cos(a) * r * .84); g.stroke(); }
  const ah = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, am = mm / 60 * Math.PI * 2; g.lineCap = 'round';
  g.lineWidth = r * .1; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ah) * r * .48, -Math.cos(ah) * r * .48); g.stroke();
  g.strokeStyle = ACC; g.lineWidth = r * .065; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(am) * r * .72, -Math.cos(am) * r * .72); g.stroke();
  g.fillStyle = TINTA; g.beginPath(); g.arc(0, 0, r * .08, 0, 7); g.fill(); g.restore();
}

// ------------------------------------------------------------------ mapas
const BASES = {};
const ZONAS = { america: [[-205, -62, -20, 75], 5200], mundo: [[-340, -62, 20, 82], 4400], la: [[-119.7, 33.25, -117.3, 34.55], 3000], mx: [[-108, 8, -84, 26], 3400], cal: [[-127, 30, -110, 43], 3000] };
function base(clave) {
  if (BASES[clave]) return BASES[clave];
  const [[L0, B0, L1, B1], ancho] = ZONAS[clave], kx = Math.cos((B0 + B1) / 2 * Math.PI / 180), s = ancho / ((L1 - L0) * kx), alto = Math.round((B1 - B0) * s);
  const un = lon => { while (lon < L0 - 1e-9) lon += 360; while (lon > L1 + 1e-9) lon -= 360; return lon; };
  const b = { L0, L1, B0, B1, kx, s, X: lon => (un(lon) - L0) * kx * s, Y: lat => (B1 - lat) * s, un };
  const cv = document.createElement('canvas'); cv.width = ancho; cv.height = alto; const g = cv.getContext('2d'); b.cv = cv;
  g.fillStyle = MAR; g.fillRect(0, 0, ancho, alto);
  const lw = Math.max(1.4, Math.min(3.2, s / 30));
  g.strokeStyle = 'rgba(120,160,220,.07)'; g.lineWidth = lw; const paso = (L1 - L0) > 60 ? 10 : (L1 - L0) > 10 ? 2 : .5;
  for (let lo = Math.ceil(L0 / paso) * paso; lo <= L1; lo += paso) { g.beginPath(); g.moveTo((lo - L0) * kx * s, 0); g.lineTo((lo - L0) * kx * s, alto); g.stroke(); }
  for (let la = Math.ceil(B0 / paso) * paso; la <= B1; la += paso) { g.beginPath(); g.moveTo(0, b.Y(la)); g.lineTo(ancho, b.Y(la)); g.stroke(); }
  const offs = [-360, 0, 360];
  // anillos que cruzan la línea de cambio de fecha: se "desenrollan" (sin saltos de 360°) para no dibujar franjas de lado a lado
  const ruta = (polys, off) => { g.beginPath(); for (const pl of polys) for (const ring of pl) { let ac = 0, prev = null; ring.forEach((p, i) => { if (prev !== null) { const d = p[0] - prev; if (d > 180) ac -= 360; else if (d < -180) ac += 360; } prev = p[0]; const x = (p[0] + ac + off - L0) * kx * s, y = b.Y(p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } };
  const TL = ['la', 'mx', 'cal'].includes(clave) ? GEO10.land : GEO.land;
  for (const off of offs) { ruta(TL, off); g.fillStyle = TIERRA; g.shadowColor = 'rgba(80,140,230,.25)'; g.shadowBlur = 18; g.fill('evenodd'); g.shadowBlur = 0; }
  g.strokeStyle = FRONT; g.lineWidth = lw; g.lineJoin = 'round';
  for (const off of offs) { g.beginPath(); for (const line of GEO.fronteras) line.forEach((p, i) => { const x = (p[0] + off - L0) * kx * s, y = b.Y(p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  for (const off of offs) { ruta(TL, off); g.strokeStyle = COSTA; g.lineWidth = lw * 1.3; g.stroke(); }
  return BASES[clave] = b;
}
// cámara sobre un mapa: centro (lon, lat) y ancho visible en grados de longitud
function vistaMapa(b, cam) {
  const [cx, cy, ancho] = cam, px = b.X(cx), py = b.Y(cy), sw = ancho * b.kx * b.s, sh = sw * H / W, x0 = px - sw / 2, y0 = py - sh / 2, k = W / sw;
  return { k, x0, y0, P: (lon, lat) => [(b.X(lon) - x0) * k, (b.Y(lat) - y0) * k], esc: k / (b.s / 28),
    dibujar(g, a = 1) { g.save(); g.globalAlpha = a; g.fillStyle = MAR; g.fillRect(0, 0, W, H); g.drawImage(b.cv, x0, y0, sw, sh, 0, 0, W, H); g.restore(); } };
}
const camMix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), t))];
function pais(g, V, nom, col) { const p = GEO.paises[nom]; if (!p) return; g.beginPath(); for (const pl of p) for (const ring of pl) { ring.forEach((q, i) => { const [x, y] = V.P(q[0], q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } g.fillStyle = col; g.fill('evenodd'); }
// línea en coordenadas geográficas (se corta si salta de un borde al otro)
function lineaGeo(V, pts) { const out = []; let prev = null; for (const [lo, la] of pts) { const p = V.P(lo, la); if (prev && Math.abs(p[0] - prev[0]) > W * .8) out.push(null); out.push(p); prev = p; } return out; }
function partes(arr) { const r = [[]]; for (const p of arr) { if (p === null) r.push([]); else r[r.length - 1].push(p); } return r.filter(x => x.length > 1); }
function gran(lo1, la1, lo2, la2, n = 40) { // círculo máximo
  const R = Math.PI / 180, v = (lo, la) => [Math.cos(la * R) * Math.cos(lo * R), Math.cos(la * R) * Math.sin(lo * R), Math.sin(la * R)];
  const a = v(lo1, la1), b = v(lo2, la2), d = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), out = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s1 = Math.sin((1 - t) * d) / Math.sin(d), s2 = Math.sin(t * d) / Math.sin(d), p = [0, 1, 2].map(j => s1 * a[j] + s2 * b[j]);
    let lo = Math.atan2(p[1], p[0]) / R; const la = Math.asin(p[2]) / R; if (out.length) { const pl = out[out.length - 1][0]; while (lo - pl > 180) lo -= 360; while (lo - pl < -180) lo += 360; } out.push([lo, la]); }
  return out;
}
function suave(pts, n = 10) { if (pts.length < 3) return pts; const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  for (let k = 0; k < n; k++) { const q = k / n, q2 = q * q, q3 = q2 * q; out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * q + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * q2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * q3))); } } out.push(pts[pts.length - 1]); return out; }

// sismos del relato (USGS)
const S = {
  LA: { lon: -118.46, lat: 33.857, m: 5.0, n: 'Los Ángeles' }, ALE: { lon: 177.149, lat: 51.769, m: 7.4, n: 'Aleutianas' }, CHI: { lon: -93.598, lat: 16.475, m: 6.8, n: 'Chiapas' },
  JUL: { lon: -92.962, lat: 14.571, m: 7.3, n: 'Chiapas' }, AGO: { lon: -76.256, lat: 4.860, m: 7.4, n: 'Colombia' }, OCT: { lon: -80.757, lat: 7.607, m: 7.7, n: 'Panamá' },
};
const CDMX = [-99.133, 19.432];
// borde del Pacífico en América (subducción y fallas de rumbo), según PB2002
const BORDE_PACIFICO = new Set(['NA-PA', 'PA-NA', 'NA/PA', 'JF\\NA', 'PA-JF', 'NA-RI', 'NA/RI', 'RI-PA', 'CO\\NA', 'CO\\PM', 'CA/CO', 'NZ\\ND', 'ND/NZ', 'NZ\\AP', 'NZ\\SA', 'AN-SA', 'AN\\SA', 'PA\\OK', 'OK/PA']);
function bordesPac() { return DATOS.bordes.filter(b => BORDE_PACIFICO.has(b.n)); }

// ------------------------------------------------------------------ escenas
// Calendario (sábado, domingo, lunes) sobre una foto real
export async function calendario(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), d = t.dia, im = IMG[t.foto];
  const tHora = d === 0 ? C('Nueve y media', 2.6) : d === 1 ? C('a las seis', 2.1) : 99;
  const tDia = t.paso ? C('Lunes', 2.7) : d === 0 ? .25 : C(d === 1 ? 'domingo' : 'el lunes', .3);
  return escena(A, { ver: t.ver, etiqueta: () => credito(t.foto),
    dibujar(g, lt, dur) {
      foto(g, im, lt / dur, { mov: 'acercar', foco: t.foto === 'lax' ? [.5, .4] : [.5, .5], filtro: 'brightness(.66) saturate(.9)' }); oscurecer(g, .3);
      if (t.paso) { hojaDia(g, 960, 430, 330, 2, ss(tDia - .1, tDia + .5, lt)); return; }
      const x = 1450, y = 440;
      for (let j = 0; j < d; j++) { const off = d - j; hojaDia(g, x - 300 * off + (1 - eo(lt / .7)) * 300, y + 40, 210, j, 1, false, -.06 * off); }
      hojaDia(g, x, y, 320, d, ss(tDia - .15, tDia + .45, lt), true, .02);
      if (d < 2) reloj(g, x + 175, y + 225, 72, d === 0 ? 9 : 18, d === 0 ? 30 : 0, ss(tHora - .1, tHora + .6, lt));
    } });
}

// Aeropuerto de Los Ángeles: foto real y luego el clip de un pasillo de aeropuerto con el temblor
export async function aeropuerto(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), clip = lectorClip('pasillo');
  const tc = t.vuelta ? C('Los vidrios', 4.6) : C('de pronto', 3.2), tRompe = t.vuelta ? tc : C('se rompen', 4), tTecho = t.vuelta ? 99 : C('Caen placas', 6.3);
  const tSab = t.vuelta ? C('Sábado', 1.9) : 99, tHora = t.vuelta ? C('nueve y media', 2.8) : 99;
  return escena(A, { ver: t.ver,
    etiqueta: lt => lt < tc ? credito('lax') : credito('pasillo'),
    async cargar(lt) { if (lt > tc - .6) await clip.cargar(lt - tc + (t.vuelta ? 6 : 0), .9); },
    dibujar(g, lt, dur) {
      if (lt < tc || !clip.im) {
        const mp = foto(g, IMG.lax, lt / Math.max(1, tc), { mov: t.vuelta ? 'alejar' : 'acercar', foco: [.5, .38], filtro: 'brightness(.9)' });
        if (!t.vuelta) { lugar(g, 'Aeropuerto de Los Ángeles', ss(.2, .8, lt)); const [vx, vy] = mp(.62, .16); circuloMano(g, vx, vy, 230, 70, ss(C('un terminal', 2.2) - .3, C('un terminal', 2.2) + .5, lt), { seed: 7, w: 6 }); }
        else { hojaDia(g, 1640, 540, 210, 0, ss(tSab - .1, tSab + .4, lt), true, .04); reloj(g, 1760, 690, 56, 9, 30, ss(tHora - .1, tHora + .5, lt)); }
      } else {
        const lt2 = lt - tc, sh = ss(tRompe - tc - .1, tRompe - tc + .2, lt2) * (1 - ss(1.6, 4.5, lt2)) * 14, r = semilla(Math.floor(lt * 30));
        foto(g, clip.im, lt2 / 6, { mov: 'quieto', dx: (r() - .5) * sh, dy: (r() - .5) * sh, filtro: 'brightness(.92)' });
        lugar(g, 'Imagen de referencia', ss(.1, .5, lt2) * .9);
        if (!t.vuelta) { const k = ss(tTecho - .2, tTecho + .6, lt); flecha(g, [640, 560], [520, 250], k, { seed: 11 }); flecha(g, [1300, 560], [1420, 240], ss(tTecho, tTecho + .8, lt), { seed: 12, curva: -.18 }); }
      }
    } });
}

// Avión que estaba por aterrizar y vuelve a subir (esquema en papel)
function avionSilueta(g, x, y, ang, esc = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(esc, esc); g.fillStyle = '#1b2a4a';
  g.beginPath(); g.moveTo(-150, -8); g.lineTo(110, -16); g.quadraticCurveTo(160, -14, 168, 2); g.quadraticCurveTo(160, 18, 110, 18); g.lineTo(-140, 14); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-150, -8); g.lineTo(-178, -70); g.lineTo(-150, -70); g.lineTo(-100, -10); g.closePath(); g.fill();
  g.fillStyle = '#2c3f66'; g.beginPath(); g.moveTo(-20, 6); g.lineTo(60, 6); g.lineTo(-10, 46); g.lineTo(-40, 46); g.closePath(); g.fill();
  g.fillStyle = ACC; g.fillRect(-120, 2, 230, 5);
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(-90 + i * 16, -4, 3.2, 0, 7); g.fill(); }
  g.restore();
}
export async function avion(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), tSube = t.vuelta ? .5 : C('vuelve a subir', 2.3);
  const A0 = [-220, 250], G = [860, 640], B = [1180, 790];
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      papel(g); g.fillStyle = '#d8cfbd'; g.fillRect(0, 800, W, H - 800);
      g.fillStyle = '#5b6170'; g.fillRect(1000, 786, 900, 16); g.fillStyle = '#fff'; for (let x = 1030; x < 1880; x += 70) g.fillRect(x, 792, 36, 4);
      trazo(g, [[A0[0], A0[1]], [B[0], B[1]]], 1, { col: 'rgba(29,36,51,.35)', w: 4, dash: [14, 14], sombra: false });
      const td = Math.max(.6, tSube - .3); let x, y, ang;
      if (lt < td) { const u = eio(lt / td) * .92 + lt / td * .08; x = lerp(A0[0], G[0], u); y = lerp(A0[1], G[1], u); ang = Math.atan2(G[1] - A0[1], G[0] - A0[0]); }
      else { const u = clamp((lt - td) / Math.max(1.5, dur - td + .3), 0, 1), q = eio(u), c = [1250, 700], e = [2200, 80];
        x = (1 - q) * (1 - q) * G[0] + 2 * (1 - q) * q * c[0] + q * q * e[0]; y = (1 - q) * (1 - q) * G[1] + 2 * (1 - q) * q * c[1] + q * q * e[1];
        const dx = 2 * (1 - q) * (c[0] - G[0]) + 2 * q * (e[0] - c[0]), dy = 2 * (1 - q) * (c[1] - G[1]) + 2 * q * (e[1] - c[1]); ang = Math.atan2(dy, dx); }
      const ksub = ss(tSube - .2, tSube + 1.2, lt);
      if (ksub > 0) { const pts = []; for (let i = 0; i <= 30; i++) { const q = i / 30; pts.push([(1 - q) * (1 - q) * 880 + 2 * (1 - q) * q * 1240 + q * q * 1700, (1 - q) * (1 - q) * 560 + 2 * (1 - q) * q * 620 + q * q * 230]); } flecha(g, pts[0], pts[30], ksub, { curva: -.12, seed: 21, w: 8 }); }
      avionSilueta(g, x, y, ang, 1.05);
    } });
}

// Mapa de la costa de Los Ángeles: epicentro en el mar
export async function mapaLA(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('la'), tMag = C('magnitud cinco', .9), tMar = C('Su centro', 2.1);
  return escena(A, { ver: t.ver, etiqueta: () => 'Mapa: Natural Earth · Datos: USGS',
    dibujar(g, lt, dur) {
      const V = vistaMapa(b, camMix([-118.42, 33.93, 1.9], [-118.44, 33.9, 1.25], eio(lt / dur))); V.dibujar(g);
      nombre(g, ...V.P(-118.8, 33.72), 'Océano Pacífico', ss(.2, .9, lt), 'centro', 38, 'rgba(170,200,240,.75)');
      const [ax, ay] = V.P(-118.408, 33.942); g.fillStyle = '#fff'; g.beginPath(); g.arc(ax, ay, 9 * ss(.1, .4, lt), 0, 7); g.fill(); nombre(g, ax, ay, 'Aeropuerto', ss(.2, .7, lt), 'der');
      const [ex, ey] = V.P(S.LA.lon, S.LA.lat);
      for (let j = 0; j < 3; j++) { const u = ((lt - tMag + j * .6) % 1.8) / 1.8; if (lt > tMag) { g.strokeStyle = hexA(ACC, (1 - u) * .7); g.lineWidth = 4; g.beginPath(); g.arc(ex, ey, 20 + u * 260, 0, 7); g.stroke(); } }
      punto(g, ex, ey, 5.0, lt - tMag + .2, { esc: 1.6 });
      etiqueta(g, ex - 60, ey + 110, 'Magnitud 5', ss(tMag + .2, tMag + .7, lt), { alinear: 'der' });
      const k = ss(tMar - .1, tMar + .6, lt); etiqueta(g, ex - 340, ey - 170, 'Epicentro: en el mar', k);
      flecha(g, [ex - 200, ey - 130], [ex - 22, ey - 18], ss(tMar + .2, tMar + 1, lt), { seed: 31, curva: .25 });
    } });
}

// Ruta de Los Ángeles a las Aleutianas
export async function mapaRuta(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('america'), tKm = C('cinco mil', 3.6), tAle = C('islas Aleutianas', 1.8);
  const arco = gran(S.LA.lon, S.LA.lat, S.ALE.lon, S.ALE.lat, 50);
  return escena(A, { ver: t.ver, etiqueta: () => 'Mapa: Natural Earth · Datos: USGS',
    dibujar(g, lt, dur) {
      const V = vistaMapa(b, camMix([-125, 38, 42], [-158, 46, 82], eio(lt / 3.4))); V.dibujar(g);
      const [lx, ly] = V.P(S.LA.lon, S.LA.lat), [axx, ayy] = V.P(S.ALE.lon, S.ALE.lat);
      punto(g, lx, ly, 5, 2, { esc: V.esc }); nombre(g, lx, ly, 'Los Ángeles', 1, 'der');
      const k = ss(.6, tAle + 1, lt), pts = lineaGeo(V, arco).filter(Boolean);
      trazo(g, pts, k, { w: 6, dash: [18, 14] });
      punto(g, axx, ayy, 7.4, lt - tAle - .7, { esc: V.esc, pulso: lt }); nombre(g, axx, ayy, 'Islas Aleutianas', ss(tAle + .5, tAle + 1, lt), 'abajo');
      nombre(g, ...V.P(-150, 63.5), 'Alaska', ss(1, 1.6, lt), 'centro', 34, 'rgba(200,215,240,.85)');
      const mid = pts[Math.floor(pts.length / 2)] || [W / 2, H / 2]; etiqueta(g, mid[0], mid[1] - 70, '+5.000 km', ss(tKm - .1, tKm + .5, lt), { alinear: 'centro', size: 40 });
    } });
}

// Dos sismogramas: Los Ángeles (chico) y Aleutianas (enorme)
export async function sismogramas(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), tBig = C('magnitud siete', 2.4);
  const traza = (x, ev, amp, f, seed) => { const r = Math.sin(x * .9 + seed) * .6 + Math.sin(x * 2.3 + seed * 2) * .4; const d = x - ev; const env = d < 0 ? 0 : Math.exp(-d / 260) * Math.min(1, d / 30); return r * 2.2 + Math.sin(d * f) * amp * env * (.7 + .3 * Math.sin(d * .05)); };
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      papel(g); const x0 = 330, x1 = 1820, xp = lerp(x0, x1, clamp(lt / (dur - .2), 0, 1));
      const fila = (yc, ev, amp, f, col, nom, sd, k) => { g.fillStyle = TINTA; g.font = '800 40px "Fira Sans"'; g.textBaseline = 'middle'; g.fillText(nom, 70, yc);
        g.strokeStyle = 'rgba(29,36,51,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, yc); g.lineTo(x1, yc); g.stroke();
        g.save(); g.beginPath(); g.rect(x0, yc - 300, x1 - x0, 600); g.clip(); g.strokeStyle = col; g.lineWidth = 3.2; g.lineJoin = 'round'; g.beginPath();
        for (let x = x0; x <= xp; x += 2) { const y = yc - traza(x - x0, ev, amp * k, f, sd); x === x0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.restore(); };
      fila(250, 380, 26, .42, '#2a3b66', 'Los Ángeles', 1, 1);
      fila(640, 560, 230, .36, ACC, 'Aleutianas', 4, .35 + .65 * ss(tBig - .3, tBig + .3, lt));
      g.fillStyle = TINTA; g.beginPath(); g.arc(xp, 250 - traza(xp - x0, 380, 26, .42, 1), 7, 0, 7); g.fill();
    } });
}

// Alerta de tsunami que luego se cancela
export async function alertaTsunami(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), tCan = C('la cancelan', 3.6), tMin = C('Minutos después', 2.6);
  return escena(A, { ver: t.ver, etiqueta: () => credito('adak'),
    dibujar(g, lt, dur) {
      foto(g, IMG.adak, lt / dur, { mov: 'derecha', filtro: 'brightness(.5) saturate(.7) blur(2px)' }); oscurecer(g, .25);
      const k = rebote(clamp((lt - .1) / .6, 0, 1)), gris = ss(tCan, tCan + .4, lt); if (k <= 0) return;
      g.save(); g.translate(960, 440); g.scale(lerp(.7, 1, k), lerp(.7, 1, k)); const w = 860, h = 400;
      g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.fillStyle = '#f7f3ea'; rrect(g, -w / 2, -h / 2, w, h, 22); g.fill(); g.shadowColor = 'transparent';
      g.save(); rrect(g, -w / 2, -h / 2, w, h, 22); g.clip(); g.fillStyle = mezcla(ACC, '#8a8f99', gris); g.fillRect(-w / 2, -h / 2, w, 110); g.restore();
      g.fillStyle = '#fff'; g.font = '800 54px "Fira Sans"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ALERTA DE TSUNAMI', 0, -h / 2 + 57);
      g.save(); g.translate(-250, 75); g.fillStyle = mezcla(ACC, '#8a8f99', gris); g.beginPath(); g.moveTo(0, -105); g.lineTo(110, 85); g.lineTo(-110, 85); g.closePath(); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-62, 50); g.bezierCurveTo(-40, -30, 20, -40, 30, 0); g.bezierCurveTo(10, -10, -5, 10, 10, 30); g.lineTo(62, 50); g.stroke(); g.restore();
      g.fillStyle = TINTA; g.textAlign = 'left'; g.font = '800 48px "Fira Sans"'; g.fillText('Islas Aleutianas', -120, 40); g.font = '600 36px "Fira Sans"'; g.fillStyle = '#5b6578'; g.fillText('Alaska, Estados Unidos', -120, 100);
      const pulsa = lt < tCan ? .5 + .5 * Math.sin(lt * 9) : 0; g.fillStyle = hexA(ACC, pulsa * .9); g.beginPath(); g.arc(w / 2 - 50, -h / 2 + 55, 14, 0, 7); g.fill();
      const ks = clamp((lt - tCan) / .28, 0, 1);
      if (ks > 0) { g.save(); g.translate(120, 30); g.rotate(-.18); const sc = lerp(2.4, 1, eo(ks)); g.scale(sc, sc); g.globalAlpha = ks; g.strokeStyle = ACC; g.lineWidth = 10; rrect(g, -280, -78, 560, 156, 16); g.stroke();
        g.fillStyle = ACC; g.font = '118px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CANCELADA', 0, 6); g.restore(); }
      g.restore();
    } });
}

// Clip real con el nombre del lugar
export async function clipLugar(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), clip = lectorClip(t.clip), tL = C(t.cue || '', .3);
  await clip.cargar(0);
  return escena(A, { ver: t.ver, etiqueta: () => credito(t.clip), async cargar(lt) { await clip.cargar(lt, .85); },
    dibujar(g, lt, dur) { foto(g, clip.im, lt / dur, { mov: 'acercar', k: .08 }); lugar(g, t.lugar, ss(tL - .1, tL + .5, lt)); } });
}

// Mapa del sur de México: el sismo de Chiapas, Guatemala y la alarma en Ciudad de México
export async function mapaChiapas(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('mx'), tG = C('Guatemala', .9), tC = C('En Ciudad de México', 2), tKm = C('seiscientos', 3), tAl = C('suena la alarma', 5);
  return escena(A, { ver: t.ver, etiqueta: () => 'Mapa: Natural Earth · Datos: USGS',
    dibujar(g, lt, dur) {
      const V = vistaMapa(b, camMix([-93.2, 16.2, 9.5], [-96.2, 17.4, 15.5], eio((lt - tC + .3) / 1.4))); V.dibujar(g);
      g.save(); g.globalAlpha = .35 * ss(tG - .1, tG + .5, lt); pais(g, V, 'Guatemala', ACC); g.restore();
      nombre(g, ...V.P(-90.4, 15.5), 'Guatemala', ss(tG, tG + .5, lt), 'centro', 36);
      const [ex, ey] = V.P(S.CHI.lon, S.CHI.lat);
      for (let j = 0; j < 3; j++) { const u = ((lt + j * .7) % 2.1) / 2.1; g.strokeStyle = hexA(ACC, (1 - u) * .6); g.lineWidth = 4; g.beginPath(); g.arc(ex, ey, 20 + u * 330 * V.esc / 3, 0, 7); g.stroke(); }
      punto(g, ex, ey, 6.8, lt + .3, { esc: 1.2 }); nombre(g, ex, ey, 'Chiapas', ss(.2, .7, lt), 'izq');
      const [cx, cy] = V.P(...CDMX); const kc = ss(tC - .1, tC + .5, lt);
      if (kc > 0) { g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 11 * kc, 0, 7); g.fill(); nombre(g, cx, cy, 'Ciudad de México', kc, 'arriba', 36); }
      trazo(g, amano([[ex, ey], [cx, cy]], 41, 1.5), ss(tC, tC + 1, lt), { w: 5, dash: [16, 12], col: '#fff' });
      etiqueta(g, (ex + cx) / 2 + 30, (ey + cy) / 2 + 10, '+600 km', ss(tKm - .1, tKm + .5, lt), { size: 38 });
      if (lt > tAl) for (let j = 0; j < 3; j++) { const u = ((lt - tAl + j * .33) % 1) / 1; g.strokeStyle = hexA('#ffffff', (1 - u) * .9); g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 16 + u * 90, -2.2, -.9); g.stroke(); }
    } });
}

// Tres fotos, tres días
export async function tresFotos(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), t0 = C('Tres sismos', .1), tL = C('Tres lugares', 1.7), tD = C('En menos de', 3.2), b = base('america');
  return escena(A, { ver: t.ver, etiqueta: () => 'Fotos: Wikimedia Commons · Video: Pixabay',
    dibujar(g, lt, dur) {
      const V = vistaMapa(b, [-115, 30, 120]); V.dibujar(g, .45); vineta(g, .6);
      const P = [[IMG.lax, 'Sábado · Los Ángeles', -.05, [.5, .4]], [IMG.adak, 'Domingo · Aleutianas', .035, [.5, .5]], [IMG.tuxtla_q, 'Lunes · Chiapas', -.03, [.5, .5]]];
      P.forEach(([im, cap, rot, f], j) => { const k = clamp((lt - t0 - j * .4) / .7, 0, 1); polaroid(g, im, 400 + j * 560, 410 + (j === 1 ? -20 : 10), 480, rot, k, cap, f[0], f[1]); });
      if (lt > tL) P.forEach((_, j) => { const k = ss(tL + j * .25, tL + j * .25 + .5, lt); g.fillStyle = ACC; g.globalAlpha = k; g.beginPath(); g.arc(400 + j * 560, 410 + (j === 1 ? -20 : 10) - 216, 13, 0, 7); g.fill(); g.globalAlpha = 1; });
      const kb = ss(tD - .1, tD + .8, lt); if (kb > 0) { const y = 735, pts = [[190, y - 22], [200, y], [940, y], [960, y + 22], [980, y], [1720, y], [1730, y - 22]]; trazo(g, amano(pts, 51, 1.6), kb, { w: 6 }); }
    } });
}

// ---------- mapa protagonista
export async function mapa(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i, true), f = t.fase;
  const ba = base('america'), bm = (f === 3 || f === 4) ? base('mundo') : null;
  const tres = [['LA', 'Los Ángeles', 'izq'], ['ALE', 'Aleutianas', 'abajo'], ['CHI', 'Chiapas', 'izq']];
  const cadena = suave([[S.ALE.lon - 360, S.ALE.lat], [-160, 55.5], [-140, 56], [-128, 47], [-121, 37.5], [S.LA.lon, S.LA.lat], [-112, 27], [-104, 19.3], [S.CHI.lon, S.CHI.lat]], 8);
  const sigue = suave([[S.CHI.lon, S.CHI.lat], [-86, 11.5], [-80, 4], [-81, -5], [-77, -13], [-71.5, -22], [-72, -33], [-74, -43]], 8);
  const pac = bordesPac(), ano = DATOS.ano, dia = DATOS.dia;
  const anoAm = ano.filter(([lo, la, m]) => m >= 5 && (lo < -25 && lo > -185 || lo > 160) && la > -60 && la < 72);
  const anoOrden = ano.slice(); // ya viene en orden de tiempo
  const polas = f === 21 ? [['Julio', IMG.selva, 'Julio · Chiapas', S.JUL, [1, -1]], ['Agosto', IMG.colombia_q, 'Agosto · Colombia', S.AGO, [1, .2]], ['Octubre', IMG.panama_q, 'Octubre · Panamá', S.OCT, [-1, .3]], ['Noviembre', IMG.adak, 'Noviembre · Alaska', S.ALE, [1, .8]]].map(p => [C(p[0], 1), ...p.slice(1)]) : [];
  const T = {
    pones: C('Si pones', .1), linea: C('forman una línea', 2.8), viaja: C('Como si algo', 6.6), desp: C('Se está despertando', 10.8),
    cadena: C('por qué parecían', 1.2), mas: C('Para eso necesitamos', 3.6), casi: C('Casi todos sobre', 2.2), borde: C('el borde del océano', 5.1), cint: C('Es el Cinturón', 7.8), ocurren: C('Ahí ocurren', 9.8),
    nazca: C('Aquí la placa', 3.2), hunde: C('se hunde', 4), planeta: C('Esta vez, el planeta', 2.3), cada: C('Cada año', 5.2), dia55: C('Son unos cincuenta', 9.5), dibujan: C('dibujan los bordes', 15.6),
    uno: C('Era uno de los', 3.7), nunca: C('Nunca', 3.2),
  };
  const credito = f === 3 || f === 4 ? 'Datos: USGS (sismos 4,5+) · Placas: Bird 2003' : f === 21 ? (lt => '') : 'Mapa: Natural Earth · Datos: USGS';
  // dibujo de la línea "cadena" y de los tres puntos
  const tresPuntos = (g, V, lt, k0, o = {}) => tres.forEach(([id, nom, lado], j) => { const p = S[id], [x, y] = V.P(p.lon, p.lat), k = o.ya ? 2 : lt - k0 - j * .5; punto(g, x, y, p.m, k, { esc: V.esc * (o.esc || 1), a: o.a ?? 1, pulso: o.pulso ? lt + j * .4 : 0 }); nombre(g, x, y, nom, (o.ya ? 1 : ss(0, .5, k)) * (o.nom ?? 1), lado); });
  const dibCadena = (g, V, k, o = {}) => { const pts = lineaGeo(V, cadena).filter(Boolean); trazo(g, pts, k, { w: 7 * (o.w || 1), a: o.a ?? 1, col: o.col }); return pts; };
  const viajero = (g, pts, u) => { if (pts.length < 2) return; const i = Math.min(pts.length - 1, Math.floor(u * (pts.length - 1))); const [x, y] = pts[i]; const gr = g.createRadialGradient(x, y, 0, x, y, 50); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.3, hexA(ACC, .7)); gr.addColorStop(1, hexA(ACC, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 50, 0, 7); g.fill(); };
  const dibPac = (g, V, k, o = {}) => { for (const bd of pac) { const ps = partes(lineaGeo(V, bd.p)); for (const p of ps) { if (o.glow) trazo(g, p, k, { w: 18, col: hexA(ACC, .22 * o.glow), sombra: false }); trazo(g, p, k, { w: o.w || 6, sombra: false, a: o.a ?? 1 }); } } };
  const puntosAno = (g, V, lista, hasta, o = {}) => { g.save(); for (let j = 0; j < hasta; j++) { const [lo, la, m] = lista[j], [x, y] = V.P(lo, la); if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue; const r = Math.max(1.6, (m - 4) * 2.1) * (o.esc || 1);
      g.fillStyle = hexA(ACC, o.a ?? .7); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (o.flash && j > hasta - 40) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x, y, r * 1.6, 0, 7); g.fill(); } } g.restore(); };
  const panel = (g, x, y, w, h) => { g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 24; g.fillStyle = 'rgba(8,15,34,.86)'; rrect(g, x, y, w, h, 16); g.fill(); g.shadowBlur = 0; g.fillStyle = ACC; rrect(g, x, y, 9, h, 4); g.fill(); g.restore(); };
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return escena(A, { ver: t.ver, etiqueta: typeof credito === 'function' ? (lt => { for (let j = polas.length - 1; j >= 0; j--) if (lt > polas[j][0]) return ['Foto: bere69 · Pixabay', 'Video: TRAPHITHO · Pixabay', 'Video: olexlia · Pixabay', credito_('adak')][j]; return 'Mapa: Natural Earth · Datos: USGS'; }) : () => credito,
    dibujar(g, lt, dur) {
      if (f === 1) {
        const cam = lt < T.viaja ? camMix([-143, 30, 104], [-141, 31, 100], lt / T.viaja) : camMix([-141, 31, 100], [-125, 14, 150], eio((lt - T.viaja) / 2.4));
        const V = vistaMapa(ba, cam); V.dibujar(g);
        if (lt > T.desp) { const k = ss(T.desp, T.desp + .8, lt) * (.75 + .25 * Math.sin((lt - T.desp) * 5)); g.save(); g.globalAlpha = .22 * k; g.globalCompositeOperation = 'lighter'; for (const n of ['United States of America', 'Mexico', 'Canada', 'Brazil', 'Argentina', 'Chile', 'Peru', 'Colombia', 'Bolivia', 'Venezuela', 'Ecuador', 'Guatemala', 'Honduras', 'Nicaragua', 'Panama', 'Costa Rica', 'Paraguay', 'Uruguay', 'El Salvador', 'Belize', 'Guyana', 'Suriname', 'Cuba']) pais(g, V, n, ACC); g.restore(); }
        const pts = dibCadena(g, V, ss(T.linea, T.linea + 2.6, lt));
        if (lt > T.viaja) { const sp = lineaGeo(V, sigue).filter(Boolean); trazo(g, amano(sp, 61, 1), ss(T.viaja + .4, T.viaja + 2.6, lt), { w: 5, dash: [10, 16], a: .7 }); const all = pts.concat(sp.slice(0, Math.max(1, Math.floor(sp.length * ss(T.viaja + .4, T.viaja + 2.6, lt))))); viajero(g, all, ((lt - T.viaja) / 2.2) % 1); }
        tresPuntos(g, V, lt, T.pones + .2);
      } else if (f === 11) {
        const V = vistaMapa(ba, camMix([-125, 14, 150], [-141, 33, 100], eio(lt / dur))); V.dibujar(g); dibCadena(g, V, 1, { a: .5 }); tresPuntos(g, V, lt, 0, { ya: true });
        tres.forEach(([id], j) => { const p = S[id], [x, y] = V.P(p.lon, p.lat); circuloMano(g, x, y, 62, 56, ss(.3 + j * .5, .9 + j * .5, lt), { seed: 70 + j, w: 6, col: '#fff' }); });
      } else if (f === 2) {
        const V = vistaMapa(ba, camMix([-141, 33, 100], [-104, 8, 140], eio((lt - T.mas) / 2.2))); V.dibujar(g);
        const fade = 1 - ss(T.mas, T.mas + 1, lt), pts = dibCadena(g, V, 1, { a: fade });
        if (lt > T.cadena && fade > 0) { g.save(); g.globalAlpha = fade; viajero(g, pts, ((lt - T.cadena) / 1.6) % 1); g.restore(); }
        tresPuntos(g, V, lt, 0, { ya: true });
      } else if (f === 21) {
        const V = vistaMapa(ba, camMix([-104, 8, 140], [-100, 6, 128], lt / dur)); V.dibujar(g); tresPuntos(g, V, lt, 0, { ya: true, a: .85, nom: .8 });
        polas.forEach(([tp, im, cap, p, dir], j) => { const [x, y] = V.P(p.lon, p.lat); punto(g, x, y, p.m, lt - tp - .1, { esc: V.esc, pulso: lt > tp && lt < tp + 3 ? lt : 0 });
          const sig = j < polas.length - 1 ? polas[j + 1][0] : dur + 1, k = clamp((lt - tp) / .6, 0, 1) * (1 - ss(sig - .2, sig + .2, lt));
          const px = clamp(x + dir[0] * 330, 290, W - 290), py = clamp(y + dir[1] * 160, 260, 640); if (k > 0) { trazo(g, [[x, y], [px, py]], 1, { w: 3, col: 'rgba(255,255,255,.7)', sombra: false, a: k }); polaroid(g, im, px, py, 400, dir[0] * .03, k, cap); } });
      } else if (f === 22 || f === 23) {
        const cam = f === 22 ? camMix([-100, 6, 128], [-108, 10, 150], eio(lt / 3)) : camMix([-108, 10, 150], [-73, -28, 50], eio(lt / 1.8));
        const V = vistaMapa(ba, cam); V.dibujar(g);
        if (f === 23) { g.save(); g.globalAlpha = .45 * ss(.3, 1.2, lt); pais(g, V, 'Chile', ACC); g.restore(); nombre(g, ...V.P(-69.4, -24), 'Chile', ss(.6, 1.2, lt), 'der', 40); }
        if (f === 22) puntosAno(g, V, anoAm, Math.floor(anoAm.length * ss(T.ocurren, T.ocurren + 2.2, lt)), { esc: 1.3, a: .6 });
        dibPac(g, V, f === 22 ? ss(T.casi, T.casi + 2.6, lt) : 1, { glow: 1 });
        const all = ['LA', 'ALE', 'CHI', 'JUL', 'AGO', 'OCT']; all.forEach(id => { const p = S[id], [x, y] = V.P(p.lon, p.lat); punto(g, x, y, p.m, 2, { esc: V.esc, a: .9 }); });
        if (f === 22) { nombre(g, ...V.P(-128, 8), 'Océano Pacífico', ss(T.borde, T.borde + .6, lt), 'centro', 40, 'rgba(170,200,240,.8)'); etiqueta(g, ...V.P(-170, 40), 'Cinturón de Fuego', ss(T.cint, T.cint + .5, lt), { size: 40 }); }
        else { const kn = ss(T.nazca - .1, T.nazca + .5, lt); nombre(g, ...V.P(-81, -34), 'Placa de Nazca', kn, 'centro', 38); nombre(g, ...V.P(-60, -20), 'Placa Sudamericana', ss(T.nazca + .4, T.nazca + 1, lt), 'centro', 38);
          for (let j = 0; j < 3; j++) { const la = -20 - j * 6, a = V.P(-84, la), bb = V.P(-73.5, la); flecha(g, a, bb, ss(T.hunde + j * .25, T.hunde + j * .25 + .8, lt), { seed: 80 + j, curva: .05, w: 7, col: '#fff' }); } }
      } else if (f === 3) {
        const V = vistaMapa(bm, camMix([-95, 12, 165], [-160, 8, 360], eio((lt - T.planeta + .8) / 2.4))); V.dibujar(g);
        const n = Math.floor(anoOrden.length * ss(T.cada, T.dibujan + .4, lt)); puntosAno(g, V, anoOrden, n, { esc: .8, a: .75, flash: true });
        const kb = ss(T.dibujan - .1, T.dibujan + 1.6, lt); if (kb > 0) for (const bd of DATOS.bordes) for (const p of partes(lineaGeo(V, bd.p))) trazo(g, p, kb, { w: 2.2, col: 'rgba(255,255,255,.75)', sombra: false });
        const kp = ss(T.cada - .1, T.cada + .4, lt); if (kp > 0) { g.save(); g.globalAlpha = kp; panel(g, 54, 60, 470, T.dia55 < lt ? 290 : 175); g.fillStyle = ACC; g.font = '96px Anton'; g.textBaseline = 'alphabetic'; g.fillText(fmt(20000 * eo((lt - T.cada) / 3.2)), 96, 165); g.fillStyle = '#fff'; g.font = '700 32px "Fira Sans"'; g.fillText('sismos localizados al año', 98, 210);
          if (lt > T.dia55) { const k2 = ss(T.dia55, T.dia55 + .4, lt); g.globalAlpha = kp * k2; g.fillStyle = ACC; g.font = '78px Anton'; g.fillText('55', 96, 305); g.fillStyle = '#fff'; g.font = '700 32px "Fira Sans"'; g.fillText('por día', 200, 300); } g.restore(); }
      } else if (f === 4) {
        const V = vistaMapa(bm, camMix([-160, 8, 360], [-150, 14, 330], lt / dur)); V.dibujar(g); puntosAno(g, V, anoOrden, anoOrden.length, { esc: .7, a: .14 });
        const t1 = Math.max(1, T.uno), n = Math.min(55, Math.floor(55 * ss(.3, t1 + .2, lt))); for (let j = 0; j < n; j++) { const [lo, la, m] = dia[j], [x, y] = V.P(lo, la); punto(g, x, y, m - .4, lt - (.3 + j / 55 * (t1 - .1)), { esc: .9 }); }
        const [x, y] = V.P(S.LA.lon, S.LA.lat), kl = ss(T.uno - .2, T.uno + .4, lt); if (kl > 0) { circuloMano(g, x, y, 46, 42, kl, { seed: 91, w: 6, col: '#fff' }); nombre(g, x, y + 40, 'Los Ángeles', kl, 'abajo'); }
        g.save(); panel(g, 54, 60, 400, 170); g.fillStyle = ACC; g.font = '96px Anton'; g.fillText(String(n), 96, 168); g.fillStyle = '#fff'; g.font = '700 32px "Fira Sans"'; g.fillText('sismos ese día', 230, 160); g.restore();
      } else if (f === 5) {
        const V = vistaMapa(ba, camMix([-116, 12, 156], [-110, 10, 146], lt / dur)); V.dibujar(g);
        puntosAno(g, V, anoAm, anoAm.length, { esc: 1.3, a: .4 });
        const gl = .6 + .4 * Math.sin(lt * 2.2) + ss(T.nunca, T.nunca + .6, lt) * 1.4; dibPac(g, V, 1, { glow: gl, w: 6 });
        ['LA', 'ALE', 'CHI', 'JUL', 'AGO', 'OCT'].forEach((id, j) => { const p = S[id], [x, y] = V.P(p.lon, p.lat); punto(g, x, y, p.m, 2, { esc: V.esc, pulso: lt > T.nunca ? lt + j * .3 : 0 }); });
      }
    } });
}
const credito_ = k => credito(k);

// Promesa: tres miradas al mapa y un número oculto
export async function promesa(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('america'), t1 = C('vamos a mirar', .4), t2 = C('Cada vez con', 3.6), t3 = C('Y al final', 5.1), t4 = C('un solo número', 6);
  const mini = document.createElement('canvas'); mini.width = 380; mini.height = 300; { const g = mini.getContext('2d'); const sw = 150 * b.kx * b.s, sh = sw * 300 / 380, px = b.X(-105), py = b.Y(8); g.drawImage(b.cv, px - sw / 2, py - sh / 2, sw, sh, 0, 0, 380, 300); }
  const P = (lo, la) => { const sw = 150 * b.kx * b.s, sh = sw * 300 / 380; return [(b.X(lo) - b.X(-105) + sw / 2) / sw * 380, (b.Y(la) - b.Y(8) + sh / 2) / sh * 300]; };
  const muchos = DATOS.ano.filter(([lo, la, m]) => m >= 5.5 && lo < -25 && lo > -185 && la > -60);
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      fondo(g); vineta(g);
      const xs = [330, 760, 1190], y = 420;
      xs.forEach((x, j) => { const k = clamp((lt - t1 - j * .35) / .6, 0, 1); if (k <= 0) return; g.save(); g.translate(x, y); const s = lerp(.6, 1, rebote(k)); g.scale(s, s); g.globalAlpha = clamp(k * 2.5, 0, 1);
        g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 26; g.fillStyle = '#f5f2ea'; g.fillRect(-206, -168, 412, 336); g.shadowColor = 'transparent'; g.drawImage(mini, -190, -152);
        const kp = ss(t2 + j * .3, t2 + j * .3 + 1, lt), lst = j === 0 ? [S.LA, S.ALE, S.CHI] : j === 1 ? [S.LA, S.ALE, S.CHI, S.JUL, S.AGO, S.OCT] : muchos;
        const nn = j < 2 ? lst.length : Math.floor(lst.length * kp); for (let q = 0; q < nn; q++) { const p = lst[q], [px, py] = j < 2 ? P(p.lon, p.lat) : P(p[0], p[1]); g.fillStyle = ACC; g.beginPath(); g.arc(px - 190, py - 152, j < 2 ? 7 : 2.6, 0, 7); g.fill(); }
        g.fillStyle = ACC; g.beginPath(); g.arc(-178, -156, 30, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '44px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(j + 1), -178, -154); g.restore(); });
      const k = clamp((lt - t3) / .6, 0, 1); if (k > 0) { g.save(); g.translate(1630, y); g.rotate(.04 + (1 - eo(k)) * .3); const s = lerp(.6, 1, rebote(k)); g.scale(s, s); g.globalAlpha = clamp(k * 2.5, 0, 1);
        g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 26; g.fillStyle = '#16233f'; rrect(g, -150, -190, 300, 380, 20); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = ACC; g.lineWidth = 6; rrect(g, -132, -172, 264, 344, 14); g.stroke();
        const gl = ss(t4, t4 + .6, lt) * (.7 + .3 * Math.sin(lt * 6)); g.shadowColor = hexA(ACC, .9); g.shadowBlur = 40 * gl; g.fillStyle = ACC; g.font = '230px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 10); g.restore(); }
    } });
}

// Placas como piezas de un rompecabezas
export async function rompecabezas(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('mundo'), tP = C('no es una sola', 1.8), tR = C('Está partida', 3.3);
  const V = vistaMapa(b, [-160, 10, 360]); const fondoM = document.createElement('canvas'); fondoM.width = W; fondoM.height = H; V.dibujar(fondoM.getContext('2d'));
  const placas = DATOS.placas.map(pl => { const ps = pl.p.map(poly => poly.map(ring => { const o = []; let prev = null; for (const [lo, la] of ring) { let p = V.P(lo, la); if (prev && Math.abs(p[0] - prev[0]) > W * .6) p = [p[0] + (p[0] > prev[0] ? -1 : 1) * W, p[1]]; o.push(p); prev = p; } return o; }));
    let sx = 0, sy = 0, n = 0; for (const poly of ps) for (const p of poly[0]) { sx += p[0]; sy += p[1]; n++; } return { ps, c: [sx / n, sy / n], n }; });
  return escena(A, { ver: t.ver, etiqueta: () => 'Placas: Bird 2003 · Mapa: Natural Earth',
    dibujar(g, lt, dur) {
      fondo(g, MAR); const sep = ss(tR, tR + .8, lt) * 16 + (lt > tR + .8 ? Math.sin((lt - tR) * 3) * 3 : 0), kl = ss(tP, tP + 1.2, lt);
      if (sep <= .1) g.drawImage(fondoM, 0, 0);
      for (const pl of placas) { const dx = pl.c[0] - W / 2, dy = pl.c[1] - H / 2, d = Math.hypot(dx, dy) || 1, ox = dx / d * sep, oy = dy / d * sep;
        const path = () => { g.beginPath(); for (const poly of pl.ps) for (const ring of poly) { ring.forEach(([x, y], i) => i ? g.lineTo(x + ox, y + oy) : g.moveTo(x + ox, y + oy)); g.closePath(); } };
        if (sep > .1) { g.save(); path(); g.clip(); g.drawImage(fondoM, ox, oy); g.restore(); }
      }
      if (kl > 0) for (const bd of DATOS.bordes) for (const p of partes(lineaGeo(V, bd.p))) trazo(g, p, kl, { w: 3.5, sombra: false });
    } });
}

// Uña que crece: la velocidad de las placas
export async function una(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), tU = C('lo que crece', 2.4);
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      papel(g); const cre = 46 * ss(tU - .3, dur - .2, lt) + 6 * ss(.2, tU, lt);
      g.save(); g.translate(0, -20); g.fillStyle = '#e9b99a'; g.strokeStyle = '#b5876b'; g.lineWidth = 4; rrect(g, 760, 210, 1300, 210, 105); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(160,110,85,.5)'; g.lineWidth = 3; for (const x of [1250, 1275]) { g.beginPath(); g.moveTo(x, 225); g.quadraticCurveTo(x - 18, 315, x, 405); g.stroke(); }
      g.fillStyle = '#f6d6cf'; g.strokeStyle = '#c99a8f'; rrect(g, 800 - cre, 226, 330 + cre, 112, 50); g.fill(); g.stroke(); g.fillStyle = '#fbf3ee'; rrect(g, 800 - cre, 226, 40 + cre, 112, 40); g.fill();
      g.restore();
      g.strokeStyle = TINTA; g.lineWidth = 3; g.beginPath(); g.moveTo(640, 470); g.lineTo(1100, 470); g.stroke(); for (let x = 640; x <= 1100; x += 23) { g.beginPath(); g.moveTo(x, 470); g.lineTo(x, x % 115 === 640 % 115 ? 446 : 456); g.stroke(); }
      trazo(g, [[780 - cre, 440], [780 - cre, 470]], 1, { w: 5, sombra: false }); trazo(g, [[786, 440], [786, 470]], 1, { w: 5, sombra: false });
      const yb = 650, sep = cre; g.fillStyle = '#2f5b8c'; rrect(g, 330 - sep / 2, yb, 600, 130, 12); g.fill(); g.fillStyle = '#5a6782'; rrect(g, 990 + sep / 2, yb, 600, 130, 12); g.fill();
      g.fillStyle = '#fff'; g.font = '800 34px "Fira Sans"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('placa', 630 - sep / 2, yb + 65); g.fillText('placa', 1290 + sep / 2, yb + 65);
      flecha(g, [560 - sep / 2, yb - 40], [380 - sep / 2, yb - 40], ss(tU, tU + .8, lt), { seed: 101, curva: 0, w: 6 }); flecha(g, [1360 + sep / 2, yb - 40], [1540 + sep / 2, yb - 40], ss(tU + .2, tU + 1, lt), { seed: 102, curva: 0, w: 6 });
    } });
}

// ---------- corte de placas que se hunden
function cortePlacas(g, st) {
  // st: { cam: [s, fx, fy] foco, flujo, estres, rebote, labels: [oceánica, continental], kl, ext, mini }
  const yC = 300, trench = 880, slab = x => x <= trench ? 420 : x <= 1150 ? 420 + (x - trench) * (x - trench) / (2 * 270) * .52 : 420 + 270 * .52 / 2 + (x - 1150) * .52, TH = 96;
  g.save(); const [s, fx, fy] = st.cam; g.translate(fx, fy); g.scale(s, s); g.translate(-st.foco[0], -st.foco[1]);
  const X0 = -1200, X1 = 3600;
  const gm = g.createLinearGradient(0, 300, 0, 1400); gm.addColorStop(0, '#3a2440'); gm.addColorStop(1, '#6a2f26'); g.fillStyle = gm; g.fillRect(X0, 300, X1 - X0, 1600);
  g.fillStyle = '#0f1d3a'; g.fillRect(X0, -900, X1 - X0, 1200 + 1);
  g.fillStyle = '#1c4f7a'; g.fillRect(X0, 336 + (st.ola || 0) * 0, trench - X0, 420 - 336 + 1);
  if (st.ola) { const [ox, oa] = st.ola; g.fillStyle = '#2a6aa0'; g.beginPath(); g.moveTo(X0, 336); for (let x = X0; x <= trench; x += 8) g.lineTo(x, 336 - oa * Math.exp(-Math.pow((x - ox) / 80, 2))); g.lineTo(trench, 420); g.lineTo(X0, 420); g.closePath(); g.fill(); }
  // placa oceánica
  const top = [], bot = []; for (let x = X0; x <= X1; x += 10) { const y = slab(x), d = (slab(x + 1) - slab(x - 1)) / 2, n = Math.hypot(1, d); top.push([x, y]); bot.push([x - d / n * TH * 0, y + TH * n * .98]); }
  g.fillStyle = '#2f5b8c'; g.beginPath(); top.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = bot.length - 1; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]); g.closePath(); g.fill();
  // textura que avanza con la placa (marcas cada 70 px a lo largo)
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 5; for (let k = -40; k < 80; k++) { const x = X0 + ((k * 70 + st.flujo) % 4800 + 4800) % 4800 * 1; if (x < X0 || x > X1) continue; const y = slab(x), d = (slab(x + 1) - slab(x - 1)) / 2; g.beginPath(); g.moveTo(x + d * 6, y + 12); g.lineTo(x + d * TH * .9, y + TH - 10); g.stroke(); }
  // placa continental (con deformación por estrés cerca de la fosa)
  const def = x => st.estres * Math.exp(-Math.pow((x - trench - 60) / 140, 2));
  g.fillStyle = '#56637e'; g.beginPath(); g.moveTo(trench - 10, 338 + def(trench)); const mont = x => x < 1240 ? 0 : x < 1700 ? Math.sin((x - 1240) / 460 * Math.PI) * 70 + (Math.abs(x - 1480) < 60 ? (60 - Math.abs(x - 1480)) * 1.1 : 0) : 0;
  for (let x = trench; x <= X1; x += 10) g.lineTo(x, (x < 1040 ? lerp(338, yC, (x - trench) / 160) : yC) - mont(x) + def(x));
  g.lineTo(X1, 600); for (let x = X1; x >= trench; x -= 10) g.lineTo(x, Math.min(600, slab(x) + 2) + (slab(x) < 600 ? def(x) * .6 : 0)); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 4; for (const yy of [380, 450, 520]) { g.beginPath(); let st0 = false; for (let x = trench + 40; x <= X1; x += 20) { if (slab(x) < yy + 10) { st0 = false; continue; } st0 ? g.lineTo(x, yy + def(x) * .5) : g.moveTo(x, yy + def(x) * .5); st0 = true; } g.stroke(); }
  if (st.estres > 1) { const gr = g.createRadialGradient(trench + 90, 440, 0, trench + 90, 440, 120); gr.addColorStop(0, hexA(ACC, Math.min(.8, st.estres / 22))); gr.addColorStop(1, hexA(ACC, 0)); g.fillStyle = gr; g.fillRect(trench - 60, 300, 300, 300); }
  if (st.extra) st.extra(g, slab, trench);
  const kl = st.kl ?? 1; nombre(g, 330, 476, st.labels[0], kl, 'centro', 36); nombre(g, 1560, 470, st.labels[1], kl, 'centro', 36);
  g.restore();
}
export async function corte(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i, true), m = t.modo, b = base('america');
  const T = { pac: C('la placa del Pacífico', .6), nor: C('Norteamérica', 3), traba: C('La roca se traba', 5.2), suelta: C('se suelta', 7.6), sismo: C('Eso es un sismo', 8.6),
    esdecir: C('Es decir', 3.2), lunes: C('El sismo del lunes', 7.1), km: C('a ciento veintitrés', 11.5), dentro: C('dentro de la placa', 1.5), rompe: C('la roca se rompe', 3.3), ondas: C('Las ondas empiezan', 4.7) };
  const star = [1463, 705], labels = m === 'alaska' ? ['Placa del Pacífico', 'Placa de Norteamérica'] : ['Placa de Cocos', 'México'];
  const r = semilla(17), chicos = Array.from({ length: 34 }, () => { const x = 900 + r() * 900, along = r(); return { x, dy: along * 90, t: r() * 4 }; });
  const mini = (g, lon, lat, nom) => { g.save(); g.translate(54, 54); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 20; g.fillStyle = '#f5f2ea'; g.fillRect(0, 0, 300, 236); g.shadowColor = 'transparent';
    const sw = 120 * b.kx * b.s, sh = sw * 200 / 284; g.drawImage(b.cv, b.X(-120) - sw / 2, b.Y(30) - sh / 2, sw, sh, 8, 8, 284, 200);
    const x = 8 + (b.X(lon) - b.X(-120) + sw / 2) / sw * 284, y = 8 + (b.Y(lat) - b.Y(30) + sh / 2) / sh * 200; g.fillStyle = ACC; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
    g.fillStyle = TINTA; g.font = '700 22px "Fira Sans"'; g.textBaseline = 'middle'; g.fillText(nom, 12, 222); g.restore(); };
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      fondo(g, '#0f1d3a');
      if (m === 'alaska') {
        const mov = lt < T.traba ? lt * 70 : T.traba * 70 + (lt > T.suelta ? (lt - T.suelta) * 70 + 40 : 0);
        const est = lt < T.traba ? 0 : lt < T.suelta ? 22 * ss(T.traba, T.suelta - .1, lt) : 22 * Math.exp(-(lt - T.suelta) * 5) * Math.cos((lt - T.suelta) * 22) * 0 - 9 * Math.exp(-(lt - T.suelta) * 4) * Math.sin((lt - T.suelta) * 18);
        const sh = lt > T.suelta ? 10 * Math.exp(-(lt - T.suelta) * 3) : 0, rr = semilla(Math.floor(lt * 30));
        const ola = lt > T.suelta ? [880 - (lt - T.suelta) * 260, 26 * Math.exp(-(lt - T.suelta) * .4)] : null;
        cortePlacas(g, { cam: [1, 960 + (rr() - .5) * sh, 540 + (rr() - .5) * sh], foco: [960, 520], flujo: mov, estres: est, labels, kl: ss(T.pac - .2, T.pac + .4, lt), ola,
          extra: (g) => { if (lt > T.suelta) { const u = lt - T.suelta; for (let j = 0; j < 3; j++) { const q = (u * .8 + j * .25); if (q > 1.2) continue; g.strokeStyle = hexA('#ffffff', Math.max(0, .8 - q * .66)); g.lineWidth = 5; g.beginPath(); g.arc(975, 455, 20 + q * 420, 0, 7); g.stroke(); }
            const k = Math.exp(-u * 2); g.fillStyle = hexA('#ffffff', k); g.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2, rad = j % 2 ? 22 : 60; g.lineTo(975 + Math.cos(a) * rad * (1 + u), 455 + Math.sin(a) * rad * (1 + u)); } g.fill(); }
            flecha(g, [180, 390], [520, 390], ss(T.pac, T.pac + .8, lt), { seed: 120, curva: 0, w: 6, col: '#fff' }); } });
        etiqueta(g, 1010, 250, 'Sismo', ss(T.sismo - .1, T.sismo + .4, lt));
        mini(g, S.ALE.lon - 360, S.ALE.lat, 'Alaska');
      } else if (m === 'chiapas') {
        const zoom = ss(T.lunes - .2, T.lunes + 1.6, lt), s = lerp(1, 1.3, eio(zoom));
        cortePlacas(g, { cam: [s, lerp(960, 1080, zoom), lerp(540, 470, zoom)], foco: [lerp(960, star[0] - 160, zoom), lerp(520, star[1] - 140, zoom)], flujo: lt * 55, estres: 0, labels, kl: ss(.2, .8, lt),
          extra: (g, slab) => {
            if (lt > T.esdecir) for (const q of chicos) { const ph = ((lt - T.esdecir - q.t) % 1.6); if (ph < 0 || ph > .7 || lt > T.lunes + .5) continue; const y = slab(q.x) + 12 + q.dy * .8, a = 1 - ph / .7; g.fillStyle = hexA(ACC, a); g.beginPath(); g.arc(q.x, y, 7 + ph * 16, 0, 7); g.fill(); }
            const ks = lt - T.lunes; if (ks > 0) { punto(g, star[0], star[1], 6.8, ks, { esc: 1.3, pulso: lt }); }
            const kr = ss(T.km - .1, T.km + .9, lt); if (kr > 0) { const y0 = 300, y1 = star[1]; trazo(g, [[star[0] + 70, y0], [star[0] + 70, lerp(y0, y1, kr)]], 1, { w: 5, col: '#fff' }); for (const yy of [y0, y1]) if (kr > .95 || yy === y0) trazo(g, [[star[0] + 50, yy], [star[0] + 90, yy]], 1, { w: 5, col: '#fff' }); }
          } });
        if (lt > T.lunes) etiqueta(g, 1350, 730, 'Sismo del lunes', ss(T.lunes + .3, T.lunes + .8, lt));
        etiqueta(g, 1420, 400, '123 km', ss(T.km + .4, T.km + 1, lt), { size: 42 });
        mini(g, S.CHI.lon, S.CHI.lat, 'Chiapas');
      } else if (m === 'ruptura' || m === 'enigma') {
        const s0 = 1.25; const ken = m === 'enigma';
        const zo = ken ? ss(C('por qué sonó', 6.3) - .3, C('por qué sonó', 6.3) + 1.6, lt) : 0;
        const cam = [lerp(s0, .5, eio(zo)), lerp(1080, 760, eio(zo)), lerp(470, 420, eio(zo))], foco = [lerp(star[0] - 160, 2050, eio(zo)), lerp(star[1] - 140, 520, eio(zo))];
        cortePlacas(g, { cam, foco, flujo: lt * 20, estres: 0, labels, kl: .9,
          extra: (g) => {
            if (!ken) { const kc = ss(T.dentro - .2, T.dentro + .6, lt); circuloMano(g, star[0], star[1], 150, 70, kc, { seed: 131, w: 6, col: '#fff' });
              const kr = lt - T.rompe; if (kr > 0) { const pts = amano([[star[0] - 80, star[1] - 30], [star[0] - 30, star[1] + 5], [star[0] + 10, star[1] - 12], [star[0] + 60, star[1] + 20], [star[0] + 95, star[1] + 8]], 132, 6); trazo(g, pts, eo(kr / .3), { w: 7, col: '#fff' }); punto(g, star[0], star[1], 6.8, kr, { esc: 1.2 }); }
              const ko = lt - T.ondas; if (ko > 0) for (let j = 0; j < 5; j++) { const q = ko * .55 - j * .22; if (q <= 0 || q > 1.4) continue; g.strokeStyle = hexA(ACC, Math.max(0, .9 - q * .6)); g.lineWidth = 6; g.beginPath(); g.arc(star[0], star[1], q * 520, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); } }
            else { punto(g, star[0], star[1], 6.8, 2, { esc: 1.3, pulso: lt });
              const tk = C('ciento veintitrés', 2.2), kr = ss(tk - .1, tk + .8, lt); if (kr > 0) { trazo(g, [[star[0] + 70, 300], [star[0] + 70, lerp(300, star[1], kr)]], 1, { w: 5, col: '#fff' }); }
              const cx = 2900, kc = ss(C('por qué sonó', 6.3) + .6, C('por qué sonó', 6.3) + 1.4, lt);
              if (kc > 0) { g.save(); g.globalAlpha = kc; g.fillStyle = '#c9d3e6'; [[-150, 90], [-100, 150], [-40, 210], [20, 130], [70, 175], [130, 100]].forEach(([dx, h]) => g.fillRect(cx + dx, 300 - h, 52, h)); g.restore();
                for (let j = 0; j < 3; j++) { const u = ((lt + j * .33) % 1); g.strokeStyle = hexA('#ffffff', (1 - u) * .9 * kc); g.lineWidth = 7; g.beginPath(); g.arc(cx, 90, 40 + u * 120, -2.4, -.7); g.stroke(); }
                nombre(g, cx, 330, 'Ciudad de México', kc, 'abajo', 60); }
              const kq = ss(C('en Ciudad de México', 8.5) - .2, C('en Ciudad de México', 8.5) + .6, lt); if (kq > 0) { g.save(); g.globalAlpha = kq; g.fillStyle = ACC; g.font = '300px Anton'; g.textAlign = 'center'; g.fillText('?', 2280, 200); g.restore(); } }
          } });
        if (ken) etiqueta(g, 1400, 400, '123 km', ss(C('ciento veintitrés', 2.2) + .4, C('ciento veintitrés', 2.2) + 1, lt) * (1 - ss(C('por qué sonó', 6.3) - .3, C('por qué sonó', 6.3) + .2, lt)), { size: 42 });
        if (!ken) { g.save(); g.translate(1630, 150); hojaDia(g, 0, 0, 170, 2, ss(.1, .5, lt), true, .05); g.restore(); }
      }
    } });
}
export async function enigma(A, t, ctx) { return corte(A, Object.assign({}, t, { modo: 'enigma' }), ctx); }

// California: las placas se rozan de lado; autos; fallas
export async function lateral(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('cal'), tF = C('no chocan de frente', 2.3), tL = C('Se rozan de lado', 5.4), tA = C('como dos autos', 6.7), tR = C('Ese roce', 8.8), tG = C('grietas en la roca', 11.5);
  const sa = DATOS.bordes.filter(x => ['NA-PA', 'PA-NA', 'NA/PA'].includes(x.n));
  const r = semilla(9), grietas = []; const main = [[180, 820], [1740, 150]];
  for (let j = 0; j < 26; j++) { const q = .06 + r() * .88, x = lerp(main[0][0], main[1][0], q), y = lerp(main[0][1], main[1][1], q), lado = r() < .5 ? -1 : 1, L = 80 + r() * 220, an = Math.atan2(main[1][1] - main[0][1], main[1][0] - main[0][0]) + lado * (.4 + r() * .5);
    const pts = [[x, y]]; let cx = x, cy = y; for (let k = 0; k < 4; k++) { cx += Math.cos(an + (r() - .5) * .6) * L / 4; cy += Math.sin(an + (r() - .5) * .6) * L / 4; pts.push([cx, cy]); } grietas.push({ pts, t: r(), q }); }
  return escena(A, { ver: t.ver, etiqueta: lt => lt < tA ? 'Mapa: Natural Earth · Placas: Bird 2003' : '',
    dibujar(g, lt, dur) {
      if (lt < tA) {
        const V = vistaMapa(b, camMix([-119.5, 35.5, 12], [-118.8, 35.2, 9.5], lt / tA)); V.dibujar(g);
        for (const bd of sa) for (const p of partes(lineaGeo(V, bd.p))) trazo(g, p, ss(.2, 1.4, lt), { w: 7 });
        const [lx, ly] = V.P(-118.24, 34.05); g.fillStyle = '#fff'; g.beginPath(); g.arc(lx, ly, 10, 0, 7); g.fill(); nombre(g, lx, ly, 'Los Ángeles', 1, 'der');
        nombre(g, ...V.P(-121.3, 34.2), 'Placa del Pacífico', ss(.4, 1, lt), 'centro', 38); nombre(g, ...V.P(-116.4, 36.3), 'Placa de Norteamérica', ss(.7, 1.3, lt), 'centro', 38);
        const kf = ss(tF - .1, tF + .6, lt) * (1 - ss(tL - .3, tL, lt)); if (kf > 0) { g.save(); g.globalAlpha = kf; flecha(g, V.P(-123, 36.5), V.P(-121, 35.9), 1, { seed: 141, curva: 0, w: 8, col: '#fff' }); flecha(g, V.P(-115.5, 34.2), V.P(-117.5, 34.8), 1, { seed: 142, curva: 0, w: 8, col: '#fff' });
          const cx = W * .5, cy = H * .47, kx2 = ss(tF + .8, tF + 1.3, lt); trazo(g, amano([[cx - 90, cy - 90], [cx + 90, cy + 90]], 143), kx2, { w: 12 }); trazo(g, amano([[cx + 90, cy - 90], [cx - 90, cy + 90]], 144), ss(tF + 1.1, tF + 1.6, lt), { w: 12 }); g.restore(); }
        const kl = ss(tL - .1, tL + .7, lt); if (kl > 0) { flecha(g, V.P(-121.2, 34.4), V.P(-123.2, 37.4), kl, { seed: 145, curva: .05, w: 9 }); flecha(g, V.P(-116.4, 36.4), V.P(-114.6, 33.5), ss(tL + .2, tL + .9, lt), { seed: 146, curva: .05, w: 9 }); }
      } else if (lt < tR) {
        papel(g); const u = lt - tA, x1 = lerp(-300, 2200, u / 2.6), x2 = lerp(2200, -300, u / 2.6);
        g.fillStyle = '#b9b1a1'; g.fillRect(0, 380, W, 300); g.fillStyle = '#fff'; for (let x = (u * 40) % 120 - 120; x < W; x += 120) g.fillRect(x, 527, 60, 6);
        const auto = (x, y, col, dir) => { g.save(); g.translate(x, y); g.scale(dir, 1); g.fillStyle = 'rgba(0,0,0,.2)'; rrect(g, -150, -50, 300, 112, 30); g.fill(); g.fillStyle = col; rrect(g, -155, -58, 300, 112, 30); g.fill(); g.fillStyle = 'rgba(200,225,255,.85)'; rrect(g, 40, -44, 60, 84, 14); g.fill(); rrect(g, -110, -40, 46, 76, 12); g.fill(); g.restore(); };
        auto(x1, 482, '#2a3b66', 1); auto(x2, 588, ACC, -1);
        const cx = (x1 + x2) / 2; if (Math.abs(x1 - x2) < 300) { const rr = semilla(Math.floor(lt * 30)); g.strokeStyle = '#ffcf3d'; g.lineWidth = 4; for (let j = 0; j < 14; j++) { const a = rr() * Math.PI * 2, L = 20 + rr() * 50; g.beginPath(); g.moveTo(cx, 535); g.lineTo(cx + Math.cos(a) * L, 535 + Math.sin(a) * L * .6); g.stroke(); } }
      } else {
        fondo(g, '#0f1d3a'); g.fillStyle = '#46506a'; rrect(g, 120, 110, 1680, 740, 30); g.fill();
        const rr = semilla(5); g.fillStyle = 'rgba(255,255,255,.05)'; for (let j = 0; j < 260; j++) { g.beginPath(); g.arc(140 + rr() * 1640, 130 + rr() * 700, 2 + rr() * 6, 0, 7); g.fill(); }
        trazo(g, amano([[180, 820], [1740, 150]], 151, 3), 1, { w: 8 });
        grietas.forEach((gr, j) => { const k = ss(tR + gr.t * 1.6, tR + gr.t * 1.6 + .6, lt), mv = lt > tG && ((lt - tG + gr.t * 3) % 2.2) < .25; g.save(); if (mv) g.translate(4, -3); trazo(g, gr.pts, k, { w: mv ? 5 : 3, col: mv ? ACC : 'rgba(255,255,255,.75)', sombra: false }); g.restore(); });
        etiqueta(g, 220, 180, 'Zona de fallas', ss(tR + .3, tR + .9, lt));
      }
    } });
}

// Foto real con el nombre del lugar (y trazos opcionales)
export async function fotoLugar(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), im = IMG[t.foto];
  const tP = t.trazos === 'sismografo' ? C('no hay ninguna', 3.9) : t.trazos === 'alarma' ? C('suena la alarma', .9) : 0;
  return escena(A, { ver: t.ver, etiqueta: () => credito(t.foto),
    dibujar(g, lt, dur) {
      const mp = foto(g, im, lt / dur, { mov: t.mov || 'acercar', foco: t.foto === 'cdmx2' ? [.57, .42] : [.5, .5] });
      lugar(g, t.lugar, ss(.2, .7, lt));
      if (t.trazos === 'sismografo') { const [x, y] = mp(.62, .45); circuloMano(g, x, y, 260, 230, ss(tP - .1, tP + .8, lt), { seed: 161, w: 7 }); }
      if (t.trazos === 'alarma') { const [x, y] = mp(.565, .38); if (lt > tP) for (let j = 0; j < 3; j++) { const u = ((lt - tP + j * .33) % 1); g.strokeStyle = hexA('#ffffff', (1 - u) * .95); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, 30 + u * 150, -2.5, -.65); g.stroke(); } }
    } });
}

// Regla: 123 km = catorce montes Everest hacia abajo
export async function regla(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), tAb = C('pero hacia abajo', 4.9);
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      fondo(g, '#0f1d3a'); const y0 = 150, hM = 46;
      g.fillStyle = '#3a2440'; g.fillRect(0, y0, W, H - y0); g.fillStyle = '#56637e'; g.fillRect(0, y0, W, 40);
      g.fillStyle = '#c9d3e6'; [[300, 50], [360, 80], [430, 60], [1500, 70], [1560, 46]].forEach(([x, h]) => g.fillRect(x, y0 - h, 44, h));
      const n = Math.min(14, Math.floor(ss(.15, tAb - .3, lt) * 14.999));
      for (let k = 0; k < 14; k++) { const kk = clamp((lt - .15 - k * (tAb - .45) / 14) / .3, 0, 1); if (kk <= 0) continue; const y = y0 + k * hM, s = lerp(.5, 1, rebote(kk));
        g.save(); g.translate(960, y + hM / 2); g.scale(s, s); g.fillStyle = k % 2 ? '#7f8ca6' : '#93a0b8'; g.beginPath(); g.moveTo(-150, -hM / 2); g.lineTo(150, -hM / 2); g.lineTo(40, hM / 2 - 12); g.lineTo(14, hM / 2 - 4); g.lineTo(0, hM / 2); g.lineTo(-30, hM / 2 - 16); g.closePath(); g.fill();
        g.fillStyle = '#f1f4fa'; g.beginPath(); g.moveTo(-34, hM / 2 - 15); g.lineTo(-12, hM / 2 - 18); g.lineTo(22, hM / 2 - 14); g.lineTo(0, hM / 2); g.closePath(); g.fill(); g.restore(); }
      const yb = y0 + 14 * hM; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(720, y0); g.lineTo(720, y0 + n * hM); g.stroke(); for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(700, y0 + k * hM); g.lineTo(740, y0 + k * hM); g.stroke(); }
      etiqueta(g, 690, yb, '123 km', ss(tAb - .2, tAb + .4, lt), { alinear: 'der', size: 40 });
      etiqueta(g, 1090, y0 + 7 * hM, '14 Everest', ss(tAb - .6, tAb, lt), { size: 40 });
      punto(g, 960, yb + 26, 6.8, lt - tAb - .3, { pulso: lt });
      flecha(g, [1250, y0 + 60], [1250, yb - 20], ss(tAb - .1, tAb + .8, lt), { seed: 171, curva: .04, w: 8 });
    } });
}

// Tres lugares, tres movimientos
export async function tresMovimientos(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), tM = C('Tres movimientos', 1.7);
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      fondo(g); vineta(g); const xs = [330, 960, 1590], cap = ['Alaska', 'Los Ángeles', 'Chiapas'], a = ss(tM, dur, lt);
      xs.forEach((x, j) => { const k = clamp((lt - .1 - j * .35) / .6, 0, 1); if (k <= 0) return; g.save(); g.translate(x, 440); const s = lerp(.6, 1, rebote(k)); g.scale(s, s); g.globalAlpha = clamp(k * 2.5, 0, 1);
        g.fillStyle = '#132447'; rrect(g, -270, -210, 540, 420, 24); g.fill(); g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 3; g.stroke();
        g.save(); rrect(g, -270, -210, 540, 360, 24); g.clip();
        if (j === 0 || j === 2) { g.fillStyle = '#3a2440'; g.fillRect(-270, -60, 540, 300); g.fillStyle = '#56637e'; g.beginPath(); g.moveTo(-20, -60); g.lineTo(270, -60); g.lineTo(270, 40); g.lineTo(-20, -40); g.closePath(); g.fill();
          g.save(); g.translate(-a * 40 * (j === 0 ? 1 : .6), 0); g.fillStyle = '#2f5b8c'; g.beginPath(); g.moveTo(-320, -60); g.lineTo(-20, -60); g.lineTo(260, 130); g.lineTo(230, 170); g.lineTo(-40, -10); g.lineTo(-320, -10); g.closePath(); g.fill(); g.restore();
          if (j === 2) punto(g, 140, 100, 6.8, 2, { esc: .8 }); else punto(g, -10, -45, 6.8, 2, { esc: .8 }); flecha(g, [-220, -100], [-60, -100], 1, { seed: 180 + j, curva: 0, w: 6, col: '#fff' }); }
        else { g.fillStyle = '#2f5b8c'; g.fillRect(-270, -210, 270, 360); g.fillStyle = '#56637e'; g.fillRect(0, -210, 270, 360); trazo(g, [[0, -210], [0, 150]], 1, { w: 6, sombra: false });
          g.save(); g.translate(0, a * 40); flecha(g, [-135, 90], [-135, -150], 1, { seed: 186, curva: 0, w: 8, col: '#fff' }); g.restore(); g.save(); g.translate(0, -a * 40); flecha(g, [135, -150], [135, 90], 1, { seed: 187, curva: 0, w: 8, col: '#fff' }); g.restore(); }
        g.restore(); g.fillStyle = '#fff'; g.font = '800 40px "Fira Sans"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cap[j], 0, 182); g.restore(); });
    } });
}

// Lo único que los une: el momento
export async function lineaTiempo(A, t, ctx) {
  await prep(A, ctx);
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      fondo(g); vineta(g); const xs = [500, 960, 1420], cap = ['Los Ángeles', 'Aleutianas', 'Chiapas'];
      trazo(g, amano([[260, 250], [1680, 250]], 191, 2), ss(.2, 1.6, lt), { w: 8 }); if (lt > 1.6) flecha(g, [1600, 250], [1700, 250], 1, { seed: 192, curva: 0, w: 8 });
      xs.forEach((x, j) => { hojaDia(g, x, 470, 250, j, clamp((lt - .1 - j * .3) / .6, 0, 1), true, (j - 1) * .03); g.fillStyle = ACC; g.globalAlpha = ss(.6 + j * .3, 1 + j * .3, lt); g.beginPath(); g.arc(x, 250, 14, 0, 7); g.fill(); g.globalAlpha = 1;
        nombre(g, x, 655, cap[j], ss(.5 + j * .3, 1 + j * .3, lt), 'centro', 36); });
    } });
}

// Piedra al fondo de una piscina; después, un sismo profundo se siente en muchos lugares
export async function piscina(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('mx'), tAr = C('Arriba', 3.6), tRe = C('pero se reparten', 5.9), tAs = C('Así', 9.3), tImp = Math.min(3.1, tAr - .3);
  const ciudades = [[-93.12, 16.75], [-96.72, 17.06], [-92.93, 17.99], [-96.13, 19.17], [-98.2, 19.04], CDMX, [-90.51, 14.63], [-92.26, 14.9], [-90.53, 19.85], [-99.88, 16.85], [-97.07, 15.87], [-94.42, 18.14], [-91.8, 18.65], [-96.92, 19.54]];
  return escena(A, { ver: t.ver, etiqueta: lt => lt > tAs ? 'Mapa: Natural Earth' : '',
    dibujar(g, lt, dur) {
      if (lt < tAs + .5) {
        fondo(g, '#0f1d3a'); const X0 = 250, X1 = 1670, Y0 = 290, Y1 = 800, ySup = 330;
        g.fillStyle = '#e8eef4'; g.fillRect(X0 - 30, Y0, 30, Y1 - Y0 + 30); g.fillRect(X1, Y0, 30, Y1 - Y0 + 30); g.fillRect(X0 - 30, Y1, X1 - X0 + 60, 30);
        const gw = g.createLinearGradient(0, ySup, 0, Y1); gw.addColorStop(0, '#4fb3df'); gw.addColorStop(1, '#1d6fa5');
        const u = lt - tImp, R = u > 0 ? u * 230 : 0, prof = Y1 - ySup;
        const sup = x => { if (R < prof) return ySup; const w = Math.sqrt(R * R - prof * prof); const d = Math.abs(x - 960); const env = Math.exp(-Math.pow(Math.max(0, d - w) / 90, 2)) * (d < w ? 1 : .6); return ySup - Math.sin((d - w) * .045 - u * 6) * 9 * env * Math.exp(-u * .15); };
        g.fillStyle = gw; g.beginPath(); g.moveTo(X0, Y1); for (let x = X0; x <= X1; x += 8) g.lineTo(x, sup(x)); g.lineTo(X1, Y1); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let x = X0 + 60; x < X1; x += 60) { g.beginPath(); g.moveTo(x, ySup + 10); g.lineTo(x, Y1); g.stroke(); } for (let y = ySup + 60; y < Y1; y += 60) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.beginPath(); for (let x = X0; x <= X1; x += 8) x === X0 ? g.moveTo(x, sup(x)) : g.lineTo(x, sup(x)); g.stroke();
        const yp = lt < tImp ? lerp(180, Y1 - 34, Math.pow(clamp(lt / tImp, 0, 1), 1.5)) : Y1 - 34; g.fillStyle = '#6b6f78'; g.beginPath(); g.ellipse(960, yp, 46, 32, .2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.ellipse(948, yp - 10, 18, 9, .2, 0, 7); g.fill();
        if (lt < tImp + .6) { const rr = semilla(3); for (let j = 0; j < 12; j++) { const by = yp - 50 - ((lt * 160 + rr() * 300) % 300); if (by < ySup + 10 || by > yp - 30) continue; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(960 + (rr() - .5) * 60, by, 4 + rr() * 6, 0, 7); g.stroke(); } }
        if (u > 0) for (let j = 0; j < 4; j++) { const rj = R - j * 90; if (rj <= 0) continue; g.save(); g.beginPath(); g.rect(X0, ySup, X1 - X0, Y1 - ySup); g.clip(); g.strokeStyle = hexA('#ffffff', Math.max(0, .7 - rj / 1400)); g.lineWidth = 5; g.beginPath(); g.arc(960, Y1 - 30, rj, Math.PI, Math.PI * 2); g.stroke(); g.restore(); }
        const kr = ss(tRe - .1, tRe + 1, lt); if (kr > 0 && R > prof) { const w = Math.min(700, Math.sqrt(R * R - prof * prof)); const y = ySup - 60; trazo(g, amano([[960 - w, y + 20], [960 - w, y], [960 + w, y], [960 + w, y + 20]], 201, 1.5), kr, { w: 6 }); }
        if (lt > tAs) { g.save(); g.globalAlpha = ss(tAs, tAs + .5, lt); dibMapaSismo(g, lt - tAs); g.restore(); }
      } else dibMapaSismo(g, lt - tAs);
      function dibMapaSismo(g, u) { const V = vistaMapa(b, [-95.3, 17.6, 15]); V.dibujar(g); const [ex, ey] = V.P(S.CHI.lon, S.CHI.lat), R = u * 210;
        const gr = g.createRadialGradient(ex, ey, 0, ex, ey, Math.max(1, R)); gr.addColorStop(0, hexA(ACC, .05)); gr.addColorStop(.85, hexA(ACC, .18)); gr.addColorStop(1, hexA(ACC, 0)); g.fillStyle = gr; g.beginPath(); g.arc(ex, ey, Math.max(1, R), 0, 7); g.fill();
        g.strokeStyle = hexA(ACC, .7); g.lineWidth = 5; g.beginPath(); g.arc(ex, ey, Math.max(1, R), 0, 7); g.stroke(); punto(g, ex, ey, 6.8, 2, { esc: 1 });
        for (const c of ciudades) { const [x, y] = V.P(c[0], c[1]), d = Math.hypot(x - ex, y - ey), k = ss(d - 30, d + 30, R); g.fillStyle = k > 0 ? mezcla('#ffffff', '#ffd27a', k) : 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x, y, 8 + k * 6, 0, 7); g.fill(); if (k > 0) { g.strokeStyle = hexA('#ffd27a', (1 - k) * .9 + .1); g.lineWidth = 3; g.beginPath(); g.arc(x, y, 14 + k * 14, 0, 7); g.stroke(); } }
        const [cx, cy] = V.P(...CDMX); nombre(g, cx, cy, 'Ciudad de México', 1, 'arriba', 32); }
    } });
}

// Sensores costeros mandan un aviso por radio, más rápido que las ondas
export async function sensor(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('mx'), tR = C('y mandan un aviso', 3.1), tMas = C('que viaja más', 4.8);
  const sens = [[-93.95, 16.05], [-94.9, 16.35], [-92.75, 15.2], [-96.2, 15.75], [-97.6, 16.15], [-99.2, 16.75], [-98.6, 16.4]];
  return escena(A, { ver: t.ver, etiqueta: () => 'Mapa: Natural Earth',
    dibujar(g, lt, dur) {
      const V = vistaMapa(b, [-96, 17.4, 13.5]); V.dibujar(g); const [ex, ey] = V.P(S.CHI.lon, S.CHI.lat), R = 40 + lt * 52, [cx, cy] = V.P(...CDMX);
      g.strokeStyle = hexA(ACC, .85); g.lineWidth = 6; g.beginPath(); g.arc(ex, ey, R, 0, 7); g.stroke(); g.fillStyle = hexA(ACC, .1); g.fill(); punto(g, ex, ey, 6.8, 2);
      sens.forEach(([lo, la], j) => { const [x, y] = V.P(lo, la), d = Math.hypot(x - ex, y - ey), on = R > d; g.save(); g.translate(x, y); const s = ss(.1 + j * .1, .5 + j * .1, lt); g.scale(s, s);
        g.fillStyle = on ? '#fff' : '#9fb3d6'; g.beginPath(); g.moveTo(0, -20); g.lineTo(18, 13); g.lineTo(-18, 13); g.closePath(); g.fill(); if (on) { g.strokeStyle = hexA('#ffffff', .8); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 30 + (lt * 40 % 20), 0, 7); g.stroke(); } g.restore();
        if (on && lt > tR) { const u = clamp((lt - tR - j * .08) / .9, 0, 1); trazo(g, [[x, y], [lerp(x, cx, u), lerp(y, cy, u)]], 1, { w: 3, col: 'rgba(160,230,255,.9)', dash: [10, 10], sombra: false });
          if (u < 1) { const px = lerp(x, cx, u), py = lerp(y, cy, u); g.fillStyle = '#bff0ff'; g.beginPath(); g.arc(px, py, 9, 0, 7); g.fill(); } } });
      etiqueta(g, ...V.P(-94.4, 14.9), 'Sensores', ss(.4, .9, lt) * (1 - ss(tR - .3, tR, lt)), { alinear: 'centro' });
      const ka = ss(tR + .9, tR + 1.2, lt); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.fill(); nombre(g, cx, cy, 'Ciudad de México', 1, 'arriba', 36);
      if (ka > 0) for (let j = 0; j < 3; j++) { const u = ((lt + j * .33) % 1); g.strokeStyle = hexA('#bff0ff', (1 - u) * ka); g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 18 + u * 80, 0, 7); g.stroke(); }
      etiqueta(g, cx + 60, cy + 80, 'Aviso por radio', ss(tMas - .1, tMas + .4, lt), { col: '#7fdcff' });
    } });
}

// La ciudad sobre un antiguo lago: suelo blando que se mueve como gelatina
export async function lago(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), tLa = C('un lago', 2.8), tG = C('Ese suelo blando', 3.6), tF = C('y un sismo lejano', 6.1), tFoto = Math.min(1.5, tLa - .8);
  const dibCorte = (g, lt, fase) => {
    fondo(g, '#0f1d3a'); const yS = 470, bx0 = 420, bx1 = 1500;
    const cuenca = x => x < bx0 || x > bx1 ? yS : yS + Math.sin((x - bx0) / (bx1 - bx0) * Math.PI) * 200;
    const onda = fase === 2 ? (x, y) => { const u = lt - tF; const amp = (x > bx0 && x < bx1 ? 26 * Math.sin((x - bx0) / (bx1 - bx0) * Math.PI) : 4) * ss(0, .6, u); return Math.sin(x * .012 - u * 9) * amp * (y < cuenca(x) + 5 ? 1 : .2); } : () => 0;
    g.fillStyle = '#3d4660'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, yS - 160); g.lineTo(220, yS - 230); g.lineTo(bx0 - 60, yS - 40); for (let x = bx0 - 60; x <= bx1 + 60; x += 10) g.lineTo(x, cuenca(x) + onda(x, cuenca(x) + 20) * .2); g.lineTo(bx1 + 60, yS - 40); g.lineTo(1700, yS - 250); g.lineTo(W, yS - 170); g.lineTo(W, H); g.closePath(); g.fill();
    const agua = fase === 0 ? 1 - ss(tLa + .2, tLa + .9, lt) : 0;
    g.fillStyle = mezcla('#a07a4a', '#2c7fb8', agua); g.beginPath(); g.moveTo(bx0, yS + onda(bx0, yS)); for (let x = bx0; x <= bx1; x += 10) g.lineTo(x, yS + onda(x, yS)); for (let x = bx1; x >= bx0; x -= 10) g.lineTo(x, cuenca(x)); g.closePath(); g.fill();
    if (agua < .6) { g.fillStyle = 'rgba(60,40,20,.25)'; const rr = semilla(4); for (let j = 0; j < 160; j++) { const x = bx0 + 40 + rr() * (bx1 - bx0 - 80), y = yS + 10 + rr() * (cuenca(x) - yS - 10); g.beginPath(); g.arc(x, y + onda(x, y), 3, 0, 7); g.fill(); } }
    const kc = fase === 0 ? ss(tLa + .5, tLa + 1, lt) : 1; if (kc > 0) { const rr = semilla(8); for (let j = 0; j < 18; j++) { const x = bx0 + 50 + j * 56, h = 50 + rr() * 110, y = yS + onda(x, yS), ang = fase === 2 ? (onda(x + 5, yS) - onda(x - 5, yS)) / 10 * 1.5 : 0;
      g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = kc; g.fillStyle = '#c9d3e6'; g.fillRect(-20, -h * kc, 40, h * kc); g.restore(); } }
    for (const [x, h] of [[200, 90], [1720, 80]]) { const y = (x < bx0 ? yS - 200 : yS - 220) + onda(x, 0) * .3; g.fillStyle = '#c9d3e6'; g.fillRect(x - 18, y - h, 36, h); }
    nombre(g, 960, yS + 240, fase === 0 && agua > .5 ? 'Lago (hace siglos)' : 'Suelo blando del antiguo lago', 1, 'centro', 34);
  };
  return escena(A, { ver: t.ver, etiqueta: lt => lt < tFoto ? credito('cdmx1') : lt > tG && lt < tF ? credito('gelatina') : '',
    dibujar(g, lt, dur) {
      if (lt < tFoto) { foto(g, IMG.cdmx1, lt / tFoto, { mov: 'derecha', k: .1 }); lugar(g, 'Ciudad de México', ss(.1, .5, lt)); }
      else if (lt < tG) dibCorte(g, lt, 0);
      else if (lt < tF) { const u = lt - tG; g.fillStyle = '#e9e4da'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H * .62); const w = Math.sin(u * 11) * Math.exp(-((u % 1.2)) * 1.6) * .07; g.transform(1, 0, w, 1 - Math.abs(w) * .5, 0, 0); g.translate(-W / 2, -H * .62); foto(g, IMG.gelatina, u / 2.5, { mov: 'quieto' }); g.restore(); }
      else dibCorte(g, lt, 2);
    } });
}

// Barras: sismos de magnitud 7 o más en un año promedio y en este año
export async function barras(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i, true), f = t.fase, NP = t.n || 16;
  const T = { prom: C('tienen un promedio', 4), dies: C('Unos ' + (t.palabra || 'dieciséis'), 5.4), alaska: C('Con el sismo de Alaska', 2.8), suman: C('este año suman', 4.3), solo: C('Solo que ahora', 2.3) };
  const notis = ['Sismo en Japón', 'Sismo en Chile', 'Sismo en Alaska', 'Sismo en México', 'Sismo en Perú', 'Sismo en Indonesia', 'Sismo en Turquía', 'Sismo en Los Ángeles'];
  const col = (g, x, n, k, o = {}) => { for (let j = 0; j < n; j++) { const kk = clamp(k * n - j, 0, 1); if (kk <= 0) break; const y = 760 - (j + 1) * 34; g.save(); g.globalAlpha = kk * (o.a ?? 1); g.fillStyle = o.ult && j === n - 1 ? ACC : (o.col || '#4d6aa3'); rrect(g, x - 70, y + 3, 140, 28, 6); g.fill(); g.restore(); } };
  return escena(A, { ver: t.ver, etiqueta: () => 'Promedio: USGS',
    dibujar(g, lt, dur) {
      fondo(g); vineta(g); const yProm = 760 - NP * 34;
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(300, 762); g.lineTo(1620, 762); g.stroke();
      if (f === 1) { col(g, 700, NP, ss(.2, T.prom - .2, lt)); nombre(g, 700, 800, 'Un año promedio', ss(.2, .8, lt), 'centro', 36);
        const kp = ss(T.prom - .1, T.prom + 1, lt); trazo(g, [[500, yProm], [lerp(500, 1500, kp), yProm]], 1, { w: 5, dash: [18, 12], sombra: false }); etiqueta(g, 1520, yProm, NP + ' por año', ss(T.dies - .1, T.dies + .4, lt));
        nombre(g, 1180, 450, 'magnitud 7 o más', ss(.6, 1.2, lt), 'centro', 34, 'rgba(200,215,240,.85)'); }
      else if (f === 2) { col(g, 600, NP, 1, { a: .45 }); nombre(g, 600, 800, 'Un año promedio', 1, 'centro', 34); trazo(g, [[440, yProm], [1500, yProm]], 1, { w: 5, dash: [18, 12], sombra: false, a: .8 });
        const n = lt < T.alaska ? Math.floor((NP - 1) * ss(.2, T.alaska - .3, lt)) : NP; col(g, 1100, n, 1, { ult: n === NP }); nombre(g, 1100, 800, 'Este año', 1, 'centro', 36);
        if (n === NP) etiqueta(g, 1200, 760 - NP * 34 + 17, 'Alaska', ss(T.alaska, T.alaska + .4, lt));
        g.save(); g.fillStyle = ACC; g.font = '120px Anton'; g.textAlign = 'center'; g.globalAlpha = ss(T.suman, T.suman + .5, lt); g.fillText(String(n), 1100, 760 - n * 34 - 40); g.restore(); }
      else { col(g, 600, NP, 1, { a: .6 }); col(g, 1100, NP, 1, { a: .6 }); nombre(g, 600, 800, 'Un año promedio', 1, 'centro', 34); nombre(g, 1100, 800, 'Este año', 1, 'centro', 34); trazo(g, [[440, yProm], [1500, yProm]], 1, { w: 5, dash: [18, 12], sombra: false });
        notis.forEach((s, j) => { const k = clamp((lt - T.solo - j * .32) / .4, 0, 1); if (k <= 0) return; const x = 1360 + (j % 2) * 40, y = 150 + j * 80; g.save(); g.globalAlpha = k; g.translate((1 - eo(k)) * 80, 0); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 20; g.fillStyle = '#f5f2ea'; rrect(g, x, y, 470, 64, 16); g.fill(); g.shadowBlur = 0;
          g.fillStyle = ACC; g.beginPath(); g.arc(x + 34, y + 32, 15, 0, 7); g.fill(); g.fillStyle = TINTA; g.font = '700 28px "Fira Sans"'; g.textBaseline = 'middle'; g.fillText(s, x + 62, y + 33); g.fillStyle = '#7d8799'; g.font = '600 22px "Fira Sans"'; g.textAlign = 'right'; g.fillText('ahora', x + 450, y + 33); g.restore(); }); }
    } });
}

// Dieciséis gigante
export async function dieciseis(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), tP = C('Justo el promedio', 1.7);
  return escena(A, { ver: t.ver,
    dibujar(g, lt, dur) {
      fondo(g); vineta(g, .6); const k = rebote(clamp((lt - .05) / .7, 0, 1)); g.save(); g.translate(960, 470); g.scale(lerp(.5, 1, k), lerp(.5, 1, k)); g.globalAlpha = clamp(k * 2, 0, 1);
      g.shadowColor = hexA(ACC, .6); g.shadowBlur = 60; g.fillStyle = ACC; g.font = '560px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(t.n || 16), 0, 10); g.restore();
      const kp = ss(tP - .1, tP + .7, lt); trazo(g, [[560, 470], [lerp(560, 1360, kp), 470]], 1, { w: 6, dash: [22, 14], col: '#fff', sombra: false, a: kp ? 1 : 0 });
      etiqueta(g, 1380, 470, 'promedio', ss(tP + .3, tP + .8, lt), { col: '#fff' });
    } });
}

// Más sensores que nunca (estaciones sismológicas IRIS en 1990 y hoy)
export async function sensores(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('america'), tH = C('Porque hoy', 4.9), tM = C('hay más sensores', 6.1);
  const e90 = DATOS.est1990, eh = DATOS.esthoy;
  return escena(A, { ver: t.ver, etiqueta: () => 'Estaciones: IRIS FDSN · Mapa: Natural Earth',
    dibujar(g, lt, dur) {
      const V = vistaMapa(b, camMix([-108, 12, 146], [-100, 12, 132], lt / dur)); V.dibujar(g);
      ['LA', 'ALE', 'CHI'].forEach(id => { const p = S[id], [x, y] = V.P(p.lon, p.lat); punto(g, x, y, p.m, 2, { esc: V.esc, a: 1 - ss(tH - .3, tH, lt) * .6 }); });
      const tri = (lista, k, col, sz) => { const n = Math.floor(lista.length * k); g.fillStyle = col; for (let j = 0; j < n; j++) { const [x, y] = V.P(lista[j][0], lista[j][1]); if (x < 0 || x > W || y < 0 || y > H) continue; g.beginPath(); g.moveTo(x, y - sz); g.lineTo(x + sz * .9, y + sz * .7); g.lineTo(x - sz * .9, y + sz * .7); g.closePath(); g.fill(); } };
      const ka = ss(tH - .1, tH + .8, lt), kb = ss(tM - .1, tM + 1.4, lt);
      tri(e90, ka * (1 - kb * .6), 'rgba(255,255,255,.8)', 5); tri(eh, kb, hexA(ACC, .85), 5);
      g.save(); if (ka > 0) { const x = 60; etiqueta(g, x, 100, 'Sensores antes', ka * (1 - kb), { col: '#fff' }); } if (kb > 0) etiqueta(g, 60, 100, 'Sensores hoy', kb); g.restore();
    } });
}

// Un video del aeropuerto da la vuelta al mundo
export async function telefono(A, t, ctx) {
  await prep(A, ctx); const C = cueF(A, ctx.i), b = base('mundo'), tV = C('da la vuelta', 2.2);
  const destinos = [[139.7, 35.7], [-3.7, 40.4], [-70.6, -33.4], [151.2, -33.9], [-0.1, 51.5], [72.9, 19.1], [31.2, 30], [-46.6, -23.5], [-74, 40.7], [-99.1, 19.4], [116.4, 39.9], [28.9, 41], [-58.4, -34.6], [18.4, -33.9], [103.8, 1.35], [-123.1, 49.3]];
  return escena(A, { ver: t.ver, etiqueta: () => credito('lax'),
    dibujar(g, lt, dur) {
      const V = vistaMapa(b, [-160, 10, 360]); V.dibujar(g, .8); vineta(g, .5); const [lx, ly] = V.P(-118.24, 34.05);
      destinos.forEach(([lo, la], j) => { const k = ss(tV - .2 + j * .12, tV + .5 + j * .12, lt); if (k <= 0) return; const pts = lineaGeo(V, gran(-118.24, 34.05, lo, la, 40)); const ps = partes(pts.map(p => p)); ps.forEach(p => trazo(g, p, k, { w: 3, col: hexA(ACC, .85), sombra: false }));
        if (k >= 1) { const [x, y] = V.P(lo, la); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } });
      punto(g, lx, ly, 5.5, 2);
      const k = rebote(clamp((lt - .05) / .6, 0, 1)); if (k <= 0) return; g.save(); g.translate(560, 470); g.scale(lerp(.6, 1, k), lerp(.6, 1, k));
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.fillStyle = '#10151f'; rrect(g, -190, -360, 380, 720, 46); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#f5f2ea'; rrect(g, -172, -334, 344, 668, 30); g.fill(); g.save(); rrect(g, -172, -250, 344, 230, 0); g.clip(); cubrir(g, IMG.lax, -172, -250, 344, 230, .5, .4); g.restore();
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(0, -135, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-12, -157); g.lineTo(22, -135); g.lineTo(-12, -113); g.closePath(); g.fill();
      g.fillStyle = '#d4cfc4'; g.fillRect(-172, -20, 344, 6); g.fillStyle = ACC; g.fillRect(-172, -20, 344 * clamp(lt / dur, 0, 1), 6);
      g.fillStyle = TINTA; g.font = '800 30px "Fira Sans"'; g.textBaseline = 'top'; ['Sismo en el', 'aeropuerto de', 'Los Ángeles'].forEach((s, j) => g.fillText(s, -150, 10 + j * 38));
      g.fillStyle = '#7d8799'; g.font = '600 24px "Fira Sans"'; g.fillText('Compartido en todo el mundo', -150, 136);
      for (let j = 0; j < 3; j++) { g.fillStyle = '#e4dfd4'; rrect(g, -150, 190 + j * 40, 300 - j * 50, 22, 8); g.fill(); }
      g.restore();
    } });
}
