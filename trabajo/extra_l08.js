// Escenas propias del video L08 "Nunca muere, pero no es inmortal" (Turritopsis dohrnii y la almeja Ming).
// Gráfico protagonista: el ciclo de vida circular. Aparece cinco veces y cada vez cierra más el círculo:
// ciclo normal (abierto) → reversión (cerrado) → repetición → dos caminos → cierre.
import * as THREE from 'three';
import { vista, camFija } from './material_lib.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

let W = 1920, H = 1080, ACC = '#46e0c0';
const FONDO = '#06141a', CREMA = '#f2f0e6', GRIS = '#8fa9b8', ROSA = '#ff5fa2', AZUL = '#63b7ff', LIMON = '#c9e878';
const ZONA = 900;
let CV = null, LISTO = null;

function prep(A) {
  if (!LISTO) {
    W = A.W; H = A.H;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    CV = { c, g, tex, mat: new THREE.MeshBasicMaterial({ map: tex, depthTest: false, depthWrite: false, toneMapped: false }) };
    LISTO = Promise.all(['400 250px Anton', '100px Anton', '400 38px "Fira Sans"', '600 38px "Fira Sans"', '800 38px "Fira Sans"', '400 26px "Fira Sans"'].map(f => document.fonts.load(f))).catch(() => { });
  }
  return LISTO;
}

function escena(A, o) {
  const { Vw, Vh } = vista(A);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Vw, Vh), CV.mat);
  const grp = new THREE.Group(); grp.add(m);
  return {
    group: grp, cam: camFija(A), ver: { txt: o.ver || '', obj: () => [m] },
    update(lt, u, dur) {
      const g = CV.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
      g.clearRect(0, 0, W, H); o.dibujar(g, lt, dur); g.restore(); CV.tex.needsUpdate = true;
    },
    etiquetaEn() { return ['', 0]; },
  };
}

// ---------------------------------------------------------------- dibujo
function fondo(g, col = FONDO) { g.fillStyle = col; g.fillRect(0, 0, W, H); }
function burbujas(g, a = .05, n = 90) {
  let v = 977; const r = () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; };
  g.save(); g.fillStyle = `rgba(150,230,220,${a})`;
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, rad = 1 + r() * 3; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
  g.restore();
}
function vineta(g, a = .5) { const gr = g.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * 1.02); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,6,10,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function txt(g, s, x, y, o = {}) {
  g.save(); g.font = o.font || '600 38px "Fira Sans"'; g.fillStyle = o.col || CREMA;
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  g.globalAlpha *= (o.alpha ?? 1); if (o.sombra) { g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; }
  g.fillText(s, x, y); g.restore();
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function trazo(g, pts, k, o = {}) {
  if (k <= 0 || pts.length < 2) return;
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const lim = L[L.length - 1] * clamp(k, 0, 1);
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = o.col || ACC; g.lineWidth = o.w || 6; g.globalAlpha *= (o.a ?? 1);
  if (o.dash) g.setLineDash(o.dash);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    if (L[i] <= lim) g.lineTo(pts[i][0], pts[i][1]);
    else { const q = (lim - L[i - 1]) / (L[i] - L[i - 1] || 1); g.lineTo(lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)); break; }
  }
  g.stroke(); g.restore();
}
function arco(g, cx, cy, r, a0, a1, k, o = {}) {
  const n = 90, pts = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  trazo(g, pts, k, o);
  const fin = lerp(a0, a1, clamp(k, 0, 1));
  return [cx + Math.cos(fin) * r, cy + Math.sin(fin) * r, fin];
}
function punta(g, x, y, ang, col = ACC, s = 1) {
  g.save(); g.fillStyle = col; g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x - Math.cos(ang - .42) * 26 * s, y - Math.sin(ang - .42) * 26 * s);
  g.lineTo(x - Math.cos(ang + .42) * 26 * s, y - Math.sin(ang + .42) * 26 * s);
  g.closePath(); g.fill(); g.restore();
}
// medusa esquemática
function medusa(g, x, y, s, col = ACC, a = 1, lt = 0) {
  g.save(); g.globalAlpha = a; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 4 * s;
  g.beginPath(); g.arc(x, y, 42 * s, Math.PI, 0); g.closePath(); g.fill();
  for (let i = -3; i <= 3; i++) {
    g.beginPath(); g.moveTo(x + i * 12 * s, y);
    g.quadraticCurveTo(x + i * 14 * s + Math.sin(lt * 2 + i) * 10 * s, y + 50 * s, x + i * 10 * s + Math.sin(lt * 2.4 + i) * 16 * s, y + 92 * s);
    g.lineWidth = 3 * s; g.stroke();
  }
  g.restore();
}
function polipo(g, x, y, s, col = LIMON, a = 1) {
  g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 5 * s; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y + 50 * s); g.lineTo(x, y); g.stroke();
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + i * 18 * s, y - 26 * s, x + i * 26 * s, y - 34 * s); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- escenas
export async function t00(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'un artículo de 1996 y una medusa del tamaño de una lenteja que vuelve a su etapa de bebé',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .05);
      txt(g, '1996', W / 2, 380, { font: '400 230px Anton', col: CREMA, align: 'center', alpha: ss(.1, .8, lt), sombra: 1 });
      txt(g, 'un artículo que parecía un error', W / 2, 460, { font: '600 40px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(.8, 1.6, lt) });
      medusa(g, W / 2, 640, 1.5, ACC, ss(1.2, 2, lt), lt);
      txt(g, '4 milímetros', W / 2, 830, { font: '600 34px "Fira Sans"', col: ACC, align: 'center', alpha: ss(2, 2.8, lt) });
      vineta(g, .55);
    }
  });
}

export async function t01(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la pregunta principal: se puede no morir',
    dibujar(g, lt) {
      fondo(g); burbujas(g, .04);
      txt(g, 'HOY LA PREGUNTA ES ESA', W / 2, 330, { font: '600 38px "Fira Sans"', col: ACC, align: 'center', alpha: ss(.1, .7, lt) });
      txt(g, '¿Se puede', W / 2, 500, { font: '400 150px Anton', col: CREMA, align: 'center', alpha: ss(.3, 1, lt) });
      txt(g, 'no morir?', W / 2, 640, { font: '400 150px Anton', col: CREMA, align: 'center', alpha: ss(.6, 1.3, lt) });
      vineta(g, .4);
    }
  });
}

export async function t02(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'tres promesas: como lo hace, por que no la salva y que animal tiene el record',
    dibujar(g, lt) {
      fondo(g); burbujas(g, .04);
      const items = ['cómo lo hace', 'por qué no la salva', 'quién tiene el récord'];
      items.forEach((s, i) => {
        const a = ss(.2 + i * .5, 1 + i * .5, lt);
        const y = 360 + i * 150;
        txt(g, String(i + 1), 300, y + 46, { font: '400 110px Anton', col: ACC, alpha: a });
        txt(g, s, 410, y + 42, { font: '600 56px "Fira Sans"', col: CREMA, alpha: a });
        trazo(g, [[300, y + 74], [1600, y + 74]], a, { col: 'rgba(143,169,184,.25)', w: 2 });
      });
      vineta(g, .4);
    }
  });
}

// ciclo de vida: devuelve posiciones para reutilizar
function ciclo(g, cx, cy, r, k, o = {}) {
  const puntos = { polipo: [cx, cy - r], medusa: [cx + r * .95, cy + r * .45], muerte: [cx - r * .95, cy + r * .45] };
  trazo(g, [[cx, cy - r], [cx + r * .95, cy + r * .45]], k, { col: o.col || ACC, w: 5 });
  trazo(g, [[cx + r * .95, cy + r * .45], [cx - r * .95, cy + r * .45]], k, { col: o.col || ACC, w: 5 });
  if (o.cerrar) arco(g, cx, cy, r, 2.2, 3.9, k, { col: ROSA, w: 6 });
  return puntos;
}

export async function t03(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'el ciclo normal de una medusa: polipo, medusa y muerte',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .04);
      const cx = W / 2, cy = 470, r = 250, k = ss(.2, 2.2, lt);
      const p = ciclo(g, cx, cy, r, k);
      polipo(g, p.polipo[0], p.polipo[1], 1.1, LIMON, ss(.4, 1, lt));
      medusa(g, p.medusa[0], p.medusa[1], 1.1, ACC, ss(1.1, 1.7, lt), lt);
      txt(g, '×', p.muerte[0], p.muerte[1] + 20, { font: '400 80px Anton', col: ROSA, align: 'center', alpha: ss(1.9, 2.5, lt) });
      txt(g, 'pólipo', p.polipo[0], p.polipo[1] - 90, { font: '600 44px "Fira Sans"', col: LIMON, align: 'center', alpha: ss(.5, 1.2, lt) });
      txt(g, 'medusa', p.medusa[0] + 30, p.medusa[1] - 20, { font: '600 44px "Fira Sans"', col: ACC, alpha: ss(1.2, 1.9, lt) });
      txt(g, 'muere', p.muerte[0] - 40, p.muerte[1] - 20, { font: '600 44px "Fira Sans"', col: ROSA, align: 'right', alpha: ss(2, 2.6, lt) });
      vineta(g, .45);
    }
  });
}

export async function t04(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'el tejido se reprograma y la medusa vuelve a ser polipo: el circulo se cierra',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .04);
      const cx = W / 2, cy = 470, r = 260;
      const k1 = ss(.1, 1.4, lt);
      ciclo(g, cx, cy, r, k1);
      const k2 = ss(1.2, dur, lt);
      const fin = arco(g, cx, cy, r + 60, 2.4, 3.85, k2, { col: ROSA, w: 7 });
      if (fin) punta(g, fin[0], fin[1], fin[2] + Math.PI / 2, ROSA);
      txt(g, 'vuelve a ser pólipo', cx - 60, cy - r - 120, { font: '600 50px "Fira Sans"', col: ROSA, align: 'center', alpha: ss(1.6, 2.4, lt) });
      txt(g, 'transdiferenciación', cx, cy + r + 150, { font: '400 30px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(2.2, 3, lt) });
      vineta(g, .45);
    }
  });
}

export async function t05(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'el ciclo se puede repetir varias veces, en teoria sin limite',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .04);
      const cx = W / 2, cy = 470, r = 210, k = ss(.1, 2.2, lt);
      for (let i = 0; i < 3; i++) {
        const a = ss(.2 + i * .5, 1.1 + i * .5, lt);
        arco(g, cx, cy, r + i * 62, 1.2, 5.6, a, { col: i === 2 ? ROSA : 'rgba(70,224,192,.55)', w: 4 });
      }
      medusa(g, cx, cy - 20, 1.2, ACC, 1, lt);
      txt(g, 'otra vez', cx + r + 150, cy - 60, { font: '600 36px "Fira Sans"', col: CREMA, alpha: ss(1.4, 2.2, lt) });
      txt(g, 'y otra vez', cx + r + 150, cy + 10, { font: '600 36px "Fira Sans"', col: CREMA, alpha: ss(2, 2.8, lt) });
      vineta(g, .45);
    }
  });
}

export async function t06(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'los depredadores: peces, tortugas, otras medusas, y babosas que comen los polipos',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .05);
      const cx = W / 2, cy = 470;
      medusa(g, cx, cy - 60, 1, ACC, ss(.2, 1, lt), lt);
      const peligros = [['peces', .15], ['tortugas', 1.05], ['otras medusas', 1.95], ['babosas y crustáceos', 2.6]];
      peligros.forEach(([s, t], i) => {
        const a = ss(t, t + .7, lt);
        const ang = -2.4 + i * 1.15, x = cx + Math.cos(ang) * 470, y = cy + Math.sin(ang) * 320;
        g.save(); g.globalAlpha = a; g.fillStyle = ROSA; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.restore();
        txt(g, s, x + 18, y + 8, { font: '600 40px "Fira Sans"', col: CREMA, alpha: a });
      });
      txt(g, 'en el mar no hay tregua', W / 2, 830, { font: '400 30px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(2.6, 3.4, lt) });
      vineta(g, .5);
    }
  });
}

export async function t07(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'dos barras: le gano a la vejez, no a la muerte',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .03);
      const x = 420, w = 1080;
      const k = ss(.2, 1.6, lt);
      txt(g, 'VEJEZ', x, 360, { font: '600 36px "Fira Sans"', col: GRIS, alpha: ss(.2, .8, lt) });
      g.save(); g.strokeStyle = 'rgba(143,169,184,.4)'; g.lineWidth = 2; g.strokeRect(x, 390, w, 60); g.restore();
      g.save(); g.fillStyle = ACC; g.globalAlpha = ss(.4, 1.4, lt); g.fillRect(x, 390, w * k, 60); g.restore();
      txt(g, 'le ganó', x + w + 30, 435, { font: '600 34px "Fira Sans"', col: ACC, alpha: ss(1.2, 1.8, lt) });
      txt(g, 'MUERTE', x, 580, { font: '600 36px "Fira Sans"', col: GRIS, alpha: ss(1.4, 2, lt) });
      g.save(); g.strokeStyle = 'rgba(255,95,162,.5)'; g.lineWidth = 2; g.strokeRect(x, 610, w, 60); g.restore();
      txt(g, 'no le ganó', x + w + 30, 655, { font: '600 34px "Fira Sans"', col: ROSA, alpha: ss(2.2, 2.9, lt) });
      vineta(g, .4);
    }
  });
}

export async function t08(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'los anillos de crecimiento de la almeja: 507 años',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .03);
      const cx = W / 2, cy = 470;
      const k = ss(.2, 3, lt);
      for (let i = 1; i <= 22; i++) {
        const a = ss(.2 + i * .09, .7 + i * .09, lt);
        if (a <= 0) continue;
        g.save(); g.strokeStyle = `rgba(201,232,120,${.14 + .5 * a})`; g.lineWidth = i % 5 === 0 ? 3 : 1.6;
        g.beginPath(); g.ellipse(cx, cy, 40 + i * 22 * (0.85 + .15 * Math.sin(i)), 32 + i * 17 * (0.85 + .15 * Math.cos(i * 1.3)), i * .08, 0, 7); g.stroke(); g.restore();
      }
      const a = ss(2.2, 3.2, lt);
      txt(g, '507', cx + 430, 420, { font: '400 190px Anton', col: CREMA, align: 'center', alpha: a, sombra: 1 });
      txt(g, 'años', cx + 430, 470, { font: '600 34px "Fira Sans"', col: GRIS, align: 'center', alpha: a });
      vineta(g, .45);
    }
  });
}

export async function t09(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la almeja Ming murio al abrirla para contar sus anillos',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .03);
      const cx = W / 2, cy = 470;
      for (let i = 1; i <= 16; i++) { g.save(); g.strokeStyle = 'rgba(201,232,120,.35)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(cx, cy, 30 + i * 24, 24 + i * 18, i * .06, 0, 7); g.stroke(); g.restore(); }
      const k = ss(.8, 2.4, lt);
      trazo(g, [[cx - 220, cy - 170], [cx + 60, cy - 20], [cx + 210, cy + 160]], k, { col: ROSA, w: 8 });
      txt(g, 'para contar sus anillos', cx, cy + 320, { font: '600 40px "Fira Sans"', col: ROSA, align: 'center', alpha: ss(1.4, 2.4, lt) });
      txt(g, 'la abrieron', cx, cy + 380, { font: '400 30px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(2, 2.8, lt) });
      vineta(g, .45);
    }
  });
}

export async function t10(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la medusa sirve como plano: el ciclo dibujado como un plano tecnico',
    dibujar(g, lt, dur) {
      fondo(g, '#08161c');
      g.save(); g.strokeStyle = 'rgba(99,183,255,.10)'; g.lineWidth = 1;
      for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.restore();
      const cx = W / 2, cy = 470, r = 240, k = ss(.2, 2.4, lt);
      g.save(); g.strokeStyle = AZUL; g.lineWidth = 3;
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 70, 0, 7); g.stroke();
      g.restore();
      const p = ciclo(g, cx, cy, r, k, { col: AZUL });
      polipo(g, p.polipo[0], p.polipo[1], 1, LIMON, k);
      medusa(g, p.medusa[0], p.medusa[1], 1, AZUL, k, lt);
      txt(g, 'PLANO 01', 240, 260, { font: '600 42px "Fira Sans"', col: AZUL, alpha: ss(.3, 1, lt) });
      txt(g, 'ciclo reversible', 240, 312, { font: '400 32px "Fira Sans"', col: GRIS, alpha: ss(.6, 1.3, lt) });
      vineta(g, .4);
    }
  });
}

export async function t11(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'el problema: vivir mas sin que las celulas se desordenen',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .03);
      const cx = W / 2, cy = 470;
      // grupo ordenado que se desordena
      const k = ss(.3, dur, lt);
      for (let i = 0; i < 60; i++) {
        const an = i * 2.399, rr = 40 + Math.sqrt(i) * 34, des = clamp((lt - 1.6) / 2.2, 0, 1);
        const x = cx + Math.cos(an) * rr * (1 + des * .9 * Math.sin(i * 1.7));
        const y = cy + Math.sin(an) * rr * (1 + des * .9 * Math.cos(i * 2.1));
        g.save(); g.fillStyle = i % 7 === 0 ? ROSA : ACC; g.globalAlpha = .25 + .55 * k;
        g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.restore();
      }
      txt(g, 'células que cambian de oficio', W / 2, 830, { font: '600 40px "Fira Sans"', col: CREMA, align: 'center', alpha: ss(.6, 1.6, lt) });
      txt(g, 'sin volverse un tumor', W / 2, 880, { font: '600 40px "Fira Sans"', col: ROSA, align: 'center', alpha: ss(2.2, 3, lt) });
      vineta(g, .45);
    }
  });
}

export async function t12(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'dos caminos: la medusa vuelve atras, la almeja dura',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .03);
      const k = ss(.2, 1.6, lt);
      trazo(g, [[W / 2, 300], [W / 2, 720]], k, { col: 'rgba(143,169,184,.5)', w: 3 });
      // izquierda: volver atras (ciclo)
      const kL = ss(.4, 2, lt);
      arco(g, W / 2 - 330, 470, 170, 1.4, 5.6, kL, { col: ROSA, w: 7 });
      const fL = lerp(1.4, 5.6, clamp(kL, 0, 1));
      punta(g, W / 2 - 330 + Math.cos(fL) * 170, 470 + Math.sin(fL) * 170, fL + Math.PI / 2, ROSA);
      txt(g, 'la medusa', W / 2 - 330, 760, { font: '600 48px "Fira Sans"', col: ROSA, align: 'center', alpha: kL });
      txt(g, 'vuelve atrás', W / 2 - 330, 814, { font: '400 36px "Fira Sans"', col: GRIS, align: 'center', alpha: kL });
      // derecha: durar (linea larga)
      const kR = ss(1, 2.6, lt);
      trazo(g, [[W / 2 + 120, 470], [W / 2 + 600, 470]], kR, { col: LIMON, w: 7 });
      txt(g, 'la almeja', W / 2 + 360, 760, { font: '600 48px "Fira Sans"', col: LIMON, align: 'center', alpha: kR });
      txt(g, 'dura', W / 2 + 360, 814, { font: '400 36px "Fira Sans"', col: GRIS, align: 'center', alpha: kR });
      vineta(g, .45);
    }
  });
}

export async function t13(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'el cierre: en el agua hay un animal que puede empezar de nuevo y aun asi se lo comen',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .05);
      const cx = W / 2, cy = 430;
      medusa(g, cx, cy, 1.6, ACC, ss(.1, .9, lt), lt);
      for (let i = 0; i < 3; i++) {
        const q = ((lt * .5 + i / 3) % 1);
        g.save(); g.strokeStyle = `rgba(70,224,192,${.3 * (1 - q)})`; g.lineWidth = 3;
        g.beginPath(); g.arc(cx, cy + 60, 120 + q * 380, 0, 7); g.stroke(); g.restore();
      }
      txt(g, 'Le ganó al calendario.', W / 2, 780, { font: '400 104px Anton', col: CREMA, align: 'center', alpha: ss(1.4, 2.6, lt), sombra: 1 });
      vineta(g, .5);
    }
  });
}

export async function t00b(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'una medusa adulta se encoge y vuelve a su etapa de bebe',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .05);
      const cx = W / 2, cy = 520;
      const q = ss(.5, dur - .8, lt);
      const s = lerp(1.9, .9, q);
      if (q < .55) medusa(g, cx, cy, s, ACC, 1 - q * .3, lt);
      else {
        medusa(g, cx, cy + q * 40, s, ACC, Math.max(0, 1 - (q - .55) * 3), lt);
        polipo(g, cx, cy + 60, 1.2 + q * .5, LIMON, ss(.55, .85, q));
      }
      txt(g, 'vuelve a su etapa de bebé', W / 2, 830, { font: '600 42px "Fira Sans"', col: ROSA, align: 'center', alpha: ss(dur - 3, dur - 2, lt) });
      vineta(g, .5);
    }
  });
}

export async function t08b(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'una almeja capturada en 2006 tenia 507 anos',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .03);
      const cx = W / 2, cy = 500;
      for (let i = 1; i <= 18; i++) {
        const a = ss(.1 + i * .07, .5 + i * .07, lt); if (a <= 0) continue;
        g.save(); g.strokeStyle = `rgba(201,232,120,${.1 + .45 * a})`; g.lineWidth = i % 4 === 0 ? 3 : 1.5;
        g.beginPath(); g.ellipse(cx - 380, cy, 30 + i * 16, 22 + i * 12, i * .07, 0, 7); g.stroke(); g.restore();
      }
      const a = ss(.4, 1.4, lt);
      txt(g, '507', cx + 380, 470, { font: '400 230px Anton', col: CREMA, align: 'center', alpha: a, sombra: 1 });
      txt(g, 'años', cx + 380, 520, { font: '600 38px "Fira Sans"', col: GRIS, align: 'center', alpha: a });
      txt(g, 'capturada en 2006', cx + 380, 600, { font: '400 32px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(1.2, 2, lt) });
      vineta(g, .45);
    }
  });
}

export async function t09b(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la hidra renueva sus celulas sin perder el ritmo',
    dibujar(g, lt, dur) {
      fondo(g); burbujas(g, .04);
      const cx = W / 2, cy = 520;
      polipo(g, cx, cy, 2.2, LIMON, ss(.1, .9, lt));
      const k = ss(.8, dur - .5, lt);
      arco(g, cx, cy, 260, 1.2, 5.8, k, { col: ACC, w: 5 });
      const f = lerp(1.2, 5.8, clamp(k, 0, 1));
      punta(g, cx + Math.cos(f) * 260, cy + Math.sin(f) * 260, f + Math.PI / 2, ACC);
      txt(g, 'células que se renuevan', cx, 830, { font: '600 40px "Fira Sans"', col: CREMA, align: 'center', alpha: ss(1.4, 2.2, lt) });
      vineta(g, .45);
    }
  });
}
